import { Link } from 'react-router-dom'
import { fetchDestinations, fetchStays } from '../../lib/queries'
import { useAsyncData } from '../../hooks/useAsyncData'
import SectionState from '../ui/SectionState'
import HomeReveal from './HomeReveal'
import ImageCard from './ImageCard'

const FEATURED_STAY_LIMIT = 4

export default function FeaturedStaysSection() {
  const {
    data: stays,
    loading: staysLoading,
    error: staysError,
  } = useAsyncData(fetchStays)

  const {
    data: destinations,
    loading: destinationsLoading,
    error: destinationsError,
  } = useAsyncData(fetchDestinations)

  const loading = staysLoading || destinationsLoading
  const error = staysError || destinationsError

  const destinationNames = new Map(
    (destinations || []).map((destination) => [destination.id, destination.name])
  )

  const orderedStays = [...(stays || [])].sort((a, b) => {
    if (Boolean(a.imageUrl) === Boolean(b.imageUrl)) return 0
    return a.imageUrl ? -1 : 1
  })
  const featured = orderedStays.slice(0, FEATURED_STAY_LIMIT)
  const [lead, ...supporting] = featured

  return (
    <section id="stays" className="section border-t border-stone bg-moss text-porcelain py-10 sm:py-16 lg:py-24">
      <div className="container-x">
        <HomeReveal>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-clay" aria-hidden="true" />
                <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-on-dark">
                  Featured stays
                </p>
              </div>
              <h2 className="mt-6 max-w-[14ch] font-display text-[clamp(2.75rem,5vw,4.5rem)] font-light leading-[0.98] tracking-display">
                Rooms with a point of view.
              </h2>
            </div>
            <p className="max-w-[30ch] text-sm leading-relaxed text-stone lg:col-span-3 lg:col-start-10">
              Places to stay that belong to their surroundings, not just sit within
              them.
            </p>
          </div>
        </HomeReveal>

        <SectionState
          loading={loading}
          error={error}
          empty={stays !== null && featured.length === 0}
          emptyLabel="No stays have been added yet."
        >
          {lead && (
            <HomeReveal>
              <div className="mt-8 grid gap-x-4 gap-y-6 sm:mt-12 lg:mt-16 lg:grid-cols-12 lg:items-end lg:gap-16">
                <div className="lg:col-span-7">
                  <Link to={`/stays/${lead.id}`} className="group block rounded-md" aria-label={`Open ${lead.title}`}>
                    <div data-home-image className="aspect-[4/3] w-full overflow-hidden rounded-md bg-stone sm:aspect-[16/10]">
                      {lead.imageUrl ? (
                        <img
                          src={lead.imageUrl}
                          alt={`${lead.title} in ${destinationNames.get(lead.destination_id) || 'the Mediterranean'}`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-end p-5">
                          <span className="text-[0.65rem] font-semibold uppercase tracking-label text-moss">
                            Image forthcoming
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>
                </div>
                <div className="lg:col-span-4 lg:col-start-9">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-on-dark">
                    {destinationNames.get(lead.destination_id) || 'The Mediterranean'}
                  </p>
                  <h3 className="mt-2 font-display text-2xl leading-[1.05] tracking-display sm:text-3xl lg:mt-4 lg:text-4xl 2xl:text-5xl">
                    {lead.title}
                  </h3>
                  {lead.price != null && (
                    <p className="mt-6 text-sm tabular-nums text-stone">
                      Rate {lead.price}
                    </p>
                  )}
                  <p className="mt-4 w-full text-sm leading-relaxed text-stone sm:text-base lg:mt-6 lg:text-lg">
                    {lead.description || 'Stay details forthcoming.'}
                  </p>
                </div>
              </div>
            </HomeReveal>
          )}

          {supporting.length > 0 && (
            <HomeReveal role="region" aria-label="Featured stays collection" tabIndex={0} className="mt-8 flex snap-x gap-4 overflow-x-auto border-t border-stone/40 pt-6 pb-2 [scrollbar-width:none] sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 sm:overflow-visible sm:pt-14 lg:mt-16 lg:grid-cols-3 lg:gap-y-14" stagger={0.12}>
              {supporting.map((stay) => (
                <div key={stay.id} data-home-reveal-item className="w-[210px] shrink-0 snap-start sm:w-full">
                  <ImageCard
                    to={`/stays/${stay.id}`}
                    imageUrl={stay.imageUrl}
                    alt={`${stay.title} in ${destinationNames.get(stay.destination_id) || 'the Mediterranean'}`}
                    eyebrow={destinationNames.get(stay.destination_id) || 'Mediterranean'}
                    title={stay.title}
                    description={stay.description || 'Stay details forthcoming.'}
                    meta={stay.price != null ? `Rate ${stay.price}` : undefined}
                    aspect="aspect-[4/3] lg:aspect-[4/5]"
                    tone="dark"
                  />
                </div>
              ))}
            </HomeReveal>
          )}
        </SectionState>
      </div>
    </section>
  )
}
