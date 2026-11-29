import { Bookmark } from 'lucide-react'
import { useDemoStore } from '../../hooks/useDemoStore'
import { toggleSaved } from '../../lib/demoStore'

export default function SaveButton({ type, id, label = 'Save', className = '' }) {
  const state = useDemoStore()
  const saved = state.saved.some((entry) => entry.type === type && entry.id === id)
  return (
    <button
      type="button"
      onClick={() => toggleSaved(type, id)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from saved places` : `Save ${label}`}
      className={`inline-flex items-center gap-2 border-b pb-1 text-[0.65rem] font-semibold uppercase tracking-label transition-colors ${saved ? 'border-clay text-clay-deep' : 'border-stone text-lichen hover:border-clay hover:text-moss'} ${className}`}
    >
      <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
      {saved ? 'Saved' : label}
    </button>
  )
}
