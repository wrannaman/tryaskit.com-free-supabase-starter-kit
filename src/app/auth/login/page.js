"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Loader2, Chrome, CheckCircle2, Users, Star } from "lucide-react";
import { createClient as createSupabaseClient } from "@/utils/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isMagicLinkLoading, setIsMagicLinkLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const { loginWithMagicLink, loginWithGoogle, isAuthenticated } = useAuth();
  const router = useRouter();
  const specialEmail = "apple@tryaskit.com";
  const isReviewEmail = email.trim().toLowerCase() === specialEmail;
  const emailInputRef = useRef(null);
  // Check both URL params and localStorage for redirect destination
  const [storedRedirect, setStoredRedirect] = useState(null);
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Check URL params first
      const urlParams = new URLSearchParams(window.location.search);
      const urlRedirect = urlParams.get('redirectTo');
      
      // Check localStorage second
      const localStorageRedirect = localStorage.getItem('auth_redirect_to');
      
      // Use URL param if available, otherwise localStorage
      const redirect = urlRedirect || localStorageRedirect;
      setStoredRedirect(redirect);
      
      console.log('[LOGIN] Redirect sources:', { 
        urlRedirect, 
        localStorageRedirect, 
        final: redirect 
      });
      
      // If we got it from URL, also store it in localStorage for the auth flow
      if (urlRedirect && !localStorageRedirect) {
        localStorage.setItem('auth_redirect_to', urlRedirect);
        console.log('[LOGIN] Stored URL redirect to localStorage:', urlRedirect);
      }
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      console.log('[LOGIN] ===== REDIRECT DEBUG =====');
      console.log('[LOGIN] User is authenticated, processing redirect...');
      
      // Check localStorage first, then fall back to dashboard
      let redirectUrl = '/dashboard';
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('auth_redirect_to');
        console.log('[LOGIN] localStorage auth_redirect_to:', stored);
        
        if (stored) {
          redirectUrl = stored;
          // Clear it after using it
          localStorage.removeItem('auth_redirect_to');
          console.log('[LOGIN] ✅ Using stored redirect:', stored);
          console.log('[LOGIN] ✅ Cleared localStorage');
        } else {
          console.log('[LOGIN] ❌ No stored redirect found, using dashboard');
        }
      }
      
      console.log('[LOGIN] 🚀 Final redirect URL:', redirectUrl);
      console.log('[LOGIN] ===========================');
      
      // Add a small delay to ensure localStorage operations complete
      setTimeout(() => {
        router.push(redirectUrl);
      }, 100);
    }
  }, [isAuthenticated, router]);

  // Surface auth errors from redirect (hash or querystring)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      // Prefer hash params (Supabase often returns errors in hash)
      const hash = window.location.hash || '';
      const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
      const hashErrorDesc = hashParams.get('error_description');
      const hashErrorCode = hashParams.get('error_code');
      const hashError = hashParams.get('error');

      // Also check query params as a fallback
      const qsParams = new URLSearchParams(window.location.search || '');
      const qsErrorDesc = qsParams.get('error_description');
      const qsErrorCode = qsParams.get('error_code');
      const qsError = qsParams.get('error');

      const message =
        hashErrorDesc || qsErrorDesc ||
        (hashErrorCode ? `${hashError || 'Authentication error'} (${hashErrorCode})` : null) ||
        (qsErrorCode ? `${qsError || 'Authentication error'} (${qsErrorCode})` : null) ||
        hashError || qsError;

      if (message) {
        setAuthError(message);
        // Clean the URL to remove sensitive error fragments
        const cleanUrl = window.location.pathname + window.location.search;
        window.history.replaceState(null, '', cleanUrl);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const handleMagicLink = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      // Focus the email input to guide the user
      emailInputRef.current?.focus();
      return;
    }

    setIsMagicLinkLoading(true);

    try {
      await loginWithMagicLink(email);
    } finally {
      setIsMagicLinkLoading(false);
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      // Focus the email input to guide the user
      emailInputRef.current?.focus();
      return;
    }
    if (!password) return;
    setIsPasswordLoading(true);
    try {
      const supabase = createSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      if (data?.session) {
        try {
          const pending = typeof window !== 'undefined' ? localStorage.getItem('pending_invite_token') : null;
          if (!nextParam && pending) {
            router.push(`/accept-invite?token=${encodeURIComponent(pending)}`);
            return;
          }
        } catch { }
        router.push(nextParam || '/dashboard');
      }
    } catch (err) {
      // No toast here to keep it simple; rely on default error surface if needed
      console.error('Password login failed', err?.message || err);
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);

    try {
      await loginWithGoogle();
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="text-xl font-semibold text-foreground hover:text-foreground/80 transition-colors">
            tryaskit.com
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          {authError && (
            <div className="mb-6 rounded-md border border-red-300 bg-red-50 text-red-700 p-3 text-sm">
              {authError}
            </div>
          )}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-4">
              Sign Up For tryaskit.com
            </h1>
            {/* <p className="text-muted-foreground">
              Sign in to access your recordings and summaries
            </p> */}
          </div>

          {storedRedirect && (
            <div className="text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 p-3 rounded mb-6 text-center">
              After login, you'll be redirected to: {storedRedirect}
            </div>
          )}

          <Card className="border border-border bg-card">
            <CardContent className="pt-0 space-y-4">
              {/* Google Login - Primary CTA */}
              <div className="space-y-3">
                {/* <p className="text-sm text-center text-muted-foreground">
                  Quick sign in with Google
                </p> */}
                <Button
                  size="lg"
                  className="w-full h-12 text-base font-medium"
                  onClick={handleGoogleLogin}
                  disabled={isGoogleLoading}
                >
                  {isGoogleLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Signing in with Google...
                    </>
                  ) : (
                    <>
                      <Chrome className="mr-2 h-5 w-5" />
                      Sign Up with Google
                    </>
                  )}
                </Button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                     
                  </span>
                </div>
              </div>

              {/* Magic Link or Password (for review email) */}
              <form onSubmit={isReviewEmail ? handlePasswordLogin : handleMagicLink} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    ref={emailInputRef}
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isMagicLinkLoading || isPasswordLoading}
                  />
                </div>

                {isReviewEmail && (
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={isPasswordLoading}
                    />
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isReviewEmail ? isPasswordLoading : isMagicLinkLoading}
                >
                  {isReviewEmail ? (
                    isPasswordLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      <>Sign In</>
                    )
                  ) : (
                    isMagicLinkLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending Magic Link...
                      </>
                    ) : (
                      <>
                        <Mail className="mr-2 h-4 w-4" />
                        Send Magic Link
                      </>
                    )
                  )}
                </Button>
              </form>

              <p className="text-xs text-muted-foreground text-center mt-4">
                Don&apos;t have an account? One will be created automatically when you sign in.
              </p>
            </CardContent>
          </Card>

          {/* Social Proof Section */}
          <div className="mt-12 space-y-8">
            

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-border/50">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <p className="text-lg font-bold text-foreground">80+</p>
                </div>
                <p className="text-xs text-muted-foreground">Professional Users</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Star className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                  <p className="text-lg font-bold text-foreground">4.9/5</p>
                </div>
                <p className="text-xs text-muted-foreground">User Rating</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}