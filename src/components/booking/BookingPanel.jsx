import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useNavigate } from 'react-router-dom'
import { Icon, ImageFrame, SectionLabel } from '../discovery/primitives'
import DateRangeField from './DateRangeField'
import GuestRoomsStep from './GuestRoomsStep'
import PriceBreakdown from './PriceBreakdown'
import DemoBadge from '../ui/DemoBadge'
import { getDemoQuote, formatDemoMoney } from '../../lib/demoPricing'
import { nightsBetween } from '../../lib/dates'
import { writeDraft } from '../../lib/demoStore'

export default function BookingPanel({ stay, destination }) {
  const navigate = useNavigate()
  const [checkIn, setCheckIn] = useState(null)
  const [checkOut, setCheckOut] = useState(null)
  const [guests, setGuests] = useState(2)
  const [rooms, setRooms] = useState(1)
  const [sheet, setSheet] = useState(null)
  const quote = getDemoQuote({ stayId: stay.id, checkIn, checkOut, guests, rooms })
  const valid = Boolean(checkIn && checkOut && nightsBetween(checkIn, checkOut) > 0)

  const setSelection = (dates) => {
    setCheckIn(dates.checkIn)
    setCheckOut(dates.checkOut)
  }

  const goReview = () => {
    if (!valid) return
    writeDraft({ stayId: stay.id, destinationId: destination?.id || null, checkIn, checkOut, guests, rooms, quote })
    setSheet(null)
    navigate('/booking/review')
  }

  const summary = (
    <div className="mt-6 border-t border-stone pt-5 text-sm leading-relaxed text-lichen-deep">
      <p className="flex justify-between gap-4"><span className="uppercase tracking-label text-[0.6rem] text-lichen">Stay</span><span className="text-right text-moss">{stay.title}</span></p>
      <p className="mt-3 flex justify-between gap-4"><span className="uppercase tracking-label text-[0.6rem] text-lichen">Dates</span><span className="text-right text-moss">{quote.checkIn || '—'} → {quote.checkOut || '—'}</span></p>
      <p className="mt-3 flex justify-between gap-4"><span className="uppercase tracking-label text-[0.6rem] text-lichen">Party</span><span className="text-right text-moss">{guests} guest{guests === 1 ? '' : 's'} · {rooms} room{rooms === 1 ? '' : 's'}</span></p>
    </div>
  )

  return (
    <>
      <section className="hidden border-t border-stone bg-porcelain lg:block" aria-labelledby="booking-heading">
        <div className="container-x grid gap-12 py-20 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="max-w-[380px]">
              <ImageFrame src={stay.imageUrl} alt={stay.title} ratio="aspect-[4/5]" />
              <p className="mt-4 border-t border-stone pt-3 text-[0.65rem] uppercase tracking-label text-lichen">
                {destination?.name || 'TAHEN collection'} · demo reservation
              </p>
            </div>
          </div>
          <div className="lg:col-span-7">
            <SectionLabel number="01">Reserve this stay</SectionLabel>
            <h2 id="booking-heading" className="mt-6 max-w-xl font-display text-4xl leading-[1.05] font-light tracking-display text-moss sm:text-5xl">
              Make it yours, for a little while.
            </h2>
            <p className="mt-5 max-w-lg font-display text-base leading-relaxed text-lichen-deep">
              A quiet, illustrative reservation — no payment, no availability check, no claim on the property.
            </p>

            <div className="mt-12 border-t border-stone pt-8">
              <DateRangeField checkIn={checkIn} checkOut={checkOut} onChange={setSelection} months={2} />
            </div>
            <div className="mt-12 border-t border-stone pt-8">
              <GuestRoomsStep guests={guests} rooms={rooms} onChange={({ guests: g, rooms: r }) => { setGuests(g); setRooms(r) }} />
            </div>

            <div className="mt-12 grid gap-10 border-t border-stone pt-8 md:grid-cols-2 md:gap-14">
              <PriceBreakdown quote={quote} />
              <div className="flex flex-col justify-end">
                <DemoBadge label="Demo reservation" className="self-start" />
                <p className="mt-5 text-sm leading-relaxed text-lichen-deep">
                  Review every detail before confirming. Nothing is charged and nothing is sent to the property.
                </p>
                <button type="button" onClick={goReview} disabled={!valid} className="mt-8 inline-flex w-fit items-center gap-3 border-b border-clay pb-2 text-sm font-semibold text-moss transition-colors hover:border-moss hover:text-clay-deep disabled:cursor-not-allowed disabled:border-stone disabled:text-lichen">
                  Review booking <Icon name="arrowRight" size={17} />
                </button>
                {!valid && <p className="mt-3 text-[0.65rem] uppercase tracking-label text-clay-deep">Select a check-in and a later check-out date.</p>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="lg:hidden" aria-hidden="true"><div className="h-24" /></div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone bg-porcelain px-5 py-3 shadow-[0_-12px_30px_rgba(32,37,31,0.12)] lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[0.55rem] uppercase tracking-label text-lichen">Demo estimate · {quote.nights || '—'} night{quote.nights === 1 ? '' : 's'}</p>
            <p className="mt-1 font-display text-xl tabular-nums tracking-display text-moss">{formatDemoMoney(quote.total)}</p>
          </div>
          <button type="button" onClick={() => setSheet('dates')} className="inline-flex items-center gap-2 bg-moss px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-label text-porcelain transition-colors hover:bg-clay-deep">
            Reserve — demo <Icon name="arrowRight" size={15} />
          </button>
        </div>
      </div>

      <Dialog.Root open={sheet !== null} onOpenChange={(open) => { if (!open) setSheet(null) }}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-moss/70" />
          <Dialog.Content className="sheet-content fixed inset-x-0 bottom-0 z-50 max-h-[92svh] overflow-y-auto border-t border-clay bg-porcelain px-5 pb-8 pt-5 sm:left-1/2 sm:right-auto sm:w-[min(34rem,100vw)] sm:-translate-x-1/2">
            <div className="mx-auto mb-5 h-px w-10 bg-clay" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4 border-b border-stone pb-4">
              <div>
                <p className="text-[0.55rem] uppercase tracking-label text-clay-deep">Demo reservation</p>
                <Dialog.Title className="mt-2 font-display text-2xl leading-tight font-light tracking-display text-moss">
                  {sheet === 'dates' ? 'Choose your dates' : sheet === 'guests' ? 'Guests & rooms' : 'Review your stay'}
                </Dialog.Title>
              </div>
              <Dialog.Close className="text-lichen transition-colors hover:text-clay-deep" aria-label="Close">
                <Icon name="close" size={18} />
              </Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">Step-by-step demo reservation for {stay.title}</Dialog.Description>

            {sheet === 'dates' && (
              <>
                <div className="mt-6"><DateRangeField checkIn={checkIn} checkOut={checkOut} onChange={setSelection} compact /></div>
                <div className="mt-8 flex items-center justify-between gap-4">
                  <button type="button" onClick={() => setSheet(null)} className="border-b border-stone pb-1 text-xs font-semibold uppercase tracking-label text-lichen">Back</button>
                  <button type="button" onClick={() => setSheet('guests')} disabled={!valid} className="inline-flex items-center gap-2 bg-moss px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-label text-porcelain disabled:opacity-40">
                    Continue <Icon name="arrowRight" size={15} />
                  </button>
                </div>
              </>
            )}
            {sheet === 'guests' && (
              <>
                <div className="mt-6"><GuestRoomsStep guests={guests} rooms={rooms} onChange={({ guests: g, rooms: r }) => { setGuests(g); setRooms(r) }} /></div>
                {summary}
                <div className="mt-8 flex items-center justify-between gap-4">
                  <button type="button" onClick={() => setSheet('dates')} className="border-b border-stone pb-1 text-xs font-semibold uppercase tracking-label text-lichen">Back</button>
                  <button type="button" onClick={() => setSheet('review')} className="inline-flex items-center gap-2 bg-moss px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-label text-porcelain">
                    Review <Icon name="arrowRight" size={15} />
                  </button>
                </div>
              </>
            )}
            {sheet === 'review' && (
              <>
                {summary}
                <div className="mt-8 border-t border-stone pt-6"><PriceBreakdown quote={quote} compact /></div>
                <div className="mt-8 flex items-center justify-between gap-4">
                  <button type="button" onClick={() => setSheet('guests')} className="border-b border-stone pb-1 text-xs font-semibold uppercase tracking-label text-lichen">Back</button>
                  <button type="button" onClick={goReview} className="inline-flex items-center gap-2 bg-moss px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-label text-porcelain">
                    Continue to review <Icon name="arrowRight" size={15} />
                  </button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
