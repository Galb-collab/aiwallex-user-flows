import React, { useState } from 'react'
import { AtlasShell, useAtlas, useAtlasNav, Modal, SettingsDialog, Switch } from './AtlasUI'

export function AtlasIntegrations() {
  const atlas = useAtlas()
  const [connecting, setConnecting] = useState(false)
  const [domain, setDomain] = useState('')
  const [theme, setTheme] = useState('Dawn (live)')
  const [ext, setExt] = useState({ pages: true, bundles: false, cart: false })
  const [opening, setOpening] = useState(null)

  const connect = (e) => {
    e.preventDefault()
    atlas.update({ storeConnected: true, storeName: domain.trim() ? `${domain.trim().replace(/\.myshopify\.com$/, '')}.myshopify.com` : atlas.storeName })
    setConnecting(false)
  }

  return (
    <AtlasShell>
      <div className="atlas-page" style={{ maxWidth: 860 }}>
        <div className="atlas-page-head"><div><h1>Integrations</h1><p>Your store, models and tools in one workspace.</p></div></div>

        <h3 style={{ fontSize: 17, marginBottom: 10 }}>Store</h3>
        <div className="atlas-card atlas-widget" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 28 }}>🛍</span>
          <div style={{ flex: 1 }}>
            <strong>Shopify</strong>
            <p className="atlas-muted" style={{ fontSize: 13 }}>{atlas.storeConnected ? atlas.storeName : 'Connect your Shopify store to build with your own products.'}</p>
          </div>
          {atlas.storeConnected ? (
            <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => atlas.update({ storeConnected: false })}>Disconnect</button>
          ) : (
            <button type="button" className="atlas-btn atlas-btn--primary atlas-btn--sm" onClick={() => setConnecting(true)}>Connect</button>
          )}
        </div>

        {atlas.storeConnected && (
          <>
            <h3 style={{ fontSize: 17, margin: '28px 0 10px' }}>Theme extensions</h3>
            <div className="atlas-card atlas-widget">
              <label className="atlas-label" htmlFor="atlas-theme">Theme</label>
              <select id="atlas-theme" className="atlas-input" value={theme} onChange={(e) => setTheme(e.target.value)}><option>Dawn (live)</option><option>Sense (draft)</option></select>
              {[
                ['pages', 'Pages', 'Full stores, product pages and pre-sell pages.'],
                ['bundles', 'Bundle offers', 'Show bundle offers on your product pages.'],
                ['cart', 'Cart upsells', 'Display upsell offers in your cart.'],
              ].map(([key, title, desc]) => (
                <div key={key} className="atlas-row" style={{ padding: '14px 0', marginTop: key === 'pages' ? 10 : 0 }}>
                  <div style={{ flex: 1 }}><strong>{title}</strong><p className="atlas-muted" style={{ fontSize: 13 }}>{desc}</p></div>
                  {key === 'pages' ? (
                    <span className="atlas-badge atlas-badge--live">Your Atlas pages already include it.</span>
                  ) : ext[key] ? (
                    <Switch label={title} on onChange={() => setExt({ ...ext, [key]: false })} />
                  ) : (
                    <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => setOpening(key)}>Add to theme</button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        <h3 style={{ fontSize: 17, margin: '28px 0 10px' }}>Models &amp; tools</h3>
        <div className="atlas-card atlas-empty" style={{ padding: 28 }}><h3>Coming soon</h3><p>Connect your own models and tools.</p></div>
      </div>

      {connecting && (
        <Modal onClose={() => setConnecting(false)}>
          <form onSubmit={connect}>
            <h2>Connect your store</h2>
            <p className="atlas-muted">Atlas opens Shopify so you can approve the connection.</p>
            <label className="atlas-label" htmlFor="atlas-int-domain" style={{ marginTop: 14 }}>Store address</label>
            <input id="atlas-int-domain" className="atlas-input" placeholder="your-store.myshopify.com" value={domain} onChange={(e) => setDomain(e.target.value)} />
            <div className="atlas-modal-actions">
              <button type="button" className="atlas-btn" onClick={() => setConnecting(false)}>Cancel</button>
              <button type="submit" className="atlas-btn atlas-btn--primary">Open Shopify</button>
            </div>
          </form>
        </Modal>
      )}
      {opening && (
        <Modal onClose={() => setOpening(null)}>
          <h2>Opening Shopify’s theme editor</h2>
          <p className="atlas-muted">Shopify’s theme editor opens with the extension added. It goes live when you save there.</p>
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => setOpening(null)}>Cancel</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => { setExt({ ...ext, [opening]: true }); setOpening(null) }}>I saved it in Shopify</button>
          </div>
        </Modal>
      )}
    </AtlasShell>
  )
}

export function AtlasRefer() {
  const [copied, setCopied] = useState(false)
  const link = 'https://example.com/i/your-name'
  return (
    <AtlasShell>
      <div className="atlas-page" style={{ maxWidth: 760 }}>
        <div className="atlas-page-head"><div><h1>Refer &amp; earn</h1><p>Earn from every brand you bring to Atlas.</p></div></div>
        <div className="atlas-grid-2">
          <div className="atlas-card atlas-widget"><div className="atlas-stat">30%</div><p className="atlas-muted">Recurring for 12 months</p></div>
          <div className="atlas-card atlas-widget"><div className="atlas-stat">$0.00</div><p className="atlas-muted">Earned so far</p></div>
        </div>
        <div className="atlas-card atlas-widget" style={{ marginTop: 16 }}>
          <label className="atlas-label" htmlFor="atlas-ref">Your referral link</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input id="atlas-ref" className="atlas-input" readOnly value={link} />
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true) }}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
          <p className="atlas-muted" style={{ fontSize: 13, marginTop: 10 }}>People who sign up through your link see an “Invited by” card on the sign-in page.</p>
        </div>
      </div>
    </AtlasShell>
  )
}

export function AtlasComingSoon({ title, subtitle, coming }) {
  return (
    <AtlasShell>
      <div className="atlas-page" style={{ maxWidth: 760 }}>
        <div className="atlas-page-head"><div><h1>{title}</h1><p>{subtitle}</p></div></div>
        <div className="atlas-card atlas-empty"><span className="atlas-badge">Coming soon</span><p style={{ marginTop: 12 }}>{coming}</p></div>
      </div>
    </AtlasShell>
  )
}

export function AtlasSettingsPage() {
  const go = useAtlasNav()
  return (
    <AtlasShell>
      <SettingsDialog initialTab="Billing & credits" onClose={() => go('atlas-home')} />
    </AtlasShell>
  )
}
