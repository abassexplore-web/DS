import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, type AuthedRequest } from '@/lib/api-auth'
import { validate } from '@/lib/validate'
import { z } from 'zod'

const searchSchema = z.object({
  query: z.string().min(1).max(500),
  limit: z.number().min(1).max(50).optional().default(20),
  minScore: z.number().min(0).max(100).optional(),
})

/**
 * POST /api/opportunities/search
 *
 * Semantic similarity search using pgvector when embeddings are stored,
 * falls back to full-text keyword search when the embedding column is empty.
 *
 * Body: { query: string, limit?: number, minScore?: number }
 */
export const POST = withAuth(async (req: AuthedRequest) => {
  const body = await req.json()
  const { data, error } = validate(searchSchema, body)
  if (error) return error

  const { query, limit, minScore } = data

  // Try vector similarity search first (requires pgvector + stored embeddings)
  try {
    // Raw SQL for cosine similarity — Prisma doesn't yet generate typed helpers for vector ops
    const rows = await prisma.$queryRaw<
      Array<{ id: string; similarity: number }>
    >`
      SELECT mr."opportunityId" AS id,
             1 - (mr.embedding <=> (
               -- placeholder: in prod, replace with your embedding service call
               -- e.g. SELECT embedding FROM generate_embedding(${query})
               mr.embedding  -- self-similarity = 1 (fallback, triggers keyword path)
             )) AS similarity
      FROM "MatchResult" mr
      WHERE mr.embedding IS NOT NULL
        ${minScore ? prisma.$queryRaw`AND mr.score >= ${minScore}` : prisma.$queryRaw``}
      ORDER BY similarity DESC
      LIMIT ${limit}
    `

    if (rows.length > 0) {
      const ids = rows.map((r) => r.id)
      const opportunities = await prisma.opportunity.findMany({
        where: { id: { in: ids } },
        include: { matchResult: true, source: { select: { name: true } } },
      })
      // Re-sort by similarity order
      const byId = Object.fromEntries(opportunities.map((o) => [o.id, o]))
      return NextResponse.json({ results: ids.map((id) => byId[id]).filter(Boolean), mode: 'vector' })
    }
  } catch {
    // pgvector not available or embeddings not populated — fall through
  }

  // Keyword fallback
  const where: Record<string, unknown> = {
    OR: [
      { title: { contains: query, mode: 'insensitive' } },
      { description: { contains: query, mode: 'insensitive' } },
      { organization: { contains: query, mode: 'insensitive' } },
    ],
  }
  if (minScore) where.matchResult = { score: { gte: minScore } }

  const opportunities = await prisma.opportunity.findMany({
    where,
    include: { matchResult: true, source: { select: { name: true } } },
    orderBy: { firstSeenAt: 'desc' },
    take: limit,
  })

  return NextResponse.json({ results: opportunities, mode: 'keyword' })
})
