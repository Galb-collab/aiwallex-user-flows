import React, { useState } from 'react'
import { AtlasShell, useAtlas, useAtlasNav, Modal, PlansModal } from './AtlasUI'
import { CREDIT_COSTS, PROJECTS, STARTERS } from './atlasData'

const TYPES = ['Full store', 'Product page', 'Pre-sell page', 'Bundle', 'Cart upsell']
const RANGES = ['Last 7 days', 'Last 30 days', 'Last 90 days', 'Last 12 months']
const MILESTONES = [
  { label: 'Build your first page', done: true },
  { label: 'Publish a page', done: false },
  { label: 'First sale through Atlas', done: false },
  { label: '$1k revenue', done: false },
]
const LEADERS = [
  { rank: 1, revenue: '$184,210' },
  { rank: 2, revenue: '$121,930' },
  { rank: 3, revenue: '$98,404' },
  { rank: 4, revenue: '$61,775' },
]

export function AtlasHome() {
  const atlas = useAtlas()
  const go = useAtlasNav()
  const [prompt, setPrompt] = useState('')
  const [type, setType] = useState('Full store')
  const [project, setProject] = useState('')
  const [modal, setModal] = useState(null) // 'link' | 'audience' | 'plans'
  const [range, setRange] = useState(RANGES[1])
  const [link, setLink] = useState('')
  const [persona, setPersona] = useState('Let Atlas choose')

  const cost = CREDIT_COSTS[type]
  const isOffer = type === 'Bundle' || type === 'Cart upsell'

  const start = () => {
    if (isOffer) return go(type === 'Bundle' ? 'atlas-bundles/new' : 'atlas-cart-upsell-editor')
    if (atlas.credits < cost) return setModal('plans')
    atlas.update({ credits: atlas.credits - cost })
    go(`atlas-builder?type=${encodeURIComponent(type)}&new=1`)
  }

  return (
    <AtlasShell>
      <div className="atlas-page">
        <div className="atlas-hero">
          <h1>What do you want to build?</h1>
          <p className="atlas-muted">Build a store from a product on Amazon, AliExpress or Etsy.</p>
        </div>

        <div className="atlas-composer">
          <textarea aria-label="Describe what you want to build" placeholder="Describe what you want to build" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          <div className="atlas-composer-bar">
            {TYPES.map((t) => (
              <button key={t} type="button" className={`atlas-pill ${type === t ? 'is-active' : ''}`} onClick={() => setType(t)}>{t}</button>
            ))}
          </div>
          <div className="atlas-composer-bar" style={{ marginTop: 8 }}>
            <button type="button" className="atlas-pill" onClick={() => setModal('link')}>🔗 {atlas.product ? atlas.product : 'Paste a link'}</button>
            <button type="button" className="atlas-pill" onClick={() => setModal('audience')}>👥 {persona === 'Let Atlas choose' ? 'Audience & angle' : persona}</button>
            <select className="atlas-pill" aria-label="Project" value={project} onChange={(e) => setProject(e.target.value)}>
              <option value="">No project</option>
              {PROJECTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select className="atlas-pill" aria-label="Store language" defaultValue="English">
              {['English', 'Spanish', 'French', 'German'].map((l) => <option key={l}>{l}</option>)}
            </select>
            <span className="atlas-muted" style={{ marginLeft: 'auto', fontSize: 12 }}>{isOffer ? 'Free' : `${cost} credit${cost > 1 ? 's' : ''}`}</span>
            <button type="button" className="atlas-send" aria-label="Build" onClick={start}>↑</button>
          </div>
        </div>
        <div className="atlas-starters">
          {STARTERS.map((s) => <button key={s} type="button" className="atlas-chip" onClick={() => setPrompt(s)}>{s}</button>)}
        </div>

        {!atlas.storeConnected && (
          <div className="atlas-card atlas-widget" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <span style={{ fontSize: 28 }}>🛍</span>
            <div style={{ flex: 1 }}><strong>No store connected</strong><p className="atlas-muted">Connect your Shopify store to build with your own products.</p></div>
            <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => go('atlas-integrations')}>Connect store</button>
          </div>
        )}
        {!atlas.plan && (
          <div className="atlas-card atlas-widget" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <span style={{ fontSize: 28 }}>🚀</span>
            <div style={{ flex: 1 }}><strong>Pick a plan to publish to your store</strong><p className="atlas-muted">Free includes building and previewing pages.</p></div>
            <button type="button" className="atlas-btn atlas-btn--primary atlas-btn--sm" onClick={() => setModal('plans')}>See plans</button>
          </div>
        )}

        <div className="atlas-grid-3">
          <div className="atlas-card atlas-widget">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Revenue</h3>
              <select className="atlas-pill" aria-label="Range" value={range} onChange={(e) => setRange(e.target.value)}>{RANGES.map((r) => <option key={r}>{r}</option>)}</select>
            </div>
            {atlas.storeConnected ? (
              <>
                <div className="atlas-stat" style={{ marginTop: 12 }}>$4,218</div>
                <p className="atlas-muted">+12% vs previous period</p>
                <div className="atlas-spark">{[30, 42, 38, 55, 48, 62, 70, 58, 74, 80].map((h, i) => <div key={i} style={{ height: `${h}%` }} />)}</div>
              </>
            ) : (
              <p className="atlas-muted" style={{ marginTop: 14 }}>Connect your store to see your revenue</p>
            )}
          </div>
          <div className="atlas-card atlas-widget">
            <h3>Merchant leaderboard</h3>
            <p className="atlas-muted" style={{ fontSize: 12, marginBottom: 8 }}>This month’s merchants by revenue through Atlas. Names are hidden.</p>
            {LEADERS.map((l) => (
              <div key={l.rank} className="atlas-row"><span className="atlas-badge">#{l.rank}</span><span style={{ flex: 1 }}>Merchant</span><strong>{l.revenue}</strong></div>
            ))}
            <p className="atlas-muted" style={{ fontSize: 12, marginTop: 8 }}>{atlas.storeConnected ? 'Your rank: #812' : 'Connect your store to see your rank'}</p>
          </div>
          <div className="atlas-card atlas-widget">
            <h3>Merchant achievements</h3>
            <p className="atlas-muted" style={{ fontSize: 12 }}>Your next accomplishment</p>
            <p style={{ margin: '4px 0 10px' }}><strong>{MILESTONES.find((m) => !m.done).label}</strong></p>
            {MILESTONES.map((m) => (
              <div key={m.label} className="atlas-row"><span>{m.done ? '✅' : '○'}</span><span style={{ flex: 1 }}>{m.label}</span><span className="atlas-muted" style={{ fontSize: 12 }}>{m.done ? 'Achieved' : 'Not yet'}</span></div>
            ))}
          </div>
        </div>
      </div>

      {modal === 'link' && (
        <Modal onClose={() => setModal(null)}>
          <h2>Supplier product link</h2>
          <p className="atlas-muted">Works with Amazon, AliExpress and Shopify.</p>
          <input className="atlas-input" style={{ marginTop: 14 }} placeholder="https://aliexpress.com/item/..." value={link} onChange={(e) => setLink(e.target.value)} />
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => setModal(null)}>Cancel</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => { if (link.trim()) atlas.update({ product: 'Imported product' }); setModal(null) }}>Import</button>
          </div>
        </Modal>
      )}
      {modal === 'audience' && (
        <Modal onClose={() => setModal(null)}>
          <h2>Audience &amp; angle</h2>
          <p className="atlas-muted">Pick who the page speaks to, or let Atlas choose.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
            {['Let Atlas choose', ...PROJECTS[0].personas.map((p) => p.name)].map((p) => (
              <button key={p} type="button" className={`atlas-option ${persona === p ? 'is-selected' : ''}`} style={{ marginBottom: 0, borderColor: persona === p ? 'var(--a-navy)' : undefined }} onClick={() => { setPersona(p); setModal(null) }}>
                <span className="atlas-option-title" style={{ fontSize: 14 }}>{p}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {modal === 'plans' && <PlansModal onClose={() => setModal(null)} reason={atlas.credits < cost ? 'You’re out of credits' : 'Pick a plan to publish.'} />}
    </AtlasShell>
  )
}
