import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'

export default function JournalSection() {
  return (
    <section id="journal" className="section border-t border-sand">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Travel journal"
            title="Field notes from the coast"
            lede="Stories, walks and long lunches — published as they are written."
          />
          <p className="mt-8 text-ink-soft">
            The journal is being prepared and will appear here in a later milestone.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
