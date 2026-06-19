'use client'
import React, { useState } from 'react'
import { TopBar } from '@/components/layout/topbar'
import { Brain, Target, TrendingUp, Scale } from 'lucide-react'

export default function PricingPage() {
  const [price, setPrice] = useState(8.7)
  const ice = 9.1
  const cost = 6.2
  const margin = ((price - cost) / price) * 100
  const vsIce = ((price - ice) / ice) * 100
  const winProb = Math.max(8, Math.min(92, Math.round(86 - (price - 7.8) * 22)))
  const riskScore = price > 9 ? 'High' : price < 6.8 ? 'Elevated (margin)' : 'Balanced'

  return (
    <>
      <TopBar title="Pricing optimization" sub="Win-probability vs. margin modelling" />
      <div className="fade-in" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 18, alignItems: 'start' }}>
          <div className="card" style={{ padding: 24 }}>
            <h3 className="section-title" style={{ marginBottom: 4 }}>Price optimizer — CRA cloud landing zone</h3>
            <p style={{ fontSize: 13, color: 'var(--gray-600)', margin: '0 0 24px' }}>Drag to model win probability and margin against the AI-estimated competitive band.</p>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 4 }}>
              <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-.03em' }}>${price.toFixed(1)}M</span>
              <span className={`badge badge-${vsIce < 0 ? 'green' : 'amber'}`}>{vsIce >= 0 ? '+' : ''}{vsIce.toFixed(1)}% vs. estimate</span>
            </div>

            <div style={{ position: 'relative', margin: '30px 0 8px' }}>
              <div style={{ position: 'absolute', left: `${((7.4-5.5)/(11-5.5))*100}%`, width: `${((9.4-7.4)/(11-5.5))*100}%`, top: -6, height: 18, background: 'var(--success-50)', border: '1px solid var(--success-100)', borderRadius: 5 }} />
              <input type="range" min={5.5} max={11} step={0.1} value={price} onChange={e => setPrice(+e.target.value)}
                style={{ width: '100%', accentColor: 'var(--purple)', position: 'relative', zIndex: 2 }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--gray-500)', marginTop: 8 }}>
                <span>$5.5M</span>
                <span style={{ color: 'var(--success-700)', fontWeight: 600 }}>Competitive band $7.4–9.4M</span>
                <span>$11M</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginTop: 28 }}>
              {[
                ['Win probability', winProb + '%', winProb >= 60 ? 'green' : winProb >= 40 ? 'amber' : 'red', <Target size={15} strokeWidth={1.75} />],
                ['Gross margin', margin.toFixed(0) + '%', margin >= 28 ? 'green' : 'amber', <TrendingUp size={15} strokeWidth={1.75} />],
                ['Pricing risk', riskScore, riskScore === 'Balanced' ? 'green' : 'amber', <Scale size={15} strokeWidth={1.75} />],
              ].map(([l, v, tone, ic]) => (
                <div key={l as string} style={{ padding: 16, background: 'var(--white-400)', borderRadius: 10 }}>
                  <div style={{ display: 'flex', gap: 7, alignItems: 'center', fontSize: 12, color: 'var(--gray-600)', marginBottom: 8 }}>{ic as React.ReactNode}{l as string}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: (tone as string) === 'green' ? 'var(--success-700)' : (tone as string) === 'red' ? 'var(--red)' : 'var(--warning-700)' }}>{v as string}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="ai-surface card" style={{ padding: 20 }}>
              <span className="ai-chip" style={{ marginBottom: 12 }}><Brain size={13} strokeWidth={1.75} /> AI recommendation</span>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, lineHeight: 1.4 }}>Bid <span style={{ color: 'var(--purple-700)' }}>$8.4M</span> — 4% under the independent estimate.</div>
              <p style={{ fontSize: 13, color: 'var(--gray-700)', lineHeight: 1.55, margin: 0 }}>This holds a 29% margin while keeping win probability above 68%. Three of the last four CRA awards landed 3–6% below estimate.</p>
              <button className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 14 }} onClick={() => setPrice(8.4)}>Apply recommended price</button>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <h3 className="section-title" style={{ fontSize: 14, marginBottom: 14 }}>Benchmarks</h3>
              {[['Independent cost estimate', '$9.1M'], ['Industry avg (comparable)', '$8.9M'], ['Last 3 CRA awards', '$7.9M avg'], ['Your delivered cost', '$6.2M']].map(([l, v], i) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderTop: i ? '1px solid var(--gray-100)' : 'none', fontSize: 13 }}>
                  <span style={{ color: 'var(--gray-600)' }}>{l}</span><span style={{ fontWeight: 700 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
