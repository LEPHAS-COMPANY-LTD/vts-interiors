import { useEffect, useState, useCallback, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../lib/auth.jsx'
import { api } from '../lib/api.js'
import { useToast, ThemeToggle } from '../components/ui.jsx'
import { Logo } from '../components/Logo.jsx'
import PhotosPanel from './admin/PhotosPanel.jsx'
import CategoriesPanel from './admin/CategoriesPanel.jsx'
import EnquiriesPanel from './admin/EnquiriesPanel.jsx'
import SettingsPanel from './admin/SettingsPanel.jsx'
import AccountPanel from './admin/AccountPanel.jsx'

export default function Admin() {
  const { admin, loading, logout } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const [tab, setTab] = useState('photos')
  const [site, setSite] = useState(null)
  const [enquiries, setEnquiries] = useState(null)

  const loadSite = useCallback(async () => {
    try { setSite(await api.get('public/site')) } catch (e) { toast.err(e.message) }
  }, [toast])
  const loadEnquiries = useCallback(async () => {
    try { setEnquiries((await api.get('enquiries')).enquiries) } catch (e) { toast.err(e.message) }
  }, [toast])

  useEffect(() => { if (admin) { loadSite(); loadEnquiries() } }, [admin, loadSite, loadEnquiries])

  const categories = useMemo(() => {
    const cats = site?.categories || []
    const photos = site?.photos || []
    const byCat = {}
    for (const p of photos) (byCat[p.category_id] ||= []).push(p)
    return cats.map((c) => ({ ...c, photos: byCat[c.id] || [] }))
  }, [site])

  const newCount = (enquiries || []).filter((e) => e.status === 'new').length

  if (loading) return <div className="wrap section center muted">Loading…</div>
  if (!admin) { nav('/login', { replace: true }); return null }

  const TABS = [
    ['photos', 'Photos'],
    ['categories', 'Categories'],
    ['enquiries', `Enquiries${newCount ? ' · ' + newCount : ''}`],
    ['settings', 'Settings'],
    ['account', 'Account'],
  ]

  return (
    <div className="wrap section" style={{ paddingTop: 20 }}>
      <header className="between" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Logo size={34} />
          <span className="faint" style={{ fontSize: 13 }}>· {admin.name}</span>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <ThemeToggle />
          <Link className="btn btn-sm" to="/">View site</Link>
          <button className="btn btn-sm" onClick={async () => { await logout(); nav('/') }}>Sign out</button>
        </div>
      </header>

      <div className="tabs neu-inset" style={{ marginBottom: 24 }}>
        {TABS.map(([k, label]) => <button key={k} className={'tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{label}</button>)}
      </div>

      {tab === 'photos' && <PhotosPanel categories={categories} loaded={!!site} reload={loadSite} />}
      {tab === 'categories' && <CategoriesPanel categories={categories} reload={loadSite} />}
      {tab === 'enquiries' && <EnquiriesPanel enquiries={enquiries} reload={loadEnquiries} />}
      {tab === 'settings' && <SettingsPanel settings={site?.settings} reload={loadSite} />}
      {tab === 'account' && <AccountPanel />}
    </div>
  )
}
