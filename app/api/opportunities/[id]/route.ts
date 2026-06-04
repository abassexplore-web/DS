import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
    include: { matchResult: true, source: true, notifications: true },
  })
  if (!opportunity) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(opportunity)
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const allowed = ['status', 'category', 'location', 'organization']
  const data = Object.fromEntries(
    Object.entries(body).filter(([k]) => allowed.includes(k))
  )

  const opportunity = await prisma.opportunity.update({ where: { id }, data })
  return NextResponse.json(opportunity)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await prisma.opportunity.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
