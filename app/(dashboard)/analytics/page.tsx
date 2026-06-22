import { TopBar } from '@/components/layout/topbar'
import { forecast, sectorPerf } from '@/lib/pursuit-data'
import { ArrowUp, Brain, Lightbulb } from 'lucide-react'

export default function AnalyticsPage() {
  const maxF = Math.max(...forecast.map(f => Math.max(f.actual || 0, f.predicted || 0)))
  return (
    <>
      <TopBar title="Analytics & forecasting" sub="Performance and predictive pipeline" />
      <div className="fade-in" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
          {[['Win rate', '54%', '+6 pts'], ['Proposal completion', '82%', '+4 pts'], ['Avg. pursuit cost', '$41K', '-9%'], ['ROI by win', '11.4×', '+1.2×']].map(([l, v, d]) => (
            <div key={l} className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: 12.5, color: 'var(--gray-600)' }}>{l}</div>
              <div style={{ fontSize: 26, fontWeight: 800, margin: '6px 0 2px' }}>{v}</div>
              <span className="badge badge-green" style={{ fontSize: 11 }}><ArrowUp size={11} strokeWidth={1.75} />{d}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 18, alignItems: 'start' }}>
          <div className="card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
              <h3 className="section-title">Predictive pipeline forecast</h3>
              <span className="ai-chip"><Brain size={13} strokeWidth={1.75} /> AI forecast</span>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--gray-600)', margin: '0 0 22px' }}>New pipeline value entering, $M per month — solid is actual, hatched is predicted.</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 200, paddingBottom: 24, position: 'relative' }}>
              {forecast.map(f => {
                const v = f.predicted ?? f.actual ?? 0
                const pred = f.actual == null
                return (
                  <div key={f.m} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-500)', marginBottom: 5 }}>{v}</div>
                    <div style={{ width: '100%', maxWidth: 34, height: `${(v / maxF) * 100}%`, borderRadius: '5px 5px 0 0',
                      background: pred ? 'repeating-linear-gradient(45deg, var(--purple-200), var(--purple-200) 4px, var(--purple-100) 4px, var(--purple-100) 8px)' : 'linear-gradient(180deg, var(--purple), var(--purple-700))',
                      border: pred ? '1px dashed var(--purple-400)' : 'none' }} />
                    <div style={{ fontSize: 11, color: 'var(--gray-500)', marginTop: 8, position: 'absolute', bottom: 0 }}>{f.m}</div>
                  </div>
                )
              })}
            </div>
            <div style={{ marginTop: 8, padding: '12px 14px', background: 'var(--purple-50)', borderRadius: 10, fontSize: 12.5, color: 'var(--gray-700)', display: 'flex', gap: 8, alignItems: 'center' }}>
              <Lightbulb size={16} strokeWidth={1.75} style={{ color: 'var(--warning)' }} />
              <span>Forecast shows a <strong>$44M</strong> pipeline peak in October, driven by federal fiscal-year-end procurement. Staff capture teams by August.</span>
            </div>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h3 className="section-title" style={{ marginBottom: 16 }}>Win rate by sector</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {sectorPerf.map(s => (
                <div key={s.sector}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                    <span style={{ fontWeight: 600 }}>{s.sector}</span>
                    <span style={{ fontWeight: 700 }}>{Math.round(s.winRate * 100)}%</span>
                  </div>
                  <div style={{ height: 9, background: 'var(--white-500)', borderRadius: 5, overflow: 'hidden' }}>
                    <div style={{ width: `${s.winRate * 100}%`, height: '100%', borderRadius: 5, background: s.winRate >= .55 ? 'var(--success)' : s.winRate >= .4 ? 'var(--warning)' : 'var(--red)' }} />
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--gray-100)', fontSize: 12.5, color: 'var(--gray-700)', lineHeight: 1.5 }}>
              <strong>Win/loss insight:</strong> Losses cluster in transit & assurance, where price weighting and incumbent strength work against you. AI recommends deprioritizing this sector.
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
