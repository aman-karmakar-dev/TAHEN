import { useEffect } from 'react'

/* Route-level document metadata. No router library needed. */
export function usePageMeta({ title, description }) {
  useEffect(() => {
    if (title) {
      document.title = title
      const ogTitle = document.querySelector('meta[property="og:title"]')
      if (ogTitle) ogTitle.setAttribute('content', title)
    }
    if (description) {
      const desc = document.querySelector('meta[name="description"]')
      if (desc) desc.setAttribute('content', description)
      const ogDesc = document.querySelector('meta[property="og:description"]')
      if (ogDesc) ogDesc.setAttribute('content', description)
    }
  }, [title, description])
}
