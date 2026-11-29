import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'Destinations', to: '/destinations' },
  { label: 'Stays', to: '/stays' },
  { label: 'My trips', to: '/my-trips' },
  { label: 'Plan a trip', to: '/plan' },
]

function NavLinks({ className, onNavigate }) {
  return (
    <ul className={className}>
      {NAV_ITEMS.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            end
            onClick={onNavigate}
            className={({ isActive }) =>
              `text-sm font-medium transition-colors ${
                isActive ? 'text-moss' : 'text-ink-soft hover:text-ink'
              }`
            }
          >
            {item.label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButtonRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open])

  return (
    <header
      className={[
        'sticky top-0 z-40 border-b transition-colors duration-300',
        scrolled
          ? 'border-transparent bg-moss/45 text-porcelain backdrop-blur-md md:border-sand md:bg-ivory/90 md:text-ink md:backdrop-blur'
          : 'border-sand bg-ivory text-ink md:bg-ivory/90 md:backdrop-blur',
      ].join(' ')}
    >
      <div className="container-x flex items-center justify-between py-2 md:py-4">
        <NavLink
          to="/"
          end
          className={`wordmark ${scrolled ? '!text-porcelain md:!text-ink' : ''}`}
          aria-label="TAHEN home"
        >
          TAHEN
        </NavLink>

        <nav aria-label="Primary" className="hidden md:block">
          <NavLinks className="flex items-center gap-8" />
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          className={`inline-flex h-11 items-center justify-center rounded-full px-4 text-xs font-semibold transition-colors md:hidden ${
            scrolled ? 'border border-porcelain/40 bg-moss/30 text-porcelain' : 'border border-ink/20 text-ink'
          }`}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      <nav
        id="mobile-navigation"
        aria-label="Mobile"
        className={`border-t md:hidden ${scrolled ? 'border-porcelain/20 bg-moss/95 [&_a]:!text-porcelain' : 'border-sand bg-ivory'} ${open ? 'block' : 'hidden'}`}
      >
        <NavLinks
          className="container-x flex flex-col gap-4 py-6"
          onNavigate={() => setOpen(false)}
        />
      </nav>
    </header>
  )
}
