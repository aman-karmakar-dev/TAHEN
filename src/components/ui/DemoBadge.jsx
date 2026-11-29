export default function DemoBadge({ label = 'Demo estimate', tone = 'light', className = '' }) {
  const colors = tone === 'dark'
    ? 'border-clay-on-dark/60 text-clay-on-dark'
    : 'border-clay/60 text-clay-deep'
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[0.55rem] font-semibold uppercase tracking-label ${colors} ${className}`}>
      <span className="h-1 w-1 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  )
}
