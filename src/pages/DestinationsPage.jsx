import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { useDiscoveryMotion } from '../hooks/useDiscoveryMotion'
import { fetchDestinations, fetchStays, groupStaysByDestination } from '../lib/queries'
import InfiniteRail from '../components/discovery/InfiniteRail'
import {
  ErrorState,
  Icon,
  ImageFrame,
  LoadingState,
  RollingNumber,
  ScrollReveal,
  SectionLabel,
} from '../components/discovery/primitives'
import { useRetryableData } from '../hooks/useRetryableData'
import { usePageMeta } from '../hooks/usePageMeta'

/* The destinations table stores location inside `name`; there is no country
 * column, so derive the region from the real value rather than inventing one. */
function splitName(name = '') {
  const parts = name.split(',').map((part) => part.trim()).filter(Boolean)
  if (parts.length < 2) return { place: name, region: null }
  return { place: parts[0], region: parts.slice(1).join(', ') }
}

function countLabel(value) {
  return value > 0 ? String(value).padStart(2, '0') : '··'
}

function Intro({ destinationCount, stayCount }) {
  return (
    <section className="relative overflow-hidden border-b border-clay bg-moss text-porcelain">
      <div className="container-x relative flex flex-col justify-center py-10 sm:py-14 lg:h-[clamp(520px,calc(100svh-4.5rem),900px)] lg:py-0">
        <div className="grid items-center gap-x-4 gap-y-6 sm:gap-x-6 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7 lg:-ml-12 xl:-ml-20 2xl:-ml-28">
            <ScrollReveal>
              <div className="flex items-center gap-4">
                <span data-motion-rule className="h-px w-10 bg-clay" />
                <p className="text-[0.7rem] font-semibold uppercase tracking-label text-clay-on-dark">
                  The TAHEN index — 01
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={80}>
              <h1 className="mt-4 font-display text-[clamp(2rem,8vw,2.75rem)] leading-[0.9] font-light tracking-display lg:mt-8 lg:text-[clamp(3.5rem,7vw,7rem)]">
                Places worth
                <br />
                <em className="text-clay-on-dark">the detour.</em>
              </h1>
            </ScrollReveal>

            <ScrollReveal delay={150}>
              <div className="mt-6 flex items-end gap-x-8 border-t border-lichen/50 pt-4 lg:mt-11 lg:gap-x-14 lg:pt-7">
                <div>
                  <RollingNumber
                    value={destinationCount}
                    className="font-display text-[clamp(2.25rem,10vw,3.5rem)] leading-none tracking-display text-porcelain lg:text-[clamp(4rem,7vw,7rem)]"
                  />
                  <p className="mt-3 text-[0.65rem] uppercase tracking-label text-stone">
                    Destinations
                  </p>
                </div>
                <div>
                  <RollingNumber
                    value={stayCount}
                    className="font-display text-[clamp(2.25rem,10vw,3.5rem)] leading-none tracking-display text-clay-on-dark lg:text-[clamp(4rem,7vw,7rem)]"
                  />
                  <p className="mt-3 text-[0.65rem] uppercase tracking-label text-stone">
                    Places to stay
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-4 lg:col-start-9 lg:pt-10">
            <ScrollReveal delay={110}>
              <p className="font-display text-base leading-snug tracking-display text-chalk lg:text-xl">
                A considered collection of places, gathered for their character.
              </p>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-stone sm:mt-4 sm:text-sm">
                Coastal towns and inland escapes, each chosen for the way it feels to
                arrive and the time it rewards.
              </p>
              <div className="mt-8 flex items-center gap-3 border-t border-lichen/50 pt-5 text-[0.65rem] uppercase tracking-label text-stone">
                <Icon name="pin" size={14} className="text-clay-on-dark" />
                {countLabel(destinationCount)} places · one edited index
              </div>
            </ScrollReveal>
          </div>
        </div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-10 hidden text-[0.6rem] uppercase tracking-label text-stone/50 [writing-mode:vertical-rl] lg:block"
        >
          TAHEN / Collection 01
        </span>
      </div>
    </section>
  )
}

