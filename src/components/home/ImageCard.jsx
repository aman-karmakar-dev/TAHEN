import { Link } from 'react-router-dom'

export default function ImageCard({
  imageUrl,
  alt,
  eyebrow,
  title,
  description,
  meta,
  aspect = 'aspect-[4/5]',
  tone = 'light',
  to,
}) {
  const dark = tone === 'dark'
  const label = dark ? 'text-stone' : 'text-lichen-deep'
  const heading = dark ? 'text-porcelain' : 'text-moss'
  const body = dark ? 'text-stone' : 'text-lichen-deep'
  const rule = dark ? 'border-stone/40' : 'border-stone'
  const Tag = to ? Link : 'article'

  return (
    <Tag
      {...(to ? { to } : {})}
      className={`group block border-t pt-4 ${rule}`}
      aria-label={to ? `Open ${title}` : undefined}
    >
      <div data-home-image className={`relative w-full overflow-hidden rounded-md bg-stone ${aspect}`}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
          />
        ) : (
          <div className="flex h-full w-full items-end p-4">
            <span className={`text-[0.65rem] font-semibold uppercase tracking-label ${dark ? 'text-moss' : 'text-lichen-deep'}`}>
              Image forthcoming
            </span>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-4">
        <p className={`text-[0.65rem] font-semibold uppercase tracking-label ${label}`}>
          {eyebrow}
        </p>
        {meta && <p className={`shrink-0 text-xs tabular-nums ${label}`}>{meta}</p>}
      </div>
      <h3 className={`mt-2 font-display text-2xl leading-tight tracking-display ${heading}`}>
        {title}
      </h3>
      <p className={`mt-3 max-w-[38ch] text-sm leading-relaxed line-clamp-2 ${body}`}>
        {description}
      </p>
    </Tag>
  )
}
