import { updateSession } from '@/utils/supabase/middleware'

export async function middleware(request) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    // Match all request paths except for:
    // - _next/static (static files)
    // - _next/image (image optimization files)
    // - favicon.ico (favicon file)
    // - api (all API routes are excluded from middleware)
    // - help (public help center)
    '/((?!_next/static|_next/image|favicon.ico|api|help|.*\\.(?:svg|png|mp4|jpg|jpeg|gif|webp)$).*)',
  ],
}