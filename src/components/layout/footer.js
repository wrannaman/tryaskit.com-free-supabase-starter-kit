"use client";

import Link from "next/link";
import { Database } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-background/60 backdrop-blur-sm">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="relative">
                <Database className="h-6 w-6 text-cyan-400" />
              </div>
              <span className="font-semibold text-lg">Supabase Template</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              A minimal Next.js starter with Supabase auth and team management.
            </p>
          </div>

          {/* Product */}
          <div className="space-y-4">
            <h3 className="font-semibold">Template</h3>
            <div className="space-y-2 text-sm">
              <Link href="/auth/login" className="block text-muted-foreground hover:text-foreground transition-colors">
                Get Started
              </Link>
              <Link href="/dashboard" className="block text-muted-foreground hover:text-foreground transition-colors">
                Dashboard
              </Link>
              <Link href="/team" className="block text-muted-foreground hover:text-foreground transition-colors">
                Team Management
              </Link>
              <a 
                href="https://supabase.com/docs" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Supabase Docs
              </a>
            </div>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h3 className="font-semibold">Resources</h3>
            <div className="space-y-2 text-sm">
              <a 
                href="https://nextjs.org/docs" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Next.js Docs
              </a>
              <a 
                href="https://tailwindcss.com/docs" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Tailwind CSS
              </a>
              <a 
                href="https://ui.shadcn.com/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                shadcn/ui
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t mt-8 pt-8">
          <p className="text-xs text-muted-foreground text-center">
            © 2025 Supabase Template. Built with Next.js and Supabase.
          </p>
        </div>
      </div>
    </footer>
  );
}
