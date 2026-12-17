import React, { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AtlasShell, useAtlas, useAtlasNav, Emblem, Modal, PlansModal, Switch } from './AtlasUI'
import { OFFERS, PRODUCT_IDEAS } from './atlasData'

/* Offers need a connected store and the Scale plan. */
function OffersGate({ children }) {
  const atlas = useAtlas()
  const go = useAtlasNav()
  const [plans, setPlans] = useState(false)
  if (!atlas.storeConnected) {
    return (
      <div className="atlas-card atlas-empty">
        <h3>Connect your store</h3>
        <p>Bundles and cart upsells run on your Shopify store.</p>
        <button type="button" className="atlas-btn atlas-btn--primary atlas-btn--sm" onClick={() => go('atlas-integrations')}>Connect store</button>
      </div>
    )
  }
  if (atlas.plan !== 'Scale') {
    return (
      <div className="atlas-card atlas-empty">
        <h3>Bundles &amp; cart upsells are on Scale</h3>
        <p>Raise what each order is worth with bundles, volume discounts and a custom cart.</p>
        <button type="button" className="atlas-btn atlas-btn--primary atlas-btn--sm" onClick={() => setPlans(true)}>See plans</button>
        {plans && <PlansModal onClose={() => setPlans(false)} reason="Upgrade to Scale for offers" />}
      </div>
    )
  }
  return children
}

export function AtlasOffers() {
  const go = useAtlasNav()
  const [params, setParams] = useSearchParams()
  const type = params.get('type') || 'All'
  const [offers, setOffers] = useState(OFFERS)
  const [confirm, setConfirm] = useState(null)
  const shown = offers.filter((o) => type === 'All' || o.type === type)

  return (
    <AtlasShell>
      <div className="atlas-page">
        <div className="atlas-page-head">
          <div><h1>Offers</h1><p>Bundles and cart upsells that run on your store.</p></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="atlas-btn" onClick={() => go('atlas-cart-upsell-editor')}>Cart upsell</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => go('atlas-bundles/new')}>+ New bundle</button>
          </div>
        </div>
        <OffersGate>
          <div className="atlas-filters">
            {['All', 'Bundle', 'Cart upsell'].map((t) => (
              <button key={t} type="button" className={`atlas-chip ${type === t ? 'is-active' : ''}`} onClick={() => setParams(t === 'All' ? {} : { type: t })}>{t === 'All' ? 'All' : `${t}s`}</button>
            ))}
          </div>
          {shown.length === 0 ? (
            <div className="atlas-empty"><h3>No offers yet</h3><p>Bundles and cart upsells raise what each order is worth. Let Atlas build your first one.</p></div>
          ) : (
            <div className="atlas-card" style={{ padding: '4px 18px' }}>
              {shown.map((o) => (
                <div key={o.id} className="atlas-row" style={{ padding: '14px 0' }}>
                  <span style={{ fontSize: 22 }}>{o.type === 'Bundle' ? '📦' : '🛒'}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{o.name}</div>
                    <div className="atlas-muted" style={{ fontSize: 12 }}>{o.type} · {o.product}</div>
                  </div>
                  <span className="atlas-muted" style={{ fontSize: 13, width: 80 }}>{o.aov}</span>
                  <span className={`atlas-badge ${o.status === 'Live' ? 'atlas-badge--live' : ''}`}>{o.status}</span>
                  <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => go(o.type === 'Bundle' ? `atlas-bundles/editor/${o.id}` : 'atlas-cart-upsell-editor')}>Edit</button>
                  <button type="button" className="atlas-btn atlas-btn--sm atlas-btn--ghost" onClick={() => setConfirm(o)} aria-label={`Delete ${o.name}`}>Delete</button>
                </div>
              ))}
            </div>
          )}
        </OffersGate>
      </div>
      {confirm && (
        <Modal onClose={() => setConfirm(null)}>
          <h2>Delete “{confirm.name}”?</h2>
          <p className="atlas-muted">It comes off your store right away.</p>
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => setConfirm(null)}>Cancel</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => { setOffers(offers.filter((x) => x.id !== confirm.id)); setConfirm(null) }}>Delete</button>
          </div>
        </Modal>
      )}
    </AtlasShell>
  )
}

