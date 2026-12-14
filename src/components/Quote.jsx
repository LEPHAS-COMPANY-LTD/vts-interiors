import { createContext, useContext, useState, useCallback } from 'react'
import { api } from '../lib/api.js'
import { useSite } from '../lib/site.jsx'
import { waLink, toIntl } from '../lib/whatsapp.js'
import { useToast, Modal } from './ui.jsx'
import { WhatsAppIcon } from './icons.jsx'

const QuoteCtx = createContext(null)
export function useQuote() { return useContext(QuoteCtx) || { open() {} } }

export function QuoteProvider({ children }) {
  const [service, setService] = useState(null)   // null = closed
  const open = useCallback((s = '') => setService(s || ''), [])
  return (
    <QuoteCtx.Provider value={{ open }}>
      {children}
      {service !== null && <QuoteModal initialService={service} onClose={() => setService(null)} />}
    </QuoteCtx.Provider>
  )
}

function QuoteModal({ initialService, onClose }) {
  const { settings, categories } = useSite()
  const toast = useToast()
  const [f, setF] = useState({ name: '', phone: '', service: initialService || '', message: '' })
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))
  const bizWa = settings.whatsapp || settings.phone || ''

  async function submit(e) {
    e.preventDefault()
    if (!f.name.trim()) { toast.err('Please enter your name.'); return }
    if (!f.phone.trim()) { toast.err('Please enter your WhatsApp number.'); return }
    setBusy(true)
    try {
      await api.post('public/enquiry', { name: f.name.trim(), phone: toIntl(f.phone), service: f.service || null, message: f.message.trim() || null })
      // Open WhatsApp so the request lands straight in VTS's chat.
      const msg = `Hello VTS Interiors, I'd like a free quotation.\n\nName: ${f.name.trim()}\n` +
        (f.service ? `Service: ${f.service}\n` : '') +
        (f.message.trim() ? `Details: ${f.message.trim()}\n` : '') +
        `My WhatsApp: ${f.phone.trim()}`
      window.open(waLink(bizWa, msg), '_blank')
      toast.ok('Opening WhatsApp — send the message to finish.')
      onClose()
    } catch (err) {
      toast.err(err.message || 'Could not send.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Get a free quotation" onClose={onClose}>
      <p className="muted" style={{ fontSize: 14, marginTop: -6, marginBottom: 16 }}>
        Fill this in and we'll continue on WhatsApp — you'll get your quotation, invoice and updates right there.
      </p>
      <form onSubmit={submit}>
        <div className="row">
          <div className="field"><label>Your name</label>
            <input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} required /></div>
          <div className="field"><label>WhatsApp number</label>
            <input className="input" inputMode="tel" placeholder="07XX XXX XXX" value={f.phone} onChange={(e) => set('phone', e.target.value)} required /></div>
        </div>
        <div className="field"><label>What do you need?</label>
          <select className="select" value={f.service} onChange={(e) => set('service', e.target.value)}>
            <option value="">Choose a service (optional)</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="field"><label>Details (optional)</label>
          <textarea className="input" rows={3} value={f.message} onChange={(e) => set('message', e.target.value)}
            placeholder="Tell us about your space, rooms, style…" /></div>
        <button className="btn btn-wa btn-block" disabled={busy} style={{ marginTop: 6 }}>
          <WhatsAppIcon /> {busy ? 'Sending…' : 'Continue on WhatsApp'}
        </button>
      </form>
    </Modal>
  )
}
