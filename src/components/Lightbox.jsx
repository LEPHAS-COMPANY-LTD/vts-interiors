import { useEffect, useCallback } from 'react'
import { useSite, cld } from '../lib/site.jsx'
import { waLink } from '../lib/whatsapp.js'
import { WhatsAppIcon } from './icons.jsx'
import { useQuote } from './Quote.jsx'

export default function Lightbox({ photos, index, setIndex, onClose, categoryName }) {
  const { settings } = useSite()
  const { open } = useQuote()
  const photo = photos[index]

  const prev = useCallback(() => setIndex((i) => (i - 1 + photos.length) % photos.length), [photos.length, setIndex])
  const next = useCallback(() => setIndex((i) => (i + 1) % photos.length), [photos.length, setIndex])

  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowLeft') prev(); if (e.key === 'ArrowRight') next() }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [onClose, prev, next])

  if (!photo) return null
  const bizWa = settings.whatsapp || settings.phone || ''
  const msg = `Hello VTS Interiors, I like this ${categoryName || 'design'} and I'd like a quotation.`

  return (
    <div className="lightbox" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <button className="lb-close" onClick={onClose} aria-label="Close">✕</button>
      {photos.length > 1 && <button className="lb-nav prev" onClick={prev} aria-label="Previous">‹</button>}
      {photos.length > 1 && <button className="lb-nav next" onClick={next} aria-label="Next">›</button>}
      <img src={cld(photo.image_url, 'f_auto,q_auto,w_1600,c_limit')} alt={photo.caption || categoryName || 'VTS Interiors project'} />
      <div className="lb-bar">
        {photo.caption && <span style={{ color: '#fff', opacity: 0.85, fontSize: 14 }}>{photo.caption}</span>}
        <a className="btn btn-wa btn-sm" href={waLink(bizWa, msg)} target="_blank" rel="noreferrer"><WhatsAppIcon /> Order this on WhatsApp</a>
        <button className="btn btn-sm" style={{ color: '#fff', background: 'rgba(255,255,255,0.14)', boxShadow: 'none' }} onClick={() => { onClose(); open(categoryName || '') }}>Get a quote</button>
      </div>
    </div>
  )
}