const STYLES = [
  { id: 'clean', name: 'Clean', bg: '#ffffff', accent: '#111111' },
  { id: 'soft', name: 'Soft', bg: '#f4ede4', accent: '#8a5a3c' },
  { id: 'bold', name: 'Bold', bg: '#111111', accent: '#f5d90a' },
]

export function AtlasNewBundle() {
  const go = useAtlasNav()
  const [product, setProduct] = useState(null)
  const [style, setStyle] = useState('clean')
  const [query, setQuery] = useState('')
  const products = [...PRODUCT_IDEAS.Fitness, ...PRODUCT_IDEAS['Best sellers']].filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <AtlasShell>
      <div className="atlas-page" style={{ maxWidth: 820 }}>
        <button type="button" className="atlas-link atlas-muted" onClick={() => go('atlas-offers')}>← Back to bundles</button>
        <h1 style={{ fontSize: 30, margin: '12px 0 6px' }}>New bundle</h1>
        <p className="atlas-muted" style={{ marginBottom: 24 }}>A bundle built around your product.</p>
        <OffersGate>
          <h3 style={{ fontSize: 17, marginBottom: 10 }}>Which product is this bundle for?</h3>
          <input className="atlas-input" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="atlas-product-grid" style={{ marginTop: 12 }}>
            {products.slice(0, 6).map((p) => (
              <button key={p.name} type="button" className={`atlas-product ${product === p.name ? 'is-selected' : ''}`} onClick={() => setProduct(p.name)}>
                <div className="atlas-product-img" style={{ aspectRatio: '2' }}>{p.emoji}</div>
                <div className="atlas-product-name">{p.name}</div>
              </button>
            ))}
          </div>
          <h3 style={{ fontSize: 17, margin: '28px 0 10px' }}>Style <span className="atlas-muted" style={{ fontSize: 13 }}>· A good place to start</span></h3>
          <div className="atlas-grid-3">
            {STYLES.map((s) => (
              <button key={s.id} type="button" className={`atlas-design ${style === s.id ? 'is-selected' : ''}`} onClick={() => setStyle(s.id)}>
                <div className="atlas-design-preview" style={{ height: 90, background: s.bg, display: 'grid', placeItems: 'center' }}>
                  <span style={{ background: s.accent, color: s.bg, padding: '6px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>Buy 2, save 20%</span>
                </div>
                <div className="atlas-design-name">{s.name}</div>
              </button>
            ))}
          </div>
          <div className="atlas-sticky-cta" style={{ gap: 8 }}>
            <button type="button" className="atlas-btn" disabled={!product} onClick={() => go('atlas-bundles/editor/new?ai=1')}>✦ Let Atlas build it</button>
            <button type="button" className="atlas-btn atlas-btn--primary" disabled={!product} onClick={() => go('atlas-bundles/editor/new')}>Create bundle</button>
          </div>
        </OffersGate>
      </div>
    </AtlasShell>
  )
}

const DEFAULT_OFFERS = [
  { id: 1, label: 'Buy 1', sub: 'Standard price', price: 29, badge: '' },
  { id: 2, label: 'Buy 2', sub: 'You save 20%', price: 46, badge: 'Most popular' },
  { id: 3, label: 'Buy 3 + free gift', sub: 'You save 30%', price: 61, badge: 'Best value' },
]

export function AtlasBundleEditor() {
  const go = useAtlasNav()
  const [params] = useSearchParams()
  const [tab, setTab] = useState('Offers')
  const [offers, setOffers] = useState(DEFAULT_OFFERS)
  const [active, setActive] = useState(2)
  const [heading, setHeading] = useState(params.get('ai') ? 'Bundle & save — picked by Atlas' : 'Bundle & save')
  const [showHeading, setShowHeading] = useState(true)
  const [strike, setStrike] = useState(true)
  const [versions, setVersions] = useState(['A'])
  const [version, setVersion] = useState('A')
  const [published, setPublished] = useState(false)
  const [discard, setDiscard] = useState(false)

  const addOffer = () => setOffers([...offers, { id: Date.now(), label: `Buy ${offers.length + 1}`, sub: 'You save 35%', price: 70, badge: '' }])

  return (
    <div className="atlas atlas-editor">
      <aside className="atlas-editor-panel">
        <div className="atlas-chat-head">
          <button type="button" className="atlas-btn atlas-btn--ghost atlas-btn--sm" onClick={() => setDiscard(true)} aria-label="Back to bundles">←</button>
          <input className="atlas-input" style={{ height: 34 }} aria-label="Bundle name" defaultValue="Bands bundle" />
        </div>
        <div className="atlas-tabs" role="tablist">
          {['Offers', 'Extras', 'Style', 'General'].map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        {tab === 'Offers' && (
          <>
            <h3>Offers</h3>
            {offers.map((o) => (
              <button key={o.id} type="button" className={`atlas-offer-row ${active === o.id ? 'is-active' : ''}`} style={{ width: 'calc(100% - 32px)', background: 'none', textAlign: 'left' }} onClick={() => setActive(o.id)}>
                <span style={{ flex: 1 }}>{o.label}</span><span className="atlas-muted">${o.price}</span>
              </button>
            ))}
            <div className="atlas-field"><button type="button" className="atlas-btn atlas-btn--sm atlas-btn--block" onClick={addOffer}>+ Add offer</button></div>
            {offers.filter((o) => o.id === active).map((o) => (
              <div key={o.id}>
                <h3>Offer</h3>
                <div className="atlas-field"><label className="atlas-label">Label</label><input className="atlas-input" value={o.label} maxLength={30} onChange={(e) => setOffers(offers.map((x) => (x.id === o.id ? { ...x, label: e.target.value } : x)))} /></div>
                <div className="atlas-field"><label className="atlas-label">Price</label><input className="atlas-input" type="number" value={o.price} onChange={(e) => setOffers(offers.map((x) => (x.id === o.id ? { ...x, price: Number(e.target.value) } : x)))} /></div>
                <div className="atlas-field"><label className="atlas-label">Badge</label><input className="atlas-input" value={o.badge} onChange={(e) => setOffers(offers.map((x) => (x.id === o.id ? { ...x, badge: e.target.value } : x)))} /></div>
              </div>
            ))}
          </>
        )}
        {tab === 'Extras' && (
          <>
            <h3>Extras</h3>
            <div className="atlas-field atlas-muted" style={{ fontSize: 13 }}>Free gift, add a travel size, subscription. Subscriptions only appear for products with selling plans from a subscription app such as Recharge or Shopify Subscriptions.</div>
            <div className="atlas-toggle"><span>Add a travel size</span><Switch label="Travel size" on={false} onChange={() => {}} /></div>
          </>
        )}
        {tab === 'Style' && (
          <>
            <h3>Bundle heading</h3>
            <div className="atlas-toggle"><span>Show bundle heading</span><Switch label="Show heading" on={showHeading} onChange={setShowHeading} /></div>
            <div className="atlas-field"><input className="atlas-input" value={heading} onChange={(e) => setHeading(e.target.value)} /></div>
            <h3>Price display</h3>
            <div className="atlas-toggle"><span>Show strike-through prices</span><Switch label="Strike-through" on={strike} onChange={setStrike} /></div>
          </>
        )}
        {tab === 'General' && (
          <>
            <h3>Products &amp; variants</h3>
            <div className="atlas-field atlas-muted" style={{ fontSize: 13 }}>Resistance Bands Set · Default variants</div>
            <h3>Checkout</h3>
            <div className="atlas-toggle"><span>Skip cart, go to checkout</span><Switch label="Skip cart" on={false} onChange={() => {}} /></div>
          </>
        )}
      </aside>
      <section className="atlas-canvas">
        <div className="atlas-toolbar">
          <span className="atlas-muted">Versions</span>
          <div className="atlas-seg" role="group" aria-label="Versions">
            {versions.map((v) => <button key={v} type="button" className={version === v ? 'is-active' : ''} onClick={() => setVersion(v)}>{v}{v === 'A' ? ' · original' : ''}</button>)}
          </div>
          <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => { const v = String.fromCharCode(65 + versions.length); setVersions([...versions, v]); setVersion(v) }}>+ A/B test version</button>
          <div className="atlas-grow" />
          {published && <span className="atlas-badge atlas-badge--live">Live</span>}
          <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => setPublished(false)}>Save as draft</button>
          <button type="button" className="atlas-btn atlas-btn--primary atlas-btn--sm" onClick={() => setPublished(true)}>Publish</button>
        </div>
        <div className="atlas-preview-wrap">
          <div className="atlas-preview" style={{ maxWidth: 520, padding: 28 }}>
            <p className="atlas-muted" style={{ fontSize: 12 }}>Shop · Our story · Bag</p>
            <div className="atlas-sp-img" style={{ background: '#f2f1ec', margin: '14px 0', aspectRatio: '2' }}>🏋</div>
            <h2 className="atlas-sp-title" style={{ fontSize: 24 }}>Resistance Bands Set</h2>
            {showHeading && <p style={{ fontWeight: 600, margin: '14px 0 8px', textAlign: 'center' }}>— {heading}{version !== 'A' ? ` (version ${version})` : ''} —</p>}
            <div className="atlas-sp-tiers">
              {offers.map((o, i) => (
                <div key={o.id} className={`atlas-sp-tier ${active === o.id ? 'is-on' : ''}`} style={{ position: 'relative' }}>
                  {o.badge && <span className="atlas-badge atlas-badge--offer" style={{ position: 'absolute', top: -9, right: 10 }}>{o.badge}</span>}
                  <span><strong>{o.label}</strong><br /><span className="atlas-muted" style={{ fontSize: 12 }}>{o.sub}</span></span>
                  <span style={{ textAlign: 'right' }}>
                    <strong>${o.price}</strong>
                    {strike && i > 0 && <><br /><s className="atlas-muted" style={{ fontSize: 12 }}>${29 * (i + 1)}</s></>}
                  </span>
                </div>
              ))}
            </div>
            <button type="button" className="atlas-sp-buy">ADD TO CART</button>
            <p className="atlas-muted" style={{ fontSize: 11, marginTop: 10, textAlign: 'center' }}>Preview cart: this sample cart does not place an order or change your store.</p>
          </div>
        </div>
      </section>
      {discard && (
        <Modal onClose={() => setDiscard(false)}>
          <h2>Discard all unsaved changes?</h2>
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => setDiscard(false)}>Cancel</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => go('atlas-offers')}>Discard</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function AtlasCartUpsellEditor() {
  const go = useAtlasNav()
  const [tab, setTab] = useState('Design')
  const [color, setColor] = useState('#0a1620')
  const [announcement, setAnnouncement] = useState('Sale ends in 09:59 — free shipping today')
  const [reward, setReward] = useState('Free shipping')
  const [threshold, setThreshold] = useState(50)
  const [upsells, setUpsells] = useState(true)
  const [aiRecs, setAiRecs] = useState(true)
  const [discount, setDiscount] = useState(true)
  const [code, setCode] = useState('')
  const [codeState, setCodeState] = useState(null)
  const subtotal = 29
  const pct = Math.min(100, (subtotal / threshold) * 100)

  return (
    <div className="atlas atlas-editor">
      <aside className="atlas-editor-panel">
        <div className="atlas-chat-head">
          <button type="button" className="atlas-btn atlas-btn--ghost atlas-btn--sm" onClick={() => go('atlas-offers')} aria-label="Back to offers">←</button>
          <Emblem style={{ width: 20, height: 20 }} /><strong>Cart upsell</strong>
        </div>
        <div className="atlas-tabs" role="tablist">
          {['Design', 'Upsells', 'Header', 'Footer'].map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        {tab === 'Design' && (
          <>
            <h3>Colors</h3>
            <div className="atlas-field"><label className="atlas-label">Checkout button background</label><input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></div>
          </>
        )}
        {tab === 'Header' && (
          <>
            <h3>Announcement</h3>
            <div className="atlas-field"><label className="atlas-label">Announcement text</label><input className="atlas-input" value={announcement} onChange={(e) => setAnnouncement(e.target.value)} /></div>
            <h3>Progress bar</h3>
            <div className="atlas-field"><label className="atlas-label">Reward type</label>
              <select className="atlas-input" value={reward} onChange={(e) => setReward(e.target.value)}><option>Free shipping</option><option>Discount</option></select>
            </div>
            <div className="atlas-field"><label className="atlas-label">Minimum amount ($)</label><input className="atlas-input" type="number" value={threshold} onChange={(e) => setThreshold(Number(e.target.value) || 1)} /></div>
          </>
        )}
        {tab === 'Upsells' && (
          <>
            <div className="atlas-toggle"><span>Show upsells</span><Switch label="Show upsells" on={upsells} onChange={setUpsells} /></div>
            <div className="atlas-toggle"><span>Use AI-recommended products</span><Switch label="AI recommendations" on={aiRecs} onChange={setAiRecs} /></div>
            <div className="atlas-field atlas-muted" style={{ fontSize: 13 }}>{aiRecs ? 'Recommendation algorithm: Complementary' : 'When this is in the cart → Offer this'}</div>
          </>
        )}
        {tab === 'Footer' && (
          <>
            <div className="atlas-toggle"><span>Discount code field</span><Switch label="Discount code" on={discount} onChange={setDiscount} /></div>
            <div className="atlas-field atlas-muted" style={{ fontSize: 13 }}>Payment icons: Visa · Mastercard · PayPal · Apple Pay · Shopify Pay</div>
          </>
        )}
      </aside>
      <section className="atlas-canvas">
        <div className="atlas-toolbar">
          <strong>Cart drawer preview</strong>
          <div className="atlas-grow" />
          <button type="button" className="atlas-btn atlas-btn--sm">Save as draft</button>
          <button type="button" className="atlas-btn atlas-btn--primary atlas-btn--sm" onClick={() => go('atlas-offers?type=Cart+upsell')}>Publish</button>
        </div>
        <div style={{ flex: 1, display: 'flex', background: '#d8d6d0', overflow: 'hidden' }}>
          <div className="atlas-cart">
            <div className="atlas-cart-ann" style={{ background: color }}>{announcement}</div>
            <div className="atlas-cart-section">
              <strong>Your cart</strong>
              <p style={{ fontSize: 13, marginTop: 8 }}>{subtotal >= threshold ? `You unlocked ${reward.toLowerCase()}!` : `You’re $${threshold - subtotal} away from ${reward.toLowerCase()}`}</p>
              <div className="atlas-cart-bar"><div style={{ width: `${pct}%`, background: color }} /></div>
            </div>
            <div className="atlas-cart-section" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ fontSize: 30 }}>🏋</span><div style={{ flex: 1 }}>Resistance Bands Set<br /><span className="atlas-muted" style={{ fontSize: 12 }}>Qty 1</span></div><strong>$29</strong>
            </div>
            {upsells && (
              <div className="atlas-cart-section">
                <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>You might also like</p>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontSize: 26 }}>🪢</span><div style={{ flex: 1, fontSize: 13 }}>Smart Jump Rope<br /><s className="atlas-muted">$24</s> $19</div>
                  <button type="button" className="atlas-btn atlas-btn--sm">Add</button>
                </div>
              </div>
            )}
            <div style={{ marginTop: 'auto', padding: 18 }}>
              {discount && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <input className="atlas-input" style={{ height: 38 }} placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} />
                  <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => setCodeState(code.trim().toUpperCase() === 'SAVE10' ? 'ok' : 'bad')}>Apply</button>
                </div>
              )}
              {codeState && <p style={{ fontSize: 12, color: codeState === 'ok' ? 'var(--a-success)' : '#b91c1c' }}>{codeState === 'ok' ? 'SAVE10 applied.' : 'This discount code isn’t valid.'}</p>}
              <div style={{ display: 'flex', justifyContent: 'space-between', margin: '10px 0' }}><span>Subtotal</span><strong>${codeState === 'ok' ? (subtotal * 0.9).toFixed(2) : subtotal}</strong></div>
              <button type="button" className="atlas-sp-buy" style={{ background: color, borderRadius: 10 }}>Checkout</button>
              <p className="atlas-muted" style={{ fontSize: 11, textAlign: 'center', marginTop: 8 }}>Try code SAVE10</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
