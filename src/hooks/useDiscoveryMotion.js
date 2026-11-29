import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger)

/*
 * Scroll-driven enhancement for the discovery pages. Essential content stays
 * visible without this hook; GSAP only adds cinematic rules and image drift.
 */
export function useDiscoveryMotion(rootRef, ready = true) {
  const reduceMotion = usePrefersReducedMotion()

  useLayoutEffect(() => {
    if (!ready || reduceMotion || !rootRef.current) return undefined

    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-motion-rule]').forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.9,
            ease: 'power2.out',
            scrollTrigger: { trigger: rule, start: 'top 94%', once: true },
          }
        )
      })

      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        gsap.utils.toArray('[data-motion-frame]').forEach((frame) => {
          gsap.fromTo(
            frame,
            { yPercent: -4, scale: 1.08 },
            {
              yPercent: 4,
              scale: 1.08,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            }
          )
        })
      })
    }, rootRef)

    return () => ctx.revert()
  }, [rootRef, ready, reduceMotion])
}
