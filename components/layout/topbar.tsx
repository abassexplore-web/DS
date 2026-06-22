'use client'
import { Search, Bell, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function TopBar({ title, sub, searchable }: { title: string; sub?: string; searchable?: boolean }) {
  const router = useRouter()
  const [profileOpen, setProfileOpen] = useState(false)

  return (
    <header style={{
      height: 'var(--topbar-h)', background: '#fff', borderBottom: '1px solid var(--gray-200)',
      display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px',
      position: 'sticky', top: 0, zIndex: 15,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-.01em' }}>{title}</div>
        {sub && <div style={{ fontSize: 12.5, color: 'var(--gray-600)', marginTop: 1 }}>{sub}</div>}
      </div>

      <div style={{ position: 'relative', width: 320 }}>
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-500)', display: 'flex' }}>
          <Search size={17} strokeWidth={1.75} />
        </span>
        <input
          placeholder="Search opportunities, agencies…"
          style={{
            width: '100%', height: 38, border: '1px solid var(--gray-200)', borderRadius: 'var(--r-pill)',
            padding: '0 14px 0 36px', fontSize: 13.5, background: 'var(--white-400)', outline: 'none',
          }}
          onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
          onBlur={e => (e.target.style.borderColor = 'var(--gray-200)')}
        />
      </div>

      <button className="btn btn-ghost" style={{ position: 'relative', padding: 8 }} title="Alerts">
        <Bell size={20} strokeWidth={1.75} />
        <span style={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: '50%', background: 'var(--red)', border: '1.5px solid #fff' }} />
      </button>

      <div style={{ position: 'relative', paddingLeft: 8, borderLeft: '1px solid var(--gray-200)' }}>
        <button
          onClick={() => setProfileOpen(o => !o)}
          style={{
            display: 'flex', alignItems: 'center', gap: 9, padding: '4px 6px 4px 4px',
            border: 'none', background: profileOpen ? 'var(--white-400)' : 'transparent',
            borderRadius: 'var(--r-pill)', cursor: 'pointer', fontFamily: 'inherit',
          }}
          onMouseEnter={e => { if (!profileOpen) e.currentTarget.style.background = 'var(--white-400)' }}
          onMouseLeave={e => { if (!profileOpen) e.currentTarget.style.background = 'transparent' }}
        >
          <div style={{ position: 'relative' }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--purple-100)', color: 'var(--purple-700)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 13 }}>MR</div>
            <span style={{ position: 'absolute', bottom: -1, right: -1, width: 11, height: 11, borderRadius: '50%', background: 'var(--success)', border: '2px solid #fff' }} />
          </div>
          <div style={{ lineHeight: 1.1, whiteSpace: 'nowrap', textAlign: 'left' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gray-900)' }}>Maya Reyes</div>
            <div style={{ fontSize: 11, color: 'var(--gray-600)' }}>Bid Manager</div>
          </div>
          <ChevronDown size={16} strokeWidth={1.75} style={{ color: 'var(--gray-500)', transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s ease' }} />
        </button>

        {profileOpen && (
          <div className="fade-in" style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 200, background: '#fff', border: '1px solid var(--gray-200)', borderRadius: 14, boxShadow: '0 12px 32px rgba(15,18,30,.14)', overflow: 'hidden', zIndex: 40 }}>
            <div style={{ padding: '14px 14px 10px', borderBottom: '1px solid var(--gray-100)' }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>Maya Reyes</div>
              <div style={{ fontSize: 11, color: 'var(--gray-600)' }}>maya.reyes@pursuitiq.com</div>
            </div>
            <div style={{ padding: '6px 0' }}>
              {['Your profile', 'Account settings', 'Help & support'].map(l => (
                <button key={l} onClick={() => setProfileOpen(false)} style={{ display: 'flex', width: '100%', textAlign: 'left', padding: '9px 14px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 13, color: 'var(--gray-800)', fontFamily: 'inherit' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--white-400)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  {l}
                </button>
              ))}
            </div>
            <div style={{ height: 1, background: 'var(--gray-100)', margin: '4px 0' }} />
            <div style={{ padding: '6px 0 8px' }}>
              <button style={{ display: 'flex', width: '100%', textAlign: 'left', padding: '9px 14px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 13, color: 'var(--red)', fontFamily: 'inherit' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--white-400)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
