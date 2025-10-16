"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthenticatedNav } from "@/components/layout/authenticated-nav";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, UserPlus, Mail, CheckCircle2, Users, Settings } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

function TeamContent() {
  const { currentOrganization } = useAuth();
  const [loading, setLoading] = useState(false);
  const [emails, setEmails] = useState("");
  const [inviteResults, setInviteResults] = useState(null);

  const handleInvite = async (e) => {
    e.preventDefault();
    setLoading(true);
    setInviteResults(null);

    try {
      const emailList = emails
        .split(/[,\n]/)
        .map((e) => e.trim())
        .filter(Boolean);

      if (emailList.length === 0) {
        toast.error("Please enter at least one email address");
        return;
      }

      // Simulate API call for demo purposes
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockResults = {
        invited: emailList.map(email => ({ email })),
        failed: []
      };

      setInviteResults(mockResults);
      toast.success(`Sent ${mockResults.invited.length} invite${mockResults.invited.length > 1 ? 's' : ''}!`);
      setEmails("");
    } catch (error) {
      console.error('Failed to send invites:', error);
      toast.error('Failed to send invites');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthenticatedNav />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Team Management</h1>
            <p className="text-muted-foreground">
              Invite team members and manage your organization
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Invite Team Members</CardTitle>
              <CardDescription>
                Add team members to your organization. They'll be able to access the dashboard and collaborate with you.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleInvite} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Addresses</label>
                  <textarea
                    value={emails}
                    onChange={(e) => setEmails(e.target.value)}
                    placeholder="Enter email addresses (comma or newline separated)&#10;example@company.com&#10;another@company.com"
                    className="w-full min-h-[120px] px-3 py-2 text-sm border border-input rounded-md bg-background"
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground">
                    Separate multiple emails with commas or new lines
                  </p>
                </div>

                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending Invites...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Send Invites
                    </>
                  )}
                </Button>
              </form>

              {inviteResults && (
                <div className="mt-6 space-y-4">
                  {inviteResults.invited.length > 0 && (
                    <div className="border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                        <h3 className="font-semibold text-green-900 dark:text-green-100">
                          Invites Sent ({inviteResults.invited.length})
                        </h3>
                      </div>
                      <div className="space-y-2">
                        {inviteResults.invited.map((invite, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm">
                            <Mail className="h-4 w-4 text-green-600 dark:text-green-400" />
                            <span className="text-green-800 dark:text-green-200">{invite.email}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-cyan-500/30 bg-gradient-to-br from-cyan-500/5 to-blue-500/5">
            <CardHeader>
              <CardTitle>Team Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">1. Invite team members:</strong> Send email invites to add people to your organization.
              </p>
              <p>
                <strong className="text-foreground">2. Role management:</strong> Assign different roles and permissions to team members.
              </p>
              <p>
                <strong className="text-foreground">3. Collaboration:</strong> Team members can access shared resources and work together.
              </p>
              <p className="text-xs pt-2 border-t">
                💡 <strong>Pro tip:</strong> Use the settings page to configure default roles and permissions for new team members.
              </p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-cyan-500/30 hover:border-cyan-500/50 transition-colors">
              <CardHeader>
                <CardTitle>Current Team</CardTitle>
                <CardDescription>
                  View and manage your team members
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span className="text-sm">1 member (you)</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Invite team members to see them here
                </p>
              </CardContent>
            </Card>

            <Card className="border-blue-500/30 hover:border-blue-500/50 transition-colors">
              <CardHeader>
                <CardTitle>Organization Settings</CardTitle>
                <CardDescription>
                  Configure team roles and permissions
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
        </div>
      </div>
    </>
  );
}

export default function TeamPage() {
  return (
    <AuthGuard>
      <TeamContent />
    </AuthGuard>
  );
}
