import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchDestinations, fetchStays } from '../lib/queries'
import { useRetryableData } from '../hooks/useRetryableData'
import { clearDraft, createBooking, readDraft } from '../lib/demoStore'
import { formatDate, nightsBetween } from '../lib/dates'
import { formatDemoMoney } from '../lib/demoPricing'
import { ErrorState, Icon, ImageFrame, LoadingState, ScrollReveal, SectionLabel } from '../components/discovery/primitives'
import PriceBreakdown from '../components/booking/PriceBreakdown'
import DemoBadge from '../components/ui/DemoBadge'
import { usePageMeta } from '../hooks/usePageMeta'

function DocketLine({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-stone/70 py-4">
      <span className="text-[0.6rem] font-semibold uppercase tracking-label text-lichen">{label}</span>
      <span className="text-right font-display text-lg tracking-display text-moss">{value}</span>
    </div>
  )
}

export default function BookingReviewPage() {
  usePageMeta({
    title: 'Review Reservation — TAHEN',
    description: 'Review the details of your illustrative TAHEN demo reservation before confirming.',
  })
  const navigate = useNavigate()
  const draft = useMemo(() => readDraft(), [])
  const [confirming, setConfirming] = useState(false)
  const staysQuery = useRetryableData(fetchStays)
  const destinationsQuery = useRetryableData(fetchDestinations)
  const stays = staysQuery.data || []
  const destinations = destinationsQuery.data || []
  const loading = staysQuery.loading || destinationsQuery.loading
  const error = staysQuery.error || destinationsQuery.error

  if (!draft) {
    return (
      <div className="bg-porcelain">
        <div className="container-x py-24">
          <SectionLabel number="—">Nothing to review</SectionLabel>
          <h1 className="mt-8 max-w-2xl font-display text-4xl leading-tight font-light tracking-display text-moss sm:text-5xl">Your demo reservation draft has expired.</h1>
          <p className="mt-6 max-w-lg text-sm leading-relaxed text-lichen-deep">Return to a property to choose dates and build a new illustrative reservation.</p>
          <Link to="/stays" className="mt-10 inline-flex items-center gap-3 border-b border-clay pb-2 text-sm font-semibold text-moss transition-colors hover:text-clay-deep">
            Browse stays <Icon name="arrowRight" size={17} />
          </Link>
        </div>
      </div>
    )
  }

  if (loading) return <div className="container-x"><LoadingState label="Preparing your review" count={2} /></div>
  if (error) return <div className="container-x"><ErrorState error={error} onRetry={() => { staysQuery.retry(); destinationsQuery.retry() }} /></div>

  const stay = stays.find((item) => item.id === draft.stayId)
  const destination = destinations.find((item) => item.id === draft.destinationId)
  const quote = draft.quote
  const nights = nightsBetween(draft.checkIn, draft.checkOut)

  const confirm = () => {
    if (confirming) return
    setConfirming(true)
    const booking = createBooking({ ...draft, destinationId: destination?.id || null })
    clearDraft()
    navigate(`/booking/confirmation/${booking.reference}`)
  }

  return (
    <div className="bg-porcelain">
      <div className="container-x py-12 sm:py-20">
        <ScrollReveal>
          <SectionLabel number="01">Review your reservation</SectionLabel>
          <h1 className="mt-7 max-w-3xl font-display text-[clamp(2.2rem,6vw,4.5rem)] leading-[0.98] font-light tracking-display text-moss">
            Every detail, before you decide.
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-lichen-deep">This is a demo reservation. No payment, no availability check and no reservation is made with the property.</p>
        </ScrollReveal>

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal className="lg:col-span-6">
            {stay && (
              <>
                <div className="max-w-[520px]"><ImageFrame src={stay.imageUrl} alt={stay.title} ratio="aspect-[4/5]" priority /></div>
                <div className="mt-5 max-w-[520px] border-t border-stone pt-4">
                  <p className="font-display text-3xl leading-tight font-light tracking-display text-moss">{stay.title}</p>
                  <p className="mt-3 text-[0.65rem] uppercase tracking-label text-lichen">{destination?.name || 'TAHEN collection'}</p>
                  <p className="mt-5 max-w-lg text-sm leading-relaxed text-lichen-deep">{stay.description}</p>
                  <Link to={`/stays/${stay.id}`} className="mt-6 inline-flex items-center gap-2 border-b border-clay pb-1 text-xs font-semibold uppercase tracking-label text-clay-deep transition-colors hover:text-moss">
                    Edit property details <Icon name="arrowUpRight" size={14} />
                  </Link>
                </div>
              </>
            )}
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-6 lg:pt-12" delay={110}>
            <div className="border border-stone bg-chalk p-6 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone pb-5">
                <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">Reservation docket</p>
                <DemoBadge label="Demo only" />
              </div>
              <div className="mt-3">
                <DocketLine label="Check in" value={formatDate(draft.checkIn)} />
                <DocketLine label="Check out" value={formatDate(draft.checkOut)} />
                <DocketLine label="Nights" value={`${nights}`} />
                <DocketLine label="Guests" value={`${draft.guests}`} />
                <DocketLine label="Rooms" value={`${draft.rooms}`} />
                <DocketLine label="Illustrative total" value={formatDemoMoney(quote?.total)} />
              </div>
              <div className="mt-9">
                <PriceBreakdown quote={quote} compact />
              </div>
              <div className="mt-10 flex flex-wrap items-center justify-end gap-6 border-t border-stone pt-6">
                <Link to={`/stays/${draft.stayId}`} className="border-b border-stone pb-1 text-xs font-semibold uppercase tracking-label text-lichen transition-colors hover:text-moss">Edit dates & party</Link>
                <button type="button" onClick={confirm} disabled={confirming || nights < 1} className="inline-flex items-center gap-3 bg-moss px-6 py-3 text-[0.65rem] font-semibold uppercase tracking-label text-porcelain transition-colors hover:bg-clay-deep disabled:opacity-40">
                  Confirm demo reservation <Icon name="arrowRight" size={15} />
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  )
}
