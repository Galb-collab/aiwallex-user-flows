import React, { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAtlas, useAtlasNav, Emblem, Modal, PlansModal } from './AtlasUI'
import { DESIGNS } from './atlasData'

const PLACEHOLDERS = ['Sample reviews', 'Ratings and customer counts', 'Experts and team', '“As seen on” strip']

export function AtlasBuilder() {
  const atlas = useAtlas()
  const go = useAtlasNav()
  const [params] = useSearchParams()
  const type = params.get('type') || 'Product page'
  const isNew = params.get('new') === '1'
  const design = DESIGNS.find((d) => d.id === atlas.design) || DESIGNS[0]
  const product = atlas.product || 'Resistance Bands Set'

  const [building, setBuilding] = useState(isNew)
  const [device, setDevice] = useState('desktop')
  const [mode, setMode] = useState('interact') // interact | select
  const [selected, setSelected] = useState(null)
  const [title, setTitle] = useState(product)
  const [headline, setHeadline] = useState('Build strength anywhere, in five minutes a day.')
  const [tier, setTier] = useState(1)
  const [messages, setMessages] = useState([
    { from: 'ai', text: `Here’s your ${type.toLowerCase()} for ${product}. Click any part of the page to change it, or tell me what to change.` },
  ])
  const [input, setInput] = useState('')
  const [versions, setVersions] = useState(1)
  const [modal, setModal] = useState(null) // review | plans | published | rate
  const [placeholdersLeft, setPlaceholdersLeft] = useState(PLACEHOLDERS)
  const bodyRef = useRef(null)

  useEffect(() => {
    if (!building) return undefined
    const t = setTimeout(() => setBuilding(false), 2200)
    return () => clearTimeout(t)
  }, [building])

  useEffect(() => { bodyRef.current?.scrollTo(0, bodyRef.current.scrollHeight) }, [messages])

  const send = (e) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setInput('')
    setMessages((m) => [...m, { from: 'user', text: selected ? `[${selected}] ${text}` : text }])
    setTimeout(() => {
      if (/headline|title|hero/i.test(text) || selected === 'Headline') {
        setHeadline((h) => {
          const rewrites = [
            'Your whole workout, packed in one small bag.',
            'Strong anywhere: the gym that fits in your carry-on.',
            'Five resistance levels. Zero gym membership.',
          ]
          return rewrites[(rewrites.indexOf(h) + 1) % rewrites.length]
        })
      }
      setVersions((v) => v + 1)
      setMessages((m) => [...m, { from: 'ai', text: `Done. I updated ${selected ? `the ${selected.toLowerCase()}` : 'the page'}. You can undo this or restore an earlier version from the chat.` }])
      setSelected(null)
    }, 700)
  }

  const pick = (part) => {
    if (mode !== 'select') return
    setSelected(part)
  }

  const publish = () => {
    if (!atlas.plan) return setModal('plans')
    if (placeholdersLeft.length) return setModal('review')
    setModal('published')
  }

  const sel = (part) => `${mode === 'select' ? 'atlas-selectable' : ''} ${selected === part ? 'atlas-placeholder' : ''}`

  return (
    <div className="atlas atlas-builder">
      <aside className="atlas-chat" aria-label="Atlas chat">
        <div className="atlas-chat-head">
          <button type="button" className="atlas-btn atlas-btn--ghost atlas-btn--sm" onClick={() => go('atlas-home')} aria-label="Back to Home">←</button>
          <Emblem style={{ width: 20, height: 20 }} />
          <strong>Chat</strong>
          <span className="atlas-muted" style={{ marginLeft: 'auto', fontSize: 12 }}>{versions} version{versions > 1 ? 's' : ''}</span>
        </div>
        <div className="atlas-chat-body" ref={bodyRef}>
          {messages.map((m, i) => <div key={i} className={`atlas-msg atlas-msg--${m.from}`}>{m.text}</div>)}
          {!building && placeholdersLeft.length > 0 && (
            <div className="atlas-warning">
              <strong>Use your own claims</strong>
              <p style={{ marginTop: 4 }}>I wrote the doctors, experts, quotes, numbers and studies on this page as placeholders. They aren’t real. Replace them with your own real ones, or remove them.</p>
            </div>
          )}
        </div>
        {selected && (
          <div style={{ padding: '8px 12px', fontSize: 12, display: 'flex', justifyContent: 'space-between' }} className="atlas-muted">
            Editing: {selected}
            <button type="button" className="atlas-link" onClick={() => setSelected(null)}>Clear selection</button>
          </div>
        )}
        <form className="atlas-chat-input" onSubmit={send}>
          <input className="atlas-input" aria-label="Message Atlas" placeholder="Message Atlas" value={input} onChange={(e) => setInput(e.target.value)} disabled={building} />
          <button type="submit" className="atlas-send" aria-label="Send" disabled={building}>↑</button>
        </form>
      </aside>

      <section className="atlas-canvas">
        <div className="atlas-toolbar">
          <input className="atlas-input" style={{ height: 34, width: 260 }} aria-label="Page name" value={title} onChange={(e) => setTitle(e.target.value)} />
          <span className="atlas-badge">{type}</span>
          <div className="atlas-grow" />
          <div className="atlas-seg" role="group" aria-label="Editor tools">
            <button type="button" className={mode === 'interact' ? 'is-active' : ''} onClick={() => { setMode('interact'); setSelected(null) }}>Interact with page</button>
            <button type="button" className={mode === 'select' ? 'is-active' : ''} onClick={() => setMode('select')}>Select element</button>
          </div>
          <div className="atlas-seg" role="group" aria-label="Device">
            <button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')}>Desktop</button>
            <button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')}>Mobile</button>
          </div>
          <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => setModal('rate')}>Rate</button>
          <button type="button" className="atlas-btn atlas-btn--primary atlas-btn--sm" disabled={building} onClick={publish}>Publish page</button>
        </div>
        <div className="atlas-preview-wrap">
          {building ? (
            <div className="atlas-building" aria-live="polite">
              <div><div className="atlas-spinner" /><strong>Building your page</strong><p>Writing copy, making your photos, laying out sections…</p></div>
            </div>
          ) : (
            <div className={`atlas-preview ${device === 'mobile' ? 'is-mobile' : ''}`} style={{ color: design.colors[2] }}>
              <div className="atlas-sp-nav" style={{ background: design.colors[0] }}><strong>{product.split(' ')[0].toUpperCase()}</strong><span>Shop · Our story · Bag</span></div>
              <div className="atlas-sp-hero">
                <div className={`atlas-sp-img ${sel('Product photos')}`} style={{ background: design.colors[0] }} onClick={() => pick('Product photos')}>🏋</div>
                <div>
                  <span className={sel('Rating')} onClick={() => pick('Rating')}>★★★★★ Rated 4.9 by 2,000+ customers</span>
                  <h2 className={`atlas-sp-title ${sel('Headline')}`} onClick={() => pick('Headline')}>{headline}</h2>
                  <p className={sel('Description')} onClick={() => pick('Description')} style={{ lineHeight: 1.5 }}>{product}: five resistance levels in one small bag, so your workout goes where you go.</p>
                  <div className={`atlas-sp-tiers ${sel('Bundle offer')}`} onClick={() => pick('Bundle offer')}>
                    {['Buy 1 — $29', 'Buy 2, get 1 free — $58', 'Buy 3 + free gift — $79'].map((t, i) => (
                      <button key={t} type="button" className={`atlas-sp-tier ${tier === i ? 'is-on' : ''}`} onClick={(e) => { if (mode === 'interact') { e.stopPropagation(); setTier(i) } }}>
                        <span>{t.split(' — ')[0]}</span><strong>{t.split(' — ')[1]}</strong>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="atlas-sp-buy" style={{ background: design.colors[2], color: design.colors[0] }}>ADD TO CART</button>
                  <p style={{ fontSize: 12, marginTop: 10, opacity: 0.7 }}>Fast shipping · Easy returns · Secure checkout</p>
                </div>
              </div>
              <div className={`atlas-sp-section ${sel('Reviews')}`} onClick={() => pick('Reviews')}>
                <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 22, marginBottom: 12 }}>Why people love it</h3>
                <div className="atlas-grid-3">
                  {['“My back has never felt better.” — Sam R.', '“Fits in my carry-on.” — Priya K.', '“Recommended by my physio.” — Dr. L. Moore'].map((r) => <p key={r} className={placeholdersLeft.includes('Sample reviews') ? 'atlas-placeholder' : ''} style={{ fontSize: 14 }}>{r}</p>)}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {modal === 'review' && (
        <Modal onClose={() => setModal(null)}>
          <h2>Review before you publish</h2>
          <p className="atlas-muted">Replace these placeholders before you publish:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
            {placeholdersLeft.map((p) => (
              <div key={p} className="atlas-file" style={{ marginBottom: 0 }}>
                <span style={{ flex: 1 }}>{p}</span>
                <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => setPlaceholdersLeft((l) => l.filter((x) => x !== p))}>Mark replaced</button>
              </div>
            ))}
          </div>
          <p className="atlas-muted" style={{ fontSize: 12, marginTop: 12 }}>Don’t say the product treats, cures or prevents a disease.</p>
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => setModal(null)}>Keep editing</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => { setPlaceholdersLeft([]); setModal('published') }}>Publish anyway</button>
          </div>
        </Modal>
      )}
      {modal === 'plans' && <PlansModal onClose={() => setModal(null)} reason="Pick a plan to publish." />}
      {modal === 'published' && (
        <Modal onClose={() => setModal(null)}>
          <h2>Your page is live</h2>
          <p className="atlas-muted">Published to {atlas.storeName}. Each publish updates this page in your theme. To go back, restore a version in the chat and publish it.</p>
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => go('atlas-pages')}>Go to Pages</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => setModal(null)}>Keep editing</button>
          </div>
        </Modal>
      )}
      {modal === 'rate' && (
        <Modal onClose={() => setModal(null)}>
          <h2>How did the page turn out?</h2>
          <div className="atlas-modal-actions" style={{ justifyContent: 'flex-start' }}>
            <button type="button" className="atlas-btn" onClick={() => setModal(null)}>👍 Looks right</button>
            <button type="button" className="atlas-btn" onClick={() => setModal(null)}>👎 Something’s off</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
