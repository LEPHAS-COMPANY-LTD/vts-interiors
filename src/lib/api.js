async function request(path, { method = 'GET', body } = {}) {
  const opts = { method, credentials: 'same-origin' }
  if (body !== undefined) { opts.headers = { 'Content-Type': 'application/json' }; opts.body = JSON.stringify(body) }
  const res = await fetch('/api/' + path, opts)
  let data = null
  try { data = await res.json() } catch { /* no body */ }
  if (!res.ok) { const e = new Error((data && data.error) || `Request failed (${res.status})`); e.status = res.status; throw e }
  return data
}
export const api = {
  get: (p) => request(p),
  post: (p, body) => request(p, { method: 'POST', body }),
  patch: (p, body) => request(p, { method: 'PATCH', body }),
  del: (p) => request(p, { method: 'DELETE' }),
}
