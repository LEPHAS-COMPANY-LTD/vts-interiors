import { Link } from 'react-router-dom'
import { Logo } from './Logo.jsx'
import { useSite } from '../lib/site.jsx'
import { waLink } from '../lib/whatsapp.js'
import { SOCIAL_ICONS, WhatsAppIcon, PhoneIcon, MapPinIcon } from './icons.jsx'

export default function Footer() {
  const { settings } = useSite()
  const socials = Object.entries(SOCIAL_ICONS).filter(([k]) => settings[k])
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="between" style={{ alignItems: 'flex-start', gap: 30 }}>
          <div style={{ maxWidth: 320 }}>
            <Logo size={40} />
            <p className="muted" style={{ marginTop: 14, fontSize: 14.5 }}>
              {settings.tagline || 'Cozy, modern interiors — design, wardrobes, cabinets, roofing and finishing.'}
            </p>
          </div>
          <div className="stack" style={{ fontSize: 14.5 }}>
            {settings.phone && <a className="between" style={{ gap: 10, justifyContent: 'flex-start', color: 'var(--ink)' }} href={`tel:${settings.phone}`}><PhoneIcon style={{ color: 'var(--accent)' }} /> {settings.phone}</a>}
            {settings.location && <span className="between" style={{ gap: 10, justifyContent: 'flex-start' }}><MapPinIcon style={{ color: 'var(--accent)' }} /> {settings.location}</span>}
            {(settings.whatsapp || settings.phone) && (
              <a className="btn btn-wa btn-sm" href={waLink(settings.whatsapp || settings.phone, 'Hello VTS Interiors 👋')} target="_blank" rel="noreferrer" style={{ marginTop: 4 }}>
                <WhatsAppIcon /> Chat on WhatsApp
              </a>
            )}
          </div>
        </div>

        {socials.length > 0 && (
          <div className="socials" style={{ marginTop: 28 }}>
            {socials.map(([key, Icon]) => {
              let href = settings[key]
              if (!/^https?:\/\//.test(href)) href = 'https://' + href
              return <a key={key} className="social" href={href} target="_blank" rel="noreferrer" aria-label={key}><Icon /></a>
            })}
          </div>
        )}

        <div className="between" style={{ marginTop: 34, paddingTop: 20, borderTop: '1px solid var(--line)', fontSize: 13 }}>
          <span className="faint">© {new Date().getFullYear()} {settings.business_name || 'VTS Interiors'}. All rights reserved.</span>
          <Link to="/login" className="faint" style={{ letterSpacing: '0.04em' }}>Admin</Link>
        </div>
      </div>
    </footer>
  )
}
