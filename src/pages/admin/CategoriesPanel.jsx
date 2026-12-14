import { useState } from 'react'
import { api } from '../../lib/api.js'
import { useToast, ConfirmButton } from '../../components/ui.jsx'

export default function CategoriesPanel({ categories, reload }) {
  const toast = useToast()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)

  async function add(e) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    try { await api.post('categories', { name: name.trim() }); setName(''); toast.ok('Category added.'); reload() }
    catch (err) { toast.err(err.message) } finally { setBusy(false) }
  }
  async function rename(c) {
    const v = prompt('Rename category:', c.name)
    if (!v || !v.trim() || v.trim() === c.name) return
    try { await api.patch('categories/' + c.id, { name: v.trim() }); reload() } catch (e) { toast.err(e.message) }
  }
  async function del(c) {
    try { await api.del('categories/' + c.id); toast.ok('Category removed.'); reload() } catch (e) { toast.err(e.message) }
  }
  async function move(c, dir) {
    const idx = categories.findIndex((x) => x.id === c.id)
    const other = categories[idx + dir]
    if (!other) return
    try {
      await api.patch('categories/' + c.id, { sort: other.sort })
      await api.patch('categories/' + other.id, { sort: c.sort })
      reload()
    } catch (e) { toast.err(e.message) }
  }

  return (
    <div>
      <form onSubmit={add} className="neu card" style={{ marginBottom: 20 }}>
        <div className="between" style={{ gap: 12, alignItems: 'flex-end' }}>
          <div className="field" style={{ flex: 1, marginBottom: 0 }}>
            <label>New category</label>
            <input className="input" placeholder="e.g. Interiors, Wardrobes, Kitchen Cabinets, Roofing…" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <button className="btn btn-primary" disabled={busy || !name.trim()}>Add</button>
        </div>
      </form>

      {categories.length === 0 ? (
        <div className="neu card empty"><div className="ic">🗂️</div><h3 style={{ fontSize: 22, marginTop: 10 }}>No categories yet</h3><p className="muted" style={{ marginTop: 8 }}>Add your first one above.</p></div>
      ) : (
        <ul className="list">
          {categories.map((c, i) => (
            <li key={c.id} className="neu-sm" style={{ padding: '14px 18px', marginBottom: 10 }}>
              <div className="between">
                <div>
                  <strong style={{ fontSize: 16 }}>{c.name}</strong>
                  <span className="muted" style={{ fontSize: 13, marginLeft: 8 }}>{c.photos.length} photo{c.photos.length === 1 ? '' : 's'}</span>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <button className="btn btn-sm" disabled={i === 0} onClick={() => move(c, -1)} title="Move up">↑</button>
                  <button className="btn btn-sm" disabled={i === categories.length - 1} onClick={() => move(c, 1)} title="Move down">↓</button>
                  <button className="btn btn-sm" onClick={() => rename(c)}>Rename</button>
                  <ConfirmButton className="btn btn-sm" label="Delete + photos?" onConfirm={() => del(c)}>Delete</ConfirmButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
