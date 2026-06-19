'use client'
import React from 'react'
import { useState, useMemo } from 'react'
import { TopBar } from '@/components/layout/topbar'
import { ScoreRing } from '@/components/ui/score-ring'
import { RecBadge, PBadge } from '@/components/ui/pursuit-badge'
import { opportunities, fmt, daysTo } from '@/lib/pursuit-data'
import Link from 'next/link'
import { Building2, MapPin, Layers, Clock, LayoutGrid, List } from 'lucide-react'

const fLabel: React.CSSProperties = { fontSize: 11, fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--gray-500)', marginBottom: 8 }

function Chips({ items, val, set }: { items: string[]; val: string; set: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {items.map(it => {
        const on = val === it
        return (
          <button key={it} onClick={() => set(it)} className="badge"
            style={{ cursor: 'pointer', border: on ? '1px solid var(--purple)' : '1px solid var(--gray-200)', background: on ? 'var(--purple)' : '#fff', color: on ? '#fff' : 'var(--gray-700)', padding: '5px 12px', fontSize: 12.5 }}>
            {it}
          </button>
        )
      })}
    </div>
  )
}

export default function DiscoveryPage() {
  const [region, setRegion] = useState('All')
  const [type, setType] = useState('All')
  const [rec, setRec] = useState('All')
  const [sort, setSort] = useState('score')
  const [view, setView] = useState<'list' | 'grid'>('list')

  const filtered = useMemo(() => {
    let r = opportunities.filter(o => {
      if (region !== 'All' && o.region !== region) return false
      if (type !== 'All' && o.type !== type) return false
      if (rec !== 'All' && o.rec !== rec) return false
      return true
    })
    return [...r].sort((a, b) => sort === 'score' ? b.score - a.score : sort === 'value' ? b.value - a.value : daysTo(a.closes) - daysTo(b.closes))
  }, [region, type, rec, sort])

  const totalValue = filtered.reduce((s, o) => s + o.value, 0)

  return (
    <>
      <TopBar title="Bid discovery" sub="AI-monitored government opportunities" searchable />
      <div className="fade-in" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
            <div><div style={fLabel}>Region</div><Chips items={['All','Federal','Provincial','Municipal']} val={region} set={setRegion} /></div>
            <div><div style={fLabel}>Bid type</div><Chips items={['All','RFP','RFQ','RFI']} val={type} set={setType} /></div>
            <div><div style={fLabel}>AI recommendation</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {[{k:'All',l:'All'},{k:'pursue',l:'Pursue'},{k:'conditions',l:'Conditional'},{k:'decline',l:'Decline'}].map(x => {
                  const on = rec === x.k
                  return <button key={x.k} onClick={() => setRec(x.k)} className="badge"
                    style={{ cursor: 'pointer', border: on ? '1px solid var(--purple)' : '1px solid var(--gray-200)', background: on ? 'var(--purple)' : '#fff', color: on ? '#fff' : 'var(--gray-700)', padding: '5px 12px', fontSize: 12.5 }}>{x.l}</button>
                })}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 13.5, color: 'var(--gray-700)' }}>
            <strong style={{ color: 'var(--gray-900)' }}>{filtered.length}</strong> opportunities · <strong style={{ color: 'var(--gray-900)' }}>{fmt(totalValue)}</strong> total value
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 12.5, color: 'var(--gray-600)' }}>Sort</span>
            <select value={sort} onChange={e => setSort(e.target.value)}
              style={{ height: 34, border: '1px solid var(--gray-200)', borderRadius: 'var(--r-pill)', padding: '0 30px 0 14px', fontSize: 13, background: '#fff', cursor: 'pointer' }}>
              <option value="score">AI win score</option>
              <option value="value">Contract value</option>
              <option value="closes">Closing date</option>
            </select>
            <div style={{ display: 'flex', border: '1px solid var(--gray-200)', borderRadius: 'var(--r-pill)', overflow: 'hidden' }}>
              <button onClick={() => setView('list')} style={{ padding: '7px 11px', border: 'none', background: view === 'list' ? 'var(--purple-50)' : '#fff', color: view === 'list' ? 'var(--purple)' : 'var(--gray-500)', display: 'flex' }}><List size={17} strokeWidth={1.75} /></button>
              <button onClick={() => setView('grid')} style={{ padding: '7px 11px', border: 'none', background: view === 'grid' ? 'var(--purple-50)' : '#fff', color: view === 'grid' ? 'var(--purple)' : 'var(--gray-500)', display: 'flex' }}><LayoutGrid size={17} strokeWidth={1.75} /></button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ padding: 60, textAlign: 'center', color: 'var(--gray-500)' }}>No opportunities match these filters.</div>
        ) : view === 'list' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map(o => {
              const close = daysTo(o.closes)
              return (
                <Link key={o.id} href={`/discovery/${o.id}`} className="card"
                  style={{ padding: 18, display: 'flex', gap: 18, alignItems: 'center', textDecoration: 'none', color: 'inherit', transition: 'border-color .12s, box-shadow .12s' }}
                  onMouseEnter={(e: any) => { e.currentTarget.style.borderColor = 'var(--purple-300)'; e.currentTarget.style.boxShadow = 'var(--sh-md)' }}
                  onMouseLeave={(e: any) => { e.currentTarget.style.borderColor = 'var(--gray-200)'; e.currentTarget.style.boxShadow = 'var(--sh-sm)' }}>
                  <ScoreRing value={o.score} size={64} stroke={6} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 7, alignItems: 'center', marginBottom: 5, flexWrap: 'wrap' }}>
                      <PBadge tone="gray">{o.id}</PBadge>
                      <PBadge tone="purple">{o.type}</PBadge>
                      <RecBadge rec={o.rec} sm />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15.5, lineHeight: 1.3, marginBottom: 5 }}>{o.title}</div>
                    <div style={{ display: 'flex', gap: 16, fontSize: 12.5, color: 'var(--gray-600)', flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Building2 size={14} strokeWidth={1.75} />{o.agency}</span>
                      <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><MapPin size={14} strokeWidth={1.75} />{o.province}</span>
                      <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Layers size={14} strokeWidth={1.75} />{o.portal}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, borderLeft: '1px solid var(--gray-100)', paddingLeft: 18, minWidth: 130 }}>
                    <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-.02em' }}>{fmt(o.value)}</div>
                    <div style={{ fontSize: 12, color: close <= 10 ? 'var(--red)' : 'var(--gray-600)', fontWeight: 600, marginTop: 3, display: 'flex', gap: 4, alignItems: 'center', justifyContent: 'flex-end' }}>
                      <Clock size={13} strokeWidth={1.75} />{close} days left
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--gray-500)', marginTop: 2 }}>{Math.round(o.winProb * 100)}% win prob · {o.competitors} bidders</div>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {filtered.map(o => (
              <Link key={o.id} href={`/discovery/${o.id}`} className="card"
                style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12, textDecoration: 'none', color: 'inherit', transition: 'border-color .12s, box-shadow .12s' }}
                onMouseEnter={(e: any) => { e.currentTarget.style.borderColor = 'var(--purple-300)'; e.currentTarget.style.boxShadow = 'var(--sh-md)' }}
                onMouseLeave={(e: any) => { e.currentTarget.style.borderColor = 'var(--gray-200)'; e.currentTarget.style.boxShadow = 'var(--sh-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: 6 }}><PBadge tone="purple">{o.type}</PBadge><PBadge tone="gray">{o.id}</PBadge></div>
                  <ScoreRing value={o.score} size={52} stroke={5} />
                </div>
                <div style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.32, minHeight: 57 }}>{o.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--gray-600)', display: 'flex', gap: 5, alignItems: 'center' }}><Building2 size={14} strokeWidth={1.75} />{o.agency}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--gray-100)' }}>
                  <div><div style={{ fontSize: 17, fontWeight: 800 }}>{fmt(o.value)}</div><div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{daysTo(o.closes)} days left</div></div>
                  <RecBadge rec={o.rec} sm />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
