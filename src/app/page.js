"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { PublicOnly } from "@/components/auth-guard";
import { ArrowRight, Database, Users, CheckCircle2, Zap, Shield, Github, Star } from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/layout/footer";

function HomeContent() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <header className="border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Database className="h-6 w-6 text-cyan-400" />
            </div>
            <h1 className="text-xl font-bold text-white">Supabase Template</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link 
              href="/auth/login"
              className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-medium"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="container mx-auto px-6 py-20 md:py-32 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-transparent to-blue-500/5 opacity-50"></div>
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>

          <div className="max-w-5xl mx-auto relative z-10">
            <div className="inline-block mb-6 p-3 bg-cyan-500/10 rounded-full backdrop-blur-sm border border-cyan-500/20">
              <Database className="h-8 w-8 text-cyan-400" />
            </div>
            
            <h2 className="text-5xl md:text-7xl lg:text-8xl font-black mb-8 tracking-tight leading-tight">
              <span className="bg-gradient-to-r from-white via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Free Supabase
              </span>
              <br />
              <span className="text-white">
                Starter Template
              </span>
            </h2>
            
            <div className="space-y-6 mb-12">
              <p className="text-xl md:text-2xl text-slate-300 font-medium leading-relaxed max-w-4xl mx-auto">
                A complete Next.js app with Supabase authentication, team management, and dashboard. Ready to deploy in minutes.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                size="lg" 
                asChild
                className="w-full sm:w-auto text-xl px-12 py-8 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-2xl hover:shadow-cyan-500/25 transition-all duration-300 hover:scale-105 font-bold text-white border border-cyan-400/20"
              >
                <Link href="/auth/login">
                  Get Started Free
                  <ArrowRight className="ml-3 h-6 w-6" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-y border-slate-800/50">
          <div className="container mx-auto px-6">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-16">
                <h3 className="text-4xl md:text-6xl font-black text-white mb-8">
                  <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                    Everything you need
                  </span>
                  <br />
                  to build fast.
                </h3>
                <p className="text-xl md:text-2xl text-slate-300 leading-relaxed max-w-4xl mx-auto">
                  Pre-built authentication, team management, and dashboard components. Just add your features.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-cyan-500/30 bg-gradient-to-br from-slate-900/90 to-slate-800/50 backdrop-blur-sm hover:border-cyan-500/50 transition-all duration-300">
                  <CardContent className="p-8 text-center">
                    <div className="mb-4 flex justify-center">
                      <div className="p-3 bg-cyan-500/10 rounded-full border border-cyan-500/20">
                        <Shield className="h-8 w-8 text-cyan-400" />
                      </div>
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-2">Supabase Auth</h4>
                    <p className="text-slate-300">
                      Google OAuth, magic links, and password authentication ready to go.
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="border-blue-500/30 bg-gradient-to-br from-slate-900/90 to-slate-800/50 backdrop-blur-sm hover:border-blue-500/50 transition-all duration-300">
                  <CardContent className="p-8 text-center">
                    <div className="mb-4 flex justify-center">
                      <div className="p-3 bg-blue-500/10 rounded-full border border-blue-500/20">
                        <Users className="h-8 w-8 text-blue-400" />
                      </div>
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-2">Team Management</h4>
                    <p className="text-slate-300">
                      Invite team members, manage roles, and organize your workspace.
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="border-cyan-500/30 bg-gradient-to-br from-slate-900/90 to-slate-800/50 backdrop-blur-sm hover:border-cyan-500/50 transition-all duration-300">
                  <CardContent className="p-8 text-center">
                    <div className="mb-4 flex justify-center">
                      <div className="p-3 bg-cyan-500/10 rounded-full border border-cyan-500/20">
                        <Zap className="h-8 w-8 text-cyan-400" />
                      </div>
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-2">Modern Stack</h4>
                    <p className="text-slate-300">
                      Next.js 15, Tailwind CSS, shadcn/ui components, and TypeScript.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-transparent to-blue-500/5"></div>
          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-16">
                <h3 className="text-4xl md:text-6xl font-black text-white mb-4">
                  Get started in
                </h3>
                <p className="text-2xl md:text-3xl text-slate-300 font-semibold">
                  <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">3 simple steps.</span>
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="border-cyan-500/30 bg-gradient-to-br from-slate-900/90 to-slate-800/50 backdrop-blur-sm hover:border-cyan-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-2 group">
                  <CardHeader className="pb-6">
                    <div className="mb-6 p-4 bg-cyan-500/10 rounded-xl w-fit group-hover:scale-110 transition-transform duration-300 border border-cyan-500/20">
                      <Github className="h-8 w-8 text-cyan-400" />
                    </div>
                    <div className="text-cyan-400 text-sm font-bold mb-3">STEP 1</div>
                    <CardTitle className="text-2xl text-white mb-4">Clone & Deploy</CardTitle>
                    <CardDescription className="text-slate-300 text-base leading-relaxed">
                      Fork this template and deploy to Vercel with one click.
                    </CardDescription>
                  </CardHeader>
                </Card>

                <Card className="border-blue-500/30 bg-gradient-to-br from-slate-900/90 to-slate-800/50 backdrop-blur-sm hover:border-blue-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-2 group">
                  <CardHeader className="pb-6">
                    <div className="mb-6 p-4 bg-blue-500/10 rounded-xl w-fit group-hover:scale-110 transition-transform duration-300 border border-blue-500/20">
                      <Database className="h-8 w-8 text-blue-400" />
                    </div>
                    <div className="text-blue-400 text-sm font-bold mb-3">STEP 2</div>
                    <CardTitle className="text-2xl text-white mb-4">Setup Supabase</CardTitle>
                    <CardDescription className="text-slate-300 text-base leading-relaxed">
                      Create a Supabase project and add your environment variables.
                    </CardDescription>
                  </CardHeader>
                </Card>

                <Card className="border-cyan-500/30 bg-gradient-to-br from-slate-900/90 to-slate-800/50 backdrop-blur-sm hover:border-cyan-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-2 group">
                  <CardHeader className="pb-6">
                    <div className="mb-6 p-4 bg-cyan-500/10 rounded-xl w-fit group-hover:scale-110 transition-transform duration-300 border border-cyan-500/20">
                      <Zap className="h-8 w-8 text-cyan-400" />
                    </div>
                    <div className="text-cyan-400 text-sm font-bold mb-3">STEP 3</div>
                    <CardTitle className="text-2xl text-white mb-4">Start Building</CardTitle>
                    <CardDescription className="text-slate-300 text-base leading-relaxed">
                      Add your features on top of the solid foundation.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>

              <div className="text-center mt-12">
                <Button 
                  size="lg" 
                  asChild
                  className="text-xl px-12 py-8 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-2xl hover:shadow-cyan-500/25 transition-all duration-300 hover:scale-105 font-bold text-white border border-cyan-400/20"
                >
                  <Link href="/auth/login">
                    Try the Demo
                    <ArrowRight className="ml-3 h-6 w-6" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-transparent to-blue-500/10"></div>
          <div className="absolute top-10 left-10 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
          <div className="container mx-auto px-6 text-center relative z-10">
            <div className="max-w-5xl mx-auto">
              <div className="inline-block mb-8 p-4 bg-cyan-500/10 rounded-full backdrop-blur-sm border border-cyan-500/20">
                <Star className="h-12 w-12 text-cyan-400" />
              </div>
              
              <h3 className="text-5xl md:text-7xl font-black text-white mb-8 tracking-tight leading-tight">
                <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Ready to build?
                </span>
                <br />
                <span className="text-white">Start here.</span>
              </h3>
              
              <p className="text-xl md:text-2xl text-slate-300 mb-4 max-w-3xl mx-auto leading-relaxed">
                Skip the boilerplate. Focus on your features.
              </p>
              
              <Button 
                size="lg" 
                asChild
                className="text-2xl px-16 py-10 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-2xl hover:shadow-cyan-500/25 transition-all duration-300 hover:scale-105 font-black text-white border-2 border-cyan-400/20"
              >
                <Link href="/auth/login">
                  Get Started Now
                  <ArrowRight className="ml-3 h-7 w-7" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function Home() {
  return (
    <PublicOnly redirectTo="/dashboard">
      <HomeContent />
    </PublicOnly>
  );
}
