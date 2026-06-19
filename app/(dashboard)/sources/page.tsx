'use client'
import { useState, useMemo } from 'react'
import { TopBar } from '@/components/layout/topbar'
import { Layers, Check, Search, Plus, Globe, Code2, Rss, Mail, Edit2, Trash2, X, RefreshCw, Link2, MapPin, Pause } from 'lucide-react'

const KIND_META = {
  portal: { label: 'Procurement portal', icon: Globe, tone: 'info' },
  api: { label: 'API feed', icon: Code2, tone: 'purple' },
  rss: { label: 'RSS feed', icon: Rss, tone: 'amber' },
  email: { label: 'Email inbox', icon: Mail, tone: 'gray' },
}

const SEED = [
  { id: 's1', name: 'CanadaBuys', kind: 'portal', jurisdiction: 'Federal · National', url: 'canadabuys.canada.ca', freq: 'Every 15 min', active: 1240, enabled: true, health: 'ok', last: '2 min ago' },
  { id: 's2', name: 'MERX', kind: 'portal', jurisdiction: 'Multi-jurisdiction', url: 'merx.com', freq: 'Every 30 min', active: 902, enabled: true, health: 'ok', last: '11 min ago' },
  { id: 's3', name: 'BC Bid', kind: 'portal', jurisdiction: 'British Columbia', url: 'bcbid.gov.bc.ca', freq: 'Hourly', active: 318, enabled: true, health: 'ok', last: '34 min ago' },
  { id: 's4', name: 'Alberta Purchasing Connection', kind: 'portal', jurisdiction: 'Alberta', url: 'vendor.purchasingconnection.ca', freq: 'Hourly', active: 274, enabled: true, health: 'warn', last: '3 hr ago' },
  { id: 's5', name: 'SEAO Québec', kind: 'api', jurisdiction: 'Québec', url: 'api.seao.ca/v2', freq: 'Every 30 min', active: 430, enabled: false, health: 'ok', last: '—' },
  { id: 's6', name: 'bids&tenders', kind: 'rss', jurisdiction: 'Municipal aggregator', url: 'bidsandtenders.ca/feed.xml', freq: 'Hourly', active: 611, enabled: true, health: 'ok', last: '52 min ago' },
  { id: 's7', name: 'Ontario Tenders Portal', kind: 'rss', jurisdiction: 'Ontario', url: 'ontariotenders.app.jaggaer.com', freq: 'Hourly', active: 388, enabled: false, health: 'ok', last: '—' },
  { id: 's8', name: 'Procurement alias inbox', kind: 'email', jurisdiction: 'Forwarded RFPs', url: 'bids@pursuitiq.com', freq: 'Realtime', active: 26, enabled: true, health: 'ok', last: '8 min ago' },
]

function StatCard({ icon: Icon, label, value, tone = 'var(--gray-900)' }: any) {
  return (
    <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 13, minWidth: 200 }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--white-500)', display: 'grid', placeItems: 'center', color: tone }}>
        <Icon size={19} strokeWidth={1.75} />
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', color: tone, lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: 12, color: 'var(--gray-600)' }}>{label}</div>
      </div>
    </div>
  )
}

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} style={{ width: 42, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', flexShrink: 0, background: on ? 'var(--success)' : 'var(--gray-300)', position: 'relative', transition: 'background .15s' }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 21 : 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left .15s', boxShadow: '0 1px 2px rgba(0,0,0,.25)' }} />
    </button>
  )
}

function IconBtn({ icon: Icon, onClick, danger }: any) {
  return (
    <button onClick={onClick} style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid var(--gray-200)', background: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer', color: danger ? 'var(--error)' : 'var(--gray-600)' }}
      onMouseEnter={e => { (e.currentTarget as any).style.background = danger ? 'var(--error-50)' : 'var(--white-500)' }}
      onMouseLeave={e => { (e.currentTarget as any).style.background = '#fff' }}>
      <Icon size={16} strokeWidth={1.75} />
    </button>
  )
}

