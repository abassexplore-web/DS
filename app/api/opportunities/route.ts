import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, type AuthedRequest } from '@/lib/api-auth'

export const GET = withAuth(async (req: AuthedRequest) => {
  const url = new URL(req.url)
  const status = url.searchParams.get('status')
  const recommendation = url.searchParams.get('recommendation')
  const search = url.searchParams.get('search')
  const minScore = url.searchParams.get('minScore')
  const cursor = url.searchParams.get('cursor')
  const limit = Math.min(parseInt(url.searchParams.get('limit') ?? '50'), 100)

  const where: Record<string, unknown> = {}
  if (status) where.status = status
  if (recommendation) where.matchResult = { recommendation }
  if (minScore) {
    const score = parseInt(minScore)
    if (!isNaN(score)) {
      where.matchResult = { ...((where.matchResult as object) || {}), score: { gte: score } }
    }
  }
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
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  })

  const hasMore = opportunities.length > limit
  const items = hasMore ? opportunities.slice(0, limit) : opportunities
  const nextCursor = hasMore ? items[items.length - 1].id : null

  return NextResponse.json({ items, nextCursor, total: items.length })
})
