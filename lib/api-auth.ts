import { auth } from '@/auth'
import { NextResponse } from 'next/server'

export type AuthedRequest = Request & { userId: string; userRole: string }

/**
 * Wraps an API route handler and injects auth. Returns 401 if no session.
 * In development with no DB, falls through when AUTH_BYPASS_DEV=true.
 */
export function withAuth(
  handler: (req: AuthedRequest, ctx: { params: Promise<Record<string, string>> }) => Promise<Response>
) {
  return async (req: Request, ctx: { params: Promise<Record<string, string>> }) => {
    if (process.env.NODE_ENV === 'development' && process.env.AUTH_BYPASS_DEV === 'true') {
      const authed = Object.assign(req, { userId: 'dev', userRole: 'ADMIN' }) as AuthedRequest
      return handler(authed, ctx)
    }

    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const authed = Object.assign(req, {
      userId: session.user.id,
      userRole: (session.user as { role?: string }).role ?? 'VIEWER',
    }) as AuthedRequest
    return handler(authed, ctx)
  }
}

export function requireRole(role: 'ADMIN') {
  return (req: AuthedRequest) => {
    if (req.userRole !== role) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    return null
  }
}
