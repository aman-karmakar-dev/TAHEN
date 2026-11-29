import { usePageMeta } from '../hooks/usePageMeta'
import Hero from '../components/home/Hero'
import DestinationsSection from '../components/home/DestinationsSection'
import FeaturedStaysSection from '../components/home/FeaturedStaysSection'
import PhilosophySection from '../components/home/PhilosophySection'
import ClosingCtaSection from '../components/home/ClosingCtaSection'

export default function HomePage() {
  usePageMeta({
    title: 'TAHEN — Mediterranean Editorial Travel',
    description: 'TAHEN is a Mediterranean travel journal and stay planner — quiet coastal towns, storied stays and field notes for travelling well.',
  })
  return (
    <>
      <Hero />
      <DestinationsSection />
      <FeaturedStaysSection />
      <PhilosophySection />
      <ClosingCtaSection />
    </>
  )
}
