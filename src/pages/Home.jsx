import { Link } from 'react-router-dom'
import { useSite, cld } from '../lib/site.jsx'
import { useQuote } from '../components/Quote.jsx'
import { waLink } from '../lib/whatsapp.js'
import { WhatsAppIcon } from '../components/icons.jsx'

export default function Home() {
  const { settings, categories, loading } = useSite()
  const { open } = useQuote()
  const bizWa = settings.whatsapp || settings.phone || ''
  const withPhotos = categories.filter((c) => c.cover)
  const show = (withPhotos.length ? withPhotos : categories).slice(0, 6)

  return (
    <>
      <section className="hero reveal">
        <div className="hero-inner">
          <div className="hero-copy">
            <img className="hero-logo" src="/logo.png" alt="VTS Interiors" />
            <div className="eyebrow">Interiors · Wardrobes · Kitchens · Roofing</div>
            <h1 className="hero-title">Cozy, modern <em>interiors</em></h1>
            <p className="hero-lede">
              {settings.tagline || 'Design, fitted wardrobes, kitchen cabinets, roofing and fine finishing — crafted for Kenyan homes, quoted and handled over WhatsApp.'}
            </p>
            <div className="hero-cta">
              <Link to="/work" className="btn btn-primary">View Our Work</Link>
              <button className="btn btn-outline" onClick={() => open('')}><WhatsAppIcon /> Free Quotation</button>
            </div>
          </div>
          <div className="hero-photo" style={{ aspectRatio: '1 / 1', background: 'var(--espresso)' }}>
            <img src="/brand-hero.jpg" alt="VTS Interiors — cozy, modern interiors: kitchens, wardrobes, roofing and finishing" style={{ objectPosition: 'center' }} />
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="section-head">
          <div className="eyebrow">What we do</div>
          <h2>Our Services</h2>
          <p>Every space is built to order — browse the work by category, then start a free quote on WhatsApp.</p>
        </div>

        {loading && (
          <div className="cat-grid">{[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ aspectRatio: '4/3' }} />)}</div>
        )}

        {!loading && categories.length === 0 && (
          <div className="neu card empty">
            <div className="ic">🏷️</div>
            <h3 style={{ fontSize: 24, marginTop: 10 }}>No categories yet</h3>
            <p className="muted" style={{ marginTop: 8 }}>Sign in to the admin to add your first category (Interiors, Wardrobes, Kitchen Cabinets, Roofing…) and upload photos.</p>
          </div>
        )}

        {!loading && categories.length > 0 && (
          <div className="cat-grid">
            {show.map((c) => (
              <Link key={c.id} to={`/work?cat=${c.slug}`} className="cat-card">
                {c.cover
                  ? <img src={cld(c.cover, 'f_auto,q_auto,w_700,h_520,c_fill')} alt={c.name} loading="lazy" />
                  : <div className="neu-inset" style={{ position: 'absolute', inset: 0 }} />}
                <div className="label"><h3>{c.name}</h3><span>{c.photos.length} photo{c.photos.length === 1 ? '' : 's'}</span></div>
              </Link>
            ))}
          </div>
        )}

        {categories.length > 0 && (
          <div className="center" style={{ marginTop: 34 }}>
            <Link to="/work" className="btn">See everything</Link>
          </div>
        )}
      </section>

      <section className="wrap" style={{ margin: '10px auto 24px' }}>
        <div className="band" style={{ padding: 'clamp(40px,6vw,68px) clamp(24px,5vw,56px)', textAlign: 'center' }}>
          <div className="eyebrow">Free quotation</div>
          <h2 style={{ fontSize: 'clamp(30px,5vw,52px)', marginTop: 12 }}>Ready to transform your space?</h2>
          <p style={{ marginTop: 14, maxWidth: 520, marginInline: 'auto' }}>
            Tell us what you have in mind — we'll send your free quotation and handle everything over WhatsApp.
          </p>
          <div className="hero-cta" style={{ marginTop: 28, justifyContent: 'center' }}>
            <button className="btn btn-wa" onClick={() => open('')}><WhatsAppIcon /> Get a Free Quote</button>
            {bizWa && <a className="btn btn-outline" href={waLink(bizWa, 'Hello VTS Interiors 👋')} target="_blank" rel="noreferrer">Chat on WhatsApp</a>}
          </div>
        </div>
      </section>
    </>
  )
}