function Spotlight({ destination, stayCount, indexStayCount }) {
  const { place, region } = splitName(destination.name)

  return (
    <section className="border-b border-stone bg-porcelain">
      <div className="container-x py-10 sm:py-16 lg:py-28">
        <ScrollReveal>
          <SectionLabel number="01">Featured destination</SectionLabel>
        </ScrollReveal>

        <div className="mt-6 grid gap-x-4 gap-y-6 lg:mt-10 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal className="lg:col-span-7">
            <figure>
              <Link to={`/destinations/${destination.id}`} className="group block rounded-md" aria-label={`Open ${destination.name}`}>
                <ImageFrame
                  src={destination.imageUrl}
                  alt={`Scenery in ${destination.name}`}
                  ratio="aspect-[4/5] lg:aspect-[5/6]"
                  priority
                />
              </Link>
              <figcaption className="mt-4 flex items-center justify-between gap-4 border-t border-stone pt-3 text-[0.65rem] uppercase tracking-label text-lichen">
                <Link to={`/destinations/${destination.id}`} className="transition-colors hover:text-moss">
                  {destination.name}
                </Link>
                <span className="hidden sm:inline">TAHEN collection</span>
              </figcaption>
            </figure>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-5 lg:mt-24" delay={120}>
            <p className="text-[0.7rem] font-semibold uppercase tracking-label text-clay-deep">
              Selected for you
            </p>
            <h2 className="mt-3 font-display text-2xl leading-[1.05] font-light tracking-display text-moss sm:text-3xl lg:mt-5 lg:text-4xl 2xl:text-5xl">
              {place}
            </h2>
            {region && (
              <p className="mt-4 flex items-center gap-2 text-xs uppercase tracking-label text-lichen">
                <Icon name="pin" size={15} /> {region}
              </p>
            )}
            <p className="mt-7 max-w-md text-base leading-relaxed text-lichen-deep">
              {destination.description}
            </p>

            <dl className="mt-10 grid grid-cols-2 gap-8 border-t border-stone pt-6">
              <div>
                <dt className="text-[0.65rem] uppercase tracking-label text-lichen">Stays here</dt>
                <dd className="mt-2 font-display text-3xl tracking-display text-moss">
                  {countLabel(stayCount)}
                </dd>
              </div>
              <div>
                <dt className="text-[0.65rem] uppercase tracking-label text-lichen">Stays in the index</dt>
                <dd className="mt-2 font-display text-3xl tracking-display text-moss">
                  {countLabel(indexStayCount)}
                </dd>
              </div>
            </dl>

            <Link
              to={`/stays?destination=${destination.id}`}
              className="mt-10 inline-flex items-center gap-3 border-b border-clay pb-2 text-sm font-semibold text-moss transition-colors hover:border-moss hover:text-clay-deep"
            >
              See stays in {place} <Icon name="arrowRight" size={17} />
            </Link>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

function DestinationCard({ destination, index, stayCount }) {
  const { place, region } = splitName(destination.name)

  return (
    <Link
      to={`/destinations/${destination.id}`}
      className="group block w-[210px] shrink-0 rounded-md border border-stone bg-porcelain p-3 transition-colors hover:border-clay sm:w-[280px] sm:p-4 lg:w-[340px]"
    >
      <ImageFrame
        src={destination.imageUrl}
        alt={`Scenery in ${destination.name}`}
        ratio="aspect-[4/3]"
        position="center"
      />
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <span className="text-[0.65rem] uppercase tracking-label text-clay-deep">
          {region || 'Destination'}
        </span>
        <span className="text-[0.65rem] tabular-nums tracking-label text-lichen">
          {String(index + 2).padStart(2, '0')}
        </span>
      </div>
      <h3 className="mt-2 font-display text-2xl leading-tight tracking-display text-moss">
        {place}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-lichen-deep">
        {destination.description}
      </p>
      <p className="mt-5 flex items-center gap-2 border-t border-stone pt-3 text-xs text-lichen">
        <Icon name="bed" size={14} />
        {stayCount} {stayCount === 1 ? 'stay' : 'stays'} in this destination
        <Icon name="arrowRight" size={14} className="ml-auto text-lichen transition-transform group-hover:translate-x-1 group-hover:text-moss" />
      </p>
    </Link>
  )
}

function Collection({ destinations, stayCounts }) {
  return (
    <section className="border-b border-stone bg-chalk">
      <div className="container-x py-10 sm:py-16 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-8">
          <ScrollReveal>
            <SectionLabel number="02">The collection</SectionLabel>
            <h2 className="mt-6 max-w-xl font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">
              Every place has a reason to be here.
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={100}>
            <p className="max-w-xs text-sm leading-relaxed text-lichen-deep">
              Move through the collection at your own pace. Each destination is
              paired with real stays from the TAHEN index.
            </p>
          </ScrollReveal>
        </div>

        <div className="mt-12">
          <InfiniteRail label="Destinations" speed={40}>
            {destinations.map((destination, index) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                index={index}
                stayCount={stayCounts[destination.id] || 0}
              />
            ))}
          </InfiniteRail>
        </div>
      </div>
    </section>
  )
}

const closingArrow = {
  rest: { x: 0, y: 0, rotate: 0 },
  hover: { x: 5, y: -5, rotate: 45 },
}

function Closing({ destinationCount, stayCount }) {
  return (
    <section className="relative overflow-hidden bg-moss text-porcelain">
      <div className="container-x relative grid items-end gap-x-4 gap-y-5 py-10 sm:py-16 lg:min-h-[380px] lg:grid-cols-12 lg:gap-12 lg:py-24">
        <div className="lg:col-span-9 lg:-ml-12 xl:-ml-20">
          <ScrollReveal>
            <p className="text-[0.7rem] font-semibold uppercase tracking-label text-clay-on-dark">
              Where to next
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,7vw,3rem)] leading-[0.9] font-light tracking-display lg:mt-6 lg:text-[clamp(3rem,6.5vw,6.5rem)]">
              A place is only
              <br />
              <em className="text-chalk/70">the beginning.</em>
            </h2>
            <span data-motion-rule className="mt-10 block h-px w-full max-w-xl bg-clay" />
          </ScrollReveal>
        </div>

        <div className="lg:col-span-3 lg:pb-3">
          <ScrollReveal delay={120}>
            <motion.div initial="rest" animate="rest" whileHover="hover" className="inline-block">
              <Link
                to="/stays"
                className="group inline-flex items-center gap-5 rounded-md py-2 pr-2"
              >
                <motion.span
                  variants={closingArrow}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-clay text-clay-on-dark transition-colors duration-300 group-hover:border-porcelain group-hover:text-porcelain lg:h-16 lg:w-16"
                >
                  <Icon name="arrowUpRight" size={24} />
                </motion.span>
                <span className="text-left">
                  <span className="block text-[0.65rem] uppercase tracking-label text-stone">
                    Continue the journey
                  </span>
                  <span className="mt-2 block font-display text-2xl leading-tight tracking-display">
                    Explore
                    <br />
                    all stays
                  </span>
                </span>
              </Link>
            </motion.div>
            <p className="mt-6 text-[0.65rem] uppercase tracking-label text-stone/70">
              {countLabel(destinationCount)} destinations · {countLabel(stayCount)} stays
            </p>
          </ScrollReveal>
        </div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 top-6 font-display text-[20vw] leading-none text-clay-on-dark/5 select-none"
        >
          02
        </span>
      </div>
    </section>
  )
}