export default function SourcesPage() {
  const [sources, setSources] = useState(SEED as any[])
  const [editing, setEditing] = useState<any>(null)
  const [confirmDel, setConfirmDel] = useState<any>(null)
  const [filter, setFilter] = useState('all')

  const stats = useMemo(() => ({
    total: sources.length,
    enabled: sources.filter(s => s.enabled).length,
    monitored: sources.filter(s => s.enabled).reduce((n: number, s: any) => n + s.active, 0),
  }), [sources])

  const shown = sources.filter((s: any) => filter === 'all' ? true : filter === 'enabled' ? s.enabled : !s.enabled)

  function toggle(id: string) { setSources(ss => ss.map((s: any) => s.id === id ? { ...s, enabled: !s.enabled } : s)) }
  function save(src: any) {
    setSources(ss => src.id && ss.some((s: any) => s.id === src.id)
      ? ss.map((s: any) => s.id === src.id ? src : s)
      : [...ss, { ...src, id: 's' + Date.now(), active: 0, health: 'ok', last: 'Pending first sync', enabled: true }])
    setEditing(null)
  }
  function remove(id: string) { setSources(ss => ss.filter((s: any) => s.id !== id)); setConfirmDel(null) }

  return (
    <>
      <TopBar title="Bid sources" sub="Manage the portals & feeds PursuitIQ monitors" />
      <div className="fade-in" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'stretch', flexWrap: 'wrap' }}>
          <StatCard icon={Layers} label="Connected sources" value={stats.total} />
          <StatCard icon={Check} label="Enabled & syncing" value={stats.enabled} tone="var(--success)" />
          <StatCard icon={Search} label="Opportunities monitored" value={stats.monitored.toLocaleString()} tone="var(--accent)" />
          <div style={{ flex: 1 }} />
          <button className="btn btn-primary" style={{ alignSelf: 'center' }} onClick={() => setEditing({})}>
            <Plus size={16} strokeWidth={1.75} /> Add bid source
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {[{k:'all',l:'All'},{k:'enabled',l:'Enabled'},{k:'disabled',l:'Disabled'}].map(f => {
            const on = filter === f.k
            const count = f.k === 'all' ? sources.length : f.k === 'enabled' ? stats.enabled : sources.length - stats.enabled
            return (
              <button key={f.k} onClick={() => setFilter(f.k)} className="badge"
                style={{ cursor: 'pointer', padding: '6px 13px', fontSize: 12.5, border: on ? '1px solid var(--accent)' : '1px solid var(--gray-200)', background: on ? 'var(--accent)' : '#fff', color: on ? '#fff' : 'var(--gray-700)' }}>
                {f.l} <span style={{ opacity: .7, marginLeft: 2 }}>{count}</span>
              </button>
            )
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {shown.map((s: any) => {
            const m = KIND_META[s.kind as keyof typeof KIND_META]
            const KindIcon = m.icon
            const dim = !s.enabled
            return (
              <div key={s.id} className="card" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 16, opacity: dim ? .62 : 1, transition: 'opacity .15s' }}>
                <div style={{ width: 44, height: 44, borderRadius: 11, flexShrink: 0, display: 'grid', placeItems: 'center', background: dim ? 'var(--white-500)' : 'var(--purple-50)', color: dim ? 'var(--gray-400)' : 'var(--accent)' }}>
                  <KindIcon size={21} strokeWidth={1.75} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{s.name}</span>
                    <span className={`badge badge-${m.tone}`}>{m.label}</span>
                    {s.enabled
                      ? <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 600, color: s.health === 'warn' ? 'var(--warning-700)' : 'var(--success-700)' }}>
                          <span style={{ width: 7, height: 7, borderRadius: '50%', background: s.health === 'warn' ? 'var(--warning)' : 'var(--success)' }} />
                          {s.health === 'warn' ? 'Sync delayed' : 'Live'}
                        </span>
                      : <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 600, color: 'var(--gray-500)' }}><Pause size={12} strokeWidth={1.75} /> Disabled</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12.5, color: 'var(--gray-600)', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><MapPin size={14} strokeWidth={1.75} />{s.jurisdiction}</span>
                    <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Link2 size={14} strokeWidth={1.75} />{s.url}</span>
                    <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><RefreshCw size={14} strokeWidth={1.75} />{s.freq}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0, paddingRight: 4 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-.02em' }}>{s.active.toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>active bids</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, borderLeft: '1px solid var(--gray-100)', paddingLeft: 14 }}>
                  <span style={{ fontSize: 11, color: 'var(--gray-500)', whiteSpace: 'nowrap', marginRight: 4 }}>Synced {s.last}</span>
                  <Toggle on={s.enabled} onChange={() => toggle(s.id)} />
                  <IconBtn icon={Edit2} onClick={() => setEditing(s)} />
                  <IconBtn icon={Trash2} onClick={() => setConfirmDel(s)} danger />
                </div>
              </div>
            )
          })}
        </div>

        {editing && (
          <div onClick={() => setEditing(null)} className="fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(20,16,40,.42)', backdropFilter: 'blur(2px)', display: 'grid', placeItems: 'center', zIndex: 60, padding: 20 }}>
            <div className="card" style={{ width: 540, maxWidth: '92vw', padding: 0, overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-100)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{editing.id ? 'Edit bid source' : 'Add bid source'}</h3>
                <button onClick={() => setEditing(null)} style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid var(--gray-200)', background: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><X size={16} strokeWidth={1.75} /></button>
              </div>
              <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[['Source name', 'name', 'e.g. CanadaBuys'], ['Jurisdiction / region', 'jurisdiction', 'e.g. Federal · National'], ['URL / endpoint', 'url', 'https://…']].map(([label, key, ph]) => (
                  <label key={key} style={{ display: 'block' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--gray-700)', marginBottom: 6 }}>{label}</div>
                    <input defaultValue={editing[key] || ''} placeholder={ph} style={{ width: '100%', height: 40, border: '1px solid var(--gray-200)', borderRadius: 8, padding: '0 13px', fontSize: 14, background: '#fff', outline: 'none' }} />
                  </label>
                ))}
              </div>
              <div style={{ padding: '16px 24px', borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={() => save(editing)}>{editing.id ? 'Save changes' : 'Add source'}</button>
              </div>
            </div>
          </div>
        )}

        {confirmDel && (
          <div onClick={() => setConfirmDel(null)} className="fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(20,16,40,.42)', backdropFilter: 'blur(2px)', display: 'grid', placeItems: 'center', zIndex: 60, padding: 20 }}>
            <div className="card" style={{ width: 420, maxWidth: '92vw', padding: 24 }} onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', gap: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--error-50)', color: 'var(--error)', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Trash2 size={20} strokeWidth={1.75} /></div>
                <div>
                  <h3 style={{ margin: '2px 0 6px', fontSize: 16, fontWeight: 700 }}>Remove "{confirmDel.name}"?</h3>
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--gray-600)', lineHeight: 1.5 }}>PursuitIQ will stop monitoring this source. Opportunities already in your pipeline are kept.</p>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
                <button className="btn btn-ghost" onClick={() => setConfirmDel(null)}>Cancel</button>
                <button className="btn btn-accent" onClick={() => remove(confirmDel.id)}><Trash2 size={15} strokeWidth={1.75} /> Remove source</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
