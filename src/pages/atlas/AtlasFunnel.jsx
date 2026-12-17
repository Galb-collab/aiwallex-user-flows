import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAtlas, useAtlasNav, Emblem, Stars, Modal } from './AtlasUI'
import { DESIGNS, PRODUCT_IDEAS } from './atlasData'

function FunnelFrame({ step, onBack, children }) {
  const atlas = useAtlas()
  return (
    <div className="atlas-funnel">
      <div className="atlas-rail">
        <Emblem />
        <span className="atlas-avatar">{(atlas.email || 'B')[0].toUpperCase()}</span>
      </div>
      <div className="atlas-funnel-canvas">
        <div className="atlas-funnel-inner">
          <div className="atlas-progress-row">
            {onBack && <button type="button" className="atlas-btn atlas-btn--ghost atlas-btn--sm" style={{ color: 'var(--a-text)' }} onClick={onBack}>← Back</button>}
            <div className="atlas-progress"><div style={{ width: `${(step / 3) * 100 - 6}%` }} /></div>
            <span>Step {step} of 3</span>
          </div>
          {children}
        </div>
        <div className="atlas-funnel-footer">
          <span className="atlas-brand" style={{ fontSize: 18, color: 'var(--a-text)' }}><Emblem /> Atlas</span>
          <Stars /> 4.9/5 · Trustpilot
        </div>
      </div>
    </div>
  )
}

export function AtlasFunnel() {
  return <Outlet />
}

/* Step 1 */
export function AtlasFunnelStore() {
  const atlas = useAtlas()
  const go = useAtlasNav()
  const [modal, setModal] = useState(null) // 'new' | 'connect' | 'waiting'
  const [domain, setDomain] = useState('')

  const connect = (e) => {
    e?.preventDefault()
    atlas.update({ storeConnected: true, storeName: domain.trim() ? `${domain.trim().replace(/\.myshopify\.com$/, '')}.myshopify.com` : atlas.storeName })
    go('atlas-funnel/products')
  }

  return (
    <FunnelFrame step={1}>
      <h1>Do you already have a Shopify store?</h1>
      <button type="button" className="atlas-option" onClick={() => setModal('new')}>
        <span className="atlas-badge atlas-badge--offer">⚡ Special offer!</span>
        <span className="atlas-option-icon">🛍</span>
        <span><div className="atlas-option-title">No, I need one!</div><div className="atlas-option-sub">↳ $1/month for 3 months</div></span>
        <span className="atlas-arrow">→</span>
      </button>
      <button type="button" className="atlas-option" onClick={() => setModal('connect')}>
        <span className="atlas-option-icon">🏪</span>
        <span><div className="atlas-option-title">Yes, I have one.</div><div className="atlas-option-sub">↳ Connect it to Atlas</div></span>
        <span className="atlas-arrow">→</span>
      </button>
      <p className="atlas-next">Next step: Pick your product</p>

      {modal === 'new' && (
        <Modal onClose={() => setModal(null)}>
          <h2>Create/connect your Shopify store</h2>
          <p className="atlas-muted">Shopify&apos;s sign-up: enter your email, then add your card for $1.</p>
          <div className="atlas-card atlas-widget" style={{ marginTop: 16 }}>
            <strong>Get your store</strong>
            <p className="atlas-muted" style={{ marginTop: 4 }}>$1/month for your first 3 months. Once you&apos;ve picked a plan, come back to this tab and you&apos;ll go straight to the next step.</p>
          </div>
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => setModal(null)}>Cancel</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => setModal('waiting')}>Continue to Shopify</button>
          </div>
        </Modal>
      )}
      {modal === 'waiting' && (
        <Modal onClose={() => setModal(null)}>
          <div className="atlas-spinner" />
          <h2 style={{ textAlign: 'center' }}>Your new store is waiting on Shopify</h2>
          <p className="atlas-muted" style={{ textAlign: 'center' }}>Claim it with your Shopify account and you&apos;ll come straight back here.</p>
          <div className="atlas-modal-actions" style={{ justifyContent: 'center' }}>
            <button type="button" className="atlas-btn" onClick={() => go('atlas-funnel/products')}>Skip for now</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => connect()}>I&apos;ve claimed it</button>
          </div>
        </Modal>
      )}
      {modal === 'connect' && (
        <Modal onClose={() => setModal(null)}>
          <h2>Connect your store</h2>
          <p className="atlas-muted">Atlas opens Shopify so you can approve the connection.</p>
          <form onSubmit={connect} style={{ marginTop: 16 }}>
            <label className="atlas-label" htmlFor="atlas-domain">Enter your store address instead</label>
            <input id="atlas-domain" className="atlas-input" placeholder="your-store.myshopify.com" value={domain} onChange={(e) => setDomain(e.target.value)} />
            <div className="atlas-modal-actions">
              <button type="button" className="atlas-btn" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="atlas-btn atlas-btn--primary">Open Shopify</button>
            </div>
          </form>
        </Modal>
      )}
    </FunnelFrame>
  )
}

