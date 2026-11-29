import { nightsBetween } from './dates'

/* Illustrative demo rates only. Never read from or written to Supabase. */
export const DEMO_NIGHTLY_RATES = {
  '20000000-0000-4000-8000-000000000001': 210,
  '20000000-0000-4000-8000-000000000002': 240,
  '20000000-0000-4000-8000-000000000003': 185,
  '20000000-0000-4000-8000-000000000004': 320,
  '20000000-0000-4000-8000-000000000005': 195,
  '20000000-0000-4000-8000-000000000006': 225,
  '20000000-0000-4000-8000-000000000007': 280,
  '20000000-0000-4000-8000-000000000008': 340,
  '20000000-0000-4000-8000-000000000009': 260,
  '20000000-0000-4000-8000-000000000010': 275,
  '20000000-0000-4000-8000-000000000011': 295,
  '20000000-0000-4000-8000-000000000012': 310,
}
const FALLBACK_RATE = 240
const SERVICE_FEE_RATE = 0.08
const TAX_RATE = 0.06
const round = (value) => Math.round(value * 100) / 100

export function isDemoQuote(quote) {
  return Boolean(quote && quote.isDemo === true)
}

export function getDemoQuote({ stayId, checkIn, checkOut, guests = 2, rooms = 1 } = {}) {
  const nights = nightsBetween(checkIn, checkOut)
  const nightlyRate = DEMO_NIGHTLY_RATES[stayId] ?? FALLBACK_RATE
  const accommodation = round(nightlyRate * nights)
  const serviceFee = round(accommodation * SERVICE_FEE_RATE)
  const taxes = round(accommodation * TAX_RATE)
  return {
    isDemo: true,
    stayId,
    checkIn: checkIn || null,
    checkOut: checkOut || null,
    guests,
    rooms,
    nights,
    nightlyRate,
    accommodation,
    serviceFee,
    taxes,
    total: round(accommodation + serviceFee + taxes),
  }
}

export function formatDemoMoney(value) {
  return `€${Number(value || 0).toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}
