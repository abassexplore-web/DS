'use client'
import { useState, useEffect } from 'react'
import { TopBar } from '@/components/layout/topbar'
import { proposalSections } from '@/lib/pursuit-data'
import { RefreshCw, Copy, Sparkles, Shield, CheckCircle, AlertTriangle, Brain } from 'lucide-react'

const DRAFTS: Record<string, string> = {
  exec: "CRA's protected-B workloads demand a cloud foundation that is secure by design, cost-transparent, and operable from day one. PursuitIQ Consulting brings a cleared delivery team, an adjacent CRA hosting mandate already in flight, and a FinOps practice that has returned an average 23% run-rate reduction across three federal landing-zone programs.\n\nOur approach de-risks the transition through a phased landing-zone build, embedded knowledge transfer, and a managed-services model aligned to ITSG-33 controls. We commit to measurable outcomes: zero high-severity findings at go-live, a published cost-allocation model within 60 days, and 99.95% platform availability under the managed term.",
  approach: "Our methodology follows three concurrent workstreams — Foundation, FinOps, and Operate — sequenced to deliver protected-B readiness in the first 90 days. The Foundation stream stands up the Azure landing zone using a policy-as-code baseline mapped directly to ITSG-33 control families…",
  team: "The engagement is led by a Secret-cleared delivery principal supported by certified cloud architects, a FinOps lead, and a security authorization specialist. Key personnel resumes are mapped to mandatory criteria M3–M5…",
  experience: "Comparable engagement — Canada Revenue Agency adjacent hosting program (2024–present): established protected-B hosting for a 4,000-user workload with zero security incidents and a 19% infrastructure cost reduction in year one…",
}

const stMap: Record<string, { tone: string; l: string }> = {
  drafted: { tone: 'green', l: 'Drafted' },
  review: { tone: 'amber', l: 'In review' },
  todo: { tone: 'gray', l: 'Not started' },
}

