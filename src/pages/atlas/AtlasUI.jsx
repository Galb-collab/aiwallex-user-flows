import React, { createContext, useContext, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from 'react-router-dom'
import { useCompany } from '../../context/CompanyContext'
import { PLANS } from './atlasData'
import './AtlasFlow.css'

/* ---------- Shared prototype state ---------- */

const AtlasContext = createContext(null)

export function AtlasProvider() {
  // ?setup=scale opens a flow as an onboarded Scale customer with a connected store.
  const [params] = useSearchParams()
  const scale = params.get('setup') === 'scale'
  const [state, setState] = useState(() => ({
    email: '',
    onboarded: scale,
    storeConnected: scale,
    storeName: 'flexform.myshopify.com',
    plan: scale ? 'Scale' : null, // null = Free
    credits: scale ? 186 : 15,
    allowance: scale ? 200 : 15,
    product: null,
    design: null,
  }))
  const update = (patch) => setState((s) => ({ ...s, ...patch }))
  return (
    <AtlasContext.Provider value={{ ...state, update }}>
      <div className="atlas">
        <Outlet />
      </div>
    </AtlasContext.Provider>
  )
}

export function useAtlas() {
  return useContext(AtlasContext)
}

export function useAtlasNav() {
  const navigate = useNavigate()
  const { flowPath } = useCompany()
  return (to) => navigate(flowPath(`/flow/${to}`))
}

export function atlasPath(flowPath, to) {
  return flowPath(`/flow/${to}`)
}

/* ---------- Small pieces ---------- */

export function Emblem({ style }) {
  return <span className="atlas-emblem" aria-hidden="true" style={style} />
}

export function Stars() {
  return (
    <span className="atlas-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => <span key={i}>★</span>)}
    </span>
  )
}

export function Modal({ children, onClose, wide }) {
  return (
    <div className="atlas-overlay" onClick={onClose}>
      <div className={`atlas-modal ${wide ? 'atlas-modal--wide' : ''}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

export function Switch({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`atlas-switch ${on ? 'is-on' : ''}`} onClick={() => onChange(!on)} />
  )
}

/* ---------- App shell (sidebar) ---------- */

const NAV = [
  { to: 'atlas-home', label: 'Home', icon: '⌂' },
  { to: 'atlas-pages', label: 'Pages', icon: '▤' },
  { to: 'atlas-offers', label: 'Offers', icon: '◈' },
  { to: 'atlas-projects', label: 'Projects', icon: '◫' },
  { to: 'atlas-integrations', label: 'Integrations', icon: '⇄' },
]

export function AtlasShell({ children }) {
  const { flowPath } = useCompany()
  const atlas = useAtlas()
  const go = useAtlasNav()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const used = atlas.allowance - atlas.credits

  return (
    <div className="atlas-shell">
      <aside className="atlas-sidebar">
        <Link to={atlasPath(flowPath, 'atlas-home')} className="atlas-brand"><Emblem /> Atlas</Link>
        {NAV.map((n) => (
          <NavLink key={n.to} to={atlasPath(flowPath, n.to)} className={({ isActive }) => `atlas-nav ${isActive ? 'is-active' : ''}`}>
            <span className="atlas-nav-icon">{n.icon}</span>{n.label}
          </NavLink>
        ))}
        <div className="atlas-sidebar-section">
          <NavLink to={atlasPath(flowPath, 'atlas-tutorial')} className={({ isActive }) => `atlas-nav ${isActive ? 'is-active' : ''}`}><span className="atlas-nav-icon">▷</span>Tutorial</NavLink>
          <NavLink to={atlasPath(flowPath, 'atlas-whats-new')} className={({ isActive }) => `atlas-nav ${isActive ? 'is-active' : ''}`}><span className="atlas-nav-icon">✦</span>What&apos;s new</NavLink>
          <NavLink to={atlasPath(flowPath, 'atlas-refer')} className={({ isActive }) => `atlas-nav ${isActive ? 'is-active' : ''}`}><span className="atlas-nav-icon">♡</span>Refer &amp; earn</NavLink>
          <div className="atlas-credits">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{atlas.plan ? atlas.plan : 'Free'} plan</span>
              <span>{atlas.credits} credits</span>
            </div>
            <div className="atlas-credits-bar"><div style={{ width: `${Math.max(4, (atlas.credits / atlas.allowance) * 100)}%` }} /></div>
            <span style={{ opacity: 0.7 }}>{used} of {atlas.allowance} used this month</span>
          </div>
          <button type="button" className="atlas-nav" onClick={() => setSettingsOpen(true)}>
            <span className="atlas-avatar" style={{ width: 22, height: 22, fontSize: 10 }}>{(atlas.email || 'B')[0].toUpperCase()}</span>
            Settings
          </button>
          <button type="button" className="atlas-nav" onClick={() => go('atlas-login')}><span className="atlas-nav-icon">⎋</span>Sign out</button>
        </div>
      </aside>
      <main className="atlas-main">{children}</main>
      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}

/* ---------- Plans modal ---------- */

export function PlansModal({ onClose, reason = 'Pick a plan to publish.' }) {
  const atlas = useAtlas()
  const [yearly, setYearly] = useState(false)
  const [tier, setTier] = useState(0)
  const [done, setDone] = useState(null)
  const credits = PLANS.tiers[tier]
  const price = (p) => (yearly ? p.monthly[tier] * 10 : p.monthly[tier])

  const choose = (planName) => {
    atlas.update({ plan: planName, credits: credits, allowance: credits })
    setDone(planName)
  }

  if (done) {
    return (
      <Modal onClose={onClose}>
        <h2>You&apos;re on {done}</h2>
        <p className="atlas-muted">{credits} credits a month. You can publish pages to your store now. (Prototype: no payment is taken.)</p>
        <div className="atlas-modal-actions"><button type="button" className="atlas-btn atlas-btn--primary" onClick={onClose}>Done</button></div>
      </Modal>
    )
  }

  return (
    <Modal onClose={onClose} wide>
      <h2>{reason}</h2>
      <p className="atlas-muted">Start with a 7-day trial: 130 credits after a 50¢ card hold.</p>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16, flexWrap: 'wrap' }}>
        <div className="atlas-seg" role="group" aria-label="Billing interval">
          <button type="button" className={!yearly ? 'is-active' : ''} onClick={() => setYearly(false)}>Monthly</button>
          <button type="button" className={yearly ? 'is-active' : ''} onClick={() => setYearly(true)}>Yearly · 2 months free</button>
        </div>
        <label className="atlas-muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          Credits a month
          <select className="atlas-input" style={{ height: 34, width: 110 }} value={tier} onChange={(e) => setTier(Number(e.target.value))}>
            {PLANS.tiers.map((t, i) => <option key={t} value={i}>{t}</option>)}
          </select>
        </label>
      </div>
      <div className="atlas-plans">
        <div className="atlas-card atlas-plan">
          <h3>Free</h3>
          <div className="atlas-plan-price">$0</div>
          <p className="atlas-muted">15 credits / month</p>
          <ul><li>Build and preview pages</li></ul>
          <p className="atlas-muted" style={{ fontSize: 13 }}>Not included: Publish</p>
          <button type="button" className="atlas-btn" disabled={!atlas.plan}>{atlas.plan ? 'Downgrade' : 'Current plan'}</button>
        </div>
        {['launch', 'scale'].map((id) => {
          const p = PLANS[id]
          const current = atlas.plan === p.name
          return (
            <div key={id} className={`atlas-card atlas-plan ${id === 'scale' ? 'is-featured' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3>{p.name}</h3>
                {id === 'scale' && <span className="atlas-badge">Best value</span>}
              </div>
              <div className="atlas-plan-price">${price(p)}<span className="atlas-muted" style={{ fontSize: 14 }}> / {yearly ? 'year' : 'month'}</span></div>
              <p className="atlas-muted">{p.description}</p>
              <ul>
                {id === 'scale' && <li style={{ fontWeight: 500 }}>Everything in Launch, plus</li>}
                {id === 'scale' ? (
                  <>
                    <li>Bundles &amp; cart upsells</li>
                    <li>Brand memory across pages</li>
                  </>
                ) : (
                  <>
                    <li>{credits} credits / month</li>
                    <li>Publish to Shopify</li>
                    <li>Change anything by typing</li>
                    <li>Unused credits roll over</li>
                  </>
                )}
              </ul>
              <button type="button" className={`atlas-btn ${id === 'scale' ? 'atlas-btn--primary' : ''}`} disabled={current} onClick={() => choose(p.name)}>
                {current ? 'Current plan' : `Start ${p.name}`}
              </button>
            </div>
          )
        })}
      </div>
    </Modal>
  )
}

