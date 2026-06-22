'use client'
import Link from 'next/link'
import { TopBar } from '@/components/layout/topbar'
import { ScoreRing } from '@/components/ui/score-ring'
import { RecBadge, PBadge } from '@/components/ui/pursuit-badge'
import { opportunities, competitors, pipelineByStage, fmt, fmtDate, daysTo } from '@/lib/pursuit-data'
import { TrendingUp, Clock, Zap, Scale, Lightbulb, ArrowRight, ArrowUp, ArrowDown, Brain, Sparkles } from 'lucide-react'

export default function DashboardPage() {
  const kpis = [
    { label: 'Active opportunities', value: '56', delta: '+8', up: true, sub: 'this quarter' },
    { label: 'Pipeline value', value: '$237M', delta: '+12%', up: true, sub: 'weighted $94M' },
    { label: 'Win rate', value: '54%', delta: '+6 pts', up: true, sub: 'trailing 12 mo' },
    { label: 'Avg. contract value', value: '$7.4M', delta: '-3%', up: false, sub: 'vs. last quarter' },
  ]

  const recommended = opportunities.filter(o => o.rec === 'pursue').sort((a, b) => b.score - a.score).slice(0, 3)
  const maxStage = Math.max(...pipelineByStage.map(s => s.value))
  const closingSoon = opportunities.filter(o => daysTo(o.closes) <= 18).sort((a, b) => daysTo(a.closes) - daysTo(b.closes)).slice(0, 4)

  return (
    <>
      <TopBar title="Dashboard" sub="Your bid pipeline at a glance" />
      <div className="fade-in" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 22 }}>

        {/* AI strategy brief */}
        <section className="ai-surface card" style={{ borderRadius: 12, padding: '22px 26px', display: 'flex', gap: 22, alignItems: 'center' }}>
          <div style={{ width: 52, height: 52, borderRadius: 12, background: 'var(--purple)', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0, boxShadow: 'var(--sh-md)' }}>
            <Sparkles size={26} strokeWidth={1.75} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="ai-chip" style={{ marginBottom: 7 }}><Brain size={13} strokeWidth={1.75} /> AI strategy brief · today</div>
            <div style={{ fontSize: 16.5, fontWeight: 700, letterSpacing: '-.01em', lineHeight: 1.35 }}>
              3 high-probability pursuits worth <strong style={{ color: 'var(--purple-700)' }}>$30.1M</strong> closing in the next 21 days. The CRA cloud RFQ is your strongest fit at <strong style={{ color: 'var(--success-700)' }}>92</strong> — incumbent advantage and cleared team ready.
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <Link href="/discovery" className="btn btn-primary btn-sm">Review pursuits <ArrowRight size={16} strokeWidth={1.75} /></Link>
              <Link href="/analytics" className="btn btn-outline btn-sm">See forecast</Link>
            </div>
          </div>
        </section>

        {/* KPIs */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
          {kpis.map((k, i) => (
            <div key={k.label} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--purple-50)', color: 'var(--purple)', display: 'grid', placeItems: 'center' }}>
                  {i === 0 ? <Zap size={19} strokeWidth={1.75} /> : i === 1 ? <TrendingUp size={19} strokeWidth={1.75} /> : i === 2 ? <ArrowUp size={19} strokeWidth={1.75} /> : <Scale size={19} strokeWidth={1.75} />}
                </span>
                <span className={`badge badge-${k.up ? 'green' : 'red'}`} style={{ fontSize: 11 }}>
                  {k.up ? <ArrowUp size={11} /> : <ArrowDown size={11} />}{k.delta}
                </span>
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 14, letterSpacing: '-.02em' }}>{k.value}</div>
              <div style={{ fontSize: 13, color: 'var(--gray-900)', fontWeight: 600, marginTop: 2 }}>{k.label}</div>
              <div style={{ fontSize: 11.5, color: 'var(--gray-500)' }}>{k.sub}</div>
            </div>
          ))}
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 18, alignItems: 'start' }}>
          {/* AI recommended pursuits */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--gray-100)' }}>
              <div>
                <h3 className="section-title">AI-recommended pursuits</h3>
                <div style={{ fontSize: 12.5, color: 'var(--gray-600)', marginTop: 1 }}>Ranked by win probability × strategic value</div>
              </div>
              <Link href="/discovery" className="btn btn-ghost btn-sm">View all <ArrowRight size={15} strokeWidth={1.75} /></Link>
            </div>
            <div>
              {recommended.map((o, i) => (
                <Link key={o.id} href={`/discovery/${o.id}`}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', textDecoration: 'none',
                    borderTop: i ? '1px solid var(--gray-100)' : 'none', background: '#fff', transition: 'background .12s', color: 'inherit',
                  }}
                  onMouseEnter={(e: any) => e.currentTarget.style.background = 'var(--white-400)'}
                  onMouseLeave={(e: any) => e.currentTarget.style.background = '#fff'}>
                  <ScoreRing value={o.score} size={56} stroke={6} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                      <PBadge tone="gray">{o.type}</PBadge>
                      <PBadge tone="purple">{o.category}</PBadge>
                      <span style={{ fontSize: 12, color: 'var(--gray-500)' }}>· closes {fmtDate(o.closes)}</span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.3, marginBottom: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--gray-600)' }}>{o.agency} · {fmt(o.value)}</div>
                  </div>
                  <ArrowRight size={18} strokeWidth={1.75} style={{ color: 'var(--gray-400)', flexShrink: 0 }} />
                </Link>
              ))}
            </div>
          </div>

          {/* Pipeline funnel */}
          <div className="card" style={{ padding: 20 }}>
            <h3 className="section-title" style={{ marginBottom: 3 }}>Pipeline by stage</h3>
            <div style={{ fontSize: 12.5, color: 'var(--gray-600)', marginBottom: 18 }}>56 active · $237M total</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {pipelineByStage.map(s => (
                <div key={s.stage}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 5 }}>
                    <span style={{ fontWeight: 600 }}>{s.stage} <span style={{ color: 'var(--gray-500)', fontWeight: 400 }}>· {s.count}</span></span>
                    <span style={{ fontWeight: 700 }}>{fmt(s.value)}</span>
                  </div>
                  <div style={{ height: 9, background: 'var(--purple-50)', borderRadius: 6, overflow: 'hidden' }}>
                    <div style={{ width: `${s.value / maxStage * 100}%`, height: '100%', borderRadius: 6, background: 'linear-gradient(90deg, var(--purple-700), var(--purple-400))' }} />
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--gray-100)', display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5, color: 'var(--gray-600)' }}>
              <Lightbulb size={16} strokeWidth={1.75} style={{ color: 'var(--warning)' }} />
              <span>Conversion from Pursuing→Proposal is up 9 pts this quarter.</span>
            </div>
          </div>
        </section>

        {/* Lower row: deadlines + competitor watch */}
        <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 className="section-title">Closing soon</h3>
              <span className="badge badge-amber"><Clock size={12} strokeWidth={1.75} />Next 14 days</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {closingSoon.map(o => (
                <Link key={o.id} href={`/discovery/${o.id}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', textDecoration: 'none', color: 'inherit' }}>
                  <div style={{ width: 44, textAlign: 'center', flexShrink: 0 }}>
                    <div style={{ fontSize: 19, fontWeight: 800, color: daysTo(o.closes) <= 10 ? 'var(--red)' : 'var(--gray-900)', lineHeight: 1 }}>{daysTo(o.closes)}</div>
                    <div style={{ fontSize: 10, color: 'var(--gray-500)', fontWeight: 600 }}>DAYS</div>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--gray-600)' }}>{o.portal} · {fmt(o.value)}</div>
                  </div>
                  <RecBadge rec={o.rec} sm />
                </Link>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 className="section-title">Competitor watch</h3>
              <Link href="/intel" className="btn btn-ghost btn-sm">Details <ArrowRight size={15} strokeWidth={1.75} /></Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {competitors.slice(0, 4).map(c => (
                <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--white-500)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 12, color: 'var(--gray-700)' }}>{c.name.slice(0, 2)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--gray-600)' }}>{c.wins} wins · {Math.round(c.winRate * 100)}% rate</div>
                  </div>
                  <span className={`badge badge-${c.trend === 'up' ? 'red' : c.trend === 'down' ? 'green' : 'gray'}`}>
                    {c.trend === 'up' ? 'Gaining' : c.trend === 'down' ? 'Cooling' : 'Steady'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
