import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

export default function ScrollManager() {
  const { pathname, hash } = useLocation()
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.slice(1))
      if (element) {
        element.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start',
        })
        return
      }
    }

    window.scrollTo(0, 0)
  }, [pathname, hash, reduceMotion])

  return null
}
