import { useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { useDiscoveryMotion } from '../hooks/useDiscoveryMotion'
import { fetchDestinations, fetchStays, groupStaysByDestination } from '../lib/queries'
import {
  EmptyState,
  ErrorState,
  Icon,
  ImageFrame,
  LoadingState,
  RollingNumber,
  ScrollReveal,
  SectionLabel,
} from '../components/discovery/primitives'
import { useRetryableData } from '../hooks/useRetryableData'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { usePageMeta } from '../hooks/usePageMeta'

/* Display-only exclusions: these records remain in Supabase and other sections. */
const HIDDEN_STAY_IDS = new Set([
  '20000000-0000-4000-8000-000000000003',
  '20000000-0000-4000-8000-000000000005',
  '20000000-0000-4000-8000-000000000004',
])
const COLLECTION_ID = 'stay-collection'
const STICKY_OFFSET = 88

function countLabel(value) {
  return value > 0 ? String(value).padStart(2, '0') : '··'
}

function Intro({ stayCount, destinationCount }) {
  return (
    <section className="relative overflow-hidden border-b border-clay bg-moss text-porcelain">
      <div className="container-x relative flex flex-col justify-end py-10 sm:py-14 lg:h-[clamp(520px,calc(100svh-4.5rem),900px)] lg:py-0 lg:pb-14">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 top-2 font-display text-[26vw] leading-none text-clay-on-dark/10 select-none"
        >
          02
        </span>

        <ScrollReveal>
          <div className="flex items-center gap-4">
            <span data-motion-rule className="h-px w-10 bg-clay" />
            <p className="text-[0.7rem] font-semibold uppercase tracking-label text-clay-on-dark">
              The stay index — 02
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-6 grid items-end gap-x-4 gap-y-5 lg:mt-10 lg:grid-cols-12 lg:gap-10">
          <ScrollReveal className="lg:col-span-9 lg:pl-12">
            <h1 className="font-display text-[clamp(1.9rem,8vw,2.75rem)] leading-[0.9] font-light tracking-display lg:text-[clamp(3.2rem,7vw,6.5rem)]">
              Rooms with
              <br />
              <em className="text-clay-on-dark">a point of view.</em>
            </h1>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-3" delay={110}>
            <p className="font-display text-base leading-snug tracking-display text-chalk lg:text-lg">
              A collection, not a catalogue.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-stone sm:mt-4 sm:text-sm">
              Each property belongs to a destination in the TAHEN index. Browse the
              full collection or narrow it to a place you love.
            </p>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={160}>
          <div className="mt-6 flex items-end gap-x-8 border-t border-lichen/50 pt-4 lg:mt-12 lg:gap-x-14 lg:pt-7">
            <div>
              <RollingNumber
                value={stayCount}
                className="font-display text-[clamp(2.25rem,10vw,3.5rem)] leading-none tracking-display text-porcelain lg:text-[clamp(3.2rem,5vw,5rem)]"
              />
              <p className="mt-3 text-[0.65rem] uppercase tracking-label text-stone">
                Properties
              </p>
            </div>
            <div>
              <RollingNumber
                value={destinationCount}
                className="font-display text-[clamp(2.25rem,10vw,3.5rem)] leading-none tracking-display text-clay-on-dark lg:text-[clamp(3.2rem,5vw,5rem)]"
              />
              <p className="mt-3 text-[0.65rem] uppercase tracking-label text-stone">
                Destinations
              </p>
            </div>
            <p className="ml-auto hidden text-[0.65rem] uppercase tracking-label text-stone/70 lg:block">
              Selected for their sense of place
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

function FeaturedStay({ stay, destinationName, onExplore }) {
  return (
    <section className="border-b border-clay bg-moss text-porcelain">
      <div className="container-x py-10 sm:py-16 lg:py-24">
        <ScrollReveal>
          <div className="flex items-center gap-4">
            <span data-motion-rule className="h-px w-9 bg-clay" />
            <p className="text-[0.7rem] font-semibold uppercase tracking-label text-clay-on-dark">
              01 — Featured stay
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-6 grid gap-x-4 gap-y-6 lg:mt-10 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal className="lg:col-span-7">
            <figure>
              <Link to={`/stays/${stay.id}`} className="group block rounded-md" aria-label={`Open ${stay.title}`}>
                <ImageFrame
                  src={stay.imageUrl}
                  alt={`${stay.title} in ${destinationName}`}
                  ratio="aspect-[4/3] lg:aspect-[16/11]"
                  priority
                />
              </Link>
              <figcaption className="mt-4 flex items-center justify-between gap-4 border-t border-lichen/60 pt-3 text-[0.65rem] uppercase tracking-label text-stone">
                <Link to={`/stays/${stay.id}`} className="transition-colors hover:text-porcelain">
                  {stay.title}
                </Link>
                <span>{destinationName}</span>
              </figcaption>
            </figure>
          </ScrollReveal>

          <ScrollReveal className="min-w-0 lg:col-span-5 lg:pt-14" delay={120}>
            <p className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-label text-clay-on-dark">
              <Icon name="pin" size={15} /> {destinationName}
            </p>
            <h2 className="mt-2 font-display text-2xl leading-[1.05] font-light tracking-display sm:text-3xl lg:mt-5 lg:text-4xl 2xl:text-5xl">
              {stay.title}
            </h2>
            <p className="mt-7 max-w-md text-base leading-relaxed text-chalk">
              {stay.description}
            </p>

            <dl className="mt-10 space-y-4 border-t border-lichen/60 pt-6">
              <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 lg:flex-nowrap lg:gap-x-6">
                <dt className="shrink-0 text-[0.65rem] uppercase tracking-label text-stone">Destination</dt>
                <dd className="min-w-0 max-w-full break-words text-right font-display text-xs text-porcelain lg:text-lg">{destinationName}</dd>
              </div>
              {stay.price != null && (
                <div className="flex items-baseline justify-between gap-6">
                  <dt className="text-[0.65rem] uppercase tracking-label text-stone">Rate</dt>
                  <dd className="text-right font-display text-lg tabular-nums text-porcelain">
                    {stay.price}
                  </dd>
                </div>
              )}
            </dl>

            <button
              type="button"
              onClick={onExplore}
              className="mt-10 inline-flex items-center gap-3 border-b border-clay pb-2 text-sm font-semibold text-porcelain transition-colors hover:text-clay-on-dark"
            >
              More stays in this destination <Icon name="arrowRight" size={17} />
            </button>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

function DirectoryCard({ id, label, count, number, active, onClick, kicker }) {
  return (
    <motion.button
      type="button"
      data-destination-id={id}
      onClick={onClick}
      aria-pressed={active}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={`group flex h-full min-h-[116px] w-[164px] shrink-0 snap-start flex-col justify-between rounded-md border p-3 text-left transition-colors duration-300 sm:w-auto sm:min-h-[140px] sm:p-4 lg:min-h-[140px] lg:p-4 ${
        active
          ? 'border-moss bg-moss text-porcelain'
          : 'border-stone bg-porcelain text-moss hover:border-clay'
      }`}
    >
      <span className="flex items-start justify-between gap-4">
        <span className={`text-[0.6rem] uppercase tracking-label ${active ? 'text-clay-on-dark' : 'text-lichen'}`}>
          {active ? 'In view' : kicker}
        </span>
        <span className={`font-display text-2xl leading-none ${active ? 'text-clay-on-dark' : 'text-stone'}`}>
          {number}
        </span>
      </span>

      <span>
        <span className="block font-display text-lg leading-tight tracking-display">{label}</span>
        <span className={`mt-3 flex items-center gap-2 text-xs ${active ? 'text-stone' : 'text-lichen'}`}>
          <Icon name="bed" size={14} />
          {String(count).padStart(2, '0')} {count === 1 ? 'stay' : 'stays'}
        </span>
      </span>
    </motion.button>
  )
}

function DestinationDirectory({ entries, activeId, onChange, total }) {
  const activeName = entries.find((entry) => entry.id === activeId)?.name

  return (
    <section className="border-b border-stone bg-chalk">
      <div className="container-x py-8 sm:py-16 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-6">
          <ScrollReveal>
            <SectionLabel number="02">Browse by destination</SectionLabel>
            <h2 className="mt-5 max-w-xl font-display text-2xl leading-tight font-light tracking-display text-moss sm:text-3xl">
              Choose a place. We'll show you the stays.
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={90}>
            <p aria-live="polite" className="text-xs uppercase tracking-label text-lichen">
              {activeId === 'all'
                ? `${countLabel(total)} properties in view`
                : `${countLabel(total)} in ${activeName}`}
            </p>
          </ScrollReveal>
        </div>

        <div className="mt-6 flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] sm:mt-8 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
          {entries.map((entry) => (
            <DirectoryCard
              key={entry.id}
              id={entry.id}
              kicker="Destination"
              number={entry.number}
              label={entry.name}
              count={entry.count}
              active={activeId === entry.id}
              onClick={() => onChange(entry.id)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function StayCard({ stay, index, destinationName }) {
  return (
    <Link
      to={`/stays/${stay.id}`}
      className="group flex h-full w-[220px] shrink-0 snap-start flex-col rounded-md border border-stone bg-porcelain p-3 transition-colors hover:border-clay sm:w-full sm:p-4"
    >
      <ImageFrame
        src={stay.imageUrl}
        alt={`${stay.title} in ${destinationName}`}
        ratio="aspect-[4/3]"
        position="center"
      />

      <div className="mt-5 flex items-baseline justify-between gap-4">
        <span className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">
          {destinationName}
        </span>
        <span className="text-[0.65rem] tabular-nums tracking-label text-lichen">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <h3 className="mt-2 font-display text-2xl leading-tight font-light tracking-display text-moss">
        {stay.title}
      </h3>
      <div className="flex-1">
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-lichen-deep">
          {stay.description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-stone pt-3">
        <span className="flex items-center gap-2 text-xs text-lichen">
          <Icon name="bed" size={14} /> Property
        </span>
        {stay.price != null && (
          <span className="text-xs tabular-nums text-moss">Rate {stay.price}</span>
        )}
        <Icon name="arrowUpRight" size={15} className="ml-auto text-lichen transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-moss" />
      </div>
    </Link>
  )
}

function StayCollection({ stays, destinationNames, onClear, activeId }) {
  return (
    <section id={COLLECTION_ID} className="scroll-mt-24 bg-porcelain">
      <div className="container-x py-10 sm:py-16 lg:py-24">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel number="03">Stay collection</SectionLabel>
          {activeId !== 'all' && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-2 border-b border-clay pb-1 text-xs font-semibold text-moss transition-colors hover:border-moss hover:text-clay-deep"
            >
              View all stays <Icon name="arrowRight" size={14} />
            </button>
          )}
        </div>

        <div className="mt-6 flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10 sm:overflow-visible xl:grid-cols-3">
          {stays.length === 0 ? (
            <div className="sm:col-span-2 xl:col-span-3">
              <EmptyState
                title="No stays in this destination."
                body="There are no properties published here yet. Return to the full collection to keep exploring."
                actionLabel="Show all stays"
                onAction={onClear}
              />
            </div>
          ) : (
            stays.map((stay, index) => (
              <ScrollReveal key={stay.id} delay={(index % 3) * 60} className="w-[220px] shrink-0 snap-start sm:w-full">
                <StayCard
                  stay={stay}
                  index={index}
                  destinationName={
                    destinationNames.get(stay.destination_id) || 'TAHEN collection'
                  }
                />
              </ScrollReveal>
            ))
          )}
        </div>
      </div>
    </section>
  )
}

function Closing() {
  return (
    <section className="border-t border-stone bg-chalk">
      <div className="container-x grid gap-x-4 gap-y-5 py-10 sm:py-16 lg:grid-cols-12 lg:items-end lg:gap-16 lg:py-20">
        <ScrollReveal className="lg:col-span-8">
          <p className="text-[0.7rem] font-semibold uppercase tracking-label text-clay-deep">
            Begin with a place
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-2xl leading-[1.05] font-light tracking-display text-moss sm:text-3xl lg:mt-5 lg:text-4xl 2xl:text-5xl">
            The right stay starts with the right destination.
          </h2>
        </ScrollReveal>
        <ScrollReveal className="lg:col-span-4" delay={110}>
          <Link
            to="/destinations"
            className="inline-flex w-full items-center gap-2 border-b border-clay pb-2 text-xs font-semibold text-moss transition-colors hover:border-moss hover:text-clay-deep sm:w-auto sm:gap-3 sm:text-sm"
          >
            Explore destinations <Icon name="arrowUpRight" size={17} />
          </Link>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default function StaysPage() {
  usePageMeta({
    title: 'Stays — TAHEN',
    description: 'Browse considered stays, each chosen for its sense of place within the TAHEN collection.',
  })
  const rootRef = useRef(null)
  const staysQuery = useRetryableData(fetchStays)
  const destinationsQuery = useRetryableData(fetchDestinations)
  const [searchParams, setSearchParams] = useSearchParams()
  const reduceMotion = usePrefersReducedMotion()

  const stays = staysQuery.data || []
  const destinations = destinationsQuery.data || []
  const loading = staysQuery.loading || destinationsQuery.loading
  const error = staysQuery.error || destinationsQuery.error

  const collection = stays.filter((stay) => !HIDDEN_STAY_IDS.has(stay.id))
  const featured = collection.find((stay) => stay.imageUrl) || collection[0]
  const collectionStays = collection.filter((stay) => stay.id !== featured?.id)

  const destinationNames = new Map(
    destinations.map((destination) => [destination.id, destination.name])
  )
  const grouped = groupStaysByDestination(collectionStays)
  const stayCounts = Object.fromEntries(
    Object.entries(grouped).map(([key, value]) => [key, value.length])
  )

  /* One card per unique destination record — never one per stay. */
  const entries = destinations.map((destination, index) => ({
    id: destination.id,
    name: destination.name,
    count: stayCounts[destination.id] || 0,
    number: String(index + 1).padStart(2, '0'),
  }))

  const requestedId = searchParams.get('destination')
  const activeId =
    requestedId && entries.some((entry) => entry.id === requestedId)
      ? requestedId
      : 'all'

  const setFilter = (id) => {
    const next = new URLSearchParams(searchParams)
    if (id === 'all') next.delete('destination')
    else next.set('destination', id)
    setSearchParams(next, { replace: true })
  }

  const scrollToCollection = () => {
    window.requestAnimationFrame(() => {
      const section = document.getElementById(COLLECTION_ID)
      if (!section) return
      const top = section.getBoundingClientRect().top + window.scrollY - STICKY_OFFSET
      window.scrollTo({ top: Math.max(top, 0), behavior: reduceMotion ? 'auto' : 'smooth' })
    })
  }

  const selectDestination = (id) => {
    setFilter(id === activeId ? 'all' : id)
    scrollToCollection()
  }

  const retry = () => {
    staysQuery.retry()
    destinationsQuery.retry()
  }

  useDiscoveryMotion(rootRef, !loading && !error && collection.length > 0)

  // The spotlight property never repeats in the collection, under any filter.
  const visibleStays =
    activeId === 'all'
      ? collectionStays
      : collectionStays.filter((stay) => stay.destination_id === activeId)

  return (
    <div ref={rootRef} className="overflow-x-hidden">
      <Intro stayCount={collection.length} destinationCount={destinations.length} />

      {loading ? (
        <div className="bg-porcelain">
          <div className="container-x">
            <LoadingState label="Gathering stays" count={4} />
          </div>
        </div>
      ) : error ? (
        <div className="bg-porcelain">
          <div className="container-x">
            <ErrorState error={error} onRetry={retry} />
          </div>
        </div>
      ) : collection.length === 0 ? (
        <div className="bg-porcelain">
          <div className="container-x py-16">
            <EmptyState
              title="No stays have been published yet."
              body="The stay index is currently empty. Recheck the connection to the collection to try again."
              actionLabel="Reload the index"
              onAction={retry}
            />
          </div>
        </div>
      ) : (
        <>
          {featured && (
            <FeaturedStay
              stay={featured}
              destinationName={
                destinationNames.get(featured.destination_id) || 'TAHEN collection'
              }
              onExplore={() => selectDestination(featured.destination_id)}
            />
          )}
          <DestinationDirectory
            entries={entries}
            activeId={activeId}
            onChange={selectDestination}
            total={visibleStays.length}
          />
          <StayCollection
            stays={visibleStays}
            destinationNames={destinationNames}
            onClear={() => setFilter('all')}
            activeId={activeId}
          />
        </>
      )}

      <Closing />
    </div>
  )
}
