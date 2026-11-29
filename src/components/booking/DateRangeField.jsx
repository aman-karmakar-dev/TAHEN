import { DayPicker } from 'react-day-picker'
import { format } from 'date-fns'
import { formatDate, parseDate, toISODate } from '../../lib/dates'
import DemoBadge from '../ui/DemoBadge'

const CLASS_NAMES = {
  root: 'tahen-calendar',
  months: 'tahen-cal-months',
  month: 'tahen-cal-month',
  month_caption: 'tahen-cal-caption',
  caption_label: 'tahen-cal-caption-label',
  nav: 'tahen-cal-nav',
  button_previous: 'tahen-cal-nav-btn',
  button_next: 'tahen-cal-nav-btn',
  month_grid: 'tahen-cal-grid',
  weekdays: 'tahen-cal-weekdays',
  weekday: 'tahen-cal-weekday',
  week: 'tahen-cal-week',
  day: 'tahen-cal-day',
  day_button: 'tahen-cal-day-btn',
  selected: 'tahen-cal-selected',
  range_start: 'tahen-cal-range-start',
  range_middle: 'tahen-cal-range-middle',
  range_end: 'tahen-cal-range-end',
  disabled: 'tahen-cal-disabled',
  outside: 'tahen-cal-outside',
  today: 'tahen-cal-today',
}

export default function DateRangeField({ checkIn, checkOut, onChange, months = 1, compact = false }) {
  const selected = {
    from: parseDate(checkIn),
    to: parseDate(checkOut),
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone pb-3">
        <p className="text-[0.65rem] font-semibold uppercase tracking-label text-clay-deep">Select your dates</p>
        <DemoBadge label="Demo availability" />
      </div>
      <div className={`mt-5 grid gap-4 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`} aria-live="polite">
        <div>
          <p className="text-[0.55rem] uppercase tracking-label text-lichen">Check in</p>
          <p className="mt-2 font-display text-lg tracking-display text-moss">{formatDate(checkIn)}</p>
        </div>
        <div>
          <p className="text-[0.55rem] uppercase tracking-label text-lichen">Check out</p>
          <p className="mt-2 font-display text-lg tracking-display text-moss">{formatDate(checkOut)}</p>
        </div>
      </div>
      <div className="mt-6 border-t border-stone pt-6">
        <DayPicker
          mode="range"
          numberOfMonths={months}
          showOutsideDays
          defaultMonth={selected.from}
          selected={selected}
          disabled={[{ before: new Date() }]}
          onSelect={(range) => {
            onChange({
              checkIn: range?.from ? toISODate(range.from) : null,
              checkOut: range?.to ? toISODate(range.to) : null,
            })
          }}
          classNames={CLASS_NAMES}
          labels={{
            labelDayButton: (date) => `${format(date, 'd')} — ${format(date, 'EEEE, d MMMM yyyy')}`,
          }}
        />
      </div>
    </div>
  )
}
