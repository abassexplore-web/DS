import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isApiRoute = pathname.startsWith('/api')
  const isLoginPage = pathname === '/login'
  const isStaticAsset = pathname.startsWith('/_next') || pathname.startsWith('/public')

  if (isApiRoute || isStaticAsset) {
    return NextResponse.next()
  }

  // Check for NextAuth v5 session cookie (optimistic check)
  // NextAuth v5 uses authjs.session-token (http) or __Secure-authjs.session-token (https)
  const sessionToken =
    request.cookies.get('authjs.session-token') ||
    request.cookies.get('__Secure-authjs.session-token') ||
    request.cookies.get('next-auth.session-token') ||
    request.cookies.get('__Secure-next-auth.session-token')

  const isLoggedIn = !!sessionToken || process.env.NODE_ENV === 'development'

  if (!isLoggedIn && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|public).*)'],
}
