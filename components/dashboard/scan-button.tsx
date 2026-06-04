'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function ScanButton() {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState('')
  const router = useRouter()

  async function handleScan() {
    setScanning(true)
    setResult('')
    try {
      const res = await fetch('/api/jobs/scan', { method: 'POST' })
      const data = await res.json()
      setResult(data.message || 'Scan complete')
      router.refresh()
    } catch {
      setResult('Scan failed')
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      {result && <span className="text-sm text-gray-500">{result}</span>}
      <Button onClick={handleScan} disabled={scanning} variant="outline" size="sm">
        <RefreshCw className={`h-4 w-4 ${scanning ? 'animate-spin' : ''}`} />
        {scanning ? 'Scanning…' : 'Scan Now'}
      </Button>
    </div>
  )
}
