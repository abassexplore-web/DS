'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, CheckCircle } from 'lucide-react'

export function SettingsForm({ settings }: { settings: Record<string, string> }) {
  const [form, setForm] = useState({
    scoring_threshold: settings.scoring_threshold || '60',
    notification_email: settings.notification_email || '',
    scan_enabled: settings.scan_enabled || 'true',
    ai_enabled: settings.ai_enabled || 'true',
    email_host: settings.email_host || '',
    email_port: settings.email_port || '587',
    email_user: settings.email_user || '',
    email_pass: settings.email_pass || '',
    email_from: settings.email_from || '',
    anthropic_api_key: settings.anthropic_api_key || '',
  })
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to save')
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving settings')
    } finally {
      setLoading(false)
    }
  }

  const field = (key: keyof typeof form, label: string, opts?: {
    type?: string
    placeholder?: string
    help?: string
    min?: string
    max?: string
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <Input
        type={opts?.type || 'text'}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        placeholder={opts?.placeholder}
        min={opts?.min}
        max={opts?.max}
      />
      {opts?.help && <p className="text-xs text-gray-400 mt-1">{opts.help}</p>}
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Scanning */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Scanning</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Enable Autonomous Scanning</p>
              <p className="text-xs text-gray-400">Run background source scans on schedule</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, scan_enabled: form.scan_enabled === 'true' ? 'false' : 'true' })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.scan_enabled === 'true' ? 'bg-blue-600' : 'bg-gray-300'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.scan_enabled === 'true' ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">AI Analysis</p>
              <p className="text-xs text-gray-400">Use Claude AI to summarize and assess each opportunity</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, ai_enabled: form.ai_enabled === 'true' ? 'false' : 'true' })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.ai_enabled === 'true' ? 'bg-blue-600' : 'bg-gray-300'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.ai_enabled === 'true' ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          {field('scoring_threshold', 'Match Score Threshold', {
            type: 'number',
            min: '0',
            max: '100',
            help: 'Opportunities scoring at or above this value trigger a notification.',
          })}
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notification Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {field('notification_email', 'Admin Email', {
            type: 'email',
            placeholder: 'admin@yourfirm.com',
            help: 'Email address to receive bid match alerts.',
          })}
        </CardContent>
      </Card>

      {/* Email SMTP */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Email (SMTP)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {field('email_host', 'SMTP Host', { placeholder: 'smtp.gmail.com' })}
            {field('email_port', 'SMTP Port', { type: 'number', placeholder: '587' })}
            {field('email_user', 'SMTP Username', { placeholder: 'user@gmail.com' })}
            {field('email_pass', 'SMTP Password', { type: 'password', placeholder: '••••••••' })}
          </div>
          {field('email_from', 'From Address', { placeholder: 'noreply@yourfirm.com' })}
        </CardContent>
      </Card>

      {/* AI */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI / Claude API</CardTitle>
        </CardHeader>
        <CardContent>
          {field('anthropic_api_key', 'Anthropic API Key', {
            type: 'password',
            placeholder: 'sk-ant-...',
            help: 'Required for AI summaries and relevance assessments. Get yours at console.anthropic.com.',
          })}
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Settings
        </Button>
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-green-600">
            <CheckCircle className="h-4 w-4" /> Saved
          </span>
        )}
      </div>
    </form>
  )
}
