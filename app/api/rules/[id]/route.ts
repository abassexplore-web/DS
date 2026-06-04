import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const allowed = ['keyword', 'area', 'weight', 'active']
  const data = Object.fromEntries(Object.entries(body).filter(([k]) => allowed.includes(k)))

  const rule = await prisma.capabilityRule.update({ where: { id }, data })
  return NextResponse.json(rule)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await prisma.capabilityRule.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
