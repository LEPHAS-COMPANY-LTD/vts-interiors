import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from './api.js'
const AuthCtx = createContext(null)
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const refresh = useCallback(async () => {
    try { setAdmin((await api.get('auth/me')).admin || null) } catch { setAdmin(null) } finally { setLoading(false) }
  }, [])
  useEffect(() => { refresh() }, [refresh])
  const login = useCallback(async (email, password) => { const me = await api.post('auth/login', { email, password }); setAdmin(me); return me }, [])
  const logout = useCallback(async () => { await api.post('auth/logout'); setAdmin(null) }, [])
  return <AuthCtx.Provider value={{ admin, loading, login, logout, refresh }}>{children}</AuthCtx.Provider>
}
export function useAuth() { const c = useContext(AuthCtx); if (!c) throw new Error('useAuth outside provider'); return c }