export default function DestinationsPage() {
  usePageMeta({
    title: 'Destinations — TAHEN',
    description: 'Explore TAHEN’s edited collection of Mediterranean destinations, from coastal towns to quiet inland escapes.',
  })
  const rootRef = useRef(null)
  const destinationsQuery = useRetryableData(fetchDestinations)
  const staysQuery = useRetryableData(fetchStays)

  const destinations = destinationsQuery.data || []
  const stays = staysQuery.data || []
  const loading = destinationsQuery.loading || staysQuery.loading
  const error = destinationsQuery.error || staysQuery.error

  const grouped = groupStaysByDestination(stays)
  const stayCounts = Object.fromEntries(
    Object.entries(grouped).map(([key, value]) => [key, value.length])
  )

  const retry = () => {
    destinationsQuery.retry()
    staysQuery.retry()
  }

  useDiscoveryMotion(rootRef, !loading && !error && destinations.length > 0)

  const featured = destinations.find((item) => item.imageUrl) || destinations[0]
  const remaining = featured
    ? destinations.filter((item) => item.id !== featured.id)
    : []

  return (
    <div ref={rootRef}>
      <Intro destinationCount={destinations.length} stayCount={stays.length} />

      {loading ? (
        <div className="bg-porcelain">
          <div className="container-x">
            <LoadingState label="Gathering destinations" count={4} />
          </div>
        </div>
      ) : error ? (
        <div className="bg-porcelain">
          <div className="container-x">
            <ErrorState error={error} onRetry={retry} />
          </div>
        </div>
      ) : destinations.length === 0 ? (
        <div className="bg-porcelain">
          <div className="container-x">
            <EmptyStateFallback onRetry={retry} />
          </div>
        </div>
      ) : (
        <>
          {featured && (
            <Spotlight
              destination={featured}
              stayCount={stayCounts[featured.id] || 0}
              indexStayCount={stays.length}
            />
          )}
          {remaining.length > 0 && (
            <Collection destinations={remaining} stayCounts={stayCounts} />
          )}
        </>
      )}

      <Closing destinationCount={destinations.length} stayCount={stays.length} />
    </div>
  )
}

function EmptyStateFallback({ onRetry }) {
  return (
    <div className="mt-14 border-t border-stone py-16">
      <p className="font-display text-3xl font-light tracking-display text-moss">
        The destination index is empty.
      </p>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-lichen-deep">
        No destinations have been published yet. Check the connection to the
        collection and try again.
      </p>
      <button type="button" onClick={onRetry} className="mt-7 inline-flex items-center gap-2 border-b border-clay pb-1 text-sm font-semibold text-moss transition-colors hover:border-moss">
        <Icon name="refresh" size={15} /> Reload the index
      </button>
    </div>
  )
}
