import { useRef } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { Link, useParams } from 'react-router-dom'
import { useDemoStore } from '../hooks/useDemoStore'
import { addStayToTrip } from '../lib/demoStore'
import { fetchDestinations, fetchStays, groupStaysByDestination } from '../lib/queries'
import DetailNotFound from '../components/detail/DetailNotFound'
import {
  ErrorState,
  Icon,
  ImageFrame,
  LoadingState,
  ScrollReveal,
  SectionLabel,
} from '../components/discovery/primitives'
import { useRetryableData } from '../hooks/useRetryableData'
import { useDiscoveryMotion } from '../hooks/useDiscoveryMotion'
import { usePageMeta } from '../hooks/usePageMeta'
import BookingPanel from '../components/booking/BookingPanel'
import SaveButton from '../components/ui/SaveButton'

function BackLink({ to, children }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-3 border-b border-clay pb-1 text-[0.65rem] font-semibold uppercase tracking-label text-clay-on-dark transition-colors hover:text-porcelain"
    >
      <Icon name="arrowRight" size={15} className="rotate-180 transition-transform group-hover:-translate-x-1" />
      {children}
    </Link>
  )
}

function AddToTrip({ stayId }) {
  const store = useDemoStore()
  return (
    <Popover.Root>
      <Popover.Trigger className="border-b border-stone/50 pb-1 text-[0.65rem] font-semibold uppercase tracking-label text-stone transition-colors hover:text-porcelain">
        Add to trip
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={12} align="end" className="z-50 w-[min(20rem,calc(100vw-2rem))] border border-stone bg-porcelain p-4 text-moss shadow-[0_20px_50px_rgba(32,37,31,0.18)]">
          <p className="border-b border-stone pb-3 text-[0.6rem] uppercase tracking-label text-clay-deep">Add this stay to a journey</p>
          {store.trips.length === 0 ? (
            <p className="mt-4 text-sm leading-relaxed text-lichen-deep">No journeys yet. Start one and this stay will be waiting for you.</p>
          ) : (
            <div className="mt-2">
              {store.trips.map((trip) => (
                <button key={trip.id} type="button" onClick={() => addStayToTrip(trip.id, stayId)} disabled={trip.stayIds.includes(stayId)} className="flex w-full items-center justify-between gap-3 border-b border-stone/60 py-3 text-left text-sm text-moss transition-colors hover:text-clay-deep disabled:opacity-40">
                  <span>{trip.name}</span><span className="text-[0.6rem] uppercase tracking-label text-lichen">{trip.stayIds.includes(stayId) ? 'Added' : 'Add'}</span>
                </button>
              ))}
            </div>
          )}
          <Link to={`/plan?stay=${stayId}`} className="mt-5 inline-flex items-center gap-2 border-b border-clay pb-1 text-[0.6rem] font-semibold uppercase tracking-label text-moss">Create a new trip <Icon name="arrowRight" size={13} /></Link>
          <Popover.Close className="mt-4 block text-[0.6rem] uppercase tracking-label text-lichen">Close</Popover.Close>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

function Hero({ stay, destination, images, index }) {
  return (
    <section className="border-b border-clay bg-moss text-porcelain">
      <div className="container-x flex items-center justify-between gap-6 py-8">
        <BackLink to="/stays">All stays</BackLink>
        <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
          <SaveButton type="stay" id={stay.id} label="Save stay" className="border-stone/50 text-stone hover:text-porcelain" />
          <AddToTrip stayId={stay.id} />
          <span className="text-[0.65rem] uppercase tracking-label text-stone">
            {String(index + 1).padStart(2, '0')} / Properties
          </span>
        </div>
      </div>

      <div className="container-x pb-14 sm:pb-20">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal className="lg:col-span-6">
            <div className="w-full max-w-[520px]">
              <ImageFrame
                src={images[0] || null}
                alt={`${stay.title} in ${destination?.name || 'TAHEN collection'}`}
                ratio="aspect-[4/3]"
                priority
              />
              <div className="mt-3 flex items-center justify-between border-t border-lichen/60 pt-3 text-[0.65rem] uppercase tracking-label text-stone">
                <span>{stay.title}</span>
                <span>01 / {String(images.length).padStart(2, '0')}</span>
              </div>
            </div>

            {images.length > 1 && (
              <div className="mt-5 grid max-w-[520px] grid-cols-2 gap-3">
                {images.slice(1).map((image, imageIndex) => (
                  <ImageFrame
                    key={`${image}-${imageIndex}`}
                    src={image}
                    alt={`${stay.title}, view ${imageIndex + 2}`}
                    ratio="aspect-[4/3]"
                  />
                ))}
              </div>
            )}
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-6 lg:pt-8" delay={120}>
            <p className="flex items-center gap-2 text-[0.65rem] uppercase tracking-label text-clay-on-dark">
              <Icon name="pin" size={14} />
              {destination?.name || 'TAHEN collection'}
            </p>
            <h1 className="mt-5 max-w-xl font-display text-[clamp(2.6rem,5vw,4.6rem)] leading-[0.98] font-light tracking-display">
              {stay.title}
            </h1>
            <p className="mt-7 max-w-lg text-base leading-relaxed text-chalk">
              {stay.description}
            </p>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-8 gap-y-6 border-t border-lichen/60 pt-6">
              <div>
                <dt className="text-[0.65rem] uppercase tracking-label text-stone">Destination</dt>
                <dd className="mt-2 font-display text-xl leading-snug tracking-display text-porcelain">
                  {destination?.name || 'TAHEN collection'}
                </dd>
              </div>
              {stay.price != null && (
                <div>
                  <dt className="text-[0.65rem] uppercase tracking-label text-stone">Rate</dt>
                  <dd className="mt-2 font-display text-xl tabular-nums tracking-display text-porcelain">
                    {stay.price}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-[0.65rem] uppercase tracking-label text-stone">Collection number</dt>
                <dd className="mt-2 font-display text-xl tabular-nums tracking-display text-clay-on-dark">
                  {String(index + 1).padStart(2, '0')}
                </dd>
              </div>
            </dl>

            {destination && (
              <Link
                to={`/destinations/${destination.id}`}
                className="mt-10 inline-flex items-center gap-3 border-b border-clay pb-2 text-sm font-semibold text-porcelain transition-colors hover:text-clay-on-dark"
              >
                Explore {destination.name} <Icon name="arrowUpRight" size={17} />
              </Link>
            )}
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

function DestinationSection({ destination }) {
  if (!destination) return null

  return (
    <section className="border-b border-stone bg-porcelain">
      <div className="container-x py-16 sm:py-20 lg:py-24">
        <ScrollReveal>
          <SectionLabel number="01">Where it is</SectionLabel>
        </ScrollReveal>
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <ScrollReveal className="lg:col-span-5">
            <div className="max-w-[440px]">
              <ImageFrame
                src={destination.imageUrl}
                alt={`Scenery in ${destination.name}`}
                ratio="aspect-[4/3]"
              />
            </div>
          </ScrollReveal>
          <ScrollReveal className="lg:col-span-7" delay={110}>
            <p className="text-[0.65rem] uppercase tracking-label text-clay-deep">
              Destination
            </p>
            <h2 className="mt-4 font-display text-4xl leading-tight font-light tracking-display text-moss sm:text-5xl">
              {destination.name}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-lichen-deep">
              {destination.description}
            </p>
            <Link
              to={`/destinations/${destination.id}`}
              className="mt-8 inline-flex items-center gap-3 border-b border-clay pb-2 text-sm font-semibold text-moss transition-colors hover:border-moss hover:text-clay-deep"
            >
              Explore this destination <Icon name="arrowUpRight" size={17} />
            </Link>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

function RelatedStays({ stays, destinationName }) {
  if (!stays.length) return null

  return (
    <section className="bg-chalk">
      <div className="container-x py-16 sm:py-20 lg:py-24">
        <ScrollReveal>
          <SectionLabel number="02">More to consider</SectionLabel>
          <h2 className="mt-6 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">
            Other stays nearby in the collection.
          </h2>
        </ScrollReveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stays.map((stay, index) => (
            <ScrollReveal key={stay.id} delay={(index % 3) * 80}>
              <Link
                to={`/stays/${stay.id}`}
                className="group flex h-full flex-col rounded-md border border-stone bg-porcelain p-4 transition-colors hover:border-clay"
              >
                <ImageFrame
                  src={stay.imageUrl}
                  alt={`${stay.title} in ${destinationName}`}
                  ratio="aspect-[4/3]"
                />
                <span className="mt-5 text-[0.6rem] uppercase tracking-label text-clay-deep">
                  {destinationName}
                </span>
                <span className="mt-2 font-display text-xl leading-tight tracking-display text-moss">
                  {stay.title}
                </span>
                <span className="mt-4 flex items-center gap-2 border-t border-stone pt-3 text-xs text-lichen">
                  View property
                  <Icon name="arrowRight" size={14} className="ml-auto transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-14 border-t border-stone pt-8">
          <BackLink to="/stays">Back to all stays</BackLink>
        </div>
      </div>
    </section>
  )
}

export default function PropertyDetailPage() {
  const { stayId } = useParams()
  const rootRef = useRef(null)

  const staysQuery = useRetryableData(fetchStays)
  const destinationsQuery = useRetryableData(fetchDestinations)

  const stays = staysQuery.data || []
  const destinations = destinationsQuery.data || []
  const loading = staysQuery.loading || destinationsQuery.loading
  const error = staysQuery.error || destinationsQuery.error

  const stay = stays.find((item) => item.id === stayId)
  usePageMeta({
    title: stay ? `${stay.title} — TAHEN` : 'Stay — TAHEN',
    description: stay?.description || 'A stay in the TAHEN collection, with destination notes and demo reservation details.',
  })

  useDiscoveryMotion(rootRef, !loading && !error && Boolean(stay))

  if (loading) {
    return (
      <div ref={rootRef} className="bg-porcelain">
        <div className="container-x">
          <LoadingState label="Opening property" count={2} />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div ref={rootRef} className="bg-porcelain">
        <div className="container-x">
          <ErrorState
            error={error}
            onRetry={() => {
              staysQuery.retry()
              destinationsQuery.retry()
            }}
          />
        </div>
      </div>
    )
  }

  if (!stay) {
    return <DetailNotFound kind="Stay" backTo="/stays" backLabel="All stays" />
  }

  const destination = destinations.find((item) => item.id === stay.destination_id)
  const destinationName = destination?.name || 'TAHEN collection'
  const grouped = groupStaysByDestination(stays)
  const siblings = (grouped[stay.destination_id] || []).filter((item) => item.id !== stay.id)
  const related = siblings.length ? siblings : stays.filter((item) => item.id !== stay.id).slice(0, 3)
  const images = [stay.imageUrl].filter(Boolean)
  const index = stays.findIndex((item) => item.id === stay.id)

  return (
    <div ref={rootRef}>
      <Hero stay={stay} destination={destination} images={images} index={index} />
      <DestinationSection destination={destination} />
      <RelatedStays stays={related} destinationName={destinationName} />
      <BookingPanel stay={stay} destination={destination} />
    </div>
  )
}
