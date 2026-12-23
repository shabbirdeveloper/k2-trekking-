// Explicit test submissions stay in this browser and never reach the live inbox.
export type Booking = {
  id:string; created_at:string; name:string; contact:string; tour:string; status:string
  question:string | null; preferred_month:string | null; group_size:number | null
}

export const bookingKey = 'k2-test-bookings-v1'

export function isBookingPreview() {
  return !process.env.NEXT_PUBLIC_SUPABASE_URL && !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
    ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
}

export function readTestBookings(): Booking[] {
  if (!isBookingPreview()) return []
  return JSON.parse(localStorage.getItem(bookingKey) || '[]')
}

export function saveTestBookings(entries: Booking[]) {
  if (!isBookingPreview()) throw Error('Local preview only.')
  if (entries.length) localStorage.setItem(bookingKey, JSON.stringify(entries))
  else localStorage.removeItem(bookingKey)
}

export function submitTestBooking(id: string, values: FormData) {
  const read = (key: string) => String(values.get(key) ?? '').trim()
  const current = readTestBookings()
  if (current.some(row=>row.id === id)) return
  saveTestBookings([{
    id, created_at:new Date().toISOString(), status:'New',
    name:read('name'), contact:read('contact'), tour:read('tour'),
    preferred_month:read('month') || null, group_size:Number(read('group')) || null,
    question:read('question') || null,
  }, ...current])
}
