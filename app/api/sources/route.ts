import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const sources = await prisma.bidSource.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { opportunities: true } } },
  })
  return NextResponse.json(sources)
}

export async function POST(req: Request) {
  const body = await req.json()
  const { name, url, type, schedule } = body

  if (!name || !url || !type) {
    return NextResponse.json({ error: 'name, url, and type are required' }, { status: 400 })
  }

  const source = await prisma.bidSource.create({
    data: { name, url, type, schedule: schedule || '0 */6 * * *' },
  })
  return NextResponse.json(source, { status: 201 })
}
