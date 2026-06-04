import { prisma } from '@/lib/prisma'
import { formatDateTime } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { Bell, CheckCircle, XCircle, Clock } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function NotificationsPage() {
  const notifications = await prisma.notification.findMany({
    include: {
      opportunity: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })

  const stats = {
    sent: notifications.filter((n) => n.status === 'SENT').length,
    failed: notifications.filter((n) => n.status === 'FAILED').length,
    pending: notifications.filter((n) => n.status === 'PENDING').length,
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Notification History</h1>
        <p className="text-sm text-gray-500 mt-1">All alerts sent for matched opportunities.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{stats.sent}</p>
              <p className="text-xs text-gray-500">Sent</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <XCircle className="h-5 w-5 text-red-400" />
            <div>
              <p className="text-2xl font-bold">{stats.failed}</p>
              <p className="text-xs text-gray-500">Failed</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-5 w-5 text-yellow-500" />
            <div>
              <p className="text-2xl font-bold">{stats.pending}</p>
              <p className="text-xs text-gray-500">Pending</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        {notifications.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Bell className="h-8 w-8 mx-auto mb-3 opacity-30" />
            <p>No notifications sent yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <tr>
                <th className="text-left px-4 py-3">Opportunity</th>
                <th className="text-left px-4 py-3">Channel</th>
                <th className="text-left px-4 py-3">Recipient</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Sent At</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {notifications.map((n) => (
                <tr key={n.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/opportunities/${n.opportunityId}`}
                      className="text-blue-600 hover:underline font-medium truncate max-w-xs block"
                    >
                      {n.opportunity.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{n.channel}</td>
                  <td className="px-4 py-3 text-gray-600 truncate max-w-[200px]">{n.recipient}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        n.status === 'SENT'
                          ? 'bg-green-100 text-green-700'
                          : n.status === 'FAILED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {n.status}
                    </span>
                    {n.error && (
                      <p className="text-xs text-red-500 mt-0.5 truncate max-w-xs" title={n.error}>
                        {n.error}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {formatDateTime(n.sentAt || n.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
