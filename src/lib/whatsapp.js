// Build a wa.me deep link that opens WhatsApp with a message pre-typed.
// number: digits only, international (e.g. 254718692098).
export function waLink(number, message) {
  const n = String(number || '').replace(/[^\d]/g, '')
  const base = n ? `https://wa.me/${n}` : 'https://wa.me/'
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

// Normalise a Kenyan number to international for WhatsApp (07... -> 2547...).
export function toIntl(number) {
  let n = String(number || '').replace(/[^\d]/g, '')
  if (n.startsWith('0')) n = '254' + n.slice(1)
  else if (n.startsWith('7') || n.startsWith('1')) n = '254' + n
  return n
}
