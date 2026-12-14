import { useState } from 'react'
import { api } from '../../lib/api.js'
import { useAuth } from '../../lib/auth.jsx'
import { useToast } from '../../components/ui.jsx'

export default function AccountPanel() {
  const { admin, refresh } = useAuth()
  const toast = useToast()
  const [name, setName] = useState(admin?.name || '')
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(e) {
    e.preventDefault()
    const nameChanged = name.trim() && name.trim() !== (admin?.name || '')
    const wantsPassword = next.length > 0

    if (!nameChanged && !wantsPassword) return toast.err('Change your name or set a new password first.')
    if (!current) return toast.err('Enter your current password to confirm.')
    if (wantsPassword) {
      if (next.length < 8) return toast.err('New password must be at least 8 characters.')
      if (next !== confirm) return toast.err('The new passwords do not match.')
    }

    setBusy(true)
    try {
      const body = { current_password: current }
      if (nameChanged) body.name = name.trim()
      if (wantsPassword) body.new_password = next
      await api.patch('account', body)
      await refresh?.()
      toast.ok(wantsPassword ? 'Account updated. Your new password is now active.' : 'Account updated.')
      setCurrent(''); setNext(''); setConfirm('')
    } catch (err) {
      toast.err(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={save} className="neu card" style={{ maxWidth: 520 }}>
      <h3 style={{ fontSize: 20, marginBottom: 4 }}>Your account</h3>
      <p className="muted" style={{ fontSize: 13.5, marginBottom: 18 }}>
        Change the name shown in the admin area and update your sign-in password.
        You sign in with <strong>{admin?.email}</strong>.
      </p>

      <div className="field">
        <label>Display name</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </div>

      <div style={{ height: 1, background: 'var(--line, rgba(0,0,0,.08))', margin: '18px 0' }} />

      <p className="muted" style={{ fontSize: 13, marginBottom: 12 }}>
        To change your password, fill these in. Leave them blank to keep your current password.
      </p>
      <div className="field">
        <label>New password</label>
        <input className="input" type="password" value={next} onChange={(e) => setNext(e.target.value)}
          placeholder="At least 8 characters" autoComplete="new-password" />
      </div>
      <div className="field">
        <label>Confirm new password</label>
        <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password" />
      </div>

      <div style={{ height: 1, background: 'var(--line, rgba(0,0,0,.08))', margin: '18px 0' }} />

      <div className="field">
        <label>Current password <span className="muted">(required to save any change)</span></label>
        <input className="input" type="password" value={current} onChange={(e) => setCurrent(e.target.value)}
          autoComplete="current-password" />
      </div>

      <button className="btn btn-primary" disabled={busy} style={{ marginTop: 4 }}>
        {busy ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  )
}
