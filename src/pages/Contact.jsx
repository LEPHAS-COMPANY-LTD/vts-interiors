import { useSite } from '../lib/site.jsx'
import { useQuote } from '../components/Quote.jsx'
import { waLink } from '../lib/whatsapp.js'
import { SOCIAL_ICONS, WhatsAppIcon, PhoneIcon, MapPinIcon } from '../components/icons.jsx'

export default function Contact() {
  const { settings } = useSite()
  const { open } = useQuote()
  const bizWa = settings.whatsapp || settings.phone || ''
  const socials = Object.entries(SOCIAL_ICONS).filter(([k]) => settings[k])

  return (
    <div className="wrap section">
      <div className="section-head">
        <div className="eyebrow">Get in touch</div>
        <h2 style={{ marginTop: 10 }}>Let's build something cozy</h2>
        <p className="muted" style={{ marginTop: 10, maxWidth: 520, marginInline: 'auto' }}>
          Reach us on WhatsApp for the quickest reply. Share your space and we'll send a free quotation.
        </p>
      </div>

      <div className="grid-2" style={{ maxWidth: 820, margin: '0 auto' }}>
        <div className="neu card stack">
          <h3 style={{ fontSize: 22 }}>Contact</h3>
          {settings.phone && <a className="between" style={{ justifyContent: 'flex-start', gap: 12, color: 'var(--ink)' }} href={`tel:${settings.phone}`}><PhoneIcon style={{ color: 'var(--accent)', fontSize: 20 }} /> {settings.phone}</a>}
          {settings.email && <a className="between" style={{ justifyContent: 'flex-start', gap: 12, color: 'var(--ink)' }} href={`mailto:${settings.email}`}>✉️ {settings.email}</a>}
          {settings.location && <span className="between" style={{ justifyContent: 'flex-start', gap: 12 }}><MapPinIcon style={{ color: 'var(--accent)', fontSize: 20 }} /> {settings.location}</span>}
          {socials.length > 0 && (
            <div className="socials" style={{ marginTop: 6 }}>
              {socials.map(([key, Icon]) => {
                let href = settings[key]; if (!/^https?:\/\//.test(href)) href = 'https://' + href
                return <a key={key} className="social" href={href} target="_blank" rel="noreferrer" aria-label={key}><Icon /></a>
              })}
            </div>
          )}
        </div>

        <div className="neu card stack center" style={{ justifyContent: 'center', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: 22 }}>Free quotation</h3>
          <p className="muted" style={{ fontSize: 14.5 }}>Takes a minute. We continue on WhatsApp.</p>
          <button className="btn btn-wa btn-block" onClick={() => open('')}><WhatsAppIcon /> Get a Free Quote</button>
          {bizWa && <a className="btn btn-block" href={waLink(bizWa, 'Hello VTS Interiors 👋')} target="_blank" rel="noreferrer">Chat on WhatsApp</a>}
        </div>
      </div>
    </div>
  )
}
