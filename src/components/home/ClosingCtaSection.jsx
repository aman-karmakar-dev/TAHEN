import { Link } from 'react-router-dom'
import HomeReveal from './HomeReveal'

export default function ClosingCtaSection() {
  return (
    <section id="planner" className="section border-t border-stone bg-moss text-porcelain py-10 sm:py-16 lg:py-24">
      <div className="container-x">
        <HomeReveal>
          <div className="grid gap-x-4 gap-y-4 lg:grid-cols-12 lg:items-end lg:gap-16">
            <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-on-dark lg:col-span-12">
              Where to next
            </p>
            <h2 className="font-display text-[clamp(1.75rem,7vw,3rem)] font-light leading-[0.95] tracking-display lg:col-span-9 lg:text-[clamp(3rem,7vw,6rem)]">
              Begin with a place.
              <span className="block">Let the rest unfold.</span>
            </h2>
            <div className="lg:col-span-3 lg:pb-3">
              <p className="max-w-[48ch] text-xs leading-relaxed text-stone sm:text-sm sm:max-w-[30ch]">
                Explore the collection and find the corner of the Mediterranean that
                feels like yours.
              </p>
              <Link
                to="/destinations"
                className="group mt-4 inline-flex w-full items-center justify-center gap-1 bg-clay px-2 py-3 text-center text-[0.55rem] font-semibold uppercase leading-tight tracking-label text-moss transition-colors hover:bg-porcelain sm:mt-8 sm:w-auto sm:justify-start sm:gap-3 sm:px-7 sm:py-4 sm:text-left sm:text-[0.65rem]"
              >
                Explore destinations
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>
        </HomeReveal>
      </div>
    </section>
  )
}
