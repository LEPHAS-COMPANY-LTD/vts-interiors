import { useState, useEffect } from 'react'
import { api } from '../../lib/api.js'
import { useToast } from '../../components/ui.jsx'

const FIELDS = [
  ['business_name', 'Business name'], ['tagline', 'Tagline'],
  ['phone', 'Phone'], ['whatsapp', 'WhatsApp number (intl, e.g. 254718692098)'],
  ['email', 'Email'], ['location', 'Location'],
  ['instagram', 'Instagram link'], ['facebook', 'Facebook link'],
  ['tiktok', 'TikTok link'], ['twitter', 'X / Twitter link'], ['youtube', 'YouTube link'],
]

export default function SettingsPanel({ settings, reload }) {
  const toast = useToast()
  const [f, setF] = useState(null)
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))

  useEffect(() => {
    if (settings) {
      const init = { about: settings.about || '' }
      for (const [k] of FIELDS) init[k] = settings[k] || ''
      setF(init)
    }
  }, [settings])

  async function save(e) {
    e.preventDefault(); setBusy(true)
    try { await api.patch('settings', f); toast.ok('Saved.'); reload() }
    catch (err) { toast.err(err.message) } finally { setBusy(false) }
  }

  if (!f) return <div className="skeleton" style={{ height: 240 }} />

  return (
    <form onSubmit={save} className="neu card" style={{ maxWidth: 680 }}>
      <h3 style={{ fontSize: 20, marginBottom: 4 }}>Business details</h3>
      <p className="muted" style={{ fontSize: 13.5, marginBottom: 18 }}>These show across the site. The WhatsApp number powers every “Order / Quote” button.</p>
      <div className="row">
        {FIELDS.map(([k, label]) => (
          <div className="field" key={k} style={{ flex: k === 'business_name' || k === 'tagline' ? '1 1 100%' : '1 1 240px' }}>
            <label>{label}</label>
            <input className="input" value={f[k]} onChange={(e) => set(k, e.target.value)} />
          </div>
        ))}
      </div>
      <div className="field"><label>About (optional)</label>
        <textarea className="input" rows={3} value={f.about} onChange={(e) => set('about', e.target.value)} /></div>
      <button className="btn btn-primary" disabled={busy} style={{ marginTop: 4 }}>{busy ? 'Saving…' : 'Save details'}</button>
    </form>
  )
}
