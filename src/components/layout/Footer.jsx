import { Link } from 'react-router-dom'
import { motion, MotionConfig } from 'motion/react'
import { Icon } from '../discovery/primitives'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

const NAV_GROUPS = [
  {
    title: 'Explore',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Destinations', to: '/destinations' },
      { label: 'Stays', to: '/stays' },
      { label: 'My trips', to: '/my-trips' },
      { label: 'Plan a trip', to: '/plan' },
    ],
  },
]

const linkVariants = {
  rest: { x: 0 },
  hover: { x: 5 },
}

export default function Footer() {
  const year = new Date().getFullYear()
  const reduceMotion = usePrefersReducedMotion()

  const backToTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <MotionConfig reducedMotion="user">
      <footer className="border-t border-clay bg-moss text-porcelain">
        <div className="container-x py-8 sm:py-12 lg:py-14">
          <div className="grid gap-x-4 gap-y-6 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <Link to="/" className="inline-block rounded-md" aria-label="TAHEN home">
                <span className="block font-display text-[clamp(2.25rem,9vw,3.25rem)] leading-[0.82] font-light tracking-[0.12em] text-porcelain lg:text-[clamp(3.5rem,7vw,6.5rem)]">
                  TAHEN
                </span>
              </Link>
              <span className="mt-4 block h-px w-24 bg-clay lg:mt-7" />
              <p className="mt-4 max-w-sm font-display text-base leading-snug tracking-display text-chalk sm:text-lg lg:mt-7 lg:text-xl">
                A Mediterranean travel journal and stay planner.
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone">
                Considered places, quiet stays and room to wander.
              </p>
            </div>

            <div className="lg:col-span-4 lg:col-start-8">
              <div className="flex flex-wrap gap-x-6 gap-y-4 lg:grid lg:grid-cols-2 lg:gap-10">
                {NAV_GROUPS.map((group) => (
                  <nav key={group.title} aria-label={`Footer ${group.title}`}>
                    <p className="text-[0.65rem] uppercase tracking-label text-clay-on-dark">
                      {group.title}
                    </p>
                    <ul className="mt-6 space-y-4">
                      {group.links.map((link) => (
                        <li key={link.to}>
                          <motion.div initial="rest" animate="rest" whileHover="hover" className="w-fit">
                            <Link
                              to={link.to}
                              className="inline-flex min-h-11 items-center gap-2 font-display text-2xl leading-none tracking-display text-chalk transition-colors duration-300 hover:text-clay-on-dark"
                            >
                              <motion.span variants={linkVariants} transition={{ type: 'spring', stiffness: 340, damping: 22 }}>
                                {link.label}
                              </motion.span>
                            </Link>
                          </motion.div>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 lg:col-start-11 lg:flex lg:justify-end">
              <motion.button
                type="button"
                onClick={backToTop}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                aria-label="Back to top"
                className="group flex h-14 w-14 flex-col items-center justify-center gap-1 rounded-full border border-clay-on-dark text-clay-on-dark transition-colors duration-300 hover:border-porcelain hover:text-porcelain lg:h-20 lg:w-20 lg:gap-2"
              >
                <Icon name="arrowUpRight" size={22} className="-rotate-45" />
                <span className="text-[0.55rem] uppercase tracking-label">Top</span>
              </motion.button>
            </div>
          </div>
        </div>

        <div className="border-t border-lichen/50">
          <div className="container-x flex flex-wrap gap-x-4 gap-y-2 py-4 text-[0.55rem] uppercase tracking-label text-stone sm:flex-row sm:items-center sm:justify-between lg:py-6 lg:text-[0.65rem]">
            <p>© {year} TAHEN. All rights reserved.</p>
            <p>React · Vite · Tailwind · Supabase</p>
          </div>
        </div>
      </footer>
    </MotionConfig>
  )
}
