'use client'
import { useState } from 'react'
import { TopBar } from '@/components/layout/topbar'
import { Settings, Bell, Layers, Users, Check, Plus } from 'lucide-react'

function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ width: 40, height: 22, borderRadius: 999, border: 'none', cursor: 'pointer', padding: 2, background: on ? 'var(--accent)' : 'var(--gray-300)', transition: 'background .15s', flexShrink: 0 }}>
      <span style={{ display: 'block', width: 18, height: 18, borderRadius: '50%', background: '#fff', transform: on ? 'translateX(18px)' : 'translateX(0)', transition: 'transform .15s', boxShadow: 'var(--sh-sm)' }} />
    </button>
  )
}

export default function SettingsPage() {
  const [tab, setTab] = useState('workspace')
  const [alerts, setAlerts] = useState({ newOpp: true, closing: true, scoreChange: true, competitor: false, weekly: true })
  const toggleAlert = (k: keyof typeof alerts) => setAlerts(a => ({ ...a, [k]: !a[k] }))

  const tabs = [
    ['workspace', 'Workspace', Settings],
    ['alerts', 'Alerts', Bell],
    ['integrations', 'Integrations', Layers],
    ['team', 'Team & roles', Users],
  ] as const

  const integrations = [
    ['CanadaBuys', 'Government source', true], ['BC Bid', 'Government source', true],
    ['MERX', 'Government source', true], ['Alberta Purchasing Connection', 'Government source', false],
    ['Salesforce', 'CRM', true], ['Microsoft Teams', 'Collaboration', true],
    ['SharePoint', 'Documents', true], ['DocuSign', 'Documents', false],
  ]

  return (
    <>
      <TopBar title="Settings" sub="Workspace, alerts & integrations" />
      <div className="fade-in" style={{ padding: 28, display: 'grid', gridTemplateColumns: '220px 1fr', gap: 18, alignItems: 'start' }}>
        <div className="card" style={{ padding: 10, position: 'sticky', top: 76 }}>
          {tabs.map(([id, label, Icon]) => {
            const on = tab === id
            return (
              <button key={id} onClick={() => setTab(id)}
                style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '10px 12px', borderRadius: 8, border: 'none', textAlign: 'left', width: '100%', background: on ? 'var(--purple-50)' : 'transparent', color: on ? 'var(--purple-700)' : 'var(--gray-700)', fontSize: 13.5, fontWeight: on ? 700 : 600, cursor: 'pointer' }}>
                <Icon size={18} strokeWidth={1.75} /> {label}
              </button>
            )
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {tab === 'workspace' && (
            <div className="card" style={{ padding: 24 }}>
              <h3 className="section-title" style={{ marginBottom: 18 }}>Workspace profile</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                {[['Organization name', 'Northbridge Consulting Group'], ['Primary region', 'Canada — Federal & Western'], ['Default currency', 'CAD ($)'], ['Fiscal year start', 'April']].map(([l, v]) => (
                  <label key={l} style={{ display: 'block' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--gray-600)', marginBottom: 6 }}>{l}</div>
                    <input defaultValue={v} style={{ width: '100%', height: 40, border: '1px solid var(--gray-200)', borderRadius: 8, padding: '0 12px', fontSize: 14, background: '#fff' }} />
                  </label>
                ))}
              </div>
              <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>Win-score sensitivity</div>
                  <div style={{ fontSize: 12.5, color: 'var(--gray-600)' }}>How aggressively AI flags pursuits as "Pursue"</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {['Conservative', 'Balanced', 'Aggressive'].map((m, i) => (
                    <button key={m} className="badge" style={{ cursor: 'pointer', padding: '6px 12px', fontSize: 12.5, border: i === 1 ? '1px solid var(--purple)' : '1px solid var(--gray-200)', background: i === 1 ? 'var(--purple)' : '#fff', color: i === 1 ? '#fff' : 'var(--gray-700)' }}>{m}</button>
                  ))}
                </div>
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 20 }}><Check size={16} strokeWidth={1.75} /> Save changes</button>
            </div>
          )}

          {tab === 'alerts' && (
            <div className="card" style={{ padding: 24 }}>
              <h3 className="section-title" style={{ marginBottom: 4 }}>Alert preferences</h3>
              <p style={{ fontSize: 13, color: 'var(--gray-600)', margin: '0 0 18px' }}>Control which AI signals reach you, and how early.</p>
              {[
                ['newOpp' as const, 'New matching opportunity', 'AI finds a bid above your win-score threshold'],
                ['closing' as const, 'Closing-soon reminders', 'Pursuits closing within 14 days'],
                ['scoreChange' as const, 'Win-score changes', 'A pursuit\'s score shifts by more than 5 points'],
                ['competitor' as const, 'Competitor activity', 'A tracked competitor wins or bids in your sectors'],
                ['weekly' as const, 'Weekly strategy digest', 'Monday AI brief summarizing the pipeline'],
              ].map(([k, t, d], i) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 0', borderTop: i ? '1px solid var(--gray-100)' : 'none' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--gray-600)' }}>{d}</div>
                  </div>
                  <Switch on={alerts[k]} onClick={() => toggleAlert(k)} />
                </div>
              ))}
            </div>
          )}

          {tab === 'integrations' && (
            <div className="card" style={{ padding: 24 }}>
              <h3 className="section-title" style={{ marginBottom: 4 }}>Connected sources & tools</h3>
              <p style={{ fontSize: 13, color: 'var(--gray-600)', margin: '0 0 18px' }}>Government portals feed the discovery engine; business tools sync your pipeline.</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {integrations.map(([name, kind, on]) => (
                  <div key={name as string} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, border: '1px solid var(--gray-200)', borderRadius: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--white-500)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 13, color: 'var(--gray-700)' }}>{(name as string).slice(0, 2)}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name as string}</div>
                      <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{kind as string}</div>
                    </div>
                    {on ? <span className="badge badge-green"><Check size={12} strokeWidth={1.75} />Connected</span> : <button className="btn btn-outline btn-sm">Connect</button>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'team' && (
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <h3 className="section-title">Team & roles</h3>
                <button className="btn btn-primary btn-sm"><Plus size={16} strokeWidth={1.75} /> Invite member</button>
              </div>
              {[
                ['Maya Reyes', 'Bid Manager', 'Owner'],
                ['David Chen', 'Proposal Writer', 'Editor'],
                ['Priya Anand', 'Subject Matter Expert', 'Contributor'],
                ['Tom Wallace', 'Finance', 'Viewer'],
                ['Sarah Okafor', 'Executive Sponsor', 'Admin'],
              ].map(([name, title, role], i) => (
                <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderTop: i ? '1px solid var(--gray-100)' : 'none' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--purple-100)', color: 'var(--purple-700)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 13 }}>{name.split(' ').map(n => n[0]).join('')}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--gray-600)' }}>{title}</div>
                  </div>
                  <span className={`badge badge-${role === 'Owner' || role === 'Admin' ? 'purple' : 'gray'}`}>{role}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
