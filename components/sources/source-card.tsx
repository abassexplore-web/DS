'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatDateTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Globe, Rss, RefreshCw, Trash2, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react'

const typeIcon: Record<string, React.ReactNode> = {
  RSS: <Rss className="h-4 w-4" />,
  WEB_PAGE: <Globe className="h-4 w-4" />,
  PROCUREMENT_PORTAL: <Globe className="h-4 w-4" />,
  MANUAL: <Globe className="h-4 w-4" />,
}

export function SourceCard({
  source,
  opportunityCount,
}: {
  source: {
    id: string
    name: string
    url: string
    type: string
    schedule: string
    enabled: boolean
    lastCheckedAt: Date | null
    lastStatus: string | null
    errorCount: number
  }
  opportunityCount: number
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function toggleEnabled() {
    setLoading(true)
    await fetch(`/api/sources/${source.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: !source.enabled }),
    })
    router.refresh()
    setLoading(false)
  }

  async function scanNow() {
    setLoading(true)
    await fetch(`/api/sources/${source.id}/scan`, { method: 'POST' })
    router.refresh()
    setLoading(false)
  }

  async function deleteSource() {
    if (!confirm(`Delete source "${source.name}"? This cannot be undone.`)) return
    setLoading(true)
    await fetch(`/api/sources/${source.id}`, { method: 'DELETE' })
    router.refresh()
    setLoading(false)
  }

  const hasError = source.errorCount > 0

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg mt-0.5 ${source.enabled ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
              {typeIcon[source.type] || <Globe className="h-4 w-4" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">{source.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${source.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {source.enabled ? 'Active' : 'Disabled'}
                </span>
                {hasError && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                    {source.errorCount} error{source.errorCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-500 hover:underline truncate max-w-md block"
              >
                {source.url}
              </a>
              <div className="flex gap-4 mt-1 text-xs text-gray-400">
                <span>{source.type.replace('_', ' ')}</span>
                <span>Schedule: {source.schedule}</span>
                <span>{opportunityCount} opportunities</span>
                {source.lastCheckedAt && (
                  <span>Last checked: {formatDateTime(source.lastCheckedAt)}</span>
                )}
              </div>
              {source.lastStatus && (
                <p className={`text-xs mt-1 ${hasError ? 'text-red-600' : 'text-gray-400'}`}>
                  {source.lastStatus}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              size="sm"
              variant="outline"
              onClick={scanNow}
              disabled={loading || !source.enabled}
              title="Scan now"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={toggleEnabled}
              disabled={loading}
              title={source.enabled ? 'Disable' : 'Enable'}
            >
              {source.enabled ? (
                <ToggleRight className="h-4 w-4 text-green-600" />
              ) : (
                <ToggleLeft className="h-4 w-4 text-gray-400" />
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={deleteSource}
              disabled={loading}
              title="Delete"
              className="text-red-500 hover:text-red-700 hover:border-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
