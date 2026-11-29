import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'

export default function TripPlannerSection() {
  return (
    <section id="planner" className="section border-t border-sand bg-ivory-deep">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Trip planner"
            title="Shape an itinerary around what you love"
            lede="Collect destinations and stays into a trip you can return to."
          />
          <p className="mt-8 text-ink-soft">
            The planner is being prepared and will appear here in a later milestone.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
