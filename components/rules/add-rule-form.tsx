'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

const CAPABILITY_AREAS = [
  'Service Design', 'Experience Design', 'Product Design', 'UX/UI Design',
  'Content Design', 'Design Systems', 'Design Thinking', 'AI Design',
  'User Research', 'Stakeholder Engagement', 'Usability', 'Facilitation',
  'Accessibility', 'Digital Transformation', 'Change Management', 'Training',
  'Content', 'Process Improvement', 'ERP/Systems', 'Digital Services',
  'Agile/Iterative', 'Advisory', 'Other',
]

export function AddRuleForm() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ keyword: '', area: 'Service Design', weight: '1.0' })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, weight: parseFloat(form.weight) }),
      })
      if (!res.ok) throw new Error((await res.json()).error || 'Failed')
      setForm({ keyword: '', area: 'Service Design', weight: '1.0' })
      setOpen(false)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error')
    } finally {
      setLoading(false)
    }
  }

  if (!open)
    return (
      <Button onClick={() => setOpen(true)} size="sm">
        <Plus className="h-4 w-4" />
        Add Rule
      </Button>
    )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Add Capability Rule</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Keyword *</label>
            <Input
              value={form.keyword}
              onChange={(e) => setForm({ ...form, keyword: e.target.value })}
              placeholder="e.g. service design"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Capability Area</label>
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
            >
              {CAPABILITY_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Weight (0.5–3.0)</label>
            <Input
              type="number"
              min="0.1"
              max="3.0"
              step="0.1"
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: e.target.value })}
            />
          </div>
          {error && (
            <div className="col-span-3 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              {error}
            </div>
          )}
          <div className="col-span-3 flex gap-3">
            <Button type="submit" disabled={loading} size="sm">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Add Rule
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
