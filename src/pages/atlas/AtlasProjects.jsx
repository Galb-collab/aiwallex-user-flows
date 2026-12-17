import React, { useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { AtlasShell, useAtlasNav, Modal } from './AtlasUI'
import { PROJECTS } from './atlasData'

export function AtlasProjects() {
  const go = useAtlasNav()
  const [projects, setProjects] = useState(PROJECTS)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')

  const create = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    const id = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
    setProjects([{ id, name: name.trim(), updated: 'Just now', files: [], personas: [] }, ...projects])
    setCreating(false)
    go(`atlas-projects/${id}?name=${encodeURIComponent(name.trim())}`)
  }

  return (
    <AtlasShell>
      <div className="atlas-page">
        <div className="atlas-page-head">
          <div><h1>Projects</h1><p>Research, personas and angles to build your pages from.</p></div>
          <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => setCreating(true)}>+ New project</button>
        </div>
        {projects.length === 0 ? (
          <div className="atlas-empty"><h3>No projects yet</h3><p>A project keeps a brand’s research, personas and angles together, so every page you build for it starts from them.</p></div>
        ) : (
          <div className="atlas-lib-grid">
            {projects.map((p) => (
              <button key={p.id} type="button" className="atlas-card atlas-widget" style={{ textAlign: 'left' }} onClick={() => go(`atlas-projects/${p.id}`)}>
                <h3 style={{ fontSize: 17, marginBottom: 6 }}>{p.name}</h3>
                <p className="atlas-muted" style={{ fontSize: 13 }}>{p.personas.length} personas · {p.files.length} research files</p>
                <p className="atlas-muted" style={{ fontSize: 12, marginTop: 10 }}>Updated {p.updated}</p>
              </button>
            ))}
          </div>
        )}
      </div>
      {creating && (
        <Modal onClose={() => setCreating(false)}>
          <form onSubmit={create}>
            <h2>New project</h2>
            <label className="atlas-label" htmlFor="atlas-project-name" style={{ marginTop: 14 }}>Project name</label>
            <input id="atlas-project-name" className="atlas-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Brand or product line" />
            <div className="atlas-modal-actions">
              <button type="button" className="atlas-btn" onClick={() => setCreating(false)}>Cancel</button>
              <button type="submit" className="atlas-btn atlas-btn--primary">Create</button>
            </div>
          </form>
        </Modal>
      )}
    </AtlasShell>
  )
}

