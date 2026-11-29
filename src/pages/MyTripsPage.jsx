import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { fetchDestinations, fetchStays } from '../lib/queries'
import { useRetryableData } from '../hooks/useRetryableData'
import { useDemoStore } from '../hooks/useDemoStore'
import { usePageMeta } from '../hooks/usePageMeta'
import { cancelBooking, deleteTrip } from '../lib/demoStore'
import TripEditDialog from '../components/trips/TripEditDialog'
import { formatDate, formatShortDate } from '../lib/dates'
import { formatDemoMoney } from '../lib/demoPricing'
import { ErrorState, Icon, ImageFrame, LoadingState, ScrollReveal, SectionLabel } from '../components/discovery/primitives'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import DemoBadge from '../components/ui/DemoBadge'

function tripStatus(trip) {
  if (!trip.endDate) return 'Open ended'
  if (new Date(`${trip.endDate}T00:00:00`) < new Date()) return 'Archived'
  if (new Date(`${trip.startDate || trip.endDate}T00:00:00`) <= new Date()) return 'En route'
  return 'Upcoming'
}

function Entry({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-5 border-b border-stone/60 py-3 last:border-b-0">
      <span className="text-[0.6rem] uppercase tracking-label text-lichen">{label}</span>
      <span className="text-right font-display text-lg tracking-display text-moss">{value}</span>
    </div>
  )
}

