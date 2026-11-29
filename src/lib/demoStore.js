const KEY = 'tahen.demo.v1'
const DRAFT_KEY = 'tahen.booking.draft.v1'
const VERSION = 1

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const isIso = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
const validStay = (booking) => isRecord(booking) && typeof booking.id === 'string' && typeof booking.stayId === 'string' && isIso(booking.checkIn) && isIso(booking.checkOut) && isRecord(booking.quote) && booking.quote.isDemo === true
const validItem = (item) => isRecord(item) && typeof item.id === 'string' && typeof item.title === 'string' && (item.date === null || isIso(item.date))
const validTrip = (trip) => isRecord(trip) && typeof trip.id === 'string' && typeof trip.name === 'string' && (trip.startDate === null || isIso(trip.startDate)) && (trip.endDate === null || isIso(trip.endDate)) && Array.isArray(trip.stayIds) && Array.isArray(trip.items)

function cloneEmpty() {
  return { version: VERSION, bookings: [], trips: [], saved: [] }
}

function sanitize(raw) {
  if (!isRecord(raw) || raw.version !== VERSION) return cloneEmpty()
  return {
    version: VERSION,
    bookings: Array.isArray(raw.bookings) ? raw.bookings.filter(validStay) : [],
    trips: Array.isArray(raw.trips)
      ? raw.trips.filter(validTrip).map((trip) => ({ ...trip, stayIds: trip.stayIds.filter((id) => typeof id === 'string'), items: trip.items.filter(validItem) }))
      : [],
    saved: Array.isArray(raw.saved) ? raw.saved.filter((entry) => isRecord(entry) && ['stay', 'destination'].includes(entry.type) && typeof entry.id === 'string') : [],
  }
}

function read() {
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? sanitize(JSON.parse(raw)) : cloneEmpty()
  } catch {
    return cloneEmpty()
  }
}

let state = read()
const listeners = new Set()

function emit() {
  listeners.forEach((listener) => listener())
}

function commit(next) {
  state = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage may be unavailable or full; keep in-memory state usable */
  }
  emit()
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getSnapshot() {
  return state
}

export function getServerSnapshot() {
  return state
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return
    state = read()
    emit()
  })
}

const newId = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`)

function generateReference() {
  const date = new Date()
  const stamp = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  const bytes = new Uint8Array(6)
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes)
  else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256)
  const suffix = [...bytes].map((byte) => (byte % 36).toString(36).toUpperCase()).join('')
  return `TAH-${stamp}-${suffix}`
}

export function createBooking(input) {
  const booking = {
    id: newId(),
    reference: generateReference(),
    stayId: input.stayId,
    destinationId: input.destinationId,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
    rooms: input.rooms,
    quote: input.quote,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  }
  commit({ ...state, bookings: [booking, ...state.bookings] })
  return booking
}

export function cancelBooking(id) {
  commit({ ...state, bookings: state.bookings.map((booking) => (booking.id === id ? { ...booking, status: 'cancelled' } : booking)) })
}

export function createTrip(input) {
  const trip = {
    id: newId(),
    name: input.name,
    destinationId: input.destinationId,
    startDate: input.startDate || null,
    endDate: input.endDate || null,
    travelers: input.travelers || 2,
    notes: input.notes || '',
    stayIds: input.stayIds || [],
    items: [],
    createdAt: new Date().toISOString(),
  }
  commit({ ...state, trips: [trip, ...state.trips] })
  return trip
}

export function updateTrip(id, patch) {
  commit({ ...state, trips: state.trips.map((trip) => (trip.id === id ? { ...trip, ...patch, id: trip.id, items: trip.items } : trip)) })
}

export function deleteTrip(id) {
  commit({ ...state, trips: state.trips.filter((trip) => trip.id !== id) })
}

export function addStayToTrip(tripId, stayId) {
  commit({ ...state, trips: state.trips.map((trip) => (trip.id === tripId && !trip.stayIds.includes(stayId) ? { ...trip, stayIds: [...trip.stayIds, stayId] } : trip)) })
}

export function removeStayFromTrip(tripId, stayId) {
  commit({ ...state, trips: state.trips.map((trip) => (trip.id === tripId ? { ...trip, stayIds: trip.stayIds.filter((id) => id !== stayId) } : trip)) })
}

export function addTripItem(tripId, item) {
  const entry = { id: newId(), date: null, type: 'note', title: '', time: '', notes: '', done: false, ...item }
  commit({ ...state, trips: state.trips.map((trip) => (trip.id === tripId ? { ...trip, items: [...trip.items, entry] } : trip)) })
  return entry
}

export function updateTripItem(tripId, itemId, patch) {
  commit({ ...state, trips: state.trips.map((trip) => (trip.id === tripId ? { ...trip, items: trip.items.map((item) => (item.id === itemId ? { ...item, ...patch, id: item.id } : item)) } : trip)) })
}

export function removeTripItem(tripId, itemId) {
  commit({ ...state, trips: state.trips.map((trip) => (trip.id === tripId ? { ...trip, items: trip.items.filter((item) => item.id !== itemId) } : trip)) })
}

export function moveTripItem(tripId, itemId, direction) {
  commit({
    ...state,
    trips: state.trips.map((trip) => {
      if (trip.id !== tripId) return trip
      const items = [...trip.items]
      const index = items.findIndex((item) => item.id === itemId)
      const target = index + direction
      if (index < 0 || target < 0 || target >= items.length) return trip
      ;[items[index], items[target]] = [items[target], items[index]]
      return { ...trip, items }
    }),
  })
}

export function toggleSaved(type, id) {
  const exists = state.saved.some((entry) => entry.type === type && entry.id === id)
  const saved = exists ? state.saved.filter((entry) => !(entry.type === type && entry.id === id)) : [...state.saved, { type, id }]
  commit({ ...state, saved })
}

export function readDraft() {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const draft = JSON.parse(raw)
    const valid = isRecord(draft)
      && typeof draft.stayId === 'string'
      && isIso(draft.checkIn)
      && isIso(draft.checkOut)
      && Number.isFinite(draft.guests)
      && Number.isFinite(draft.rooms)
      && isRecord(draft.quote)
      && draft.quote.isDemo === true
    return valid ? draft : null
  } catch {
    return null
  }
}

export function writeDraft(draft) {
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    /* ignore */
  }
}

export function clearDraft() {
  try {
    window.sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    /* ignore */
  }
}
