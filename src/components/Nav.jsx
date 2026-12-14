import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ThemeToggle } from './ui.jsx'
import { useQuote } from './Quote.jsx'

export default function Nav() {
  const { open } = useQuote()
  const [menu, setMenu] = useState(false)
  const close = () => setMenu(false)

  return (
    <nav className="nav">
      <div className="wrap">
        <div className="nav-inner neu">
          <Link to="/" aria-label="VTS Interiors home" className="nav-brand" onClick={close}>
            <img className="nav-logo" src="/logo.png" alt="VTS Interiors" />
          </Link>

          <button
            className={`nav-toggle${menu ? ' open' : ''}`}
            aria-label="Menu" aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
          >
            <span /><span /><span />
          </button>

          <div className={`nav-links${menu ? ' open' : ''}`}>
            <NavLink to="/" end className="nav-link" onClick={close}>Home</NavLink>
            <NavLink to="/work" className="nav-link" onClick={close}>Our Work</NavLink>
            <NavLink to="/contact" className="nav-link" onClick={close}>Contact</NavLink>
            <ThemeToggle />
            <button className="btn btn-primary btn-sm" onClick={() => { open(''); close() }}>Free Quote</button>
          </div>
        </div>
      </div>
    </nav>
  )
}
