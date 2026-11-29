import { Link, useParams } from 'react-router-dom'
import { fetchDestinations, fetchStays } from '../lib/queries'
import { useRetryableData } from '../hooks/useRetryableData'
import { useDemoStore } from '../hooks/useDemoStore'
import { formatDate } from '../lib/dates'
import { formatDemoMoney } from '../lib/demoPricing'
import DemoBadge from '../components/ui/DemoBadge'
import { usePageMeta } from '../hooks/usePageMeta'
import { ErrorState, Icon, ImageFrame, LoadingState, SectionLabel } from '../components/discovery/primitives'

export default function BookingConfirmationPage() {
  const { reference } = useParams()
  const store = useDemoStore()
  const staysQuery = useRetryableData(fetchStays)
  const destinationsQuery = useRetryableData(fetchDestinations)
  const stays = staysQuery.data || []
  const destinations = destinationsQuery.data || []
  const booking = store.bookings.find((item) => item.reference === reference)
  usePageMeta({
    title: booking ? `Reservation ${booking.reference} — TAHEN` : 'Confirmation not found — TAHEN',
    description: 'A TAHEN demo reservation receipt. No real booking or payment was made.',
  })

  if (staysQuery.loading || destinationsQuery.loading) return <div className="container-x"><LoadingState label="Opening your confirmation" count={1} /></div>
  if (staysQuery.error || destinationsQuery.error) return <div className="container-x"><ErrorState error={staysQuery.error || destinationsQuery.error} onRetry={() => { staysQuery.retry(); destinationsQuery.retry() }} /></div>

  if (!booking) {
    return (
      <div className="bg-porcelain">
        <div className="container-x py-24">
          <SectionLabel number="—">Confirmation not found</SectionLabel>
          <h1 className="mt-8 font-display text-4xl font-light tracking-display text-moss">No demo reservation carries that reference.</h1>
          <Link to="/my-trips" className="mt-10 inline-flex items-center gap-3 border-b border-clay pb-2 text-sm font-semibold text-moss">Open my trips <Icon name="arrowRight" size={16} /></Link>
        </div>
      </div>
    )
  }

  const stay = stays.find((item) => item.id === booking.stayId)
  const destination = destinations.find((item) => item.id === booking.destinationId)
  const cancelled = booking.status === 'cancelled'

  return (
    <div className="bg-moss text-porcelain">
      <div className="container-x py-12 sm:py-20">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-lichen/50 pb-5">
          <p className="text-[0.65rem] uppercase tracking-label text-clay-on-dark">Reservation confirmed — demo</p>
          <DemoBadge label={cancelled ? 'Demo · cancelled' : 'Demo reservation'} tone="dark" />
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="max-w-xl font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.02] font-light tracking-display">
              A place held in the imagination.
            </p>
            <p className="mt-7 max-w-lg text-sm leading-relaxed text-chalk">
              This is a DEMO reservation. No hotel booking was made, no payment was taken and no availability was checked.
              Keep this reference to find the reservation in your trip archive.
            </p>
            <div className="mt-12 border-y border-lichen/50 py-7">
              <p className="text-[0.6rem] uppercase tracking-label text-stone">Demo reference</p>
              <p className="mt-3 break-all font-display text-[clamp(1.8rem,4vw,3rem)] leading-none tracking-[0.08em] text-porcelain">{booking.reference}</p>
            </div>
            <div className="mt-10 grid gap-8 sm:grid-cols-3">
              <div><p className="text-[0.6rem] uppercase tracking-label text-stone">Check in</p><p className="mt-2 font-display text-xl tracking-display">{formatDate(booking.checkIn)}</p></div>
              <div><p className="text-[0.6rem] uppercase tracking-label text-stone">Check out</p><p className="mt-2 font-display text-xl tracking-display">{formatDate(booking.checkOut)}</p></div>
              <div><p className="text-[0.6rem] uppercase tracking-label text-stone">Estimated total</p><p className="mt-2 font-display text-xl tabular-nums tracking-display text-clay-on-dark">{formatDemoMoney(booking.quote?.total)}</p></div>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4">
              <Link to="/my-trips" className="inline-flex items-center gap-3 border-b border-clay pb-2 text-xs font-semibold uppercase tracking-label text-porcelain transition-colors hover:text-clay-on-dark">View in my trips <Icon name="arrowRight" size={15} /></Link>
              <Link to="/destinations" className="inline-flex items-center gap-3 border-b border-lichen/60 pb-2 text-xs font-semibold uppercase tracking-label text-stone transition-colors hover:text-porcelain">Continue exploring <Icon name="arrowRight" size={15} /></Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            {stay && (
              <div className="max-w-[440px]">
                <ImageFrame src={stay.imageUrl} alt={stay.title} ratio="aspect-[4/5]" priority />
                <div className="mt-5 border-t border-lichen/50 pt-4">
                  <p className="font-display text-3xl leading-tight font-light tracking-display">{stay.title}</p>
                  <p className="mt-3 text-[0.65rem] uppercase tracking-label text-stone">{destination?.name || 'TAHEN collection'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
