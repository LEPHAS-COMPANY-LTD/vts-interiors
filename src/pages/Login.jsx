import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../lib/auth.jsx'
import { useToast, ThemeToggle } from '../components/ui.jsx'
import { Logo } from '../components/Logo.jsx'

export default function Login() {
  const { login, admin } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  if (admin) nav('/admin', { replace: true })

  async function submit(e) {
    e.preventDefault(); setBusy(true)
    try { await login(email.trim(), password); nav('/admin', { replace: true }) }
    catch (err) { toast.err(err.message || 'Could not sign in.') } finally { setBusy(false) }
  }

  return (
    <div className="wrap" style={{ maxWidth: 440, paddingTop: 20 }}>
      <div className="between" style={{ margin: '14px 0 26px' }}>
        <Link className="btn btn-sm btn-ghost" to="/">← Back to site</Link>
        <ThemeToggle />
      </div>
      <div className="neu card reveal">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}><Logo size={46} stacked /></div>
        <h1 style={{ fontSize: 26, textAlign: 'center' }}>Admin sign in</h1>
        <form onSubmit={submit} style={{ marginTop: 20 }}>
          <div className="field"><label>Email</label>
            <input className="input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="field"><label>Password</label>
            <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <button className="btn btn-primary btn-block" disabled={busy} style={{ marginTop: 6 }}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
    </div>
  )
}