export default function MyTripsPage() {
  usePageMeta({
    title: 'My Trips — TAHEN',
    description: 'Your private TAHEN archive of demo reservations, saved places and journeys in progress.',
  })
  const store = useDemoStore()
  const staysQuery = useRetryableData(fetchStays)
  const destinationsQuery = useRetryableData(fetchDestinations)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [editTrip, setEditTrip] = useState(null)

  const stayById = useMemo(() => new Map(staysQuery.data?.map((stay) => [stay.id, stay]) || []), [staysQuery.data])
  const destinationById = useMemo(() => new Map(destinationsQuery.data?.map((destination) => [destination.id, destination]) || []), [destinationsQuery.data])
  const featured = store.trips.find((trip) => tripStatus(trip) !== 'Archived') || store.trips[0]
  const featuredDestination = featured ? destinationById.get(featured.destinationId) : null
  const reservations = [...store.bookings].sort((a, b) => (a.checkIn < b.checkIn ? 1 : -1))

  if (staysQuery.loading || destinationsQuery.loading) return <div className="container-x"><LoadingState label="Opening your archive" count={3} /></div>
  if (staysQuery.error || destinationsQuery.error) return <div className="container-x"><ErrorState error={staysQuery.error || destinationsQuery.error} onRetry={() => { staysQuery.retry(); destinationsQuery.retry() }} /></div>

  return (
    <div className="bg-porcelain">
      <div className="border-b border-stone bg-moss text-porcelain">
        <div className="container-x py-12 sm:py-20">
          <div className="flex items-center gap-4"><span className="h-px w-10 bg-clay" /><p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-on-dark">Your journeys — private archive</p></div>
          <h1 className="mt-7 max-w-3xl font-display text-[clamp(2.4rem,7vw,5.5rem)] leading-[0.95] font-light tracking-display">The journeys you are making.</h1>
          <p className="mt-7 max-w-xl text-sm leading-relaxed text-chalk">A quiet place for demo reservations, planned days and the things you want to remember. Nothing here is shared or sent anywhere.</p>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
            <Link to="/plan" className="inline-flex items-center gap-3 border-b border-clay pb-2 text-xs font-semibold uppercase tracking-label text-porcelain">Begin a new journey <Icon name="arrowRight" size={15} /></Link>
            <Link to="/stays" className="inline-flex items-center gap-3 border-b border-lichen/60 pb-2 text-xs font-semibold uppercase tracking-label text-stone">Browse the collection <Icon name="arrowRight" size={15} /></Link>
          </div>
        </div>
      </div>

      {featured && (
        <section className="border-b border-stone bg-chalk">
          <div className="container-x py-14 sm:py-20">
            <ScrollReveal><SectionLabel number="01">Currently in your journal</SectionLabel></ScrollReveal>
            <ScrollReveal delay={90}>
              <Link to={`/plan/${featured.id}`} className="group mt-8 grid gap-8 lg:grid-cols-12 lg:gap-14">
                <div className="lg:col-span-7">
                  <ImageFrame src={featuredDestination?.imageUrl} alt={featuredDestination?.name || featured.name} ratio="aspect-[16/10] lg:aspect-[4/3]" priority />
                </div>
                <div className="flex flex-col justify-center lg:col-span-5">
                  <p className="text-[0.6rem] uppercase tracking-label text-clay-deep">{tripStatus(featured)} · {featuredDestination?.name || 'TAHEN collection'}</p>
                  <h2 className="mt-4 font-display text-4xl leading-tight font-light tracking-display text-moss sm:text-5xl">{featured.name}</h2>
                  <p className="mt-5 text-sm text-lichen-deep">{formatShortDate(featured.startDate)} — {formatShortDate(featured.endDate)} · {featured.travelers} traveler{featured.travelers === 1 ? '' : 's'}</p>
                  {featured.notes && <p className="mt-6 max-w-md font-display text-lg leading-snug text-lichen-deep">“{featured.notes}”</p>}
                  <span className="mt-9 inline-flex items-center gap-3 border-b border-clay pb-2 text-xs font-semibold uppercase tracking-label text-moss transition-colors group-hover:text-clay-deep">Open the journey <Icon name="arrowRight" size={15} /></span>
                </div>
              </Link>
            </ScrollReveal>
          </div>
        </section>
      )}

      <section className="border-b border-stone bg-porcelain">
        <div className="container-x py-14 sm:py-20">
          <ScrollReveal><SectionLabel number="02">The journal index</SectionLabel><h2 className="mt-6 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">Every journey, in its own chapter.</h2></ScrollReveal>
          {store.trips.length === 0 ? (
            <div className="mt-10 border-t border-stone py-12">
              <p className="font-display text-2xl font-light tracking-display text-moss">The journal is still blank.</p>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-lichen-deep">Start with a destination and a few dates. The rest can be gathered as you go.</p>
              <Link to="/plan" className="mt-7 inline-flex items-center gap-2 border-b border-clay pb-1 text-xs font-semibold uppercase tracking-label text-moss">Create a journey <Icon name="arrowRight" size={14} /></Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {store.trips.map((trip) => {
                const destination = destinationById.get(trip.destinationId)
                return (
                  <div key={trip.id} className="group flex flex-col border border-stone bg-chalk p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[0.6rem] uppercase tracking-label text-clay-deep">{tripStatus(trip)}</p>
                      <div className="flex gap-3">
                        <button type="button" onClick={() => setEditTrip(trip)} aria-label={`Edit ${trip.name}`} className="text-lichen transition-colors hover:text-moss"><Pencil size={15} /></button>
                        <button type="button" onClick={() => setDeleteTarget(trip)} aria-label={`Delete ${trip.name}`} className="text-lichen transition-colors hover:text-clay-deep"><Trash2 size={15} /></button>
                      </div>
                    </div>
                    <Link to={`/plan/${trip.id}`} className="mt-6 block">
                      <p className="font-display text-2xl leading-tight font-light tracking-display text-moss">{trip.name}</p>
                      <p className="mt-3 text-xs text-lichen-deep">{destination?.name || 'TAHEN collection'}</p>
                      <p className="mt-2 text-xs text-lichen">{formatShortDate(trip.startDate)} — {formatShortDate(trip.endDate)} · {trip.items.length} note{trip.items.length === 1 ? '' : 's'}</p>
                    </Link>
                    <Link to={`/plan/${trip.id}`} className="mt-8 inline-flex items-center gap-2 self-start border-b border-clay pb-1 text-[0.65rem] font-semibold uppercase tracking-label text-moss">Open <Icon name="arrowRight" size={14} /></Link>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <section className="border-b border-stone bg-chalk">
        <div className="container-x py-14 sm:py-20">
          <ScrollReveal><SectionLabel number="03">Demo reservations</SectionLabel><h2 className="mt-6 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">A record of every stay.</h2></ScrollReveal>
          {reservations.length === 0 ? (
            <p className="mt-10 border-t border-stone py-10 text-sm text-lichen-deep">No demo reservations yet. Choose a stay and make an illustrative reservation.</p>
          ) : (
            <div className="mt-10 border-t border-stone">
              {reservations.map((booking) => {
                const stay = stayById.get(booking.stayId)
                const destination = destinationById.get(booking.destinationId)
                return (
                  <div key={booking.id} className="grid gap-6 border-b border-stone py-7 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-3"><p className="text-[0.6rem] uppercase tracking-label text-clay-deep">{formatDate(booking.checkIn)}</p><p className="mt-2 font-display text-lg tracking-display text-moss">{stay?.title || 'Stay'}</p><p className="mt-1 text-xs text-lichen">{destination?.name || 'TAHEN collection'}</p></div>
                    <div className="sm:col-span-3"><Entry label="Reference" value={booking.reference} /></div>
                    <div className="sm:col-span-3"><Entry label="Estimate" value={formatDemoMoney(booking.quote?.total)} /></div>
                    <div className="flex flex-wrap items-center gap-5 sm:col-span-3 sm:justify-end">
                      <DemoBadge label={booking.status === 'cancelled' ? 'Cancelled demo' : 'Demo reservation'} />
                      <Link to={`/booking/confirmation/${booking.reference}`} className="border-b border-clay pb-1 text-[0.65rem] font-semibold uppercase tracking-label text-moss">Receipt</Link>
                      {booking.status !== 'cancelled' && <button type="button" onClick={() => setCancelTarget(booking)} className="border-b border-stone pb-1 text-[0.65rem] font-semibold uppercase tracking-label text-lichen transition-colors hover:text-clay-deep">Cancel</button>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <section className="bg-porcelain">
        <div className="container-x py-14 sm:py-20">
          <ScrollReveal><SectionLabel number="04">Saved places</SectionLabel><h2 className="mt-6 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">Kept for later.</h2></ScrollReveal>
          {store.saved.length === 0 ? (
            <p className="mt-10 border-t border-stone py-10 text-sm text-lichen-deep">Use the bookmark on a destination or stay to keep it here.</p>
          ) : (
            <div className="mt-10 flex snap-x gap-5 overflow-x-auto pb-3">
              {store.saved.map((entry) => {
                const item = entry.type === 'stay' ? stayById.get(entry.id) : destinationById.get(entry.id)
                if (!item) return null
                return (
                  <Link key={`${entry.type}-${entry.id}`} to={entry.type === 'stay' ? `/stays/${entry.id}` : `/destinations/${entry.id}`} className="group w-[220px] shrink-0 snap-start border border-stone bg-chalk p-3">
                    <ImageFrame src={item.imageUrl} alt={item.name || item.title} ratio="aspect-[4/3]" />
                    <p className="mt-4 text-[0.6rem] uppercase tracking-label text-clay-deep">{entry.type}</p>
                    <p className="mt-2 font-display text-xl leading-tight tracking-display text-moss">{item.name || item.title}</p>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <ConfirmDialog open={Boolean(cancelTarget)} onOpenChange={(open) => { if (!open) setCancelTarget(null) }} title="Cancel this demo reservation?" body="It stays in your archive as cancelled. No real booking is affected." confirmLabel="Cancel demo reservation" tone="danger" onConfirm={() => { cancelBooking(cancelTarget.id); setCancelTarget(null) }} />
      <ConfirmDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }} title="Delete this journey?" body="The trip and its itinerary entries will be removed from this browser. This cannot be undone." confirmLabel="Delete journey" tone="danger" onConfirm={() => { deleteTrip(deleteTarget.id); setDeleteTarget(null) }} />
      {editTrip && <TripEditDialog trip={editTrip} onClose={() => setEditTrip(null)} />}
    </div>
  )
}
