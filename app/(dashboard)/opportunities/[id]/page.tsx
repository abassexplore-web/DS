import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { formatDate, formatDateTime, scoreColor, recommendationColor, statusColor, daysUntil } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ExternalLink, Clock, Building2, MapPin, Calendar, Tag } from 'lucide-react'
import { StatusUpdater } from '@/components/opportunities/status-updater'

export const dynamic = 'force-dynamic'

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
    include: {
      matchResult: true,
      source: true,
      notifications: { orderBy: { createdAt: 'desc' }, take: 5 },
    },
  })

  if (!opportunity) notFound()

  const days = daysUntil(opportunity.deadline)
  const match = opportunity.matchResult

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 leading-snug">{opportunity.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{opportunity.source.name}</p>
        </div>
        <StatusUpdater opportunityId={opportunity.id} currentStatus={opportunity.status} />
      </div>

      {/* Score + Metadata Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {match && (
          <Card>
            <CardContent className="p-4 text-center">
              <div className={`text-4xl font-bold mb-1 ${scoreColor(match.score).split(' ')[0]}`}>
                {match.score}
              </div>
              <p className="text-xs text-gray-500">Match Score</p>
              <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full font-medium ${recommendationColor(match.recommendation)}`}>
                {match.recommendation}
              </span>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2 text-gray-400">
              <Calendar className="h-4 w-4" />
              <span className="text-xs">Published</span>
            </div>
            <p className="text-sm font-medium">{formatDate(opportunity.publishedAt)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2 text-gray-400">
              <Clock className="h-4 w-4" />
              <span className="text-xs">Deadline</span>
            </div>
            <p className={`text-sm font-medium ${days !== null && days <= 7 ? 'text-red-600' : days !== null && days <= 14 ? 'text-yellow-700' : ''}`}>
              {opportunity.deadline
                ? `${formatDate(opportunity.deadline)}${days !== null && days > 0 ? ` (${days}d)` : days === 0 ? ' (today)' : ' (past)'}`
                : '—'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2 text-gray-400">
              <Building2 className="h-4 w-4" />
              <span className="text-xs">Organization</span>
            </div>
            <p className="text-sm font-medium truncate">{opportunity.organization || '—'}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* AI Summary */}
          {match?.aiSummary && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-xs font-bold">AI</span>
                  Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 leading-relaxed">{match.aiSummary}</p>
              </CardContent>
            </Card>
          )}

          {/* AI Relevance */}
          {match?.aiRelevance && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-xs font-bold">AI</span>
                  Relevance Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 leading-relaxed">{match.aiRelevance}</p>
              </CardContent>
            </Card>
          )}

          {/* Key Requirements */}
          {match?.aiKeyRequirements && match.aiKeyRequirements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Key Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5">
                  {match.aiKeyRequirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="text-blue-400 mt-0.5">•</span>
                      {req}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Risks */}
          {match?.aiRisks && match.aiRisks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-orange-700">Potential Risks / Gaps</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5">
                  {match.aiRisks.map((risk, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="text-orange-400 mt-0.5">⚠</span>
                      {risk}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Original Description */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Original Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {opportunity.description || 'No description available.'}
              </p>
              <a
                href={opportunity.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-3 text-sm text-blue-600 hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View original source
              </a>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Score Breakdown */}
          {match && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Score Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Primary Reason</p>
                  <p className="text-sm text-gray-800">{match.primaryReason}</p>
                </div>

                {match.matchedTerms.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-500 mb-2">Matched Keywords</p>
                    <div className="flex flex-wrap gap-1">
                      {match.matchedTerms.map((term) => (
                        <span key={term} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                          {term}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {match.unmatchedAreas.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-500 mb-2">Unmatched Areas</p>
                    <div className="flex flex-wrap gap-1">
                      {match.unmatchedAreas.map((area) => (
                        <span key={area} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {match.aiProjectType && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Project Type</p>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                      {match.aiProjectType}
                    </span>
                  </div>
                )}

                {match.aiPursuit && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">AI Pursuit Recommendation</p>
                    <p className="text-sm text-gray-800 italic">{match.aiPursuit}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Metadata */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(opportunity.status)}`}>
                  {opportunity.status}
                </span>
              </div>
              {opportunity.location && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Location</span>
                  <span className="text-gray-800">{opportunity.location}</span>
                </div>
              )}
              {opportunity.category && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Category</span>
                  <span className="text-gray-800">{opportunity.category}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">First seen</span>
                <span className="text-gray-800">{formatDate(opportunity.firstSeenAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Last checked</span>
                <span className="text-gray-800">{formatDate(opportunity.lastCheckedAt)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          {opportunity.notifications.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Notifications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {opportunity.notifications.map((n) => (
                  <div key={n.id} className="text-xs">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-xs font-medium mr-2 ${n.status === 'SENT' ? 'bg-green-100 text-green-700' : n.status === 'FAILED' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                      {n.status}
                    </span>
                    <span className="text-gray-500">{formatDateTime(n.sentAt || n.createdAt)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
