import DemoBadge from '../ui/DemoBadge'
import { formatDemoMoney } from '../../lib/demoPricing'
import { Icon } from '../discovery/primitives'

function Line({ label, value, muted = false }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-stone/70 py-3 last:border-b-0">
      <span className={`text-xs ${muted ? 'text-lichen' : 'text-lichen-deep'}`}>{label}</span>
      <span className="font-display text-lg tabular-nums tracking-display text-moss">{formatDemoMoney(value)}</span>
    </div>
  )
}

export default function PriceBreakdown({ quote, compact = false }) {
  const nights = quote ? quote.nights : 0
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">Price detail</p>
        <DemoBadge />
      </div>
      <div className={`mt-4 border-t border-stone ${compact ? '' : 'sm:mt-6'}`}>
        <Line label={`Illustrative nightly rate${nights ? ` × ${nights} night${nights === 1 ? '' : 's'}` : ''}`} value={quote?.nightlyRate || 0} muted />
        <Line label="Accommodation" value={quote?.accommodation || 0} />
        <Line label="Demo service fee (8%)" value={quote?.serviceFee || 0} />
        <Line label="Estimated taxes (6%)" value={quote?.taxes || 0} />
        <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-moss pt-4">
          <span className="text-[0.65rem] font-semibold uppercase tracking-label text-moss">Estimated total</span>
          <span className="font-display text-3xl tabular-nums tracking-display text-moss">{formatDemoMoney(quote?.total || 0)}</span>
        </div>
      </div>
      <p className="mt-5 flex items-start gap-2 text-[0.65rem] leading-relaxed text-lichen">
        <Icon name="alert" size={13} className="mt-0.5 shrink-0 text-clay-deep" />
        Illustrative demo figures only. No real rate, availability or reservation is involved.
      </p>
      {quote?.checkIn && quote?.checkOut && nights === 0 && (
        <p className="mt-3 text-[0.65rem] uppercase tracking-label text-clay-deep">Choose a later check-out date to see the estimate.</p>
      )}
    </div>
  )
}
