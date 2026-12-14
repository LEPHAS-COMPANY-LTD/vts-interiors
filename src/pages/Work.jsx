import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSite, cld } from '../lib/site.jsx'
import { useQuote } from '../components/Quote.jsx'
import Lightbox from '../components/Lightbox.jsx'
import { WhatsAppIcon } from '../components/icons.jsx'

export default function Work() {
  const { categories, loading } = useSite()
  const { open } = useQuote()
  const [params, setParams] = useSearchParams()
  const [lbIndex, setLbIndex] = useState(null)

  const active = params.get('cat') || 'all'
  const setActive = (slug) => setParams(slug === 'all' ? {} : { cat: slug }, { replace: true })

  const current = useMemo(() => categories.find((c) => c.slug === active), [categories, active])
  const photos = useMemo(() => active === 'all' ? categories.flatMap((c) => c.photos.map((p) => ({ ...p, _cat: c.name }))) : (current?.photos || []).map((p) => ({ ...p, _cat: current?.name })), [categories, active, current])

  useEffect(() => { setLbIndex(null) }, [active])

  return (
    <div className="wrap section">
      <div className="section-head">
        <div className="eyebrow">Portfolio</div>
        <h2 style={{ marginTop: 10 }}>Our Work</h2>
      </div>

      {categories.length > 0 && (
        <div className="center" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 28 }}>
          <button className={'chip' + (active === 'all' ? ' on' : '')} onClick={() => setActive('all')}>All</button>
          {categories.map((c) => <button key={c.id} className={'chip' + (active === c.slug ? ' on' : '')} onClick={() => setActive(c.slug)}>{c.name}</button>)}
        </div>
      )}

      {loading && <div className="masonry">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton photo" style={{ height: 180 + (i % 3) * 70 }} />)}</div>}

      {!loading && photos.length === 0 && (
        <div className="neu card empty">
          <div className="ic">🖼️</div>
          <h3 style={{ fontSize: 24, marginTop: 10 }}>No photos here yet</h3>
          <p className="muted" style={{ marginTop: 8 }}>Photos will appear here once they're uploaded in the admin.</p>
        </div>
      )}

      {!loading && photos.length > 0 && (
        <div className="masonry">
          {photos.map((p, i) => (
            <div key={p.id} className="photo" onClick={() => setLbIndex(i)}>
              <img src={cld(p.image_url, 'f_auto,q_auto,w_720,c_limit')} alt={p.caption || p._cat || 'VTS Interiors'} loading="lazy" />
              {(p.caption || p._cat) && <div className="cap">{p.caption || p._cat}</div>}
            </div>
          ))}
        </div>
      )}

      {photos.length > 0 && (
        <div className="center" style={{ marginTop: 34 }}>
          <button className="btn btn-wa" onClick={() => open(current?.name || '')}><WhatsAppIcon /> Like what you see? Get a quote</button>
        </div>
      )}

      {lbIndex !== null && <Lightbox photos={photos} index={lbIndex} setIndex={setLbIndex} onClose={() => setLbIndex(null)} categoryName={photos[lbIndex]?._cat} />}
    </div>
  )
}
