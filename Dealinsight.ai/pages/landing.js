import Head from 'next/head'
import { useState } from 'react'
import Link from 'next/link'

export default function Landing() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  const subscribe = async (e) => {
    e.preventDefault()
    await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) })
    setDone(true)
  }

  const s = {
    page: { maxWidth: 900, margin: '0 auto', padding: '0 24px 80px' },
    nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0 0', marginBottom: 80 },
    logo: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 19, fontWeight: 800 },
    logoIcon: { width: 34, height: 34, background: 'var(--accent)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' },
    btnPrimary: { background: 'var(--accent)', border: 'none', borderRadius: 10, padding: '10px 22px', fontSize: 13, fontWeight: 700, color: '#fff', cursor: 'pointer' },
  }

  const features = [
    { icon: '🏠', title: 'Instant ARV', desc: 'Market-adjusted after-repair value across 50+ US markets.', status: 'live' },
    { icon: '🔧', title: 'Repair estimator', desc: 'Light, moderate, or heavy classification with cost ranges.', status: 'live' },
    { icon: '🎯', title: 'MAO calculator', desc: 'Auto 70% rule — never overpay for a deal again.', status: 'live' },
    { icon: '📄', title: 'PDF reports', desc: 'One-click export to share with buyers or lenders.', status: 'live' },
    { icon: '📊', title: 'Live MLS comps', desc: 'Real sold prices via ATTOM Data API integration.', status: 'soon' },
    { icon: '💾', title: 'Deal history', desc: 'Save and track all analyzed deals across sessions.', status: 'soon' },
  ]

  const roadmap = [
    { icon: '🎯', label: 'ARV + MAO analyzer', status: 'live' },
    { icon: '📄', label: 'PDF export reports', status: 'live' },
    { icon: '📊', label: 'Real MLS comps (ATTOM)', status: 'soon' },
    { icon: '👤', label: 'User accounts + saved deals', status: 'soon' },
    { icon: '📱', label: 'Mobile app', status: 'planned' },
    { icon: '🤖', label: 'AI neighborhood scoring', status: 'planned' },
    { icon: '🔗', label: 'CRM integrations (Podio, REsimpli)', status: 'planned' },
  ]

  return (
    <>
      <Head><title>DealInsight.ai — Real Estate Deal Analyzer for Wholesalers</title></Head>
      <div style={s.page}>
        <nav style={s.nav}>
          <div style={s.logo}>
            <div style={s.logoIcon}>🎯</div>
            Deal<span style={{ color: 'var(--accent2)' }}>Sniper</span>
          </div>
          <Link href="/"><button style={s.btnPrimary}>Try it free →</button></Link>
        </nav>

        {/* HERO */}
        <div style={{ textAlign: 'center', paddingBottom: 72 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--accentbg)', border: '1px solid #6366f130', borderRadius: 20, padding: '6px 16px', fontSize: 12, fontWeight: 600, color: 'var(--accent2)', marginBottom: 28 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
            Free during beta — no credit card
          </div>
          <h1 style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.08, letterSpacing: -2, marginBottom: 20 }}>
            Analyze any deal<br /><span style={{ color: 'var(--accent2)' }}>in 10 seconds flat</span>
          </h1>
          <p style={{ fontSize: 18, color: 'var(--text2)', lineHeight: 1.6, maxWidth: 520, margin: '0 auto 36px' }}>
            Instant ARV, repair estimates, MAO calculation and deal scoring for real estate wholesalers. Stop guessing. Start closing.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 40 }}>
            <Link href="/"><button style={{ ...s.btnPrimary, padding: '15px 36px', fontSize: 15, borderRadius: 12 }}>🚀 Try it free</button></Link>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>Join <strong style={{ color: 'var(--text2)' }}>wholesalers</strong> already using DealInsight.ai</div>
        </div>

        {/* STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', marginBottom: 80 }}>
          {[['10s', 'Average analysis time'], ['70%', 'Rule baked into every calc'], ['50+', 'US markets supported']].map(([n, l]) => (
            <div key={n} style={{ background: 'var(--bg2)', padding: '28px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -1, color: 'var(--accent2)', fontFamily: 'JetBrains Mono, monospace' }}>{n}</div>
              <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>

        {/* FEATURES */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 10 }}>What you get</div>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: -.5 }}>Everything a wholesaler needs</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 80 }}>
          {features.map(f => (
            <div key={f.title} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: 24, marginBottom: 14 }}>{f.icon}</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{f.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 10 }}>{f.desc}</div>
              <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: .5, padding: '3px 8px', borderRadius: 5, textTransform: 'uppercase', background: f.status === 'live' ? 'var(--greenbg)' : 'var(--accentbg)', border: `1px solid ${f.status === 'live' ? 'var(--greenborder)' : '#6366f130'}`, color: f.status === 'live' ? 'var(--green)' : 'var(--accent2)' }}>
                {f.status === 'live' ? 'Live now' : 'Coming soon'}
              </span>
            </div>
          ))}
        </div>

        {/* ROADMAP */}
        <div style={{ marginBottom: 80 }}>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: -.5, marginBottom: 6 }}>Product roadmap</div>
          <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24 }}>Exactly what's built, what's next, and what's coming.</div>
          {roadmap.map(r => (
            <div key={r.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
              <span style={{ fontSize: 18 }}>{r.icon}</span>
              <span style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>{r.label}</span>
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: .5, padding: '3px 9px', borderRadius: 5, textTransform: 'uppercase', background: r.status === 'live' ? 'var(--greenbg)' : r.status === 'soon' ? '#1a1208' : 'var(--accentbg)', border: `1px solid ${r.status === 'live' ? 'var(--greenborder)' : r.status === 'soon' ? '#5a3a0a' : '#6366f130'}`, color: r.status === 'live' ? 'var(--green)' : r.status === 'soon' ? 'var(--gold)' : 'var(--accent2)' }}>
                {r.status === 'live' ? 'Live' : r.status === 'soon' ? 'Next up' : 'Planned'}
              </span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ background: 'var(--accentbg)', border: '1px solid #6366f130', borderRadius: 20, padding: '40px 28px', textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: -.5, marginBottom: 10 }}>Start analyzing deals today</div>
          <div style={{ fontSize: 15, color: 'var(--text2)', marginBottom: 28 }}>Free forever during beta. No credit card. No fluff.</div>
          {!done ? (
            <form onSubmit={subscribe} style={{ display: 'flex', gap: 10, maxWidth: 420, margin: '0 auto 16px', flexWrap: 'wrap' }}>
              <input type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)}
                style={{ flex: 1, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 10, padding: '13px 16px', fontSize: 14, color: 'var(--text)', outline: 'none', minWidth: 200 }} required />
              <button type="submit" style={{ ...s.btnPrimary, padding: '13px 24px', fontSize: 14, borderRadius: 10 }}>Join waitlist</button>
            </form>
          ) : (
            <div style={{ color: 'var(--green)', fontWeight: 600, marginBottom: 16 }}>✅ You're on the list!</div>
          )}
          <Link href="/"><button style={{ ...s.btnPrimary, padding: '15px 40px', fontSize: 15, borderRadius: 12 }}>🚀 Try the app free →</button></Link>
        </div>
      </div>
    </>
  )
}
