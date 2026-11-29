import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  CircleAlert,
  Layers3,
  MapPin,
  Pause,
  Play,
  RefreshCw,
  X,
} from 'lucide-react'
import { gsap } from 'gsap'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

const ICONS = {
  arrowRight: ArrowRight,
  arrowUpRight: ArrowUpRight,
  pin: MapPin,
  bed: BedDouble,
  layers: Layers3,
  refresh: RefreshCw,
  alert: CircleAlert,
  close: X,
  pause: Pause,
  play: Play,
}

export function Icon({ name, size = 18, className = '', strokeWidth = 1.5 }) {
  const Component = ICONS[name] || ArrowRight
  return <Component size={size} strokeWidth={strokeWidth} aria-hidden="true" className={`shrink-0 ${className}`} />
}

/* Vertical rolling digits. GSAP drives each column to the real value and it
 * settles there; reduced motion sets the final position immediately. */
function DigitColumn({ digit, index, reduceMotion }) {
  const columnRef = useRef(null)

  useLayoutEffect(() => {
    const column = columnRef.current
    if (!column) return undefined

    const target = -digit * 10
    if (reduceMotion) {
      gsap.set(column, { yPercent: target })
      return undefined
    }

    const tween = gsap.fromTo(
      column,
      { yPercent: -12 - index * 4 },
      {
        yPercent: target,
        duration: 1.3,
        delay: 0.12 + index * 0.14,
        ease: 'power4.out',
      }
    )
    return () => tween.kill()
  }, [digit, index, reduceMotion])

  return (
    <span className="relative inline-block h-[0.9em] w-[0.6em] overflow-hidden align-baseline">
      <span ref={columnRef} className="absolute inset-x-0 top-0 flex flex-col will-change-transform">
        {Array.from({ length: 10 }, (_, number) => (
          <span key={number} className="flex h-[0.9em] items-center justify-center leading-none">
            {number}
          </span>
        ))}
      </span>
    </span>
  )
}

