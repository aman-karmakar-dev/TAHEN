import { fetchDestinations } from '../../lib/queries'
import { useAsyncData } from '../../hooks/useAsyncData'
import SectionHeading from '../ui/SectionHeading'
import SectionState from '../ui/SectionState'
import HomeReveal from './HomeReveal'
import ImageCard from './ImageCard'

export default function DestinationsSection() {
  const { data: destinations, loading, error } = useAsyncData(fetchDestinations)

  return (
    <section id="destinations" className="section border-t border-stone bg-porcelain py-10 sm:py-16 lg:py-24">
      <div className="container-x">
        <HomeReveal>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <SectionHeading
                eyebrow="Destinations"
                title="Places worth the detour"
                lede="A considered collection of coastal towns and inland escapes, chosen for character rather than checklist."
              />
            </div>
            <p className="max-w-[32ch] text-sm leading-relaxed text-lichen-deep lg:col-span-3 lg:col-start-10">
              Each place is edited with the same care as the issue itself.
            </p>
          </div>
        </HomeReveal>

        <SectionState
          loading={loading}
          error={error}
          empty={!destinations || destinations.length === 0}
          emptyLabel="No destinations have been added yet."
        >
          <HomeReveal role="region" aria-label="Destinations collection" tabIndex={0} className="mt-8 flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 sm:overflow-visible lg:mt-16 lg:grid-cols-3 lg:gap-y-14" stagger={0.12}>
            {(destinations || []).map((destination, index) => {
              const [place, country] = destination.name.split(',')
              return (
                <div key={destination.id} data-home-reveal-item className="w-[210px] shrink-0 snap-start sm:w-full">
                  <ImageCard
                    to={`/destinations/${destination.id}`}
                    imageUrl={destination.imageUrl}
                    alt={`${destination.name} landscape`}
                    eyebrow={country ? country.trim() : 'Destination'}
                    title={place ? place.trim() : destination.name}
                    description={destination.description || 'Description forthcoming.'}
                    meta={String(index + 1).padStart(2, '0')}
                    aspect="aspect-[4/3] lg:aspect-[4/5]"
                  />
                </div>
              )
            })}
          </HomeReveal>
        </SectionState>
      </div>
    </section>
  )
}
