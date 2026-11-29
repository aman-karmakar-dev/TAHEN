import { Minus, Plus } from 'lucide-react'
import DemoBadge from '../ui/DemoBadge'

function Row({ label, hint, value, min, max, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-stone py-4 last:border-b-0">
      <div>
        <p className="font-display text-xl tracking-display text-moss">{label}</p>
        <p className="mt-1 text-[0.6rem] uppercase tracking-label text-lichen">{hint}</p>
      </div>
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Decrease ${label}`} className="flex h-10 w-10 items-center justify-center rounded-full border border-stone text-moss transition-colors hover:border-moss hover:bg-moss hover:text-porcelain disabled:opacity-30">
          <Minus size={15} />
        </button>
        <span className="w-6 text-center font-display text-2xl tabular-nums tracking-display text-moss" aria-live="polite">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`Increase ${label}`} className="flex h-10 w-10 items-center justify-center rounded-full border border-stone text-moss transition-colors hover:border-moss hover:bg-moss hover:text-porcelain disabled:opacity-30">
          <Plus size={15} />
        </button>
      </div>
    </div>
  )
}

export default function GuestRoomsStep({ guests, rooms, onChange }) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone pb-3">
        <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">Guests & rooms</p>
        <DemoBadge label="Demo only" />
      </div>
      <div className="mt-4">
        <Row label="Guests" hint="Adults in your party" value={guests} min={1} max={8} onChange={(value) => onChange({ guests: value, rooms })} />
        <Row label="Rooms" hint="Illustrative only" value={rooms} min={1} max={4} onChange={(value) => onChange({ guests, rooms: value })} />
      </div>
    </div>
  )
}
