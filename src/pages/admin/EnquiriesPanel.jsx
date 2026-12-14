import { api } from '../../lib/api.js'
import { waLink } from '../../lib/whatsapp.js'
import { useToast, ConfirmButton } from '../../components/ui.jsx'
import { WhatsAppIcon } from '../../components/icons.jsx'

const NEXT = { new: 'contacted', contacted: 'done', done: 'new' }
const LABEL = { new: 'New', contacted: 'Contacted', done: 'Done' }

export default function EnquiriesPanel({ enquiries, reload }) {
  const toast = useToast()

  async function cycle(e) {
    try { await api.patch('enquiries/' + e.id, { status: NEXT[e.status] }); reload() } catch (err) { toast.err(err.message) }
  }
  async function del(id) {
    try { await api.del('enquiries/' + id); reload() } catch (e) { toast.err(e.message) }
  }

  if (!enquiries) return <div className="skeleton" style={{ height: 160 }} />
  if (enquiries.length === 0) {
    return <div className="neu card empty"><div className="ic">📩</div><h3 style={{ fontSize: 22, marginTop: 10 }}>No quotation requests yet</h3><p className="muted" style={{ marginTop: 8 }}>When someone fills in the “Get a free quote” form, it shows here with their WhatsApp number.</p></div>
  }

  return (
    <ul className="list">
      {enquiries.map((e) => {
        const reply = waLink(e.phone, `Hello ${e.name}, thank you for contacting VTS Interiors${e.service ? ` about ${e.service}` : ''}. Here is your quotation:`)
        return (
          <li key={e.id} className="neu-sm" style={{ padding: '16px 18px', marginBottom: 10 }}>
            <div className="between">
              <div>
                <strong style={{ fontSize: 16 }}>{e.name}</strong>
                <span className={'badge ' + (e.status === 'new' ? 'new' : 'ok')} style={{ marginLeft: 10 }}>{LABEL[e.status]}</span>
              </div>
              <span className="faint" style={{ fontSize: 12.5 }}>{new Date(e.created_at).toLocaleDateString()}</span>
            </div>
            <div className="muted" style={{ fontSize: 14, marginTop: 6 }}>
              {e.service && <span>Wants: <strong>{e.service}</strong> · </span>}
              <a href={`tel:${e.phone}`} style={{ color: 'var(--accent)' }}>{e.phone}</a>
            </div>
            {e.message && <div className="neu-inset" style={{ padding: '10px 13px', borderRadius: 12, marginTop: 10, fontSize: 13.5 }}>{e.message}</div>}
            <div className="row" style={{ gap: 8, marginTop: 12 }}>
              <a className="btn btn-wa btn-sm" href={reply} target="_blank" rel="noreferrer"><WhatsAppIcon /> Reply on WhatsApp</a>
              <button className="btn btn-sm" onClick={() => cycle(e)}>Mark {LABEL[NEXT[e.status]]}</button>
              <ConfirmButton className="btn btn-sm" label="Delete?" onConfirm={() => del(e.id)}>Delete</ConfirmButton>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
