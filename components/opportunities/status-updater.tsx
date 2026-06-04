'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { statusColor } from '@/lib/utils'

const STATUSES = ['NEW', 'REVIEWING', 'PURSUING', 'IGNORED', 'ARCHIVED', 'CLOSED']

export function StatusUpdater({
  opportunityId,
  currentStatus,
}: {
  opportunityId: string
  currentStatus: string
}) {
  const [status, setStatus] = useState(currentStatus)
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  async function handleChange(newStatus: string) {
    setSaving(true)
    try {
      await fetch(`/api/opportunities/${opportunityId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      setStatus(newStatus)
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      <span className="text-xs text-gray-400">Status:</span>
      <select
        value={status}
        onChange={(e) => handleChange(e.target.value)}
        disabled={saving}
        className={`h-8 rounded-full border-0 px-3 text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-400 ${statusColor(status)}`}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </div>
  )
}
