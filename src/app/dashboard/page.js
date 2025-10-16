"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { AuthGuard } from "@/components/auth-guard";
import { AuthenticatedNav } from '@/components/layout/authenticated-nav';
import { Users, Settings, Database, Zap } from 'lucide-react';
import Link from "next/link";

function DashboardContent() {
  const { user, currentOrganization } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <AuthenticatedNav />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome to your Supabase template dashboard! Start building your app.
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">User Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-cyan-500" />
                  <div className="text-2xl font-bold">Active</div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Authenticated with Supabase</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Organization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-500" />
                  <div className="text-2xl font-bold">{currentOrganization?.name || 'Personal'}</div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Your workspace</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Template</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-green-500" />
                  <div className="text-2xl font-bold">Ready</div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Start building</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-cyan-500/30 hover:border-cyan-500/50 transition-colors">
              <CardHeader>
                <CardTitle>Manage Team</CardTitle>
                <CardDescription>
                  Invite team members and manage your organization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/team">
                    <Users className="h-4 w-4 mr-2" />
                    Go to Teams
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-blue-500/30 hover:border-blue-500/50 transition-colors">
              <CardHeader>
                <CardTitle>Settings</CardTitle>
                <CardDescription>
                  Configure your account and preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/settings">
                    <Settings className="h-4 w-4 mr-2" />
                    Go to Settings
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Info Section */}
          <Card className="mt-8 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 border-cyan-500/20">
            <CardHeader>
              <CardTitle>What's Next?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-bold text-xs">
                  1
                </div>
                <div>
                  <p className="font-medium">Add your features</p>
                  <p className="text-muted-foreground">Build your app on top of this solid foundation</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xs">
                  2
                </div>
                <div>
                  <p className="font-medium">Customize the UI</p>
                  <p className="text-muted-foreground">Modify components and styling to match your brand</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-bold text-xs">
                  3
                </div>
                <div>
                  <p className="font-medium">Deploy and scale</p>
                  <p className="text-muted-foreground">Your app is ready for production deployment</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
} 
