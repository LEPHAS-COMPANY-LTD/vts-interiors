import { useState, useRef, useEffect } from 'react'
import { api } from '../../lib/api.js'
import { cld } from '../../lib/site.jsx'
import { uploadImage } from '../../lib/upload.js'
import { useToast, ConfirmButton } from '../../components/ui.jsx'

export default function PhotosPanel({ categories, loaded, reload }) {
  const toast = useToast()
  const [catId, setCatId] = useState('')
  const [busy, setBusy] = useState(0)
  const fileRef = useRef()

  useEffect(() => { if (!catId && categories[0]) setCatId(categories[0].id) }, [categories, catId])

  const current = categories.find((c) => c.id === catId)

  async function onFiles(e) {
    const files = [...(e.target.files || [])]
    e.target.value = ''
    if (!catId) { toast.err('Pick a category first.'); return }
    if (!files.length) return
    setBusy(files.length)
    let ok = 0
    for (const file of files) {
      try {
        const { url, publicId } = await uploadImage(file)
        await api.post('photos', { category_id: catId, image_url: url, public_id: publicId })
        ok++
      } catch (err) { toast.err(err.message || 'Upload failed.') }
      setBusy((b) => b - 1)
    }
    if (ok) { toast.ok(`Uploaded ${ok} photo${ok === 1 ? '' : 's'}.`); reload() }
  }

  async function del(id) {
    try { await api.del('photos/' + id); toast.ok('Removed.'); reload() } catch (e) { toast.err(e.message) }
  }
  async function caption(p) {
    const text = prompt('Caption for this photo (optional):', p.caption || '')
    if (text === null) return
    try { await api.patch('photos/' + p.id, { caption: text }); reload() } catch (e) { toast.err(e.message) }
  }

  if (loaded && categories.length === 0) {
    return (
      <div className="neu card empty">
        <div className="ic">🏷️</div>
        <h3 style={{ fontSize: 22, marginTop: 10 }}>Add a category first</h3>
        <p className="muted" style={{ marginTop: 8 }}>Go to the <strong>Categories</strong> tab and create one (e.g. Interiors), then come back to upload photos into it.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="between" style={{ marginBottom: 16, gap: 12 }}>
        <select className="select" style={{ maxWidth: 260 }} value={catId} onChange={(e) => setCatId(e.target.value)}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.photos.length})</option>)}
        </select>
        <div className="row" style={{ gap: 8 }}>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFiles} />
          <button className="btn btn-primary btn-sm" disabled={busy > 0 || !catId} onClick={() => fileRef.current?.click()}>
            {busy > 0 ? `Uploading ${busy}…` : '+ Upload photos'}
          </button>
        </div>
      </div>

      {!current || current.photos.length === 0 ? (
        <div className="neu card empty">
          <div className="ic">📷</div>
          <h3 style={{ fontSize: 22, marginTop: 10 }}>No photos in “{current?.name}” yet</h3>
          <p className="muted" style={{ marginTop: 8 }}>Tap “Upload photos” to add some. You can select several at once.</p>
        </div>
      ) : (
        <div className="masonry">
          {current.photos.map((p) => (
            <div key={p.id} className="photo" style={{ cursor: 'default' }}>
              <img src={cld(p.image_url, 'f_auto,q_auto,w_600,c_limit')} alt={p.caption || ''} loading="lazy" />
              <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 6 }}>
                <button className="btn btn-sm" style={{ padding: '6px 10px' }} onClick={() => caption(p)} title="Caption">✎</button>
                <ConfirmButton className="btn btn-sm" label="Delete?" onConfirm={() => del(p.id)}>✕</ConfirmButton>
              </div>
              {p.caption && <div className="cap" style={{ opacity: 1 }}>{p.caption}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
