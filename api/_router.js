import { query } from './_lib/db.js'
import { readBody, sendJson, sendError } from './_lib/respond.js'
import { hashPassword, verifyPassword, issueSession, clearSession, currentAdmin } from './_lib/auth.js'
import { cloudinaryConfig, signParams, destroyAsset } from './_lib/cloudinary.js'

function str(v, max = 2000) {
  if (v == null) return null
  const s = String(v).trim()
  return s ? s.slice(0, max) : null
}
function isEmail(v) { return typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) }
function slugify(s) {
  return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item'
}
async function uniqueSlug(base, ignoreId) {
  let slug = base
  for (let i = 0; i < 50; i++) {
    const r = await query('SELECT id FROM categories WHERE slug = $1', [slug])
    if (!r.rows[0] || r.rows[0].id === ignoreId) return slug
    slug = `${base}-${i + 2}`
  }
  return `${base}-${Date.now()}`
}

export async function route(req, res) {
  const url = new URL(req.url, 'http://localhost')
  let raw = url.searchParams.get('__path')
  if (raw == null) raw = url.pathname.replace(/^\/api\/?/, '')
  const path = raw.replace(/^\/+/, '').replace(/\/+$/, '')
  const parts = path.split('/').filter(Boolean)
  const method = (req.method || 'GET').toUpperCase()
  const admin = currentAdmin(req)

  const requireAuth = () => { if (!admin) { sendError(res, 401, 'Please sign in.'); return false } return true }
  const requireOwner = () => {
    if (!admin) { sendError(res, 401, 'Please sign in.'); return false }
    if (admin.role !== 'owner') { sendError(res, 403, 'Owner access only.'); return false }
    return true
  }

  try {
    // ---------------- PUBLIC ----------------
    if (parts[0] === 'public' && parts[1] === 'site' && method === 'GET') {
      const settings = (await query('SELECT * FROM site_settings WHERE id = 1')).rows[0] || {}
      const categories = (await query('SELECT * FROM categories ORDER BY sort ASC, created_at ASC')).rows
      const photos = (await query('SELECT id, category_id, image_url, caption, sort FROM photos ORDER BY sort ASC, created_at DESC')).rows
      return sendJson(res, 200, { settings, categories, photos })
    }

    // Public enquiry (quotation request)
    if (parts[0] === 'public' && parts[1] === 'enquiry' && method === 'POST') {
      const b = await readBody(req)
      const name = str(b.name, 160)
      const phone = str(b.phone, 40)
      if (!name) return sendError(res, 400, 'Please enter your name.')
      if (!phone) return sendError(res, 400, 'Please enter your WhatsApp number.')
      const row = (await query(
        `INSERT INTO enquiries (name, phone, service, message) VALUES ($1,$2,$3,$4) RETURNING id`,
        [name, phone, str(b.service, 120), str(b.message, 2000)],
      )).rows[0]
      return sendJson(res, 201, { ok: true, id: row.id })
    }

    // ---------------- AUTH ----------------
    if (parts[0] === 'auth' && parts[1] === 'login' && method === 'POST') {
      const b = await readBody(req)
      const email = str(b.email, 200)?.toLowerCase()
      const password = typeof b.password === 'string' ? b.password : ''
      if (!email || !password) return sendError(res, 400, 'Email and password are required.')
      const found = (await query('SELECT * FROM admins WHERE email = $1', [email])).rows[0]
      if (!found || !(await verifyPassword(password, found.password_hash))) {
        return sendError(res, 401, 'Wrong email or password.')
      }
      issueSession(res, found)
      return sendJson(res, 200, { id: found.id, email: found.email, name: found.name, role: found.role })
    }
    if (parts[0] === 'auth' && parts[1] === 'logout' && method === 'POST') {
      clearSession(res); return sendJson(res, 200, { ok: true })
    }
    if (parts[0] === 'auth' && parts[1] === 'me' && method === 'GET') {
      if (!admin) return sendJson(res, 200, { admin: null })
      return sendJson(res, 200, { admin: { id: admin.sub, email: admin.email, name: admin.name, role: admin.role } })
    }

    // ---------------- ACCOUNT (self-service: own name / password) ----------------
    if (parts[0] === 'account' && parts.length === 1 && (method === 'PATCH' || method === 'PUT')) {
      if (!requireAuth()) return
      const b = await readBody(req)
      const me = (await query('SELECT * FROM admins WHERE id = $1', [admin.sub])).rows[0]
      if (!me) return sendError(res, 404, 'Account not found.')

      const wantsName = b.name !== undefined
      const newName = wantsName ? str(b.name, 160) : null
      if (wantsName && !newName) return sendError(res, 400, 'Name cannot be empty.')

      const newPassword = typeof b.new_password === 'string' ? b.new_password : ''
      const wantsPassword = newPassword.length > 0
      if (wantsPassword && newPassword.length < 8) return sendError(res, 400, 'New password must be at least 8 characters.')

      if (!wantsName && !wantsPassword) return sendError(res, 400, 'Nothing to update.')

      // Any change to the account must be confirmed with the current password.
      const current = typeof b.current_password === 'string' ? b.current_password : ''
      if (!current || !(await verifyPassword(current, me.password_hash))) {
        return sendError(res, 401, 'Your current password is incorrect.')
      }

      const fields = []; const vals = []; let i = 1
      if (wantsName) { fields.push(`name = $${i++}`); vals.push(newName) }
      if (wantsPassword) { fields.push(`password_hash = $${i++}`); vals.push(await hashPassword(newPassword)) }
      vals.push(admin.sub)
      const row = (await query(
        `UPDATE admins SET ${fields.join(', ')} WHERE id = $${i} RETURNING id, email, name, role`,
        vals,
      )).rows[0]
      // Keep the session cookie in sync with the new name (and refresh expiry).
      issueSession(res, row)
      return sendJson(res, 200, { admin: row })
    }

    // ---------------- CATEGORIES ----------------
    if (parts[0] === 'categories') {
      if (parts.length === 1 && method === 'GET') {
        if (!requireAuth()) return
        return sendJson(res, 200, { categories: (await query('SELECT * FROM categories ORDER BY sort ASC, created_at ASC')).rows })
      }
      if (parts.length === 1 && method === 'POST') {
        if (!requireAuth()) return
        const b = await readBody(req)
        const name = str(b.name, 120)
        if (!name) return sendError(res, 400, 'Category name is required.')
        const slug = await uniqueSlug(slugify(name))
        const sort = (await query('SELECT COALESCE(MAX(sort),0)+1 AS s FROM categories')).rows[0].s
        const row = (await query(
          `INSERT INTO categories (name, slug, description, sort) VALUES ($1,$2,$3,$4) RETURNING *`,
          [name, slug, str(b.description, 500), sort],
        )).rows[0]
        return sendJson(res, 201, { category: row })
      }
      if (parts.length === 2 && (method === 'PATCH' || method === 'PUT')) {
        if (!requireAuth()) return
        const id = parts[1]
        const b = await readBody(req)
        const fields = []; const vals = []; let i = 1
        const set = (c, v) => { fields.push(`${c} = $${i++}`); vals.push(v) }
        if (b.name !== undefined) { const v = str(b.name, 120); if (!v) return sendError(res, 400, 'Name cannot be empty.'); set('name', v); set('slug', await uniqueSlug(slugify(v), id)) }
        if (b.description !== undefined) set('description', str(b.description, 500))
        if (b.sort !== undefined) set('sort', Number(b.sort) || 0)
        if (!fields.length) return sendError(res, 400, 'Nothing to update.')
        vals.push(id)
        const row = (await query(`UPDATE categories SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`, vals)).rows[0]
        if (!row) return sendError(res, 404, 'Category not found.')
        return sendJson(res, 200, { category: row })
      }
      if (parts.length === 2 && method === 'DELETE') {
        if (!requireAuth()) return
        // delete the category's Cloudinary images, then the rows (cascade)
        const pics = (await query('SELECT public_id FROM photos WHERE category_id = $1', [parts[1]])).rows
        for (const p of pics) if (p.public_id) await destroyAsset(p.public_id)
        const row = (await query('DELETE FROM categories WHERE id = $1 RETURNING id', [parts[1]])).rows[0]
        if (!row) return sendError(res, 404, 'Category not found.')
        return sendJson(res, 200, { ok: true })
      }
    }

    // ---------------- PHOTOS ----------------
    if (parts[0] === 'photos') {
      // Signature so a logged-in admin can upload straight to Cloudinary.
      if (parts[1] === 'sign' && method === 'GET') {
        if (!requireAuth()) return
        const { cloudName, apiKey, apiSecret } = cloudinaryConfig()
        if (!cloudName || !apiKey || !apiSecret) return sendError(res, 500, 'Cloudinary is not configured yet.')
        const timestamp = Math.floor(Date.now() / 1000)
        const folder = 'vts-interiors'
        const signature = signParams({ folder, timestamp }, apiSecret)
        return sendJson(res, 200, { cloudName, apiKey, timestamp, folder, signature })
      }
      if (parts.length === 1 && method === 'POST') {
        if (!requireAuth()) return
        const b = await readBody(req)
        const image_url = str(b.image_url, 600)
        const category_id = str(b.category_id, 60)
        if (!image_url) return sendError(res, 400, 'Missing image.')
        if (!category_id) return sendError(res, 400, 'Pick a category.')
        const sort = (await query('SELECT COALESCE(MAX(sort),0)+1 AS s FROM photos WHERE category_id = $1', [category_id])).rows[0].s
        const row = (await query(
          `INSERT INTO photos (category_id, image_url, public_id, caption, sort) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
          [category_id, image_url, str(b.public_id, 300), str(b.caption, 300), sort],
        )).rows[0]
        return sendJson(res, 201, { photo: row })
      }
      if (parts.length === 2 && (method === 'PATCH' || method === 'PUT')) {
        if (!requireAuth()) return
        const b = await readBody(req)
        const fields = []; const vals = []; let i = 1
        const set = (c, v) => { fields.push(`${c} = $${i++}`); vals.push(v) }
        if (b.caption !== undefined) set('caption', str(b.caption, 300))
        if (b.sort !== undefined) set('sort', Number(b.sort) || 0)
        if (b.category_id !== undefined) set('category_id', str(b.category_id, 60))
        if (!fields.length) return sendError(res, 400, 'Nothing to update.')
        vals.push(parts[1])
        const row = (await query(`UPDATE photos SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`, vals)).rows[0]
        if (!row) return sendError(res, 404, 'Photo not found.')
        return sendJson(res, 200, { photo: row })
      }
      if (parts.length === 2 && method === 'DELETE') {
        if (!requireAuth()) return
        const row = (await query('DELETE FROM photos WHERE id = $1 RETURNING public_id', [parts[1]])).rows[0]
        if (!row) return sendError(res, 404, 'Photo not found.')
        if (row.public_id) await destroyAsset(row.public_id)
        return sendJson(res, 200, { ok: true })
      }
    }

    // ---------------- ENQUIRIES (admin) ----------------
    if (parts[0] === 'enquiries') {
      if (parts.length === 1 && method === 'GET') {
        if (!requireAuth()) return
        return sendJson(res, 200, { enquiries: (await query('SELECT * FROM enquiries ORDER BY created_at DESC')).rows })
      }
      if (parts.length === 2 && (method === 'PATCH' || method === 'PUT')) {
        if (!requireAuth()) return
        const b = await readBody(req)
        const status = ['new', 'contacted', 'done'].includes(b.status) ? b.status : null
        if (!status) return sendError(res, 400, 'Invalid status.')
        const row = (await query('UPDATE enquiries SET status = $1 WHERE id = $2 RETURNING *', [status, parts[1]])).rows[0]
        if (!row) return sendError(res, 404, 'Enquiry not found.')
        return sendJson(res, 200, { enquiry: row })
      }
      if (parts.length === 2 && method === 'DELETE') {
        if (!requireAuth()) return
        const row = (await query('DELETE FROM enquiries WHERE id = $1 RETURNING id', [parts[1]])).rows[0]
        if (!row) return sendError(res, 404, 'Enquiry not found.')
        return sendJson(res, 200, { ok: true })
      }
    }

    // ---------------- SETTINGS ----------------
    if (parts[0] === 'settings') {
      if (parts.length === 1 && method === 'GET') {
        if (!requireAuth()) return
        return sendJson(res, 200, { settings: (await query('SELECT * FROM site_settings WHERE id = 1')).rows[0] || {} })
      }
      if (parts.length === 1 && (method === 'PATCH' || method === 'PUT')) {
        if (!requireAuth()) return
        const b = await readBody(req)
        const cols = ['business_name', 'tagline', 'about', 'phone', 'whatsapp', 'email', 'location', 'instagram', 'facebook', 'tiktok', 'twitter', 'youtube']
        const fields = []; const vals = []; let i = 1
        for (const c of cols) if (b[c] !== undefined) { fields.push(`${c} = $${i++}`); vals.push(str(b[c], 400)) }
        if (!fields.length) return sendError(res, 400, 'Nothing to update.')
        fields.push(`updated_at = now()`)
        vals.push(1)
        const row = (await query(`UPDATE site_settings SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`, vals)).rows[0]
        return sendJson(res, 200, { settings: row })
      }
    }

    // ---------------- ADMINS (owner) ----------------
    if (parts[0] === 'admins') {
      if (parts.length === 1 && method === 'GET') {
        if (!requireOwner()) return
        return sendJson(res, 200, { admins: (await query('SELECT id, email, name, role, created_at FROM admins ORDER BY created_at ASC')).rows })
      }
      if (parts.length === 1 && method === 'POST') {
        if (!requireOwner()) return
        const b = await readBody(req)
        const email = str(b.email, 200)?.toLowerCase()
        const name = str(b.name, 160)
        const password = typeof b.password === 'string' ? b.password : ''
        const role = b.role === 'owner' ? 'owner' : 'admin'
        if (!isEmail(email)) return sendError(res, 400, 'A valid email is required.')
        if (!name) return sendError(res, 400, 'Name is required.')
        if (password.length < 8) return sendError(res, 400, 'Password must be at least 8 characters.')
        if ((await query('SELECT 1 FROM admins WHERE email = $1', [email])).rows[0]) return sendError(res, 409, 'That email already exists.')
        const hash = await hashPassword(password)
        const row = (await query('INSERT INTO admins (email, name, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id, email, name, role, created_at', [email, name, hash, role])).rows[0]
        return sendJson(res, 201, { admin: row })
      }
      if (parts.length === 2 && method === 'DELETE') {
        if (!requireOwner()) return
        if (parts[1] === admin.sub) return sendError(res, 400, 'You cannot delete your own account.')
        const row = (await query('DELETE FROM admins WHERE id = $1 RETURNING id', [parts[1]])).rows[0]
        if (!row) return sendError(res, 404, 'Account not found.')
        return sendJson(res, 200, { ok: true })
      }
    }

    return sendError(res, 404, 'Not found.')
  } catch (err) {
    console.error('[api error]', err)
    return sendError(res, 500, 'Something went wrong on the server.')
  }
}
