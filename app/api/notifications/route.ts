import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const notifications = await prisma.notification.findMany({
    include: { opportunity: { select: { id: true, title: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })
  return NextResponse.json(notifications)
}
