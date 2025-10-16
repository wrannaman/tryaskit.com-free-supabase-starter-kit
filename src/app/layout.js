import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider } from "@/components/toast-provider";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/hooks/use-auth";
import { Analytics } from "@vercel/analytics/next"


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Supabase Template - Next.js Starter",
  description: "A minimal Next.js starter with Supabase authentication, team management, and dashboard. Ready to deploy in minutes.",
  openGraph: {
    title: "Supabase Template - Next.js Starter",
    description: "A minimal Next.js starter with Supabase authentication, team management, and dashboard. Ready to deploy in minutes.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Supabase Template - Next.js Starter",
    description: "A minimal Next.js starter with Supabase authentication, team management, and dashboard. Ready to deploy in minutes.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
            <Toaster />
          </ToastProvider>
        </ThemeProvider>
      </body>
      <Analytics />
    </html>
  );
}
