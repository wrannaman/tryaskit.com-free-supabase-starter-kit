-- ============================================================================
-- Supabase Template - Minimal Schema
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- Types
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('owner', 'admin', 'member');
  END IF;
END$$;

-- ----------------------------------------------------------------------------
-- Organizations (Multi-tenancy Foundation)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS org (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  display_name TEXT,
  logo_url TEXT,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- Team Memberships (Users belong to Organizations)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS org_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES org(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, organization_id)
);

CREATE INDEX IF NOT EXISTS idx_org_members_user ON org_members(user_id);
CREATE INDEX IF NOT EXISTS idx_org_members_org ON org_members(organization_id);

-- ----------------------------------------------------------------------------
-- Team Invites
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS org_invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES org(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'member',
  invited_by UUID REFERENCES auth.users(id),
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','expired','cancelled')),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '7 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(organization_id, email)
);

CREATE INDEX IF NOT EXISTS idx_org_invites_org ON org_invites(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_invites_email ON org_invites(email);
CREATE INDEX IF NOT EXISTS idx_org_invites_token ON org_invites(token);

-- ----------------------------------------------------------------------------
-- Helper Functions
-- ----------------------------------------------------------------------------

-- Create organization with owner
CREATE OR REPLACE FUNCTION create_organization_with_owner(
  org_name TEXT,
  owner_id UUID
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE new_org_id UUID;
BEGIN
  INSERT INTO org (name, display_name)
  VALUES (org_name, org_name)
  RETURNING id INTO new_org_id;

  INSERT INTO org_members (user_id, organization_id, role)
  VALUES (owner_id, new_org_id, 'owner');

  RETURN new_org_id;
END;
$$;

-- Get user's organizations
CREATE OR REPLACE FUNCTION my_organizations()
RETURNS TABLE(org_id UUID, org_name TEXT, user_role user_role)
LANGUAGE sql
SECURITY INVOKER
AS $$
  SELECT o.id, o.name, om.role
  FROM org o
  JOIN org_members om ON o.id = om.organization_id
  WHERE om.user_id = auth.uid();
$$;

-- Ensure user has an organization (create if none exists)
CREATE OR REPLACE FUNCTION ensure_current_user_org(preferred_name TEXT DEFAULT NULL)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_org_id UUID;
BEGIN
  -- Prevent duplicate org creation during concurrent logins
  PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 42));

  -- Try to find existing membership
  SELECT o.id INTO v_org_id
  FROM org o
  JOIN org_members om ON o.id = om.organization_id
  WHERE om.user_id = auth.uid()
  ORDER BY om.created_at ASC
  LIMIT 1;

  IF v_org_id IS NULL THEN
    -- Create new org and add user as owner
    INSERT INTO org (name, display_name)
    VALUES (COALESCE(NULLIF(TRIM(preferred_name), ''), 'Personal'), COALESCE(NULLIF(TRIM(preferred_name), ''), 'Personal'))
    RETURNING id INTO v_org_id;

    INSERT INTO org_members (user_id, organization_id, role)
    VALUES (auth.uid(), v_org_id, 'owner')
    ON CONFLICT (user_id, organization_id) DO NOTHING;
  END IF;

  RETURN v_org_id;
END;
$$;

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------
ALTER TABLE org ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_invites ENABLE ROW LEVEL SECURITY;

-- Org policies
CREATE POLICY "view my orgs" ON org
  FOR SELECT USING (
    id IN (SELECT organization_id FROM org_members WHERE user_id = auth.uid())
  );

CREATE POLICY "managers update orgs" ON org
  FOR UPDATE TO authenticated
  USING (
    id IN (
      SELECT organization_id FROM org_members 
      WHERE user_id = auth.uid() AND role IN ('owner','admin')
    )
  );

CREATE POLICY "create org" ON org
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Org members policies
CREATE POLICY "view my memberships" ON org_members
  FOR SELECT USING (user_id = auth.uid());

-- Org invites policies
CREATE POLICY "org members view invites" ON org_invites
  FOR SELECT USING (
    organization_id IN (SELECT organization_id FROM org_members WHERE user_id = auth.uid())
  );

CREATE POLICY "managers manage invites" ON org_invites
  FOR ALL TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM org_members 
      WHERE user_id = auth.uid() AND role IN ('owner','admin')
    )
  );

-- ----------------------------------------------------------------------------
-- Grants
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE org TO service_role;
GRANT SELECT, UPDATE ON TABLE org TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE org_members TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE org_invites TO authenticated;
GRANT EXECUTE ON FUNCTION my_organizations() TO authenticated;
GRANT EXECUTE ON FUNCTION ensure_current_user_org(TEXT) TO authenticated;
