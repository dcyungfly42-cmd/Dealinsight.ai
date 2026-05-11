import { useState, useEffect } from 'react'
import Head from 'next/head'
import { supabase, isSupabaseEnabled } from '../lib/supabase'

const fmt = n => '$' + Math.round(n).toLocaleString()
const fmtP = n => Math.round(n) + '%'
const scoreColor = s => s >= 70 ? 'var(--green)' : s >= 45 ? 'var(--yellow)' : 'var(--red)'
const verdictLabel = s => s >= 70 ? '🟢 GREAT DEAL' : s >= 45 ? '🟡 RISKY DEAL' : '🔴 BAD DEAL'
const verdictText = s => s >= 70 ? 'Pull The Trigger' : s >= 45 ? 'Proceed With Caution' : 'Walk Away'

export default function Home() {
  const [address, setAddress] = useState('')
  const [deal, setDeal] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [user, setUser] = useState(null)
  const [authMode, setAuthMode] = useState(null) // 'login' | 'signup'
  const [authEmail, setAuthEmail] = useState('')
  const [authPass, setAuthPass] = useState('')
  const [authMsg, setAuthMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [subEmail, setSubEmail] = useState('')
  const [subDone, setSubDone] = useState(false)

  useEffect(() => {
    if (!isSupabaseEnabled) return
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user || null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const analyze = async () => {
    if (!address.trim()) return
    setLoading(true); setError(''); setDeal(null); setSaved(false)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: address.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Analysis failed')
      setDeal(data.deal)
      setHistory(prev => [data.deal, ...prev].slice(0, 8))
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }

  const saveDeal = async () => {
    if (!deal || !user) return
    setSaving(true)
    try {
      await fetch('/api/save-deal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deal, userId: user.id }),
      })
      setSaved(true)
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  const exportPDF = () => {
    if (!deal) return
    const w = window.open('', '_blank')
    w.document.write(`<html><head><title>DealInsight.ai — ${deal.address}</title>
    <style>body{font-family:sans-serif;max-width:700px;margin:40px auto;color:#111}
    h1{font-size:20px}table{width:100%;border-collapse:collapse;margin:16px 0}
    td,th{padding:10px;border:1px solid #ddd;font-size:13px}th{background:#f5f5f5;text-align:left}
    .score{font-size:48px;font-weight:800}</style></head><body>
    <h1>🎯 DealInsight.ai — Deal Report</h1>
    <p style="color:#888;font-size:12px">${new Date().toLocaleDateString()}</p>
    <div class="score">${deal.score}/100</div>
    <p><b>${verdictLabel(deal.score)}</b></p>
    <table>
      <tr><th colspan="2">📍 ${deal.address}</th></tr>
      <tr><td>ARV</td><td><b>${fmt(deal.arv)}</b></td></tr>
      <tr><td>Repair Cost</td><td>${fmt(deal.repairCost)} (${deal.repairLevel})</td></tr>
      <tr><td>MAO</td><td><b>${deal.mao > 0 ? fmt(deal.mao) : 'Negative'}</b></td></tr>
      <tr><td>Est. Profit</td><td><b>${fmt(deal.profit)} (${fmtP(deal.profitMargin)} margin)</b></td></tr>
      <tr><td>ROI</td><td>${fmtP(deal.roi)}</td></tr>
      <tr><td>Size</td><td>${deal.sqft.toLocaleString()} sqft · ${deal.beds}bd/${deal.baths}ba</td></tr>
      <tr><td>Market Trend</td><td>${deal.market?.trend}</td></tr>
    </table>
    <p><b>Analysis:</b> ${deal.notes}</p>
    <p style="color:#aaa;font-size:11px;margin-top:40px">DealInsight.ai — educational purposes only. Verify with licensed professionals.</p>
    <script>setTimeout(()=>window.print(),400)<\/script>
    </body></html>`)
    w.document.close()
  }

  const handleAuth = async (e) => {
    e.preventDefault(); setAuthMsg('')
    if (!isSupabaseEnabled) { setAuthMsg('Auth not configured yet.'); return }
    try {
      if (authMode === 'signup') {
        const { error } = await supabase.auth.signUp({ email: authEmail, password: authPass })
        if (error) throw error
        setAuthMsg('Check your email to confirm signup!')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPass })
        if (error) throw error
        setAuthMode(null)
      }
    } catch (e) { setAuthMsg(e.message) }
  }

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (!subEmail) return
    await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: subEmail }),
    })
    setSubDone(true)
  }

  const s = {
    wrap: { maxWidth: 960, margin: '0 auto', padding: '0 20px 80px' },
    nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0 32px', borderBottom: '1px solid var(--border)', marginBottom: 36 },
    logo: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, fontWeight: 800 },
    logoIcon: { width: 36, height: 36, background: 'var(--accent)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 },
    navRight: { display: 'flex', alignItems: 'center', gap: 10 },
    btnGhost: { background: 'transparent', border: '1px solid var(--border3)', borderRadius: 9, padding: '8px 16px', fontSize: 13, fontWeight: 600, color: 'var(--text2)' },
    btnPrimary: { background: 'var(--accent)', border: 'none', borderRadius: 9, padding: '8px 18px', fontSize: 13, fontWeight: 700, color: '#fff' },
    searchRow: { display: 'flex', gap: 12, marginBottom: 32 },
    input: { flex: 1, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 12, padding: '15px 20px', fontSize: 15, color: 'var(--text)', outline: 'none' },
    analyzeBtn: { background: loading ? 'var(--bg4)' : 'var(--accent)', border: 'none', borderRadius: 12, padding: '15px 28px', fontSize: 14, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', opacity: loading ? 0.7 : 1 },
    hero: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 20, padding: '28px 28px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' },
    metricsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 18 },
    metricCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 18px', position: 'relative', overflow: 'hidden' },
    formula: { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 12, padding: '13px 18px', marginBottom: 18, fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: 'var(--text2)', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
    detGrid: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '18px 20px', marginBottom: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 },
    compsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginBottom: 18 },
    compCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 },
    sectionLabel: { fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 10 },
    sectionTitle: { fontSize: 16, fontWeight: 700, marginBottom: 14 },
    tag: (c) => ({ display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: .5, padding: '3px 8px', borderRadius: 5, textTransform: 'uppercase', background: c === 'green' ? 'var(--greenbg)' : c === 'yellow' ? 'var(--yellowbg)' : 'var(--accentbg)', border: `1px solid ${c === 'green' ? 'var(--greenborder)' : c === 'yellow' ? 'var(--yellowborder)' : '#6366f130'}`, color: c === 'green' ? 'var(--green)' : c === 'yellow' ? 'var(--yellow)' : 'var(--accent2)' }),
    actionRow: { display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 },
    smallBtn: { background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 9, padding: '9px 16px', fontSize: 12, fontWeight: 600, color: 'var(--text2)' },
    histItem: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', marginBottom: 8 },
    modal: { position: 'fixed', inset: 0, background: '#000000cc', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
    modalBox: { background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 16, padding: 28, width: '100%', maxWidth: 380, margin: '0 20px' },
    modalInput: { width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 9, padding: '11px 14px', fontSize: 14, color: 'var(--text)', outline: 'none', marginBottom: 10 },
  }

  const ScoreRing = ({ score }) => {
    const c = 2 * Math.PI * 52
    const dash = (score / 100) * c
    const color = scoreColor(score)
    return (
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border2)" strokeWidth="7" />
          <circle cx="60" cy="60" r="52" fill="none" stroke={color} strokeWidth="7"
            strokeDasharray={`${dash.toFixed(1)} ${c.toFixed(1)}`} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color, lineHeight: 1 }}>{score}</div>
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text3)', marginTop: 2 }}>Score</div>
        </div>
      </div>
    )
  }

  const MetricCard = ({ icon, label, value, sub, color, accent }) => (
    <div style={s.metricCard}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: accent, borderRadius: '3px 3px 0 0' }} />
      <div style={{ fontSize: 18, marginBottom: 10 }}>{icon}</div>
      <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: -1, fontFamily: 'JetBrains Mono, monospace', color, marginBottom: 3 }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{sub}</div>
    </div>
  )

  return (
    <>
      <Head><title>DealInsight.ai — Real Estate Deal Analyzer</title></Head>

      {/* AUTH MODAL */}
      {authMode && (
        <div style={s.modal} onClick={() => setAuthMode(null)}>
          <div style={s.modalBox} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 6 }}>{authMode === 'signup' ? 'Create account' : 'Sign in'}</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 20 }}>Save deals across sessions</div>
            <form onSubmit={handleAuth}>
              <input style={s.modalInput} type="email" placeholder="Email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} required />
              <input style={s.modalInput} type="password" placeholder="Password" value={authPass} onChange={e => setAuthPass(e.target.value)} required />
              {authMsg && <div style={{ fontSize: 12, color: authMsg.includes('Check') ? 'var(--green)' : 'var(--red)', marginBottom: 10 }}>{authMsg}</div>}
              <button type="submit" style={{ ...s.btnPrimary, width: '100%', padding: '12px', fontSize: 14, borderRadius: 9, marginBottom: 10 }}>
                {authMode === 'signup' ? 'Create account' : 'Sign in'}
              </button>
            </form>
            <button style={{ ...s.btnGhost, width: '100%', padding: 10, fontSize: 12 }} onClick={() => setAuthMode(authMode === 'signup' ? 'login' : 'signup')}>
              {authMode === 'signup' ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      )}

      <div style={s.wrap}>
        {/* NAV */}
        <nav style={s.nav}>
          <div style={s.logo}>
            <div style={s.logoIcon}>🎯</div>
            Deal<span style={{ color: 'var(--accent2)' }}>Sniper</span>
          </div>
          <div style={s.navRight}>
            {isSupabaseEnabled && !user && <>
              <button style={s.btnGhost} onClick={() => setAuthMode('login')}>Sign in</button>
              <button style={s.btnPrimary} onClick={() => setAuthMode('signup')}>Sign up free</button>
            </>}
            {user && <div style={{ fontSize: 13, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>{user.email}</span>
              <button style={s.btnGhost} onClick={() => supabase.auth.signOut()}>Sign out</button>
            </div>}
          </div>
        </nav>

        {/* SEARCH */}
        <div style={{ marginBottom: 6 }}>
          <div style={s.sectionLabel}>Analyze a property</div>
        </div>
        <div style={s.searchRow}>
          <input
            style={s.input}
            type="text"
            placeholder="e.g. 456 Pecan St, Houston, TX 77002"
            value={address}
            onChange={e => setAddress(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && analyze()}
          />
          <button style={s.analyzeBtn} onClick={analyze} disabled={loading}>
            {loading ? '⏳ Analyzing...' : '⚡ Analyze Deal'}
          </button>
        </div>

        {error && (
          <div style={{ background: 'var(--redbg)', border: '1px solid var(--redborder)', borderRadius: 12, padding: '14px 18px', color: 'var(--red)', fontSize: 13, marginBottom: 20 }}>
            ⚠️ {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {!deal && !loading && !error && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 48, opacity: .2, marginBottom: 16 }}>🎯</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Ready to snipe deals</div>
            <div style={{ fontSize: 14, color: 'var(--text3)', maxWidth: 340, margin: '0 auto 24px', lineHeight: 1.6 }}>Enter any US address to get instant ARV, repair cost, MAO, and a deal score.</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              {['456 Pecan St, Houston, TX 77002', '123 Oak St, Atlanta, GA 30301', '789 Palm Dr, Miami, FL 33101'].map(a => (
                <button key={a} style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '7px 12px', fontSize: 12, color: 'var(--text2)' }}
                  onClick={() => { setAddress(a); }}>
                  {a}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* DEAL RESULTS */}
        {deal && (
          <>
            {/* Hero */}
            <div style={s.hero}>
              <ScoreRing score={deal.score} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'JetBrains Mono, monospace', marginBottom: 8 }}>📍 {deal.address}</div>
                <div style={{ ...s.tag(deal.score >= 70 ? 'green' : deal.score >= 45 ? 'yellow' : 'red'), marginBottom: 10 }}>{verdictLabel(deal.score)}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: scoreColor(deal.score), marginBottom: 6 }}>{verdictText(deal.score)}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{deal.notes}</div>
              </div>
            </div>

            {/* Metrics */}
            <div style={s.metricsGrid}>
              <MetricCard icon="🏠" label="After Repair Value" value={fmt(deal.arv)} sub={`${deal.sqft.toLocaleString()} sqft · ${deal.beds}bd/${deal.baths}ba`} color="var(--accent2)" accent="var(--accent)" />
              <MetricCard icon="🔧" label="Repair Cost" value={fmt(deal.repairCost)} sub={deal.repairLevel + ' — ' + deal.repairDesc} color="var(--yellow)" accent="var(--yellow)" />
              <MetricCard icon="🎯" label="Max Allowable Offer" value={deal.mao > 0 ? fmt(deal.mao) : 'Negative'} sub="ARV × 70% − Repairs" color={deal.mao > 0 ? 'var(--green)' : 'var(--red)'} accent="var(--green)" />
              <MetricCard icon="💰" label="Est. Profit" value={fmt(deal.profit)} sub={`${fmtP(deal.profitMargin)} margin · ${fmtP(deal.roi)} ROI`} color={deal.profitMargin >= 20 ? 'var(--green)' : deal.profitMargin >= 10 ? 'var(--yellow)' : 'var(--red)'} accent="var(--gold)" />
            </div>

            {/* Formula */}
            <div style={s.formula}>
              <span>MAO =</span>
              <span style={{ color: 'var(--text3)' }}>(</span>
              <span style={{ color: 'var(--text)' }}>{fmt(deal.arv)}</span>
              <span style={{ color: 'var(--text3)' }}>×</span>
              <span style={{ color: 'var(--text)' }}>0.70</span>
              <span style={{ color: 'var(--text3)' }}>)</span>
              <span style={{ color: 'var(--text3)' }}>−</span>
              <span style={{ color: 'var(--text)' }}>{fmt(deal.repairCost)}</span>
              <span style={{ color: 'var(--text3)' }}>=</span>
              <span style={{ color: deal.mao > 0 ? 'var(--green)' : 'var(--red)', fontWeight: 700 }}>{deal.mao > 0 ? fmt(deal.mao) : 'Negative — skip this deal'}</span>
            </div>

            {/* Details */}
            <div style={s.sectionTitle}>Property Details</div>
            <div style={s.detGrid}>
              {[
                ['Market', deal.market?.grade + '-rated market'],
                ['Trend', deal.market?.trend],
                ['Est. Year Built', `~${new Date().getFullYear() - deal.age}`],
                ['Price / sqft', `$${Math.round(deal.arv / deal.sqft)}/sqft`],
                ['Repair Level', deal.repairLevel + ' rehab'],
                ['State', deal.state],
              ].map(([l, v]) => (
                <div key={l}>
                  <div style={{ fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 4 }}>{l}</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{v}</div>
                </div>
              ))}
            </div>

            {/* Comps */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={s.sectionTitle}>Comparable Sales</div>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>{deal.compsSource === 'ATTOM MLS' ? '✅ Live MLS data' : '⚡ Estimated'}</div>
            </div>
            <div style={s.compsGrid}>
              {deal.comps.map((c, i) => (
                <div key={i} style={s.compCard}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{c.addr}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8 }}>{c.dist} mi away</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <div style={{ fontSize: 17, fontWeight: 800, fontFamily: 'JetBrains Mono, monospace' }}>{fmt(c.price)}</div>
                    <div style={{ fontSize: 10, padding: '2px 7px', borderRadius: 5, background: 'var(--bg4)', color: 'var(--text3)', border: '1px solid var(--border)' }}>{c.beds}bd</div>
                    {c.sqft > 0 && <div style={{ fontSize: 10, padding: '2px 7px', borderRadius: 5, background: 'var(--bg4)', color: 'var(--text3)', border: '1px solid var(--border)' }}>{c.sqft.toLocaleString()} sqft</div>}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={s.actionRow}>
              {user && !saved && <button style={s.smallBtn} onClick={saveDeal} disabled={saving}>{saving ? 'Saving...' : '💾 Save Deal'}</button>}
              {saved && <span style={{ fontSize: 12, color: 'var(--green)', padding: '9px 0' }}>✅ Deal saved</span>}
              <button style={s.smallBtn} onClick={exportPDF}>📄 Export PDF</button>
            </div>
          </>
        )}

        {/* HISTORY */}
        {history.length > 0 && (
          <div style={{ marginTop: 48, borderTop: '1px solid var(--border)', paddingTop: 28 }}>
            <div style={s.sectionLabel}>Recent searches</div>
            {history.map((h, i) => (
              <div key={i} style={s.histItem} onClick={() => { setAddress(h.address); setDeal(h); setSaved(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{h.address}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>MAO: {h.mao > 0 ? fmt(h.mao) : 'Negative'} · Profit: {fmt(h.profit)}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: scoreColor(h.score) }} />
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, fontWeight: 700, color: scoreColor(h.score) }}>{h.score}/100</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* EMAIL CAPTURE */}
        <div style={{ marginTop: 60, background: 'var(--accentbg)', border: '1px solid #6366f130', borderRadius: 20, padding: '32px 28px', textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -.5, marginBottom: 8 }}>Get notified when real MLS comps go live</div>
          <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24 }}>We're integrating ATTOM real data. Be first to know.</div>
          {!subDone ? (
            <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: 10, maxWidth: 440, margin: '0 auto', flexWrap: 'wrap' }}>
              <input type="email" placeholder="your@email.com" value={subEmail} onChange={e => setSubEmail(e.target.value)}
                style={{ flex: 1, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: 'var(--text)', outline: 'none', minWidth: 200 }} required />
              <button type="submit" style={{ ...s.btnPrimary, padding: '12px 24px', fontSize: 14, borderRadius: 10 }}>Notify me 🚀</button>
            </form>
          ) : (
            <div style={{ color: 'var(--green)', fontWeight: 600 }}>✅ You're on the list! We'll email you.</div>
          )}
        </div>
      </div>
    </>
  )
}