/* Step 2 */
export function AtlasFunnelProducts() {
  const atlas = useAtlas()
  const go = useAtlasNav()
  const [cat, setCat] = useState('Best sellers')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(atlas.product)
  const [reading, setReading] = useState(false)

  const pick = (name) => {
    setSelected(name)
    atlas.update({ product: name })
  }

  const submit = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    if (/^https?:\/\//.test(query.trim())) {
      setReading(true)
      setTimeout(() => { setReading(false); pick('Product from link') }, 1200)
    } else {
      pick(query.trim())
    }
  }

  return (
    <FunnelFrame step={2} onBack={() => go('atlas-funnel/store')}>
      <h1 style={{ marginBottom: 8 }}>What do you want to sell?</h1>
      <p className="atlas-muted" style={{ marginBottom: 20 }}>↳ Type any product or paste any link</p>
      <form className="atlas-search" onSubmit={submit}>
        <span aria-hidden="true">⌕</span>
        <input aria-label="Type a product or paste a link" placeholder="resistance bands" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button type="submit" className="atlas-btn atlas-btn--sm">{reading ? 'Reading the link…' : 'Paste link'}</button>
      </form>
      <div className="atlas-works">Works with <span>🟧 Amazon</span><span>🟥 AliExpress</span><span>🟩 Shopify</span></div>

      <p className="atlas-muted">Need ideas?</p>
      <div className="atlas-chip-row">
        {Object.keys(PRODUCT_IDEAS).map((c) => (
          <button key={c} type="button" className={`atlas-chip ${cat === c ? 'is-active' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="atlas-product-grid">
        {PRODUCT_IDEAS[cat].map((p) => (
          <button key={p.name} type="button" className={`atlas-product ${selected === p.name ? 'is-selected' : ''}`} onClick={() => pick(p.name)}>
            <div className="atlas-product-img">{p.emoji}{p.sold && <span className="atlas-badge">{p.sold}</span>}</div>
            <div className="atlas-product-name">{p.name}</div>
          </button>
        ))}
      </div>
      {selected && <p style={{ marginTop: 16 }}>Selected: <strong>{selected}</strong></p>}
      <div className="atlas-sticky-cta">
        <button type="button" className="atlas-btn atlas-btn--primary" disabled={!selected} onClick={() => go('atlas-funnel/design')}>Pick my design →</button>
      </div>
      <p className="atlas-next">Next step: pick your store design</p>
    </FunnelFrame>
  )
}

/* Step 3 */
export function AtlasFunnelDesign() {
  const atlas = useAtlas()
  const go = useAtlasNav()
  const [selected, setSelected] = useState(atlas.design || 'aura')
  const [gate, setGate] = useState(false)

  const build = () => {
    atlas.update({ design: selected })
    if (!atlas.storeConnected) return setGate(true)
    finish()
  }
  const finish = () => {
    atlas.update({ onboarded: true, credits: Math.max(0, atlas.credits - 3) })
    go('atlas-builder?type=Full+store&new=1')
  }

  return (
    <FunnelFrame step={3} onBack={() => go('atlas-funnel/products')}>
      <h1>Which look do you like?</h1>
      <div className="atlas-design-grid" role="radiogroup" aria-label="Store designs">
        {DESIGNS.map((d) => (
          <button key={d.id} type="button" role="radio" aria-checked={selected === d.id} className={`atlas-design ${selected === d.id ? 'is-selected' : ''}`} onClick={() => setSelected(d.id)}>
            <div className="atlas-design-preview" style={{ background: `linear-gradient(160deg, ${d.colors[0]} 55%, ${d.colors[1]})` }}>
              {d.popular && <span className="atlas-badge atlas-badge--offer">Most popular</span>}
              <div style={{ position: 'absolute', left: 16, bottom: 14, color: d.colors[2], fontFamily: 'Georgia, serif', fontSize: 22 }}>{atlas.product || 'Your product'}</div>
            </div>
            <div className="atlas-design-name">{d.name}</div>
          </button>
        ))}
      </div>
      <div className="atlas-sticky-cta"><button type="button" className="atlas-btn atlas-btn--primary" onClick={build}>Build my store →</button></div>

      {gate && (
        <Modal onClose={() => setGate(false)}>
          <p className="atlas-muted" style={{ fontSize: 13 }}>Step 3 of 3: Connect Shopify. Products and design complete.</p>
          <h2 style={{ marginTop: 6 }}>Connect Shopify to go live</h2>
          <p className="atlas-muted">Your store is ready. Choose an option to continue.</p>
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => go('atlas-funnel/store')}>I need a store</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => { atlas.update({ storeConnected: true }); finish() }}>Connect my store</button>
          </div>
        </Modal>
      )}
    </FunnelFrame>
  )
}
