import { useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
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
import SaveButton from '../components/ui/SaveButton'

/* Location is stored inside `name`; there is no country column. */
function splitName(name = '') {
  const parts = name.split(',').map((part) => part.trim()).filter(Boolean)
  if (parts.length < 2) return { place: name, region: null }
  return { place: parts[0], region: parts.slice(1).join(', ') }
}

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

function Hero({ destination, index, stayCount }) {
  const { place, region } = splitName(destination.name)

  return (
    <section className="border-b border-stone bg-moss text-porcelain">
      <div className="container-x flex items-center justify-between gap-6 py-8">
        <BackLink to="/destinations">All destinations</BackLink>
        <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-2">
          <SaveButton type="destination" id={destination.id} label="Save place" className="border-stone/50 text-stone hover:text-porcelain" />
          <span className="text-[0.65rem] uppercase tracking-label text-stone">
            {String(index + 1).padStart(2, '0')} / Collection
          </span>
        </div>
      </div>

      <div className="container-x pb-14 sm:pb-20">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal className="lg:col-span-6">
            <div className="w-full max-w-[560px]">
              <ImageFrame
                src={destination.imageUrl}
                alt={`Scenery in ${destination.name}`}
                ratio="aspect-[4/3]"
                priority
              />
              <div className="mt-3 flex items-center justify-between border-t border-lichen/60 pt-3 text-[0.65rem] uppercase tracking-label text-stone">
                <span>{destination.name}</span>
                <span>Destination</span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-6 lg:pt-8" delay={120}>
            <p className="flex items-center gap-2 text-[0.65rem] uppercase tracking-label text-clay-on-dark">
              <Icon name="pin" size={14} />
              {region || 'Destination'}
            </p>
            <h1 className="mt-5 max-w-xl font-display text-[clamp(2.6rem,5vw,4.6rem)] leading-[0.98] font-light tracking-display">
              {place}
            </h1>
            <p className="mt-7 max-w-lg text-base leading-relaxed text-chalk">
              {destination.description}
            </p>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-8 border-t border-lichen/60 pt-6">
              <div>
                <dt className="text-[0.65rem] uppercase tracking-label text-stone">Stays here</dt>
                <dd className="mt-2 font-display text-3xl tabular-nums tracking-display text-porcelain">
                  {String(stayCount).padStart(2, '0')}
                </dd>
              </div>
              <div>
                <dt className="text-[0.65rem] uppercase tracking-label text-stone">In the collection</dt>
                <dd className="mt-2 font-display text-3xl tabular-nums tracking-display text-clay-on-dark">
                  {String(index + 1).padStart(2, '0')}
                </dd>
              </div>
            </dl>

            <Link
              to="/stays"
              className="mt-10 inline-flex items-center gap-3 border-b border-clay pb-2 text-sm font-semibold text-porcelain transition-colors hover:text-clay-on-dark"
            >
              Browse all stays <Icon name="arrowUpRight" size={17} />
            </Link>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

function StayRow({ stay, destination, index }) {
  return (
    <Link
      to={`/stays/${stay.id}`}
      className="group grid gap-6 rounded-md border border-stone bg-porcelain p-4 transition-colors hover:border-clay sm:p-5 lg:grid-cols-12 lg:items-center lg:gap-10"
    >
      <div className="lg:col-span-5">
        <div className="max-w-[380px]">
          <ImageFrame
            src={stay.imageUrl}
            alt={`${stay.title} in ${destination.name}`}
            ratio="aspect-[4/3]"
          />
        </div>
      </div>
      <div className="lg:col-span-6">
        <p className="text-[0.65rem] uppercase tracking-label text-clay-deep">
          {String(index + 1).padStart(2, '0')} · {destination.name}
        </p>
        <h3 className="mt-3 font-display text-3xl leading-tight font-light tracking-display text-moss">
          {stay.title}
        </h3>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-lichen-deep">
          {stay.description}
        </p>
        {stay.price != null && (
          <p className="mt-4 text-sm tabular-nums text-moss">Rate {stay.price}</p>
        )}
      </div>
      <div className="lg:col-span-1 lg:justify-self-end">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone text-moss transition-colors group-hover:border-moss group-hover:bg-moss group-hover:text-porcelain">
          <Icon name="arrowUpRight" size={18} />
        </span>
      </div>
    </Link>
  )
}

function DestinationStays({ stays, destination }) {
  if (!stays.length) return null

  return (
    <section className="border-b border-stone bg-chalk">
      <div className="container-x py-16 sm:py-20 lg:py-24">
        <ScrollReveal>
          <SectionLabel number="01">Stays in this destination</SectionLabel>
          <h2 className="mt-6 max-w-xl font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">
            Where to stay here.
          </h2>
        </ScrollReveal>
        <div className="mt-10 space-y-5">
          {stays.map((stay, index) => (
            <ScrollReveal key={stay.id} delay={index * 90}>
              <StayRow stay={stay} destination={destination} index={index} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function RelatedDestinations({ destinations }) {
  if (!destinations.length) return null

  return (
    <section className="bg-porcelain">
      <div className="container-x py-16 sm:py-20 lg:py-24">
        <ScrollReveal>
          <SectionLabel number="02">Elsewhere in the collection</SectionLabel>
          <h2 className="mt-6 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">
            Other places to discover.
          </h2>
        </ScrollReveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination, index) => {
            const { place, region } = splitName(destination.name)
            return (
              <ScrollReveal key={destination.id} delay={(index % 3) * 80}>
                <Link
                  to={`/destinations/${destination.id}`}
                  className="group flex h-full items-center gap-5 rounded-md border border-stone p-4 transition-colors hover:border-clay"
                >
                  <div className="w-20 shrink-0 sm:w-24">
                    <ImageFrame
                      src={destination.imageUrl}
                      alt={`Scenery in ${destination.name}`}
                      ratio="aspect-square"
                    />
                  </div>
                  <span>
                    <span className="block text-[0.6rem] uppercase tracking-label text-clay-deep">
                      {region || 'Destination'}
                    </span>
                    <span className="mt-2 block font-display text-xl leading-tight tracking-display text-moss">
                      {place}
                    </span>
                  </span>
                  <Icon name="arrowUpRight" size={17} className="ml-auto text-lichen transition-colors group-hover:text-moss" />
                </Link>
              </ScrollReveal>
            )
          })}
        </div>

        <div className="mt-14 border-t border-stone pt-8">
          <BackLink to="/destinations">Back to all destinations</BackLink>
        </div>
      </div>
    </section>
  )
}

export default function DestinationDetailPage() {
  const { destinationId } = useParams()
  const rootRef = useRef(null)

  const destinationsQuery = useRetryableData(fetchDestinations)
  const staysQuery = useRetryableData(fetchStays)

  const destinations = destinationsQuery.data || []
  const stays = staysQuery.data || []
  const loading = destinationsQuery.loading || staysQuery.loading
  const error = destinationsQuery.error || staysQuery.error

  const destination = destinations.find((item) => item.id === destinationId)
  usePageMeta({
    title: destination ? `${destination.name} — TAHEN` : 'Destination — TAHEN',
    description: destination?.description || 'A destination in the TAHEN collection, with stays and travel notes.',
  })

  useDiscoveryMotion(rootRef, !loading && !error && Boolean(destination))

  if (loading) {
    return (
      <div ref={rootRef} className="bg-porcelain">
        <div className="container-x">
          <LoadingState label="Opening destination" count={2} />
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
              destinationsQuery.retry()
              staysQuery.retry()
            }}
          />
        </div>
      </div>
    )
  }

  if (!destination) {
    return <DetailNotFound kind="Destination" backTo="/destinations" backLabel="All destinations" />
  }

  const grouped = groupStaysByDestination(stays)
  const destinationStays = grouped[destination.id] || []
  const related = destinations.filter((item) => item.id !== destination.id)
  const index = destinations.findIndex((item) => item.id === destination.id)

  return (
    <div ref={rootRef}>
      <Hero destination={destination} index={index} stayCount={destinationStays.length} />
      <DestinationStays stays={destinationStays} destination={destination} />
      <RelatedDestinations destinations={related} />
    </div>
  )
}
