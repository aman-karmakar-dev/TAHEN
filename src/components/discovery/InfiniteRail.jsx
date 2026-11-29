import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Icon } from './primitives'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

/*
 * Continuous GSAP marquee. Two identical groups are laid out side by side;
 * the track travels exactly one group width and wraps with a modifier, so the
 * seam is invisible. Manual pause, hover and keyboard focus all pause it.
 */
export default function InfiniteRail({ label, children, speed = 42, className = '' }) {
  const trackRef = useRef(null)
  const groupRef = useRef(null)
  const tweenRef = useRef(null)
  const pausedRef = useRef(false)
  const reduceMotion = usePrefersReducedMotion()

  const [manualPaused, setManualPaused] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)

  useLayoutEffect(() => {
    if (reduceMotion) return undefined

    const group = groupRef.current
    const track = trackRef.current
    if (!group || !track) return undefined

    let tween

    const build = () => {
      tween?.kill()
      const distance = group.getBoundingClientRect().width
      if (!distance) return
      gsap.set(track, { x: 0 })
      tween = gsap.to(track, {
        x: -distance,
        duration: distance / speed,
        ease: 'none',
        repeat: -1,
        modifiers: {
          x: gsap.utils.unitize((value) => parseFloat(value) % distance),
        },
      })
      if (pausedRef.current) tween.pause()
      tweenRef.current = tween
    }

    build()
    const observer = new ResizeObserver(build)
    observer.observe(group)

    return () => {
      observer.disconnect()
      tween?.kill()
      tweenRef.current = null
      gsap.set(track, { clearProps: 'transform' })
    }
  }, [reduceMotion, speed, children.length])

  const paused = manualPaused || hovering || focusWithin

  useEffect(() => {
    pausedRef.current = paused
    const tween = tweenRef.current
    if (!tween) return
    if (paused) tween.pause()
    else tween.resume()
  }, [paused])

  return (
    <div
      className={className}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false)
      }}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-t border-stone pt-4">
        <p className="text-[0.65rem] uppercase tracking-label text-lichen">
          {label} · continuous view
        </p>
        <div className="flex items-center gap-4">
          {paused && !reduceMotion && (
            <span className="text-[0.65rem] uppercase tracking-label text-clay-deep">
              Motion paused
            </span>
          )}
          {!reduceMotion && (
            <button
              type="button"
              onClick={() => setManualPaused((value) => !value)}
              aria-pressed={manualPaused}
              aria-label={manualPaused ? 'Resume collection motion' : 'Pause collection motion'}
              className="inline-flex items-center gap-2 rounded-full border border-stone px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-label text-moss transition-colors hover:border-moss hover:bg-moss hover:text-porcelain"
            >
              <Icon name={manualPaused ? 'play' : 'pause'} size={13} />
              {manualPaused ? 'Resume' : 'Pause'}
            </button>
          )}
        </div>
      </div>

      <div
        className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label={label}
        role="region"
      >
        <div ref={trackRef} className="flex w-max">
          <div ref={groupRef} className="flex shrink-0 gap-6 pr-6">
            {children}
          </div>
          {!reduceMotion && (
            <div className="flex shrink-0 gap-6 pr-6" aria-hidden="true" inert>
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
