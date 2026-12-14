import { api } from './api.js'

// Uploads one image file to Cloudinary using a server-signed request
// (only a logged-in admin can get the signature). Returns { url, publicId }.
export async function uploadImage(file) {
  const sign = await api.get('photos/sign')
  const form = new FormData()
  form.append('file', file)
  form.append('api_key', sign.apiKey)
  form.append('timestamp', String(sign.timestamp))
  form.append('folder', sign.folder)
  form.append('signature', sign.signature)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, { method: 'POST', body: form })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.secure_url) throw new Error(data?.error?.message || 'Upload failed.')
  return { url: data.secure_url, publicId: data.public_id }
}