export function RollingNumber({ value, className = '' }) {
  const reduceMotion = usePrefersReducedMotion()
  const digits = String(value).padStart(2, '0').split('')

  return (
    <span className={`inline-flex items-baseline ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex">
        {digits.map((digit, index) => (
          <DigitColumn
            key={`${index}-${digit}`}
            digit={Number(digit)}
            index={index}
            reduceMotion={reduceMotion}
          />
        ))}
      </span>
    </span>
  )
}

/* Scroll reveal with a safety timer: content can never remain invisible. */
export function ScrollReveal({
  as: Tag = 'div',
  delay = 0,
  className = '',
  children,
  ...rest
}) {
  const ref = useRef(null)
  const reduceMotion = usePrefersReducedMotion()
  const unsupported = typeof IntersectionObserver === 'undefined'
  const [revealed, setRevealed] = useState(() => reduceMotion || unsupported)

  useEffect(() => {
    if (reduceMotion || unsupported) return undefined

    const node = ref.current
    if (!node) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    )
    observer.observe(node)

    const safety = window.setTimeout(() => setRevealed(true), 1500)
    return () => {
      observer.disconnect()
      window.clearTimeout(safety)
    }
  }, [reduceMotion, unsupported])

  const animated = !reduceMotion
  const visibility = !animated || revealed
    ? 'translate-y-0 opacity-100'
    : 'translate-y-7 opacity-0'

  return (
    <Tag
      ref={ref}
      className={[
        animated ? 'transition-[opacity,transform] duration-700 ease-out' : '',
        visibility,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={animated ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  )
}

function ImagePlaceholder({ label }) {
  const initial = (label || 'T').trim().charAt(0).toUpperCase() || 'T'

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-moss p-5 sm:p-6">
      <div className="absolute -right-6 -top-10 font-display text-[10rem] leading-none text-clay-on-dark/15 select-none">
        {initial}
      </div>
      <div className="absolute inset-x-0 top-0 h-px bg-clay" />
      <span className="relative self-end border border-clay/50 px-2 py-1 text-[0.6rem] uppercase tracking-label text-clay-on-dark">
        No photograph
      </span>
      <div className="relative">
        <span className="block font-display text-xl leading-tight text-porcelain">
          {label}
        </span>
        <span className="mt-2 block text-[0.65rem] uppercase tracking-label text-stone/70">
          Image forthcoming
        </span>
      </div>
    </div>
  )
}

export function ImageFrame({
  src,
  alt,
  ratio = 'aspect-[4/5]',
  position = 'center',
  className = '',
  priority = false,
  children,
}) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const showImage = Boolean(src) && !failed

  return (
    <div className={`group/img relative overflow-hidden rounded-md bg-moss ${ratio} ${className}`}>
      <div data-motion-frame className="h-full w-full">
        {showImage ? (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover transition-[transform,opacity] duration-[900ms] ease-out group-hover/img:scale-[1.04] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ objectPosition: position }}
          />
        ) : (
          <ImagePlaceholder label={alt} />
        )}
      </div>
      {showImage && !loaded && (
        <span className="absolute bottom-3 left-3 text-[0.6rem] uppercase tracking-label text-porcelain/60">
          Loading image
        </span>
      )}
      {children}
    </div>
  )
}

export function Stat({ value, label, tone = 'dark' }) {
  const onDark = tone === 'dark'
  return (
    <div>
      <dt className={`font-display text-3xl leading-none tracking-display ${onDark ? 'text-porcelain' : 'text-moss'}`}>
        {value}
      </dt>
      <dd className={`mt-2 text-[0.65rem] uppercase tracking-label ${onDark ? 'text-stone' : 'text-lichen'}`}>
        {label}
      </dd>
    </div>
  )
}

export function SectionLabel({ number, children, tone = 'clay' }) {
  return (
    <div className="flex items-center gap-4">
      <span data-motion-rule className={`h-px w-9 ${tone === 'clay' ? 'bg-clay' : 'bg-stone'}`} />
      <p className={`text-[0.7rem] font-semibold uppercase tracking-label ${tone === 'clay' ? 'text-clay-deep' : tone === 'dark' ? 'text-clay-on-dark' : 'text-lichen'}`}>
        {number && <span className="mr-3">{number}</span>}
        {children}
      </p>
    </div>
  )
}

export function LoadingState({ label = 'Gathering the collection', count = 4 }) {
  return (
    <div role="status" aria-live="polite" className="mt-14">
      <p className="text-[0.7rem] uppercase tracking-label text-lichen">{label}…</p>
      <div className="mt-6 grid gap-8 sm:grid-cols-2" aria-hidden="true">
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="border-t border-stone pt-4">
            <div className="aspect-[4/3] animate-pulse rounded-md bg-stone/60" />
            <div className="mt-5 h-3 w-24 animate-pulse bg-stone/60" />
            <div className="mt-3 h-6 w-2/3 animate-pulse bg-stone/60" />
            <div className="mt-3 h-3 w-full animate-pulse bg-stone/40" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="mt-14 flex flex-col gap-5 border border-clay/50 bg-porcelain p-7 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex gap-4">
        <span className="mt-0.5 text-clay-deep"><Icon name="alert" size={22} /></span>
        <div>
          <p className="font-display text-2xl tracking-display text-moss">The collection could not be loaded.</p>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-lichen-deep">
            {error?.message || 'Something went wrong while reaching the collection.'}
          </p>
        </div>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="inline-flex shrink-0 items-center gap-2 self-start border-b border-moss pb-1 text-sm font-semibold text-moss transition-colors hover:border-clay hover:text-clay-deep">
          <Icon name="refresh" size={15} /> Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, body, actionLabel, onAction }) {
  return (
    <div className="mt-14 border-t border-stone bg-porcelain p-8 sm:p-12">
      <span className="text-clay-deep"><Icon name="layers" size={26} /></span>
      <p className="mt-5 font-display text-3xl tracking-display text-moss">{title}</p>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-lichen-deep">{body}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="mt-7 inline-flex items-center gap-2 border-b border-clay pb-1 text-sm font-semibold text-moss transition-colors hover:border-moss">
          {actionLabel} <Icon name="arrowRight" size={15} />
        </button>
      )}
    </div>
  )
}
