import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger)

export default function HomeReveal({
  as: Tag = 'div',
  className = '',
  delay = 0,
  stagger = 0,
  children,
  ...rest
}) {
  const ref = useRef(null)
  const reduceMotion = usePrefersReducedMotion()

  useLayoutEffect(() => {
    if (reduceMotion) return undefined

    const ctx = gsap.context(() => {
      const targets = stagger
        ? gsap.utils.toArray('[data-home-reveal-item]')
        : [ref.current]

      gsap.fromTo(
        targets,
        { autoAlpha: 0, y: stagger ? 26 : 22 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger,
          delay: delay / 1000,
          scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
        }
      )

      gsap.utils.toArray('[data-home-image]').forEach((image) => {
        gsap.fromTo(
          image,
          { clipPath: 'inset(0 0 100% 0)' },
          {
            clipPath: 'inset(0 0 0% 0)',
            duration: 1.05,
            ease: 'power3.out',
            delay: delay / 1000 + 0.08,
            scrollTrigger: { trigger: ref.current, start: 'top 86%', once: true },
          }
        )
      })
    }, ref)

    return () => ctx.revert()
  }, [reduceMotion, delay, stagger])

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  )
}
