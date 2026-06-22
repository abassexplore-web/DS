'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Search, Target, Layers, FileText,
  Swords, Tag, BarChart2, Settings,
  ChevronLeft, ChevronRight,
} from 'lucide-react'
import { useState } from 'react'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/discovery', label: 'Bid discovery', icon: Search },
  { href: '/qualification', label: 'Qualification', icon: Target },
  { href: '/sources', label: 'Bid sources', icon: Layers },
  { href: '/copilot', label: 'Proposal co-pilot', icon: FileText, ai: true },
  { href: '/intel', label: 'Competitive intel', icon: Swords },
  { href: '/pricing', label: 'Pricing', icon: Tag },
  { href: '/analytics', label: 'Analytics', icon: BarChart2 },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const w = collapsed ? 'var(--nav-w-collapsed)' : 'var(--nav-w)'

  return (
    <aside style={{
      width: w, background: 'var(--purple-900)', color: '#fff',
      display: 'flex', flexDirection: 'column', flexShrink: 0,
      position: 'sticky', top: 0, height: '100vh',
      transition: 'width .18s ease', zIndex: 20,
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 18px 16px', height: 'var(--topbar-h)' }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8, background: 'rgb(255,69,56)', color: '#fff',
          display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 17, flexShrink: 0,
          boxShadow: '0 2px 8px rgba(227,25,55,.4)',
        }}>P</div>
        {!collapsed && (
          <div style={{ lineHeight: 1.05 }}>
            <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-.01em' }}>PursuitIQ</div>
            <div style={{ fontSize: 10.5, color: 'var(--purple-300)', fontWeight: 600, letterSpacing: '.04em' }}>BID INTELLIGENCE</div>
          </div>
        )}
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '10px 12px', flex: 1 }}>
        {NAV.map(({ href, label, icon: Icon, ai }) => {
          const on = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link key={href} href={href} title={label} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: collapsed ? '11px 0' : '10px 12px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius: 8, textDecoration: 'none',
              background: on ? 'rgba(255,255,255,.12)' : 'transparent',
              color: on ? '#fff' : 'var(--purple-200)',
              fontSize: 14, fontWeight: on ? 700 : 600,
              position: 'relative', transition: 'background .12s',
            }}>
              {on && <span style={{ position: 'absolute', left: 0, top: 8, bottom: 8, width: 3, borderRadius: 3, background: 'var(--red)' }} />}
              <Icon size={20} strokeWidth={1.75} />
              {!collapsed && <span style={{ flex: 1 }}>{label}</span>}
              {!collapsed && ai && (
                <span className="ai-chip" style={{ background: 'rgba(158,131,245,.22)', color: '#CBC3E6', padding: '2px 7px', fontSize: 9 }}>AI</span>
              )}
            </Link>
          )
        })}
      </nav>

      <div style={{ padding: 12, borderTop: '1px solid rgba(255,255,255,.1)' }}>
        <button onClick={() => setCollapsed(c => !c)}
          style={{
            display: 'flex', alignItems: 'center', gap: 12, width: '100%',
            justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '10px 0' : '9px 12px', borderRadius: 8, border: 'none',
            background: 'transparent', color: 'var(--purple-300)', fontSize: 13, fontWeight: 600,
          }}>
          {collapsed ? <ChevronRight size={18} strokeWidth={1.75} /> : <ChevronLeft size={18} strokeWidth={1.75} />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  )
}
