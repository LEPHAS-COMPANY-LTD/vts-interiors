import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import { api } from './api.js'

const SiteCtx = createContext(null)

export function SiteProvider({ children }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    try { setData(await api.get('public/site')); setError(null) }
    catch (e) { setError(e.message) }
  }, [])
  useEffect(() => { load() }, [load])

  const value = useMemo(() => {
    const settings = data?.settings || {}
    const categories = data?.categories || []
    const photos = data?.photos || []
    const byCat = {}
    for (const p of photos) { (byCat[p.category_id] ||= []).push(p) }
    const cats = categories.map((c) => ({ ...c, photos: byCat[c.id] || [], cover: (byCat[c.id] || [])[0]?.image_url || null }))
    return { loading: !data && !error, error, settings, categories: cats, photos, reload: load }
  }, [data, error, load])

  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>
}

export function useSite() { const c = useContext(SiteCtx); if (!c) throw new Error('useSite outside provider'); return c }

// Cloudinary transform helper: insert transforms into the delivery URL.
export function cld(url, t = 'f_auto,q_auto') {
  if (!url || !url.includes('/upload/')) return url
  return url.replace('/upload/', `/upload/${t}/`)
}
