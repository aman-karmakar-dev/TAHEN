import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFoundPage() {
  usePageMeta({
    title: 'Page not found — TAHEN',
    description: 'The TAHEN page you are looking for has moved or never existed.',
  })
  return (
    <section className="section">
      <div className="container-x">
        <p className="eyebrow">404</p>
        <h1 className="mt-3 font-display text-4xl tracking-display sm:text-5xl">
          Page not found
        </h1>
        <p className="lede">The page you are looking for has moved or never existed.</p>
        <Link to="/" className="btn-primary mt-8">
          Back to home
        </Link>
      </div>
    </section>
  )
}
