import { NextResponse } from 'next/server'
import { runScanAll } from '@/lib/processor'
import { withAuth, requireRole, type AuthedRequest } from '@/lib/api-auth'

export const maxDuration = 300

export const POST = withAuth(async (req: AuthedRequest) => {
  const authError = requireRole('ADMIN')(req)
  if (authError) return authError

  try {
    await runScanAll()
    return NextResponse.json({ message: 'Scan complete', success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: message }, { status: 500 })
  }
})
