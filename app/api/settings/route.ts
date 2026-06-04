import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const ALLOWED_KEYS = [
  'scoring_threshold',
  'notification_email',
  'scan_enabled',
  'ai_enabled',
  'email_host',
  'email_port',
  'email_user',
  'email_pass',
  'email_from',
  'anthropic_api_key',
]

export async function GET() {
  const settings = await prisma.setting.findMany()
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))
  // Don't expose secrets in GET
  const safe = { ...map }
  if (safe.email_pass) safe.email_pass = '***'
  if (safe.anthropic_api_key) safe.anthropic_api_key = '***'
  return NextResponse.json(safe)
}

export async function PUT(req: Request) {
  const body = await req.json()

  for (const [key, value] of Object.entries(body)) {
    if (!ALLOWED_KEYS.includes(key)) continue
    // Don't overwrite secrets with placeholder
    if ((key === 'email_pass' || key === 'anthropic_api_key') && value === '***') continue

    await prisma.setting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    })
  }

  // Apply anthropic API key to process env for the current process
  const apiKey = await prisma.setting.findUnique({ where: { key: 'anthropic_api_key' } })
  if (apiKey?.value) process.env.ANTHROPIC_API_KEY = apiKey.value

  return NextResponse.json({ success: true })
}
