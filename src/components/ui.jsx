import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'

const ToastCtx = createContext(null)
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const push = useCallback((message, kind) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, message, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400)
  }, [])
  return (
    <ToastCtx.Provider value={{ ok: (m) => push(m, 'ok'), err: (m) => push(m, 'err') }}>
      {children}
      <div className="toast-host">{toasts.map((t) => <div key={t.id} className={'toast' + (t.kind === 'err' ? ' err' : '')}>{t.message}</div>)}</div>
    </ToastCtx.Provider>
  )
}
export function useToast() { return useContext(ToastCtx) || { ok() {}, err() {} } }

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('vts-theme') || 'auto' } catch { return 'auto' } })
  useEffect(() => {
    const r = document.documentElement
    if (theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', theme)
    try { localStorage.setItem('vts-theme', theme) } catch { /* ignore */ }
  }, [theme])
  const next = theme === 'auto' ? 'light' : theme === 'light' ? 'dark' : 'auto'
  return <button className="btn btn-sm btn-ghost" onClick={() => setTheme(next)} title="Theme">{theme === 'auto' ? 'Auto' : theme === 'light' ? 'Light' : 'Dark'}</button>
}

export function Modal({ title, children, onClose, wide }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) }, [onClose])
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="neu card reveal" style={{ width: wide ? 'min(680px,100%)' : 'min(520px,100%)', maxHeight: '90vh', overflow: 'auto' }}>
        <div className="between" style={{ marginBottom: 14 }}>
          <h3 style={{ fontSize: 24 }}>{title}</h3>
          <button className="btn btn-sm btn-ghost" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ConfirmButton({ onConfirm, children, className = 'btn btn-sm', label = 'Tap to confirm' }) {
  const [armed, setArmed] = useState(false)
  const t = useRef()
  useEffect(() => () => clearTimeout(t.current), [])
  return <button className={className} style={armed ? { color: '#b4443a' } : undefined}
    onClick={() => { if (armed) { onConfirm(); setArmed(false) } else { setArmed(true); t.current = setTimeout(() => setArmed(false), 3000) } }}>
    {armed ? label : children}</button>
}
