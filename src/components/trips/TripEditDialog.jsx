import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { updateTrip } from '../../lib/demoStore'
import { Icon } from '../discovery/primitives'

export default function TripEditDialog({ trip, onClose }) {
  const [name, setName] = useState(trip.name)
  const [notes, setNotes] = useState(trip.notes || '')
  const [startDate, setStartDate] = useState(trip.startDate || '')
  const [endDate, setEndDate] = useState(trip.endDate || '')
  const [travelers, setTravelers] = useState(trip.travelers || 2)
  const save = () => {
    if (!name.trim()) return
    updateTrip(trip.id, { name: name.trim(), notes, startDate: startDate || null, endDate: endDate || null, travelers: Number(travelers) })
    onClose()
  }
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-moss/70" />
        <Dialog.Content className="dialog-content fixed left-1/2 top-1/2 z-50 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 border border-stone bg-porcelain p-7 text-moss sm:p-9">
          <div className="flex items-center justify-between border-b border-stone pb-4">
            <p className="text-[0.6rem] font-semibold uppercase tracking-label text-clay-deep">Edit the journey</p>
            <Dialog.Close className="text-lichen hover:text-clay-deep" aria-label="Close"><Icon name="close" size={18} /></Dialog.Close>
          </div>
          <Dialog.Title className="mt-6 font-display text-3xl font-light tracking-display">Journal entry</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-lichen-deep">Change the details of this demo trip. Itinerary entries are always kept.</Dialog.Description>
          <div className="mt-7 space-y-5">
            <label className="block"><span className="text-[0.6rem] uppercase tracking-label text-lichen">Trip name</span><input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full border-b border-stone bg-transparent pb-2 font-display text-xl text-moss outline-none focus:border-clay" /></label>
            <div className="grid grid-cols-2 gap-5">
              <label className="block"><span className="text-[0.6rem] uppercase tracking-label text-lichen">Start</span><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-2 w-full border-b border-stone bg-transparent pb-2 text-sm text-moss outline-none focus:border-clay" /></label>
              <label className="block"><span className="text-[0.6rem] uppercase tracking-label text-lichen">End</span><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-2 w-full border-b border-stone bg-transparent pb-2 text-sm text-moss outline-none focus:border-clay" /></label>
            </div>
            <label className="block"><span className="text-[0.6rem] uppercase tracking-label text-lichen">Travelers</span><input type="number" min="1" max="12" value={travelers} onChange={(e) => setTravelers(e.target.value)} className="mt-2 w-24 border-b border-stone bg-transparent pb-2 font-display text-xl text-moss outline-none focus:border-clay" /></label>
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
