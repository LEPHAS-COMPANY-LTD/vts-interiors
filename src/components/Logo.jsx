export function LogoMark({ size = 40 }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 80 56" fill="none" aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}>
      <g stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M11 42 L40 13 L69 42" />
        <path d="M22 42 L40 24 L58 42" />
        <path d="M31.5 42 L40 33 L48.5 42" />
      </g>
    </svg>
  )
}

export function Logo({ size = 40, stacked = false }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: stacked ? 0 : 12, flexDirection: stacked ? 'column' : 'row', color: 'var(--ink)' }}>
      <LogoMark size={size} />
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1, marginTop: stacked ? 8 : 0, alignItems: stacked ? 'center' : 'flex-start' }}>
        <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: size * 0.62, letterSpacing: '0.04em' }}>VTS</span>
        <span style={{ fontFamily: 'var(--body)', fontWeight: 400, fontSize: size * 0.21, letterSpacing: '0.42em', textTransform: 'uppercase', color: 'var(--muted)', marginTop: 2, marginLeft: stacked ? 0 : 1 }}>Interiors</span>
      </span>
    </span>
  )
}
