import { useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Minus, Plus } from 'lucide-react'
import { fetchDestinations } from '../lib/queries'
import { useRetryableData } from '../hooks/useRetryableData'
import { createTrip } from '../lib/demoStore'
import { formatDate } from '../lib/dates'
import { ErrorState, Icon, ImageFrame, LoadingState, ScrollReveal, SectionLabel } from '../components/discovery/primitives'
import DateRangeField from '../components/booking/DateRangeField'
import DemoBadge from '../components/ui/DemoBadge'
import { usePageMeta } from '../hooks/usePageMeta'

const STEPS = ['Name', 'Destination', 'Dates', 'Travelers', 'Notes']

export default function TripPlannerPage() {
  usePageMeta({
    title: 'Plan a Journey — TAHEN',
    description: 'Create a demo journey: choose a destination, dates and travellers, then build an itinerary at your own pace.',
  })
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const stagedStay = searchParams.get('stay')
  const destinationsQuery = useRetryableData(fetchDestinations)
  const destinations = destinationsQuery.data || []
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [destinationId, setDestinationId] = useState('')
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [travelers, setTravelers] = useState(2)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const errorRef = useRef(null)

  const validateStep = () => {
    if (step === 0 && name.trim().length < 2) return 'Give this journey a name of at least two characters.'
    if (step === 1 && !destinationId) return 'Choose a destination before continuing.'
    if (step === 2 && (!startDate || !endDate || endDate <= startDate)) return 'Choose a start date and a later end date.'
    return ''
  }

  const showError = (message) => {
    setError(message)
    if (message) window.requestAnimationFrame(() => errorRef.current?.focus())
  }

  const next = () => {
    const message = validateStep()
    if (message) return showError(message)
    setError('')
    setStep(step + 1)
  }

  const finish = () => {
    if (!name.trim() || !destinationId) return showError('A name and destination are needed to create the journey.')
    const trip = createTrip({ name: name.trim(), destinationId, startDate, endDate, travelers, notes, stayIds: stagedStay ? [stagedStay] : [] })
    navigate(`/plan/${trip.id}`)
  }

  if (destinationsQuery.loading) return <div className="container-x"><LoadingState label="Gathering places" count={3} /></div>
  if (destinationsQuery.error) return <div className="container-x"><ErrorState error={destinationsQuery.error} onRetry={destinationsQuery.retry} /></div>

  const destination = destinations.find((item) => item.id === destinationId)

  return (
    <div className="bg-porcelain">
      <div className="border-b border-stone bg-moss text-porcelain">
        <div className="container-x py-12 sm:py-16">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div><SectionLabel number="—" tone="dark">A new journey</SectionLabel><h1 className="mt-6 max-w-3xl font-display text-[clamp(2.2rem,6vw,4.5rem)] leading-[0.98] font-light tracking-display">Begin with a place.</h1></div>
            <DemoBadge label="Demo planner" tone="dark" />
          </div>
          <ol className="mt-12 flex flex-wrap gap-x-5 gap-y-3 border-t border-lichen/50 pt-5">
            {STEPS.map((label, index) => (
              <li key={label} className="flex items-center gap-2">
                <span className={`font-display text-sm tabular-nums ${index === step ? 'text-clay-on-dark' : 'text-stone'}`}>{String(index + 1).padStart(2, '0')}</span>
                <span className={`text-[0.6rem] uppercase tracking-label ${index === step ? 'text-porcelain' : 'text-stone'}`}>{label}</span>
                {index < STEPS.length - 1 && <span className="ml-3 h-px w-5 bg-lichen/50" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="container-x py-12 sm:py-20">
        <ScrollReveal>
          <div className="border border-stone bg-chalk p-6 sm:p-10">
            {step === 0 && (
              <div>
                <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">Step one — the title</p>
                <h2 className="mt-4 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">What will you call this journey?</h2>
                <label className="mt-10 block">
                  <span className="text-[0.6rem] uppercase tracking-label text-lichen-deep">Trip name</span>
                  <input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="A slow week by the sea" className="mt-3 w-full border-b border-stone bg-transparent pb-3 font-display text-2xl font-light text-moss outline-none transition-colors placeholder:text-stone focus:border-clay" />
                </label>
                {stagedStay && <p className="mt-8 text-sm text-lichen-deep">The stay you chose will be added to this journey automatically.</p>}
              </div>
            )}
            {step === 1 && (
              <div>
                <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">Step two — the place</p>
                <h2 className="mt-4 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">Where are you going?</h2>
                <div className="mt-9 grid gap-3 sm:grid-cols-2">
                  {destinations.map((item) => (
                    <button key={item.id} type="button" onClick={() => setDestinationId(item.id)} aria-pressed={destinationId === item.id} className={`flex items-center gap-4 border p-3 text-left transition-colors ${destinationId === item.id ? 'border-moss bg-moss text-porcelain' : 'border-stone bg-porcelain text-moss hover:border-clay'}`}>
                      <div className="w-20 shrink-0"><ImageFrame src={item.imageUrl} alt={item.name} ratio="aspect-square" /></div>
                      <span>
                        <span className={`block text-[0.6rem] uppercase tracking-label ${destinationId === item.id ? 'text-clay-deep' : 'text-lichen-deep'}`}>Destination</span>
                        <span className="mt-2 block font-display text-xl leading-tight tracking-display">{item.name}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 2 && (
              <div>
                <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">Step three — the dates</p>
                <h2 className="mt-4 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">How long will you stay?</h2>
                <div className="mt-9 border-t border-stone pt-8">
                  <DateRangeField months={2} checkIn={startDate} checkOut={endDate} onChange={({ checkIn, checkOut }) => { setStartDate(checkIn); setEndDate(checkOut) }} />
                </div>
              </div>
            )}
            {step === 3 && (
              <div>
                <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">Step four — the party</p>
                <h2 className="mt-4 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">Who is coming along?</h2>
                <div className="mt-9 flex items-center justify-between gap-6 border-y border-stone py-6">
                  <div><p className="font-display text-2xl tracking-display text-moss">Travelers</p><p className="mt-1 text-[0.6rem] uppercase tracking-label text-lichen-deep">Including you</p></div>
                  <div className="flex items-center gap-5">
                    <button type="button" onClick={() => setTravelers(Math.max(1, travelers - 1))} disabled={travelers <= 1} aria-label="Decrease travelers" className="flex h-11 w-11 items-center justify-center rounded-full border border-stone text-moss transition-colors hover:border-moss disabled:opacity-30"><Minus size={16} /></button>
                    <span className="w-8 text-center font-display text-3xl tabular-nums tracking-display text-moss">{travelers}</span>
                    <button type="button" onClick={() => setTravelers(Math.min(12, travelers + 1))} disabled={travelers >= 12} aria-label="Increase travelers" className="flex h-11 w-11 items-center justify-center rounded-full border border-stone text-moss transition-colors hover:border-moss disabled:opacity-30"><Plus size={16} /></button>
                  </div>
                </div>
              </div>
            )}
            {step === 4 && (
              <div>
                <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">Step five — the notes</p>
                <h2 className="mt-4 font-display text-3xl leading-tight font-light tracking-display text-moss sm:text-4xl">Anything to remember?</h2>
                <label className="mt-9 block">
                  <span className="text-[0.6rem] uppercase tracking-label text-lichen-deep">Journal notes</span>
                  <textarea rows={5} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="The things you want to notice when you arrive…" className="mt-3 w-full resize-none border-b border-stone bg-transparent pb-3 font-display text-xl font-light leading-snug text-moss outline-none transition-colors placeholder:text-stone focus:border-clay" />
                </label>
                <div className="mt-10 border-t border-stone pt-6">
                  <p className="text-[0.6rem] uppercase tracking-label text-lichen-deep">Your journey</p>
                  <p className="mt-3 font-display text-2xl tracking-display text-moss">{name}</p>
                  <p className="mt-2 text-sm text-lichen-deep">{destination?.name} · {formatDate(startDate)} — {formatDate(endDate)} · {travelers} traveler{travelers === 1 ? '' : 's'}</p>
                </div>
              </div>
            )}

            {error && (
              <p
                id="planner-error"
                ref={errorRef}
                role="alert"
                tabIndex={-1}
                className="mt-8 border-l-2 border-clay-deep bg-porcelain px-4 py-3 text-sm leading-relaxed text-clay-deep outline-none"
              >
                {error}
              </p>
            )}
            <div className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-stone pt-6">
              {step > 0 ? <button type="button" onClick={() => { setError(''); setStep(step - 1) }} className="inline-flex min-h-11 items-center border-b border-stone pb-1 text-xs font-semibold uppercase tracking-label text-lichen-deep transition-colors hover:text-moss">Back</button> : <Link to="/my-trips" className="inline-flex min-h-11 items-center border-b border-stone pb-1 text-xs font-semibold uppercase tracking-label text-lichen-deep">Cancel</Link>}
              {step < STEPS.length - 1 ? (
                <button type="button" onClick={next} aria-describedby={error ? 'planner-error' : undefined} className="inline-flex min-h-11 items-center gap-3 bg-moss px-6 py-3 text-[0.65rem] font-semibold uppercase tracking-label text-porcelain transition-colors hover:bg-clay-deep">
                  Continue <Icon name="arrowRight" size={15} />
                </button>
              ) : (
                <button type="button" onClick={finish} aria-describedby={error ? 'planner-error' : undefined} className="inline-flex min-h-11 items-center gap-3 bg-moss px-6 py-3 text-[0.65rem] font-semibold uppercase tracking-label text-porcelain transition-colors hover:bg-clay-deep">
                  Create the journey <Icon name="arrowRight" size={15} />
                </button>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  )
}
