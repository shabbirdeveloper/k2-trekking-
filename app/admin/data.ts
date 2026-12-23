import { readTestBookings, type Booking } from '../../lib/booking-preview'
import { createClient } from '@supabase/supabase-js'

export type Post = {
  slug:string; title:string; seo_title:string; description:string
  image:string | null; body:string; published_at:string | null; updated_at?:string
}
export type Entry = Booking
export type TripDate = {
  path:string; start_date:string; end_date:string; seats:number; usd:number; verified_on:string; valid_through:string
}
export type Data = { posts:Post[]; dates:TripDate[]; entries:Entry[] }
export type Catalogue = { path:string; title:string; cover:string }[]
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
export const configured = Boolean(url && key)
export function adminClient() {
  if (!url || !key) return null
  return createClient(url, key, { auth: {persistSession:false, detectSessionInUrl:false, autoRefreshToken:true} })
}
export type Client = NonNullable<ReturnType<typeof adminClient>>

export function bookingQuery(db:Client) {
  return db.from('k2_enquiries').select('*').order('created_at', {ascending:false}).order('id').limit(200)
}

export async function loadData(db:Client): Promise<Data> {
  const access = await db.from('k2_admins').select('user_id').maybeSingle()
  if (access.error || !access.data) throw new Error('This account does not have administrator access.')
  const [posts, dates, entries] = await Promise.all([
    db.from('k2_blog_posts').select('*').order('updated_at', {ascending:false}),
    db.from('k2_departures').select('*').order('start_date'),
    bookingQuery(db),
  ])
  if (posts.error || dates.error || entries.error) throw new Error('Could not load the workspace. Check the admin migration and try again.')
  return {posts:posts.data,dates:dates.data,entries:entries.data}
}

const storageKey = 'k2-admin-local-v1'
export function readPreview():Data {
  const {posts=[],dates=[]} = JSON.parse(localStorage.getItem(storageKey) || '{}')
  return { posts, dates, entries:readTestBookings() }
}
export function storePreview(data:Data) {
  localStorage.setItem(storageKey,JSON.stringify({posts:data.posts,dates:data.dates}))
}
