import { Link } from 'react-router-dom'
import { Icon } from '../discovery/primitives'

export default function DetailNotFound({ kind, backTo, backLabel }) {
  return (
    <section className="bg-porcelain">
      <div className="container-x flex min-h-[60svh] flex-col justify-center py-20">
        <p className="text-[0.7rem] font-semibold uppercase tracking-label text-clay-deep">
          {kind} · Not found
        </p>
        <h1 className="mt-6 max-w-2xl font-display text-4xl leading-[1.05] font-light tracking-display text-moss sm:text-5xl">
          This {kind.toLowerCase()} isn't in the collection.
        </h1>
        <p className="mt-5 max-w-lg text-sm leading-relaxed text-lichen-deep">
          The link may be out of date. Browse the full index to find the current
          {kind.toLowerCase()}s.
        </p>
        <Link
          to={backTo}
          className="mt-9 inline-flex w-fit items-center gap-3 rounded-md border border-moss bg-moss px-6 py-3 text-sm font-semibold text-porcelain transition-colors hover:border-clay hover:bg-clay-deep"
        >
          <Icon name="arrowRight" size={16} className="rotate-180" />
          {backLabel}
        </Link>
      </div>
    </section>
  )
}
