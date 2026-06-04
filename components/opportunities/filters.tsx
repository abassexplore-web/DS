'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { useCallback } from 'react'

export function OpportunityFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      router.push(`/opportunities?${params.toString()}`)
    },
    [router, searchParams]
  )

  return (
    <div className="flex flex-wrap gap-3 bg-white border rounded-xl p-4">
      <Input
        placeholder="Search opportunities…"
        className="max-w-xs"
        defaultValue={searchParams.get('search') || ''}
        onChange={(e) => update('search', e.target.value)}
      />

      <select
        className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        value={searchParams.get('recommendation') || ''}
        onChange={(e) => update('recommendation', e.target.value)}
      >
        <option value="">All Recommendations</option>
        <option value="PURSUE">Pursue</option>
        <option value="REVIEW">Review</option>
        <option value="IGNORE">Ignore</option>
      </select>

      <select
        className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        value={searchParams.get('status') || ''}
        onChange={(e) => update('status', e.target.value)}
      >
        <option value="">All Statuses</option>
        <option value="NEW">New</option>
        <option value="REVIEWING">Reviewing</option>
        <option value="PURSUING">Pursuing</option>
        <option value="IGNORED">Ignored</option>
        <option value="ARCHIVED">Archived</option>
        <option value="CLOSED">Closed</option>
      </select>

      <select
        className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        value={searchParams.get('minScore') || ''}
        onChange={(e) => update('minScore', e.target.value)}
      >
        <option value="">Any Score</option>
        <option value="70">70+ (High)</option>
        <option value="40">40+ (Medium)</option>
        <option value="1">1+ (Any match)</option>
      </select>

      <select
        className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        value={searchParams.get('sort') || ''}
        onChange={(e) => update('sort', e.target.value)}
      >
        <option value="">Sort: Newest</option>
        <option value="score">Sort: Highest Score</option>
        <option value="deadline">Sort: Deadline</option>
      </select>
    </div>
  )
}