/* ---------- Settings dialog ---------- */

const HISTORY = [
  { date: 'Today', action: 'Free monthly credits', credits: '+15' },
]

export function SettingsDialog({ onClose, initialTab = 'Profile' }) {
  const atlas = useAtlas()
  const [tab, setTab] = useState(initialTab)
  const [plansOpen, setPlansOpen] = useState(false)
  const [name, setName] = useState('')
  const [notif, setNotif] = useState({ news: true, billing: true })

  if (plansOpen) return <PlansModal onClose={() => setPlansOpen(false)} reason="Choose your plan" />

  return (
    <Modal onClose={onClose} wide>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
        <div>
          <h2>Settings</h2>
          <p className="atlas-muted">Profile, billing and credit usage.</p>
        </div>
        <button type="button" className="atlas-btn atlas-btn--ghost atlas-btn--sm" onClick={onClose} aria-label="Close">✕</button>
      </div>
      <div className="atlas-settings">
        <nav className="atlas-settings-nav" aria-label="Settings sections">
          {['Profile', 'Billing & credits', 'Usage'].map((t) => (
            <button key={t} type="button" className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>{t}</button>
          ))}
        </nav>
        <div className="atlas-settings-body">
          {tab === 'Profile' && (
            <>
              <div><label className="atlas-label" htmlFor="atlas-name">Full name</label><input id="atlas-name" className="atlas-input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div><label className="atlas-label" htmlFor="atlas-email">Email address</label><input id="atlas-email" className="atlas-input" value={atlas.email || 'you@example.com'} disabled /></div>
              <h3 style={{ fontSize: 15, marginTop: 6 }}>Preferences</h3>
              <div className="atlas-grid-2">
                <div><label className="atlas-label">Interface language</label><select className="atlas-input"><option>English</option><option>Español</option><option>Français</option></select></div>
                <div><label className="atlas-label">Time zone</label><select className="atlas-input"><option>Asia/Singapore</option><option>Europe/London</option><option>America/New_York</option></select></div>
              </div>
              <h3 style={{ fontSize: 15, marginTop: 6 }}>Email notifications</h3>
              <div className="atlas-toggle" style={{ padding: 0 }}><span>Product news &amp; updates</span><Switch label="Product news" on={notif.news} onChange={(v) => setNotif({ ...notif, news: v })} /></div>
              <div className="atlas-toggle" style={{ padding: 0 }}><span>Billing &amp; credit alerts</span><Switch label="Billing alerts" on={notif.billing} onChange={(v) => setNotif({ ...notif, billing: v })} /></div>
            </>
          )}
          {tab === 'Billing & credits' && (
            <>
              <div className="atlas-card atlas-widget">
                <p className="atlas-muted">Your plan</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                  <span className="atlas-stat">{atlas.plan || 'Free'}</span>
                  <button type="button" className="atlas-btn atlas-btn--primary atlas-btn--sm" onClick={() => setPlansOpen(true)}>{atlas.plan ? 'Manage plan' : 'Start plan now'}</button>
                </div>
              </div>
              <div className="atlas-card atlas-widget">
                <p className="atlas-muted">This period</p>
                <p style={{ marginTop: 6 }}><strong>{atlas.allowance - atlas.credits}</strong> of {atlas.allowance} credits used</p>
                <div className="atlas-credits-bar" style={{ background: 'var(--a-raised)' }}><div style={{ width: `${((atlas.allowance - atlas.credits) / atlas.allowance) * 100}%`, background: 'var(--a-navy)' }} /></div>
              </div>
              <div className="atlas-card atlas-widget">
                <p className="atlas-muted">One-time top-up</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  {PLANS.topUps.map((t) => (
                    <button key={t.credits} type="button" className="atlas-btn atlas-btn--sm" disabled={!atlas.plan} onClick={() => atlas.update({ credits: atlas.credits + t.credits })}>
                      {t.credits} credits · ${t.price}
                    </button>
                  ))}
                </div>
                {!atlas.plan && <p className="atlas-muted" style={{ fontSize: 12, marginTop: 8 }}>Credit packs need a plan.</p>}
              </div>
              <button type="button" className="atlas-btn atlas-btn--sm" style={{ alignSelf: 'flex-start' }}>Payment methods &amp; invoices · Manage billing</button>
            </>
          )}
          {tab === 'Usage' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: 15 }}>Credit activity</h3>
                <button type="button" className="atlas-btn atlas-btn--sm">Download as CSV</button>
              </div>
              <table className="atlas-table">
                <thead><tr><th>Date</th><th>Action</th><th>Credits</th></tr></thead>
                <tbody>
                  {atlas.allowance - atlas.credits > 0 && <tr><td>Today</td><td>Page build</td><td>−{atlas.allowance - atlas.credits}</td></tr>}
                  {HISTORY.map((h, i) => <tr key={i}><td>{h.date}</td><td>{h.action}</td><td>{h.credits}</td></tr>)}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </Modal>
  )
}
