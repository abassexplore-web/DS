import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const rules = await prisma.capabilityRule.findMany({
    orderBy: [{ area: 'asc' }, { weight: 'desc' }],
  })
  return NextResponse.json(rules)
}

export async function POST(req: Request) {
  const body = await req.json()
  const { keyword, area, weight } = body

  if (!keyword || !area) {
    return NextResponse.json({ error: 'keyword and area are required' }, { status: 400 })
  }

  const rule = await prisma.capabilityRule.create({
    data: { keyword, area, weight: weight || 1.0 },
  })
  return NextResponse.json(rule, { status: 201 })
}
