import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, requireRole, type AuthedRequest } from '@/lib/api-auth'

const ALLOWED_KEYS = [
  'scoring_threshold', 'notification_email', 'scan_enabled', 'ai_enabled',
  'email_host', 'email_port', 'email_user', 'email_pass', 'email_from', 'anthropic_api_key',
]

export const GET = withAuth(async () => {
  const settings = await prisma.setting.findMany()
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))
  if (map.email_pass) map.email_pass = '***'
  if (map.anthropic_api_key) map.anthropic_api_key = '***'
  return NextResponse.json(map)
})

export const PUT = withAuth(async (req: AuthedRequest) => {
  const authError = requireRole('ADMIN')(req)
  if (authError) return authError

  const body = await req.json()
  for (const [key, value] of Object.entries(body)) {
    if (!ALLOWED_KEYS.includes(key)) continue
    if ((key === 'email_pass' || key === 'anthropic_api_key') && value === '***') continue
    await prisma.setting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    })
  }

  const apiKey = await prisma.setting.findUnique({ where: { key: 'anthropic_api_key' } })
  if (apiKey?.value) process.env.ANTHROPIC_API_KEY = apiKey.value

  return NextResponse.json({ success: true })
})
