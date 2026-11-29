import { addDays, differenceInCalendarDays, eachDayOfInterval, format, isBefore, parseISO, startOfDay } from 'date-fns'

export const toISODate = (date) => format(date, 'yyyy-MM-dd')
export const parseDate = (value) => (value ? parseISO(value) : undefined)
export const nightsBetween = (from, to) => {
  if (!from || !to) return 0
  const start = parseDate(from)
  const end = parseDate(to)
  if (Number.isNaN(start?.getTime()) || Number.isNaN(end?.getTime())) return 0
  return Math.max(0, differenceInCalendarDays(end, start))
}
export const formatDate = (value) => (value ? format(parseDate(value), 'd MMM yyyy') : '—')
export const formatShortDate = (value) => (value ? format(parseDate(value), 'd MMM') : '—')
export const isPastDate = (date) => isBefore(date, startOfDay(new Date()))
export const datesInRange = (from, to) => {
  if (!from || !to) return []
  const start = parseDate(from)
  const end = parseDate(to)
  if (Number.isNaN(start?.getTime()) || Number.isNaN(end?.getTime()) || end < start) return []
  return eachDayOfInterval({ start, end }).map(toISODate)
}
export const addDaysISO = (value, amount) => toISODate(addDays(parseDate(value), amount))