export default function CopilotPage() {
  const [sections, setSections] = useState(proposalSections)
  const [active, setActive] = useState('exec')
  const [generating, setGenerating] = useState(false)
  const [shownText, setShownText] = useState('')

  const sec = sections.find(s => s.id === active)!
  const done = sections.filter(s => s.status !== 'todo').length

  useEffect(() => {
    setShownText(sec.status !== 'todo' ? (DRAFTS[active] || '') : '')
  }, [active])

  function generate() {
    setGenerating(true); setShownText('')
    const full = DRAFTS[active] || 'Drafting…'
    let i = 0
    const iv = setInterval(() => {
      i += 6; setShownText(full.slice(0, i))
      if (i >= full.length) {
        clearInterval(iv); setGenerating(false)
        setSections(ss => ss.map(s => s.id === active ? { ...s, status: 'drafted', words: full.split(' ').length, score: 84 } : s))
      }
    }, 12)
  }

  return (
    <>
      <TopBar title="Proposal co-pilot" sub="AI-assisted drafting & red-team review" />
      <div className="fade-in" style={{ padding: 28, display: 'grid', gridTemplateColumns: '300px 1fr 320px', gap: 18, alignItems: 'start', minHeight: 'calc(100vh - var(--topbar-h))' }}>
        {/* Section outline */}
        <div className="card" style={{ padding: 16, position: 'sticky', top: 76 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <h3 className="section-title" style={{ fontSize: 15 }}>Sections</h3>
            <span className="badge badge-purple">{done}/{sections.length}</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 14 }}>OPP-4810 · CRA cloud landing zone</div>
          <div style={{ height: 6, background: 'var(--purple-50)', borderRadius: 4, overflow: 'hidden', marginBottom: 16 }}>
            <div style={{ width: `${(done / sections.length) * 100}%`, height: '100%', background: 'var(--purple)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {sections.map(s => {
              const on = active === s.id
              return (
                <button key={s.id} onClick={() => setActive(s.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, border: 'none', textAlign: 'left', background: on ? 'var(--purple-50)' : 'transparent', cursor: 'pointer', width: '100%' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, background: s.status === 'drafted' ? 'var(--success)' : s.status === 'review' ? 'var(--warning)' : 'var(--gray-300)' }} />
                  <span style={{ flex: 1, fontSize: 13, fontWeight: on ? 700 : 600, color: on ? 'var(--purple-700)' : 'var(--gray-800)' }}>{s.title}</span>
                  {s.score && <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-500)' }}>{s.score}</span>}
                </button>
              )
            })}
          </div>
        </div>

        {/* Editor */}
        <div className="card" style={{ padding: 0, display: 'flex', flexDirection: 'column', minHeight: 600 }}>
          <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--gray-100)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 className="section-title">{sec.title}</h3>
              <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 2 }}>
                {sec.words || 0} words · <span className={`badge badge-${stMap[sec.status].tone}`}>{stMap[sec.status].l}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-outline btn-sm"><RefreshCw size={15} strokeWidth={1.75} /> Regenerate</button>
              <button className="btn btn-outline btn-sm"><Copy size={15} strokeWidth={1.75} /></button>
            </div>
          </div>
          <div style={{ flex: 1, padding: '24px 28px', overflow: 'auto' }}>
            {shownText ? (
              <div style={{ fontSize: 14.5, lineHeight: 1.7, color: 'var(--gray-800)', whiteSpace: 'pre-wrap' }}>
                {shownText}{generating && <span style={{ borderRight: '2px solid var(--purple)', marginLeft: 1 }}>&nbsp;</span>}
              </div>
            ) : (
              <div style={{ display: 'grid', placeItems: 'center', height: '100%', textAlign: 'center', minHeight: 400 }}>
                <div>
                  <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--purple-50)', color: 'var(--purple)', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}><Sparkles size={28} strokeWidth={1.75} /></div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>Draft this section with AI</div>
                  <p style={{ fontSize: 13.5, color: 'var(--gray-600)', maxWidth: 380, margin: '8px auto 18px', lineHeight: 1.55 }}>Pulls from your knowledge library — past proposals, win themes and CRA references — then tailors to the evaluation criteria.</p>
                  <button className="btn btn-primary" style={{ margin: '0 auto' }} onClick={generate} disabled={generating}>
                    <Sparkles size={17} strokeWidth={1.75} /> {generating ? 'Generating…' : 'Generate draft'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI assistant rail */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'sticky', top: 76 }}>
          <div className="ai-surface card" style={{ padding: 18 }}>
            <span className="ai-chip" style={{ marginBottom: 12 }}><Brain size={13} strokeWidth={1.75} /> Win-theme coach</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                ['Lead with incumbency', 'Emphasize the adjacent CRA hosting mandate in the first paragraph — evaluators weight proven federal delivery.'],
                ['Quantify FinOps outcomes', 'Your 23% cost-reduction stat is your strongest differentiator. Repeat it in pricing narrative.'],
                ['Address the price weighting', 'RFQ format weights price heavily — pair technical claims with a value-for-money statement.'],
              ].map(([t, d], i) => (
                <div key={i} style={{ padding: '11px 13px', background: '#fff', border: '1px solid var(--purple-200)', borderRadius: 9 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--purple-700)', marginBottom: 3 }}>{t}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--gray-700)', lineHeight: 1.45 }}>{d}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Shield size={18} strokeWidth={1.75} style={{ color: 'var(--purple)' }} />
              <h3 className="section-title" style={{ fontSize: 14 }}>AI red-team review</h3>
            </div>
            {[
              ['Missing: KT plan detail', 'warning', 'Reviewers expect explicit knowledge-transfer milestones.'],
              ['Weak evidence in §Team', 'warning', 'Two key personnel lack a mapped reference project.'],
              ['Compliance: all mandatories cited', 'ok', 'M1–M7 each referenced at least once.'],
            ].map(([t, kind, d], i) => (
              <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 0', borderTop: i ? '1px solid var(--gray-100)' : 'none' }}>
                {kind === 'ok'
                  ? <CheckCircle size={18} strokeWidth={1.75} style={{ color: 'var(--success)', flexShrink: 0, marginTop: 1 }} />
                  : <AlertTriangle size={18} strokeWidth={1.75} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 1 }} />}
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{t}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-600)', lineHeight: 1.4 }}>{d}</div>
                </div>
              </div>
            ))}
            <button className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}>Run full red-team pass</button>
          </div>
        </div>
      </div>
    </>
  )
}
