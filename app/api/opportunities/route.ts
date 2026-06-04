import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const status = url.searchParams.get('status')
  const recommendation = url.searchParams.get('recommendation')
  const search = url.searchParams.get('search')
  const minScore = url.searchParams.get('minScore')

  const where: Record<string, unknown> = {}
  if (status) where.status = status
  if (recommendation) where.matchResult = { recommendation }
  if (minScore) where.matchResult = { ...((where.matchResult as object) || {}), score: { gte: parseInt(minScore) } }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ]
  }

  const opportunities = await prisma.opportunity.findMany({
    where,
    include: { matchResult: true, source: { select: { name: true } } },
    orderBy: { firstSeenAt: 'desc' },
    take: 100,
  })

  return NextResponse.json(opportunities)
}
