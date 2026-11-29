import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as Popover from '@radix-ui/react-popover'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { fetchDestinations, fetchStays } from '../lib/queries'
import { useRetryableData } from '../hooks/useRetryableData'
import { useDemoStore } from '../hooks/useDemoStore'
import { addStayToTrip, addTripItem, deleteTrip, moveTripItem, removeStayFromTrip, removeTripItem, updateTripItem } from '../lib/demoStore'
import { datesInRange, formatDate, formatShortDate, nightsBetween } from '../lib/dates'
import { formatDemoMoney, getDemoQuote } from '../lib/demoPricing'
import { ErrorState, Icon, ImageFrame, LoadingState, ScrollReveal, SectionLabel } from '../components/discovery/primitives'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import DemoBadge from '../components/ui/DemoBadge'
import TripEditDialog from '../components/trips/TripEditDialog'
import { usePageMeta } from '../hooks/usePageMeta'
import SaveButton from '../components/ui/SaveButton'

const TYPES = ['note', 'place', 'activity', 'stay']

function ItemDialog({ days, item, onSave, onClose }) {
  const [type, setType] = useState(item?.type || 'note')
  const [title, setTitle] = useState(item?.title || '')
  const [date, setDate] = useState(item?.date || days[0] || '')
  const [time, setTime] = useState(item?.time || '')
  const [notes, setNotes] = useState(item?.notes || '')
  const save = () => {
    if (!title.trim()) return
    onSave({ type, title: title.trim(), date: date || null, time, notes })
    onClose()
  }
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-moss/70" />
        <Dialog.Content className="dialog-content fixed left-1/2 top-1/2 z-50 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 border border-stone bg-porcelain p-7 text-moss sm:p-9">
          <div className="flex items-center justify-between border-b border-stone pb-4">
            <p className="text-[0.6rem] font-semibold uppercase tracking-label text-clay-deep">{item ? 'Edit an entry' : 'A new entry'}</p>
            <Dialog.Close className="text-lichen hover:text-clay-deep" aria-label="Close"><Icon name="close" size={18} /></Dialog.Close>
          </div>
          <Dialog.Title className="mt-6 font-display text-3xl font-light tracking-display">{item ? 'Rework the day' : 'Add to the itinerary'}</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-lichen-deep">A note, a place, an activity or a stay — it will sit on the day's timeline.</Dialog.Description>
          <div className="mt-7 space-y-5">
            <label className="block"><span className="text-[0.6rem] uppercase tracking-label text-lichen">Title</span><input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} className="mt-2 w-full border-b border-stone bg-transparent pb-2 font-display text-xl text-moss outline-none focus:border-clay" /></label>
            <div className="grid grid-cols-2 gap-5">
              <label className="block"><span className="text-[0.6rem] uppercase tracking-label text-lichen">Kind</span><select value={type} onChange={(e) => setType(e.target.value)} className="mt-2 w-full border-b border-stone bg-transparent pb-2 text-sm text-moss outline-none focus:border-clay">{TYPES.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
              <label className="block"><span className="text-[0.6rem] uppercase tracking-label text-lichen">Time</span><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-2 w-full border-b border-stone bg-transparent pb-2 text-sm text-moss outline-none focus:border-clay" /></label>
            </div>
            <label className="block"><span className="text-[0.6rem] uppercase tracking-label text-lichen">Day</span><select value={date} onChange={(e) => setDate(e.target.value)} className="mt-2 w-full border-b border-stone bg-transparent pb-2 text-sm text-moss outline-none focus:border-clay"><option value="">Unscheduled</option>{days.map((day) => <option key={day} value={day}>{formatDate(day)}</option>)}</select></label>
            <label className="block"><span className="text-[0.6rem] uppercase tracking-label text-lichen">Notes</span><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2 w-full resize-none border-b border-stone bg-transparent pb-2 text-sm leading-relaxed text-moss outline-none focus:border-clay" /></label>
          </div>
          <div className="mt-9 flex justify-end gap-6">
            <Dialog.Close className="border-b border-stone pb-1 text-xs font-semibold uppercase tracking-label text-lichen">Cancel</Dialog.Close>
            <button type="button" onClick={save} className="border-b border-moss pb-1 text-xs font-semibold uppercase tracking-label text-moss">Save entry</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function ItineraryEntry({ item, index, total, onEdit, onRemove, onMove, onToggle }) {
  return (
    <li className="relative border-l border-stone pl-6 pb-8 last:pb-0 sm:pl-10">
      <span className={`absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-full border ${item.done ? 'border-clay-deep bg-clay-deep' : 'border-clay bg-porcelain'}`} aria-hidden="true" />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          {item.time && <p className="text-[0.6rem] font-semibold uppercase tracking-label text-clay-deep">{item.time}</p>}
          <button type="button" onClick={onToggle} className={`mt-2 block text-left font-display text-xl leading-tight tracking-display transition-colors ${item.done ? 'text-lichen line-through decoration-stone' : 'text-moss hover:text-clay-deep'}`}>{item.title}</button>
          <p className="mt-1 text-[0.6rem] uppercase tracking-label text-lichen">{item.type}</p>
          {item.notes && <p className="mt-3 max-w-lg text-sm leading-relaxed text-lichen-deep">{item.notes}</p>}
        </div>
        <div className="flex items-center gap-3 text-lichen">
          <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move earlier" className="disabled:opacity-25 hover:text-moss"><ArrowUp size={14} /></button>
          <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Move later" className="disabled:opacity-25 hover:text-moss"><ArrowDown size={14} /></button>
          <button type="button" onClick={onEdit} aria-label="Edit entry" className="hover:text-moss"><Pencil size={14} /></button>
          <button type="button" onClick={onRemove} aria-label="Remove entry" className="hover:text-clay-deep"><Trash2 size={14} /></button>
        </div>
      </div>
    </li>
  )
}

export default function TripDetailPage() {
  const { tripId } = useParams()
  const navigate = useNavigate()
  const store = useDemoStore()
  const staysQuery = useRetryableData(fetchStays)
  const destinationsQuery = useRetryableData(fetchDestinations)
  const stays = staysQuery.data || []
  const destinations = destinationsQuery.data || []
  const trip = store.trips.find((item) => item.id === tripId)
  usePageMeta({
    title: trip ? `${trip.name} — TAHEN` : 'Journey not found — TAHEN',
    description: 'An editable demo itinerary with stays, dates and day-by-day notes from the TAHEN collection.',
  })
  const [itemDialog, setItemDialog] = useState(null)
  const [removeItem, setRemoveItem] = useState(null)
  const [removeStay, setRemoveStay] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  if (staysQuery.loading || destinationsQuery.loading) return <div className="container-x"><LoadingState label="Opening the journey" count={2} /></div>
  if (staysQuery.error || destinationsQuery.error) return <div className="container-x"><ErrorState error={staysQuery.error || destinationsQuery.error} onRetry={() => { staysQuery.retry(); destinationsQuery.retry() }} /></div>
  if (!trip) return <div className="container-x py-24"><SectionLabel number="—">Journey not found</SectionLabel><h1 className="mt-8 font-display text-4xl font-light tracking-display text-moss">That page of the journal is missing.</h1><Link to="/my-trips" className="mt-10 inline-flex items-center gap-3 border-b border-clay pb-2 text-sm font-semibold text-moss">Return to my trips <Icon name="arrowRight" size={16} /></Link></div>

  const destination = destinations.find((item) => item.id === trip.destinationId)
  const destinationById = new Map(destinations.map((item) => [item.id, item]))
  const tripStays = trip.stayIds.map((id) => stays.find((item) => item.id === id)).filter(Boolean)
  const nights = nightsBetween(trip.startDate, trip.endDate)
  const budget = tripStays.reduce((sum, stay) => sum + (getDemoQuote({ stayId: stay.id, checkIn: trip.startDate, checkOut: trip.endDate }).total || 0), 0)
  const days = datesInRange(trip.startDate, trip.endDate)
  const scheduled = new Map(days.map((day) => [day, trip.items.filter((item) => item.date === day)]))
  const unscheduled = trip.items.filter((item) => !item.date || !scheduled.has(item.date))

  return (
    <div className="bg-porcelain">
      <div className="border-b border-stone bg-moss text-porcelain">
        <div className="container-x py-12 sm:py-16">
          <div className="flex flex-wrap items-center justify-between gap-6 border-b border-lichen/50 pb-5">
            <Link to="/my-trips" className="inline-flex items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-label text-clay-on-dark"><Icon name="arrowRight" size={15} className="rotate-180" /> My trips</Link>
            <div className="flex items-center gap-6">
              <DemoBadge label="Demo planner" className="border-porcelain/30 text-porcelain" />
              <button type="button" onClick={() => setEditOpen(true)} className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-label text-stone hover:text-porcelain"><Pencil size={14} /> Edit</button>
              <button type="button" onClick={() => setDeleteOpen(true)} className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-label text-stone hover:text-clay-on-dark"><Trash2 size={14} /> Delete</button>
            </div>
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="text-[0.65rem] uppercase tracking-label text-clay-on-dark">{destination?.name || 'TAHEN collection'} · {formatDate(trip.startDate)} — {formatDate(trip.endDate)}</p>
              <h1 className="mt-5 font-display text-[clamp(2.4rem,6vw,4.8rem)] leading-[0.98] font-light tracking-display">{trip.name}</h1>
              {trip.notes && <p className="mt-7 max-w-xl font-display text-xl leading-snug text-chalk">“{trip.notes}”</p>}
            </div>
            <div className="grid content-end gap-6 sm:grid-cols-3 lg:col-span-5">
              <div><p className="text-[0.6rem] uppercase tracking-label text-stone">Days</p><p className="mt-2 font-display text-3xl tabular-nums tracking-display">{days.length}</p></div>
              <div><p className="text-[0.6rem] uppercase tracking-label text-stone">Travelers</p><p className="mt-2 font-display text-3xl tabular-nums tracking-display">{trip.travelers}</p></div>
              <div><p className="text-[0.6rem] uppercase tracking-label text-stone">Demo budget</p><p className="mt-2 font-display text-3xl tabular-nums tracking-display text-clay-on-dark">{formatDemoMoney(budget)}</p></div>
            </div>
          </div>
        </div>
      </div>

      <section className="border-b border-stone bg-chalk">
        <div className="container-x py-14 sm:py-20">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div><SectionLabel number="01">Places to stay</SectionLabel><h2 className="mt-6 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">Where you'll wake up.</h2></div>
              <Popover.Root>
                <Popover.Trigger className="inline-flex items-center gap-2 border-b border-clay pb-1 text-xs font-semibold uppercase tracking-label text-moss">Add a stay <Plus size={15} /></Popover.Trigger>
                <Popover.Portal>
                  <Popover.Content sideOffset={12} align="end" className="z-50 max-h-[70svh] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto border border-stone bg-porcelain p-4 shadow-[0_20px_50px_rgba(32,37,31,0.18)]">
                    <p className="border-b border-stone pb-3 text-[0.6rem] uppercase tracking-label text-clay-deep">Choose from the collection</p>
                    <div className="mt-2">
                      {stays.map((stay) => (
                        <button key={stay.id} type="button" onClick={() => addStayToTrip(trip.id, stay.id)} disabled={trip.stayIds.includes(stay.id)} className="flex w-full items-center gap-3 border-b border-stone/60 py-3 text-left transition-colors hover:bg-chalk disabled:opacity-40">
                          <div className="w-14 shrink-0"><ImageFrame src={stay.imageUrl} alt={stay.title} ratio="aspect-square" /></div>
                          <span><span className="block font-display text-lg leading-tight text-moss">{stay.title}</span><span className="mt-1 block text-[0.6rem] uppercase tracking-label text-lichen">{destinationById.get(stay.destination_id)?.name}</span></span>
                        </button>
                      ))}
                    </div>
                    <Popover.Close className="mt-4 block text-[0.6rem] uppercase tracking-label text-lichen hover:text-moss">Close</Popover.Close>
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>
            </div>
          </ScrollReveal>
          {tripStays.length === 0 ? (
            <p className="mt-10 border-t border-stone py-10 text-sm text-lichen-deep">No stays yet. Add one from the collection or from a property page.</p>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {tripStays.map((stay) => (
                <div key={stay.id} className="border border-stone bg-porcelain p-4">
                  <ImageFrame src={stay.imageUrl} alt={stay.title} ratio="aspect-[4/3]" />
                  <div className="mt-5 flex items-start justify-between gap-3">
                    <div><p className="font-display text-xl leading-tight tracking-display text-moss">{stay.title}</p><p className="mt-2 text-[0.6rem] uppercase tracking-label text-lichen">{destinationById.get(stay.destination_id)?.name}</p></div>
                    <button type="button" onClick={() => setRemoveStay(stay)} aria-label={`Remove ${stay.title}`} className="text-lichen hover:text-clay-deep"><Trash2 size={15} /></button>
                  </div>
                  <SaveButton type="stay" id={stay.id} label="Bookmark stay" className="mt-5" />
                </div>
              ))}
            </div>
          )}
          {budget > 0 && <p className="mt-8 text-[0.65rem] uppercase tracking-label text-lichen">Estimated demo budget · illustrative figures only · {nights} night{nights === 1 ? '' : 's'}</p>}
        </div>
      </section>

      <section className="bg-porcelain">
        <div className="container-x py-14 sm:py-20">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div><SectionLabel number="02">The itinerary</SectionLabel><h2 className="mt-6 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">Day by day, at your own pace.</h2></div>
              <button type="button" onClick={() => setItemDialog({})} className="inline-flex items-center gap-2 border-b border-clay pb-1 text-xs font-semibold uppercase tracking-label text-moss"><Plus size={15} /> Add an entry</button>
            </div>
          </ScrollReveal>
          <div className="mt-12 border-t border-stone">
            {days.length === 0 && <p className="py-10 text-sm text-lichen-deep">Add dates to this journey to organize entries by day.</p>}
            {days.map((day, index) => {
              const items = scheduled.get(day)
              return (
                <div key={day} className="grid gap-6 border-b border-stone py-9 sm:grid-cols-12 sm:gap-10">
                  <div className="sm:col-span-4">
                    <p className="font-display text-5xl leading-none font-light tabular-nums tracking-display text-clay-deep">{String(index + 1).padStart(2, '0')}</p>
                    <p className="mt-3 text-[0.65rem] uppercase tracking-label text-lichen">{formatShortDate(day)}</p>
                  </div>
                  <div className="sm:col-span-8">
                    {items.length === 0 ? <p className="text-sm text-stone">Nothing planned yet.</p> : (
                      <ul>
                        {items.map((item, itemIndex) => (
                          <ItineraryEntry key={item.id} item={item} index={itemIndex} total={items.length} onEdit={() => setItemDialog(item)} onRemove={() => setRemoveItem(item)} onMove={(direction) => moveTripItem(trip.id, item.id, direction)} onToggle={() => updateTripItem(trip.id, item.id, { done: !item.done })} />
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )
            })}
            {unscheduled.length > 0 && (
              <div className="grid gap-6 border-b border-stone py-9 sm:grid-cols-12 sm:gap-10">
                <div className="sm:col-span-4"><p className="font-display text-3xl leading-tight font-light tracking-display text-lichen">Unscheduled</p><p className="mt-3 text-[0.65rem] uppercase tracking-label text-lichen">Kept safely outside the dates</p></div>
                <div className="sm:col-span-8"><ul>{unscheduled.map((item, index) => (
                  <ItineraryEntry key={item.id} item={item} index={index} total={unscheduled.length} onEdit={() => setItemDialog(item)} onRemove={() => setRemoveItem(item)} onMove={(direction) => moveTripItem(trip.id, item.id, direction)} onToggle={() => updateTripItem(trip.id, item.id, { done: !item.done })} />
                ))}</ul></div>
              </div>
            )}
          </div>
        </div>
      </section>

      {itemDialog && <ItemDialog days={days} item={itemDialog.id ? itemDialog : null} onClose={() => setItemDialog(null)} onSave={(patch) => { if (itemDialog.id) updateTripItem(trip.id, itemDialog.id, patch); else addTripItem(trip.id, patch) }} />}
      {editOpen && <TripEditDialog trip={trip} onClose={() => setEditOpen(false)} />}
      <ConfirmDialog open={Boolean(removeItem)} onOpenChange={(open) => { if (!open) setRemoveItem(null) }} title="Remove this entry?" body="It will be removed from this journey's itinerary." confirmLabel="Remove entry" tone="danger" onConfirm={() => { removeTripItem(trip.id, removeItem.id); setRemoveItem(null) }} />
      <ConfirmDialog open={Boolean(removeStay)} onOpenChange={(open) => { if (!open) setRemoveStay(null) }} title="Remove this stay?" body="The stay stays in the collection; it is only removed from this journey." confirmLabel="Remove stay" tone="danger" onConfirm={() => { removeStayFromTrip(trip.id, removeStay.id); setRemoveStay(null) }} />
      <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Delete this journey?" body="The trip and its itinerary will be removed from this browser. This cannot be undone." confirmLabel="Delete journey" tone="danger" onConfirm={() => { deleteTrip(trip.id); navigate('/my-trips') }} />
    </div>
  )
}
