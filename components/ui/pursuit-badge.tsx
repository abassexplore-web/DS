import { type ReactNode } from 'react'

type Tone = 'gray' | 'purple' | 'green' | 'amber' | 'red' | 'info'

export function PBadge({ tone = 'gray', children, icon }: { tone?: Tone; children: ReactNode; icon?: ReactNode }) {
  return (
    <span className={`badge badge-${tone}`}>
      {icon}
      {children}
    </span>
  )
}

export function RecBadge({ rec, sm }: { rec: string; sm?: boolean }) {
  const map: Record<string, { tone: string; label: string }> = {
    pursue: { tone: 'green', label: 'Pursue' },
    conditions: { tone: 'amber', label: 'Pursue with conditions' },
    decline: { tone: 'red', label: 'Do not pursue' },
  }
  const m = map[rec] || map.pursue
  return (
    <span className={`badge badge-${m.tone}`} style={sm ? { fontSize: 11 } : {}}>
      {m.label}
    </span>
  )
}
