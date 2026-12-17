import React, { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AtlasShell, useAtlasNav } from './AtlasUI'
import { PAGES } from './atlasData'

const STATUS = ['All', 'Live', 'Draft', 'Building', 'Failed']
const TYPES = ['All types', 'Full store', 'Product page', 'Pre-sell page']
const EMPTY = {
  Live: ['No live pages', 'Publish a page and it shows here.'],
  Draft: ['No drafts', 'Pages you haven’t published yet show here.'],
  Building: ['Nothing building', 'Pages Atlas is building show here.'],
  Failed: ['No failed pages', 'Pages that couldn’t be built show here.'],
}

export function AtlasPages() {
  const go = useAtlasNav()
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useState('All')
  const [sort, setSort] = useState('Newest')
  const [pages, setPages] = useState(PAGES)
  const [menu, setMenu] = useState(null)
  const type = params.get('type') || 'All types'

  const shown = pages
    .filter((p) => status === 'All' || p.status === status)
    .filter((p) => type === 'All types' || p.type === type)
  if (sort === 'Name') shown.sort((a, b) => a.name.localeCompare(b.name))

  const act = (p, action) => {
    setMenu(null)
    if (action === 'Delete') setPages((ps) => ps.filter((x) => x.id !== p.id))
    if (action === 'Duplicate') setPages((ps) => [{ ...p, id: `${p.id}-copy-${Date.now()}`, name: `${p.name} (copy)`, status: 'Draft', updated: 'Just now' }, ...ps])
    if (action === 'Continue editing' || action === 'Preview') go(`atlas-builder?type=${encodeURIComponent(p.type)}`)
  }

  return (
    <AtlasShell>
      <div className="atlas-page" onClick={() => setMenu(null)}>
        <div className="atlas-page-head">
          <div><h1>Pages</h1><p>Every page you’ve built, published or in draft.</p></div>
          <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => go('atlas-home')}>+ New page</button>
        </div>
        <div className="atlas-filters">
          {STATUS.map((s) => <button key={s} type="button" className={`atlas-chip ${status === s ? 'is-active' : ''}`} onClick={() => setStatus(s)}>{s === 'Draft' ? 'Drafts' : s}</button>)}
          <select aria-label="Type" value={type} onChange={(e) => setParams(e.target.value === 'All types' ? {} : { type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <select aria-label="Store"><option>All stores</option><option>flexform.myshopify.com</option><option>glowhaus.myshopify.com</option></select>
          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}><option>Newest</option><option>Name</option></select>
          {(status !== 'All' || type !== 'All types') && <button type="button" className="atlas-link atlas-muted" onClick={() => { setStatus('All'); setParams({}) }}>Clear all</button>}
        </div>
        {shown.length === 0 ? (
          <div className="atlas-empty">
            <h3>{(EMPTY[status] || ['No pages yet'])[0]}</h3>
            <p>{(EMPTY[status] || [null, 'Try a different search, or clear the filters.'])[1]}</p>
          </div>
        ) : (
          <div className="atlas-lib-grid">
            {shown.map((p) => (
              <div key={p.id} className="atlas-card atlas-lib-card">
                <button type="button" className="atlas-lib-thumb" style={{ background: p.color, width: '100%', border: 0 }} onClick={() => act(p, 'Continue editing')} aria-label={`Open ${p.name}`}>{p.emoji}</button>
                <div className="atlas-lib-meta">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div className="atlas-muted" style={{ fontSize: 12, marginTop: 2 }}>{p.type} · {p.updated}</div>
                  </div>
                  <span className={`atlas-badge ${p.status === 'Live' ? 'atlas-badge--live' : ''}`}>{p.status}</span>
                  <button type="button" className="atlas-menu-btn" aria-label="Page menu" onClick={(e) => { e.stopPropagation(); setMenu(menu === p.id ? null : p.id) }}>⋯</button>
                </div>
                {menu === p.id && (
                  <div className="atlas-menu" onClick={(e) => e.stopPropagation()}>
                    {(p.status === 'Live' ? ['Open in new tab', 'Copy link'] : []).concat(['Continue editing', 'Preview', 'Duplicate', 'Delete']).map((a) => (
                      <button key={a} type="button" onClick={() => act(p, a)} style={a === 'Delete' ? { color: '#b91c1c' } : undefined}>{a}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AtlasShell>
  )
}
