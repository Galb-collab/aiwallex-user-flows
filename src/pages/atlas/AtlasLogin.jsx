import React, { useEffect, useState } from 'react'
import { useAtlas, useAtlasNav, Emblem, Stars } from './AtlasUI'

const BRANDS = ['OAKFIELD', 'NORTHLINE', 'mavera', 'KINDRA', 'solace', 'PEAKWELL', 'lumen']
const TILES = [
  { label: 'Product page', bg: 'linear-gradient(135deg,#f4ede4,#c8a27a)' },
  { label: 'Store', bg: 'linear-gradient(135deg,#eef2ea,#6b8f5e)' },
  { label: 'Pre-sell page', bg: 'linear-gradient(135deg,#eef4f7,#4f8fb8)' },
]

export function AtlasLogin() {
  const atlas = useAtlas()
  const go = useAtlasNav()
  const [mode, setMode] = useState('signup') // signup | signin
  const [step, setStep] = useState('email') // email | code
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [resendIn, setResendIn] = useState(0)

  useEffect(() => {
    if (resendIn <= 0) return undefined
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [resendIn])

  const sendCode = (e) => {
    e.preventDefault()
    if (!email.trim()) return setError('Enter your email address.')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.')
    setError('')
    setStep('code')
    setResendIn(30)
  }

  const verify = (e) => {
    e.preventDefault()
    if (code.length !== 6) return setError('Enter the 6-digit code from the email.')
    if (code !== '123456') return setError('That code isn’t right. Check the email and try again.')
    atlas.update({ email })
    // New accounts go to the setup funnel; returning users land on Home.
    if (mode === 'signin' || atlas.onboarded) go('atlas-home')
    else go('atlas-funnel/store')
  }

  const google = () => {
    atlas.update({ email: 'you@gmail.com' })
    go(mode === 'signin' || atlas.onboarded ? 'atlas-home' : 'atlas-funnel/store')
  }

  return (
    <div className="atlas-login">
      <header className="atlas-login-header"><span className="atlas-brand"><Emblem /> Atlas</span></header>
      <div className="atlas-login-panel">
        <section className="atlas-login-form" aria-labelledby="atlas-login-title">
          {step === 'email' ? (
            <form onSubmit={sendCode} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h1 id="atlas-login-title">{mode === 'signup' ? 'Create your account.' : 'Welcome back.'}</h1>
              <button type="button" className="atlas-btn atlas-btn--block" onClick={google}>
                <span style={{ fontWeight: 700, color: '#4285f4' }}>G</span> Continue with Google
              </button>
              <div className="atlas-divider">or</div>
              <div>
                <label className="atlas-label" htmlFor="atlas-login-email">Email</label>
                <input id="atlas-login-email" type="email" autoComplete="email" className="atlas-input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                {error && <p className="atlas-error" role="alert">{error}</p>}
              </div>
              <button type="submit" className="atlas-btn atlas-btn--primary atlas-btn--block">Continue →</button>
              <p className="atlas-muted" style={{ fontSize: 13, textAlign: 'center' }}>
                By continuing, you agree to our <a className="atlas-link" href="#terms">Terms of Service</a> and <a className="atlas-link" href="#privacy">Privacy Policy</a>.
              </p>
              <p style={{ textAlign: 'center', marginTop: 24 }} className="atlas-muted">
                {mode === 'signup' ? 'Already have an account? ' : 'New to Atlas? '}
                <button type="button" className="atlas-link" style={{ color: 'var(--a-text)' }} onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}>
                  {mode === 'signup' ? 'Sign in' : 'Create an account'}
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={verify} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h1 id="atlas-login-title">Check your email</h1>
              <p className="atlas-muted">We sent a 6-digit code to <strong style={{ color: 'var(--a-text)' }}>{email}</strong>. It works for 10 minutes.</p>
              <div>
                <label className="atlas-label" htmlFor="atlas-code">Sign-in code</label>
                <input id="atlas-code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="atlas-input atlas-otp" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus />
                {error && <p className="atlas-error" role="alert">{error}</p>}
                <p className="atlas-muted" style={{ fontSize: 12, marginTop: 8 }}>Prototype: use code 123456.</p>
              </div>
              <button type="submit" className="atlas-btn atlas-btn--primary atlas-btn--block">Continue</button>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="atlas-link atlas-muted" onClick={() => { setStep('email'); setCode(''); setError('') }}>Use a different email</button>
                <button type="button" className="atlas-link atlas-muted" disabled={resendIn > 0} onClick={() => setResendIn(30)}>
                  {resendIn > 0 ? `Send a new code in ${resendIn}s` : 'Send a new code'}
                </button>
              </div>
            </form>
          )}
        </section>
        <aside className="atlas-login-showcase" aria-label="Built with Atlas">
          <h2>Big ideas.<br />Built with Atlas.</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><Stars /> 4.9 · 380 reviews on Trustpilot</div>
          <div className="atlas-showcase-grid">
            <div className="atlas-brand-list">{BRANDS.map((b) => <span key={b}>{b}</span>)}</div>
            <div className="atlas-showcase-tiles">
              {TILES.map((t) => <div key={t.label} className="atlas-tile" style={{ background: t.bg }}><span>{t.label}</span></div>)}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
