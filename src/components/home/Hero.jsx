import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger)

const HERO_IMAGE = '/images/destinations/amalfi-coast-italy.webp'
// Real record id for the Amalfi Coast, Italy destination shown in this hero.
const HERO_DESTINATION_ID = '10000000-0000-4000-8000-000000000002'

export default function Hero() {
  const root = useRef(null)
  const reduceMotion = usePrefersReducedMotion()

  useLayoutEffect(() => {
    if (reduceMotion) return undefined

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-hero-rule]', { autoAlpha: 0, y: -10, duration: 0.5 })
        .fromTo(
          '[data-hero-plate]',
          { clipPath: 'inset(0 0 100% 0)', scale: 1.04 },
          { clipPath: 'inset(0 0 0% 0)', scale: 1, duration: 1.15 },
          '-=0.25'
        )
        .from(
          '[data-hero-detail]',
          { autoAlpha: 0, scale: 0.86, duration: 0.8 },
          '-=0.75'
        )
        .from(
          '[data-hero-line]',
          { autoAlpha: 0, y: 46, duration: 1, stagger: 0.14 },
          '-=0.85'
        )
        .from('[data-hero-card]', { autoAlpha: 0, y: 20, duration: 0.7 }, '-=0.65')
        .from(
          '[data-hero-copy] > *',
          { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.09 },
          '-=0.6'
        )

      gsap.to('[data-hero-plate]', {
        y: -28,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      })
      gsap.to('[data-hero-detail]', {
        y: -58,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      })
    }, root)

    return () => ctx.revert()
  }, [reduceMotion])

  return (
    <section
      ref={root}
      className="relative overflow-hidden bg-moss text-porcelain"
      aria-labelledby="hero-title"
    >
      <div className="container-x relative grid grid-cols-12 items-center gap-x-4 gap-y-5 py-6 sm:gap-x-6 sm:py-8 md:gap-x-8 md:gap-y-10 md:py-10 lg:block lg:h-[clamp(560px,calc(100svh-4.5rem),900px)] lg:py-0">
        <div
          data-hero-rule
          className="relative z-20 col-span-12 flex items-center justify-between border-t border-stone/30 pt-3 lg:absolute lg:left-0 lg:right-0 lg:top-[8%]"
        >
          <p className="text-[0.6rem] font-semibold uppercase tracking-label text-stone">
            TAHEN / Collection 01
          </p>
          <p className="hidden text-[0.6rem] uppercase tracking-label text-stone sm:block">
            Mediterranean edition
          </p>
        </div>

        <Link
          to={`/destinations/${HERO_DESTINATION_ID}`}
          data-hero-plate
          aria-label="Open Amalfi Coast, Italy"
          className="relative z-10 col-span-12 order-2 mt-0 w-full rounded-lg border border-stone/40 p-2 md:col-span-7 md:order-2 md:mt-0 lg:absolute lg:left-[26%] lg:top-[13%] lg:mt-0 lg:w-[58%]"
        >
          <figure className="relative">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md bg-stone sm:aspect-[4/3] lg:aspect-[16/10]">
            <img
              src={HERO_IMAGE}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div
                className="absolute inset-y-0 left-0 w-[66%]"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(32,37,31,0.85) 0%, rgba(32,37,31,0.45) 50%, rgba(32,37,31,0) 100%)',
                }}
              />
              <div
                className="absolute bottom-0 right-0 h-[62%] w-[80%]"
                style={{
                  background:
                    'radial-gradient(ellipse at 75% 90%, rgba(32,37,31,0.8) 0%, rgba(32,37,31,0.3) 45%, rgba(32,37,31,0) 72%)',
                }}
              />
            </div>
          </div>

          <div
            data-hero-detail
            className="absolute -right-2 top-28 z-20 w-14 overflow-hidden rounded-md border border-stone/50 bg-stone p-1 shadow-[0_18px_40px_rgba(32,37,31,0.35)] sm:-right-3 sm:-top-5 sm:w-20 lg:-right-[10%] lg:-top-[13%] lg:w-[26%] lg:p-1.5"
          >
            <div className="aspect-square w-full overflow-hidden rounded-md">
              <img
                src={HERO_IMAGE}
                alt=""
                aria-hidden="true"
                className="h-full w-full scale-125 object-cover object-[70%_45%]"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>

            <figcaption className="absolute bottom-10 left-4 z-10 hidden bg-moss/70 px-2 py-1 text-[0.6rem] uppercase tracking-label text-stone md:static md:mt-4 md:block md:bg-transparent md:px-1.5 md:py-0">
              Amalfi Coast, Italy
            </figcaption>
          </figure>
        </Link>

        <h1
          id="hero-title"
          aria-label="The long way around."
          className="pointer-events-none absolute inset-0 z-30 mt-0 font-display font-normal leading-[0.88] tracking-display md:pointer-events-auto md:relative md:inset-auto md:font-light md:col-span-5 md:order-1 lg:absolute lg:inset-0 lg:mt-0"
        >
          <span
            data-hero-line
            className="absolute left-6 top-[6rem] block text-[clamp(2.5rem,11.5vw,3.75rem)] [text-shadow:0_1px_10px_rgba(32,37,31,0.3)] md:static md:left-auto md:top-auto md:text-[clamp(3.5rem,9vw,7.5rem)] lg:absolute lg:left-[2%] lg:top-[23%] min-[1800px]:text-[clamp(8rem,6.5vw,10rem)]"
          >
            The long
          </span>
          <span
            data-hero-line
            className="absolute right-6 top-[calc(125vw_-_8rem)] block text-[clamp(2.5rem,11.5vw,3.75rem)] italic [text-shadow:0_1px_10px_rgba(32,37,31,0.3)] md:static md:right-auto md:top-auto md:-mt-2 md:text-[clamp(3.5rem,9vw,7.5rem)] lg:absolute lg:bottom-[40%] lg:right-[1%] lg:mt-0 min-[1800px]:text-[clamp(8rem,6.5vw,10rem)]"
          >
            way around.
          </span>
        </h1>

        <div
          data-hero-card
          className="relative z-40 col-span-12 order-3 -mt-10 ml-4 w-fit max-w-[min(20rem,80vw)] rounded-sm border border-porcelain/25 bg-moss/80 p-3 text-porcelain sm:p-4 md:col-span-5 md:order-3 md:rounded-none md:border-0 md:bg-chalk md:text-moss md:ml-0 md:mt-0 lg:absolute lg:bottom-[12%] lg:left-[5%] lg:ml-0 lg:mt-0 lg:max-w-none lg:w-[218px] lg:p-5"
        >
          <span className="block h-px w-8 bg-clay" aria-hidden="true" />
          <p className="mt-3 text-[0.55rem] font-semibold uppercase tracking-label text-clay-on-dark sm:mt-4 sm:text-[0.6rem] md:text-lichen-deep">
            Issue 01 — Coastal edition
          </p>
          <p className="mt-2 font-display text-base leading-snug tracking-display sm:text-lg">
            The quiet side of the Mediterranean.
          </p>
        </div>

        <div
          data-hero-copy
          className="relative z-30 col-span-12 order-4 mt-5 md:col-span-7 md:order-4 md:mt-0 lg:absolute lg:bottom-[9%] lg:right-[3%] lg:mt-0 lg:w-[28%]"
        >
          <p className="max-w-[30ch] text-xs leading-relaxed text-stone sm:text-sm">
            Quiet coastal towns, storied stays and a considered way to travel the
            Mediterranean — no noise, no filler.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 sm:mt-7 sm:gap-x-6 sm:gap-y-3">
            <Link
              to="/destinations"
              className="group inline-flex min-h-11 items-center gap-2 border-b border-clay pb-1 text-[0.6rem] font-semibold uppercase tracking-label text-porcelain transition-colors hover:text-clay-on-dark sm:text-[0.65rem] md:min-h-0"
            >
              Discover destinations
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <Link
              to="/stays"
              className="group inline-flex min-h-11 items-center gap-2 border-b border-stone/40 pb-1 text-[0.6rem] font-semibold uppercase tracking-label text-stone transition-colors hover:text-porcelain sm:text-[0.65rem] md:min-h-0"
            >
              Browse stays
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>

        <p className="absolute left-0 top-[46%] z-20 hidden text-[0.6rem] uppercase tracking-label text-stone [writing-mode:vertical-rl] lg:block">
          Amalfi Coast, Italy
        </p>
      </div>
    </section>
  )
}
