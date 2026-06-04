import { prisma } from '@/lib/prisma'
import { formatDate, scoreColor, recommendationColor, statusColor, daysUntil } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Clock, ExternalLink } from 'lucide-react'
import { OpportunityFilters } from '@/components/opportunities/filters'

export const dynamic = 'force-dynamic'

interface SearchParams {
  status?: string
  recommendation?: string
  search?: string
  minScore?: string
  sort?: string
}

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const where: Record<string, unknown> = {}

  if (params.status) where.status = params.status
  if (params.recommendation)
    where.matchResult = { recommendation: params.recommendation }
  if (params.search) {
    where.OR = [
      { title: { contains: params.search, mode: 'insensitive' } },
      { description: { contains: params.search, mode: 'insensitive' } },
      { organization: { contains: params.search, mode: 'insensitive' } },
    ]
  }
  if (params.minScore) {
    where.matchResult = {
      ...(where.matchResult as object || {}),
      score: { gte: parseInt(params.minScore) },
    }
  }

  const orderBy =
    params.sort === 'score'
      ? { matchResult: { score: 'desc' as const } }
      : params.sort === 'deadline'
      ? { deadline: 'asc' as const }
      : { firstSeenAt: 'desc' as const }

  const opportunities = await prisma.opportunity.findMany({
    where,
    include: {
      matchResult: true,
      source: { select: { name: true } },
    },
    orderBy,
    take: 100,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Opportunities</h1>
          <p className="text-sm text-gray-500 mt-1">{opportunities.length} results</p>
        </div>
      </div>

      <OpportunityFilters />

      <div className="space-y-3">
        {opportunities.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg font-medium">No opportunities found</p>
            <p className="text-sm mt-1">Try adjusting your filters or add sources to scan.</p>
          </div>
        ) : (
          opportunities.map((opp) => {
            const days = daysUntil(opp.deadline)
            return (
              <Link
                key={opp.id}
                href={`/opportunities/${opp.id}`}
                className="block bg-white border rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-start gap-4">
                  {opp.matchResult && (
                    <div
                      className={`text-center min-w-[56px] px-2 py-2 rounded-lg font-bold text-lg ${scoreColor(opp.matchResult.score)}`}
                    >
                      {opp.matchResult.score}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-gray-900 leading-snug">{opp.title}</h3>
                      <div className="flex gap-2 flex-shrink-0">
                        {opp.matchResult && (
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-medium ${recommendationColor(opp.matchResult.recommendation)}`}
                          >
                            {opp.matchResult.recommendation}
                          </span>
                        )}
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor(opp.status)}`}
                        >
                          {opp.status}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{opp.description}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-400">
                      <span>{opp.source.name}</span>
                      {opp.organization && <span>{opp.organization}</span>}
                      {opp.publishedAt && <span>Published {formatDate(opp.publishedAt)}</span>}
                      {opp.deadline && (
                        <span
                          className={`flex items-center gap-1 ${days !== null && days <= 7 ? 'text-red-500 font-medium' : days !== null && days <= 14 ? 'text-yellow-600' : ''}`}
                        >
                          <Clock className="h-3 w-3" />
                          {days !== null && days > 0
                            ? `${days} days left`
                            : days !== null && days <= 0
                            ? 'Closed'
                            : formatDate(opp.deadline)}
                        </span>
                      )}
                    </div>

                    {opp.matchResult && opp.matchResult.matchedTerms.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {opp.matchResult.matchedTerms.slice(0, 5).map((term) => (
                          <span
                            key={term}
                            className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full"
                          >
                            {term}
                          </span>
                        ))}
                        {opp.matchResult.matchedTerms.length > 5 && (
                          <span className="text-xs text-gray-400">
                            +{opp.matchResult.matchedTerms.length - 5} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            )
          })
        )}
      </div>
    </div>
  )
}
