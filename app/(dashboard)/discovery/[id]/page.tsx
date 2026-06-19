'use client'
import { use, useState } from 'react'
import Link from 'next/link'
import { TopBar } from '@/components/layout/topbar'
import { ScoreRing } from '@/components/ui/score-ring'
import { RecBadge, PBadge } from '@/components/ui/pursuit-badge'
import { opportunities, fmt, fmtDate, daysTo } from '@/lib/pursuit-data'
import { ChevronLeft, Building2, Calendar, Flag, ArrowUp, ArrowDown, CheckCircle, AlertTriangle, Target, DollarSign, Swords, Star, Shield, Users, FileText, Download, ArrowRight } from 'lucide-react'

export default function OpportunityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const o = opportunities.find(x => x.id === id) || opportunities[0]
  const [decision, setDecision] = useState<string | null>(null)

  const factorRows = [
    { label: 'Win probability', value: Math.round(o.winProb * 100) + '%', icon: <Target size={18} strokeWidth={1.75} />, tone: o.winProb >= .6 ? 'green' : o.winProb >= .45 ? 'amber' : 'red' },
    { label: 'Revenue potential', value: fmt(o.value), icon: <DollarSign size={18} strokeWidth={1.75} />, tone: 'gray' },
    { label: 'Competitive difficulty', value: o.difficulty, icon: <Swords size={18} strokeWidth={1.75} />, tone: o.difficulty === 'Low' ? 'green' : o.difficulty === 'Medium' ? 'amber' : 'red' },
    { label: 'Strategic value', value: o.strategicValue, icon: <Star size={18} strokeWidth={1.75} />, tone: o.strategicValue === 'High' ? 'green' : 'amber' },
    { label: 'Security clearance', value: o.clearance, icon: <Shield size={18} strokeWidth={1.75} />, tone: 'gray' },
    { label: 'Forecast bidders', value: o.competitors + ' firms', icon: <Users size={18} strokeWidth={1.75} />, tone: 'gray' },
  ]

  const color = (tone: string) => tone === 'green' ? 'var(--success-700)' : tone === 'red' ? 'var(--red)' : tone === 'amber' ? 'var(--warning-700)' : 'var(--gray-900)'

  const closeDays = daysTo(o.closes)

  return (
    <>
      <TopBar title="Opportunity detail" sub="AI qualification & decision" />
      <div className="fade-in" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Link href="/discovery" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', marginLeft: -8, textDecoration: 'none' }}>
          <ChevronLeft size={17} strokeWidth={1.75} /> Back to discovery
        </Link>

        {/* Header card */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', gap: 9, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
            <PBadge tone="gray">{o.id}</PBadge>
            <PBadge tone="purple">{o.type}</PBadge>
            <PBadge tone="info">{o.portal}</PBadge>
            <PBadge tone="gray">{o.province}</PBadge>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.2, margin: '0 0 10px', maxWidth: 760 }}>{o.title}</h1>
          <div style={{ display: 'flex', gap: 22, fontSize: 13.5, color: 'var(--gray-700)', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Building2 size={16} strokeWidth={1.75} />{o.agency}</span>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Calendar size={16} strokeWidth={1.75} />Closes {fmtDate(o.closes)}, 2026 · <strong style={{ color: closeDays <= 10 ? 'var(--red)' : 'var(--gray-900)' }}>{closeDays} days</strong></span>
            {o.incumbent && <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Flag size={16} strokeWidth={1.75} />Incumbent: {o.incumbent}</span>}
          </div>
          <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--gray-700)', margin: '16px 0 0', maxWidth: 820 }}>{o.summary}</p>
          <div style={{ display: 'flex', gap: 7, marginTop: 14 }}>{o.tags.map(t => <PBadge key={t} tone="gray">{t}</PBadge>)}</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 18, alignItems: 'start' }}>
          {/* Left */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Qualification factors */}
            <div className="card" style={{ padding: 22 }}>
              <h3 className="section-title" style={{ marginBottom: 16 }}>Qualification factors</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {factorRows.map(f => (
                  <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'var(--white-400)', borderRadius: 10 }}>
                    <span style={{ width: 36, height: 36, borderRadius: 9, background: '#fff', border: '1px solid var(--gray-200)', color: 'var(--purple)', display: 'grid', placeItems: 'center' }}>{f.icon}</span>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--gray-600)' }}>{f.label}</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: color(f.tone) }}>{f.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI reasoning */}
            <div className="ai-surface card" style={{ padding: 22 }}>
              <div className="ai-chip" style={{ marginBottom: 12 }}>AI reasoning</div>
              <h3 className="section-title" style={{ marginBottom: 16 }}>Why this score</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {o.reasons.map((r, i) => {
                  const pos = r.w.startsWith('+')
                  return (
                    <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 14px', background: '#fff', border: '1px solid var(--gray-200)', borderRadius: 10 }}>
                      <span style={{ width: 28, height: 28, borderRadius: 7, flexShrink: 0, display: 'grid', placeItems: 'center', background: pos ? 'var(--success-50)' : 'var(--error-50)', color: pos ? 'var(--success-700)' : 'var(--red)' }}>
                        {pos ? <ArrowUp size={16} strokeWidth={1.75} /> : <ArrowDown size={16} strokeWidth={1.75} />}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>{r.t}</div>
                        <div style={{ fontSize: 12.5, color: 'var(--gray-600)' }}>{r.d}</div>
                      </div>
                      <span style={{ fontWeight: 800, fontSize: 15, color: pos ? 'var(--success-700)' : 'var(--red)' }}>{r.w}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Compliance checklist */}
            <div className="card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 className="section-title">Compliance pre-check</h3>
                <PBadge tone="green"><CheckCircle size={12} strokeWidth={1.75} />5 of 6 met</PBadge>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[
                  ['Mandatory technical criteria', true, '92% capability match against M1–M7'],
                  ['Required certifications', true, 'ISO 27001, SOC 2 Type II on file'],
                  ['Security clearance', o.clearance === 'None' || o.clearance === 'Reliability', o.clearance + ' — verify cleared staffing'],
                  ['Financial capacity', true, 'Meets bonding & insurance thresholds'],
                  ['Past-performance references', true, '3 comparable references available'],
                  ['Diversity / participation', o.id !== 'OPP-4842', o.id === 'OPP-4842' ? 'Indigenous partner required — not yet sourced' : 'No special participation requirement'],
                ].map(([label, ok, note], i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '11px 0', borderTop: i ? '1px solid var(--gray-100)' : 'none' }}>
                    {ok ? <CheckCircle size={20} strokeWidth={1.75} style={{ color: 'var(--success)', flexShrink: 0 }} /> : <AlertTriangle size={20} strokeWidth={1.75} style={{ color: 'var(--warning)', flexShrink: 0 }} />}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{label as string}</div>
                      <div style={{ fontSize: 12, color: 'var(--gray-600)' }}>{note as string}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right rail */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'sticky', top: 76 }}>
            <div className="card" style={{ padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--gray-500)', marginBottom: 14 }}>AI win score</div>
              <div style={{ display: 'grid', placeItems: 'center' }}><ScoreRing value={o.score} size={132} stroke={11} /></div>
              <div style={{ margin: '16px 0 6px', display: 'grid', placeItems: 'center' }}><RecBadge rec={o.rec} /></div>
              <p style={{ fontSize: 12.5, color: 'var(--gray-600)', lineHeight: 1.5, margin: '8px 0 0' }}>
                {o.rec === 'pursue' && 'Strong fit. Prioritize for pursuit — assign a capture lead this week.'}
                {o.rec === 'conditions' && 'Viable only if conditions are met. Resolve the flagged gaps before committing resources.'}
                {o.rec === 'decline' && 'Low expected return. Recommend declining unless strategic factors override.'}
              </p>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <h3 className="section-title" style={{ marginBottom: 4, fontSize: 15 }}>Your decision</h3>
              <p style={{ fontSize: 12.5, color: 'var(--gray-600)', margin: '0 0 14px' }}>Record a go/no-go to move this into the pipeline.</p>
              {decision ? (
                <div className="fade-in" style={{ textAlign: 'center', padding: '8px 0' }}>
                  <CheckCircle size={34} strokeWidth={1.75} style={{ color: 'var(--success)', margin: '0 auto' }} />
                  <div style={{ fontWeight: 700, marginTop: 8 }}>Decision recorded: {decision}</div>
                  {decision === 'Pursue' && (
                    <Link href="/copilot" className="btn btn-primary btn-sm" style={{ marginTop: 14 }}>Open proposal co-pilot <ArrowRight size={15} strokeWidth={1.75} /></Link>
                  )}
                  <div><button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => setDecision(null)}>Change</button></div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button className="btn btn-primary" style={{ justifyContent: 'center', backgroundColor: 'rgb(74,88,255)' }} onClick={() => setDecision('Pursue')}>Pursue this bid</button>
                  <button className="btn btn-outline" style={{ justifyContent: 'center' }} onClick={() => setDecision('Pursue with conditions')}>Pursue with conditions</button>
                  <button className="btn btn-ghost" style={{ justifyContent: 'center', color: 'var(--red)' }} onClick={() => setDecision('Declined')}>Decline</button>
                </div>
              )}
            </div>

            <div className="card" style={{ padding: 20 }}>
              <h3 className="section-title" style={{ marginBottom: 12, fontSize: 15 }}>Documents</h3>
              {['RFP package (47 pp).pdf', 'Evaluation criteria.pdf', 'Bidder Q&A — round 1.pdf'].map((d, i) => (
                <a key={d} href="#" onClick={e => e.preventDefault()} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '9px 0', borderTop: i ? '1px solid var(--gray-100)' : 'none', fontSize: 13, color: 'var(--gray-800)' }}>
                  <FileText size={17} strokeWidth={1.75} style={{ color: 'var(--red)', flexShrink: 0 }} />
                  <span style={{ flex: 1 }}>{d}</span>
                  <Download size={16} strokeWidth={1.75} style={{ color: 'var(--gray-400)' }} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
