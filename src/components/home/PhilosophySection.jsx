import HomeReveal from './HomeReveal'

const PRINCIPLES = [
  {
    title: 'Place before itinerary',
    body: 'We begin with the character of a place — its light, its rhythms, its people — and let the journey follow.',
  },
  {
    title: 'Fewer, better stays',
    body: 'Every property is chosen for a strong sense of location and a distinct point of view, not for a checklist of amenities.',
  },
  {
    title: 'Room to wander',
    body: 'We leave space for the unplanned: a long lunch, a quiet lane, an afternoon that becomes the story.',
  },
]

export default function PhilosophySection() {
  return (
    <section className="section border-t border-stone bg-chalk py-10 sm:py-16 lg:py-24">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-20">
        <HomeReveal className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-clay" aria-hidden="true" />
            <p className="text-[0.65rem] font-semibold uppercase tracking-label text-lichen-deep">
              Our point of view
            </p>
          </div>
          <p className="mt-6 max-w-[24ch] text-sm leading-relaxed text-lichen-deep">
            TAHEN is an edited collection, gathered slowly and kept small.
          </p>
        </HomeReveal>

        <HomeReveal className="lg:col-span-8">
          <blockquote className="max-w-[20ch] font-display text-[clamp(1.75rem,7vw,3rem)] font-light leading-[1.05] tracking-display text-moss lg:text-[clamp(2.5rem,5vw,4.25rem)]">
            “Travel is better when a place is allowed to speak for itself.”
          </blockquote>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-stone pt-6 sm:grid-cols-3 sm:gap-6 sm:pt-10 lg:mt-16 lg:gap-10">
            {PRINCIPLES.map((principle) => (
              <div key={principle.title}>
                <span className="block h-1.5 w-1.5 bg-clay" aria-hidden="true" />
                <h3 className="mt-5 font-display text-xl tracking-display text-moss">
                  {principle.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-lichen-deep">
                  {principle.body}
                </p>
              </div>
            ))}
          </div>
        </HomeReveal>
      </div>
    </section>
  )
}