export function AtlasProject() {
  const { projectId } = useParams()
  const go = useAtlasNav()
  const base = PROJECTS.find((p) => p.id === projectId)
  const [params] = useSearchParams()
  const queryName = params.get('name')
  const [project, setProject] = useState(base || { id: projectId, name: queryName || 'New project', files: [], personas: [] })
  const [modal, setModal] = useState(null) // extract | generate
  const [follow, setFollow] = useState('Stick to my research')
  const [who, setWho] = useState('')
  const [working, setWorking] = useState(false)

  const addFile = () => setProject((p) => ({ ...p, files: [...p.files, `research-notes-${p.files.length + 1}.pdf`] }))

  const generate = () => {
    setWorking(true)
    setTimeout(() => {
      setWorking(false)
      setModal(null)
      setProject((p) => ({
        ...p,
        personas: [
          ...p.personas,
          {
            name: who.trim() ? who.trim().split(' ').slice(0, 3).join(' ') : 'Busy Parent Pat',
            who: who.trim() || 'Busy parents who buy organic snacks.',
            age: '30–45',
            pains: 'No time to research products; wants proof it’s worth it.',
            angles: [{ name: 'Time saver', hook: 'Five minutes a day is all it takes.' }],
          },
        ],
      }))
    }, 1200)
  }

  return (
    <AtlasShell>
      <div className="atlas-page">
        <button type="button" className="atlas-link atlas-muted" onClick={() => go('atlas-projects')}>← Back to Projects</button>
        <div className="atlas-page-head" style={{ marginTop: 12 }}>
          <div><h1>{project.name}</h1></div>
          <button type="button" className="atlas-btn atlas-btn--primary" onClick={() => go('atlas-home')}>Build with this project</button>
        </div>

        <div className="atlas-grid-2" style={{ gridTemplateColumns: '1fr 2fr', alignItems: 'start' }}>
          <section className="atlas-card atlas-widget">
            <h3>Research &amp; context</h3>
            {project.files.map((f) => (
              <div key={f} className="atlas-file">📄 <span style={{ flex: 1 }}>{f}</span>
                <button type="button" className="atlas-menu-btn" aria-label={`Remove ${f}`} onClick={() => setProject((p) => ({ ...p, files: p.files.filter((x) => x !== f) }))}>✕</button>
              </div>
            ))}
            <button type="button" className="atlas-dropzone" style={{ width: '100%' }} onClick={addFile}>Drop research files here or <u>browse</u></button>
            {project.files.length > 0 && (
              <button type="button" className="atlas-btn atlas-btn--sm atlas-btn--block" style={{ marginTop: 12 }} onClick={() => setModal('extract')}>Extract personas</button>
            )}
          </section>

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 18 }}>Personas &amp; angles</h3>
              <button type="button" className="atlas-btn atlas-btn--sm" onClick={() => setModal('generate')}>✦ Generate</button>
            </div>
            {project.personas.length === 0 ? (
              <div className="atlas-card atlas-empty">
                <h3>No personas yet</h3>
                <p>Extract them from your research, or let Atlas write them.</p>
                <button type="button" className="atlas-btn atlas-btn--primary atlas-btn--sm" onClick={() => setModal('generate')}>Generate with AI</button>
              </div>
            ) : (
              <div className="atlas-grid-2">
                {project.personas.map((p) => (
                  <div key={p.name} className="atlas-card atlas-persona">
                    <h3>{p.name}</h3>
                    <p className="atlas-muted" style={{ fontSize: 13 }}>{p.who}</p>
                    <p style={{ fontSize: 13, marginTop: 8 }}><strong>Age range:</strong> {p.age}</p>
                    <p style={{ fontSize: 13, marginTop: 4 }}><strong>Pain points and desires:</strong> {p.pains}</p>
                    {p.angles.map((a) => (
                      <div key={a.name} className="atlas-angle"><strong>{a.name}</strong><br />“{a.hook}”</div>
                    ))}
                  </div>
                ))}
              </div>
            )}
            <h3 style={{ fontSize: 18, margin: '28px 0 12px' }}>Pages &amp; offers</h3>
            <div className="atlas-card atlas-empty" style={{ padding: 28 }}>
              <h3>No pages or offers yet</h3>
              <p>What you build with this project picked shows here.</p>
            </div>
          </section>
        </div>
      </div>

      {modal === 'extract' && (
        <Modal onClose={() => setModal(null)}>
          <h2>Extract personas from your research?</h2>
          <p className="atlas-muted">Choose how closely Atlas should follow it.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }} role="radiogroup" aria-label="How closely Atlas follows your research">
            {['Stick to my research', 'Use as inspiration'].map((o) => (
              <button key={o} type="button" role="radio" aria-checked={follow === o} className="atlas-option" style={{ marginBottom: 0, borderColor: follow === o ? 'var(--a-navy)' : undefined }} onClick={() => setFollow(o)}>
                <span className="atlas-option-title" style={{ fontSize: 14 }}>{o}</span>
              </button>
            ))}
          </div>
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => setModal(null)}>Cancel</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={generate}>{working ? 'Extracting personas…' : 'Extract personas'}</button>
          </div>
        </Modal>
      )}
      {modal === 'generate' && (
        <Modal onClose={() => setModal(null)}>
          <h2>Who are you selling to?</h2>
          <p className="atlas-muted">Needed while there’s no research to go by.</p>
          <input className="atlas-input" style={{ marginTop: 14 }} placeholder="Busy parents who buy organic snacks" value={who} onChange={(e) => setWho(e.target.value)} />
          <div className="atlas-modal-actions">
            <button type="button" className="atlas-btn" onClick={() => setModal(null)}>Cancel</button>
            <button type="button" className="atlas-btn atlas-btn--primary" onClick={generate}>{working ? 'Writing personas…' : 'Generate'}</button>
          </div>
        </Modal>
      )}
    </AtlasShell>
  )
}
