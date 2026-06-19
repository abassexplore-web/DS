import { TopBar } from '@/components/layout/topbar'
import { competitors, sectorPerf } from '@/lib/pursuit-data'
import { Brain, Sparkles, ArrowUp, ArrowDown } from 'lucide-react'

export default function IntelPage() {
  const maxWins = Math.max(...competitors.map(c => c.wins))
  return (
    <>
      <TopBar title="Competitive intelligence" sub="Who wins, where, and how" />
      <div className="fade-in" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="ai-surface card" style={{ padding: '18px 22px', display: 'flex', gap: 16, alignItems: 'center' }}>
          <Brain size={24} strokeWidth={1.75} style={{ color: 'var(--purple)', flexShrink: 0 }} />
          <div style={{ fontSize: 14.5, lineHeight: 1.5 }}>
            <strong>Accenture and Deloitte are gaining</strong> in federal digital — together they took 6 of the last 9 awards above $10M. On cybersecurity, the field is thin: you hold the strongest win rate (71%) with no dominant incumbent.
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 18, alignItems: 'start' }}>
          <div className="card" style={{ padding: 22 }}>
            <h3 className="section-title" style={{ marginBottom: 16 }}>Competitor leaderboard</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {competitors.map(c => (
                <div key={c.name} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 9, background: 'var(--purple-900)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{c.name.slice(0, 2)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{c.name} <span style={{ fontWeight: 400, color: 'var(--gray-500)', fontSize: 12.5 }}>· {c.sectors.join(', ')}</span></span>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{c.wins} wins</span>
                    </div>
                    <div style={{ height: 8, background: 'var(--white-500)', borderRadius: 5, overflow: 'hidden' }}>
                      <div style={{ width: `${(c.wins / maxWins) * 100}%`, height: '100%', borderRadius: 5, background: c.trend === 'up' ? 'var(--red)' : 'var(--purple-400)' }} />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 4 }}>{Math.round(c.winRate * 100)}% win rate · avg ${c.avgValue}M · {c.note}</div>
                  </div>
                  <span className={`badge badge-${c.trend === 'up' ? 'red' : c.trend === 'down' ? 'green' : 'gray'}`}>
                    {c.trend === 'up' ? 'Gaining' : c.trend === 'down' ? 'Cooling' : 'Steady'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h3 className="section-title" style={{ marginBottom: 4 }}>Where they win</h3>
            <p style={{ fontSize: 12.5, color: 'var(--gray-600)', margin: '0 0 16px' }}>Win share by sector, last 12 months</p>
            {[
              ['Federal digital', [['Accenture', 38], ['Deloitte', 24], ['You', 22], ['Other', 16]]],
              ['Cybersecurity', [['You', 41], ['IBM', 22], ['Deloitte', 19], ['Other', 18]]],
              ['Cloud & infra', [['You', 31], ['Accenture', 28], ['IBM', 23], ['Other', 18]]],
            ].map(([sector, rows]) => (
              <div key={sector as string} style={{ marginBottom: 18 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>{sector as string}</div>
                <div style={{ display: 'flex', height: 22, borderRadius: 6, overflow: 'hidden' }}>
                  {(rows as [string, number][]).map(([n, v], i) => (
                    <div key={n} title={`${n} ${v}%`} style={{ width: `${v}%`, background: n === 'You' ? 'var(--purple)' : ['var(--gray-300)', 'var(--gray-400)', 'var(--gray-200)', 'var(--white-600)'][i], display: 'grid', placeItems: 'center', fontSize: 10, fontWeight: 700, color: n === 'You' ? '#fff' : 'var(--gray-700)' }}>
                      {v >= 18 ? (n === 'You' ? 'You' : v + '%') : ''}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 22 }}>
          <h3 className="section-title" style={{ marginBottom: 16 }}>AI competitive analysis</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {[
              ['Who typically wins these?', 'On federal digital above $10M, Accenture wins ~38% — usually through incumbency and a platform partner. They are beatable on price and on service-design depth.'],
              ['What differentiators work?', 'Winning bids consistently lead with measurable past-performance outcomes and named cleared personnel. Generic methodology sections score poorly.'],
              ['What pricing wins?', 'Successful bids price 4–8% below the independent cost estimate while protecting margin through fixed-price KT and a managed-services tail.'],
            ].map(([q, a], i) => (
              <div key={i} style={{ padding: 16, background: 'var(--white-400)', borderRadius: 10, border: '1px solid var(--gray-100)' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
                  <Sparkles size={16} strokeWidth={1.75} style={{ color: 'var(--purple)', flexShrink: 0, marginTop: 2 }} />
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--purple-700)' }}>{q}</div>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--gray-700)', lineHeight: 1.5 }}>{a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
