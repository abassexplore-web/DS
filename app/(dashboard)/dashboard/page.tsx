import { prisma } from '@/lib/prisma'
import { formatDate, scoreColor, recommendationColor } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import {
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  Globe,
  Bell,
  RefreshCw,
} from 'lucide-react'
import { ScanButton } from '@/components/dashboard/scan-button'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const [
    totalOpportunities,
    newMatches,
    highScoring,
    expiringSoon,
    sourceStatuses,
    recentOpportunities,
    notificationStats,
    weeklyTrend,
  ] = await Promise.all([
    prisma.opportunity.count(),
    prisma.opportunity.count({ where: { status: 'NEW' } }),
    prisma.opportunity.count({
      where: { matchResult: { score: { gte: 70 } } },
    }),
    prisma.opportunity.count({
      where: {
        deadline: { lte: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), gte: new Date() },
      },
    }),
    prisma.bidSource.findMany({
      select: { id: true, name: true, enabled: true, lastCheckedAt: true, lastStatus: true, errorCount: true },
      orderBy: { lastCheckedAt: 'desc' },
      take: 5,
    }),
    prisma.opportunity.findMany({
      where: { matchResult: { score: { gte: 40 } } },
      include: { matchResult: true, source: { select: { name: true } } },
      orderBy: { firstSeenAt: 'desc' },
      take: 8,
    }),
    prisma.notification.groupBy({
      by: ['status'],
      _count: { id: true },
    }),
    prisma.opportunity.count({
      where: { firstSeenAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
    }),
  ])

  const sentNotifications = notificationStats.find((s) => s.status === 'SENT')?._count.id || 0

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Bid opportunity intelligence overview</p>
        </div>
        <ScanButton />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <span className="text-xs text-gray-400">Total</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalOpportunities}</p>
            <p className="text-sm text-gray-500 mt-1">Opportunities tracked</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <span className="text-xs text-gray-400">High Match</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{highScoring}</p>
            <p className="text-sm text-gray-500 mt-1">Score ≥ 70 (Pursue)</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <span className="text-xs text-gray-400">Urgent</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{expiringSoon}</p>
            <p className="text-sm text-gray-500 mt-1">Closing in 14 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Bell className="h-5 w-5 text-purple-600" />
              </div>
              <span className="text-xs text-gray-400">Alerts sent</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{sentNotifications}</p>
            <p className="text-sm text-gray-500 mt-1">Notifications sent</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Matches */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent High-Value Matches</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {recentOpportunities.length === 0 ? (
                <div className="p-6 text-center text-gray-400 text-sm">
                  No opportunities found yet. Add sources and run a scan.
                </div>
              ) : (
                <div className="divide-y">
                  {recentOpportunities.map((opp) => (
                    <Link
                      key={opp.id}
                      href={`/opportunities/${opp.id}`}
                      className="flex items-start gap-4 p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div
                        className={`text-center min-w-[48px] px-2 py-1 rounded-lg text-sm font-bold ${scoreColor(opp.matchResult?.score || 0)}`}
                      >
                        {opp.matchResult?.score ?? '—'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{opp.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {opp.source.name} · {formatDate(opp.publishedAt)}
                        </p>
                      </div>
                      {opp.matchResult && (
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap ${recommendationColor(opp.matchResult.recommendation)}`}
                        >
                          {opp.matchResult.recommendation}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
              {recentOpportunities.length > 0 && (
                <div className="p-4 border-t">
                  <Link
                    href="/opportunities"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    View all opportunities →
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Source Status & Stats */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Source Status
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {sourceStatuses.length === 0 ? (
                <div className="p-4 text-center text-sm text-gray-400">
                  No sources configured.{' '}
                  <Link href="/sources" className="text-blue-600 hover:underline">
                    Add one →
                  </Link>
                </div>
              ) : (
                <div className="divide-y">
                  {sourceStatuses.map((source) => (
                    <div key={source.id} className="p-3 flex items-start gap-3">
                      <div
                        className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${
                          !source.enabled
                            ? 'bg-gray-300'
                            : source.errorCount > 0
                            ? 'bg-red-400'
                            : source.lastCheckedAt
                            ? 'bg-green-400'
                            : 'bg-yellow-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{source.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {source.lastCheckedAt
                            ? `Checked ${formatDate(source.lastCheckedAt)}`
                            : 'Never checked'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">This Week</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">New opportunities</span>
                  <span className="font-semibold">{weeklyTrend}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Alerts sent</span>
                  <span className="font-semibold">{sentNotifications}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">New / Unreviewed</span>
                  <span className="font-semibold text-blue-600">{newMatches}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
