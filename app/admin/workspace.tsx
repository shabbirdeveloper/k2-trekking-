'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, CalendarDays, ChevronDown, ExternalLink, House, LogOut, Mail, Menu, Plus, RefreshCw, SquareMenu, X } from 'lucide-react'
import { pakistanDate } from '../../lib/trip-search'
import { bookingKey, isBookingPreview, readTestBookings, saveTestBookings } from '../../lib/booking-preview'
import { bookingQuery, adminClient, configured, loadData, readPreview, storePreview, type Catalogue, type Data, type Entry, type TripDate, type Post } from './data'
import { DateEditor, PostEditor } from './editors'

type Props = { logo:string; catalogue:Catalogue; peaks:number; articles:{ path:string; title:string; date:string; image:string }[] }
const tabs = ['Overview','Bookings','Blog posts','Departures'] as const
const icons = [House, Mail, SquareMenu, CalendarDays]
const formatDate = (date:string) => new Date(date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'Asia/Karachi'})
const states = ['New','Contacted','Confirmed','Cancelled','Closed']

export default function Admin({logo,catalogue,peaks,articles}:Props) {
  const [db] = useState(adminClient)
  const [data, setData] = useState<Data|null>(null)
  const [local, setLocal] = useState(false)
  const [menu,setMenu] = useState(false)
  const [profile,setProfile] = useState(false)
  const [notice,setNotice] = useState('')
  const [busy,setBusy] = useState(false)
  const [tab,setTab] = useState<typeof tabs[number]>('Overview')
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState('All')
  const [editor,setEditor] = useState<{type:'post'; post?:Post}|{type:'date'; row?:TripDate}|null>(null)

  useEffect(()=>{
    if(isBookingPreview()) {
      setLocal(true)
      try {setData(readPreview())} catch { setNotice('Browser storage is unavailable.') }
    }
    const subscription=db?.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){setData(null);setEditor(null);setQuery('');setTab('Overview');setProfile(false);setMenu(false)}})
    return ()=>subscription?.data.subscription.unsubscribe()
  },[db])
  // Update the open inbox without replacing drafts or reviving an expired session.
  const watchBookings = Boolean(data && !busy && !editor && (tab==='Overview'||tab==='Bookings'))
  useEffect(()=>{
    if(!watchBookings)return
    let closed=false, pending=false
    async function refresh(){
      if(pending || document.hidden)return
      pending=true
      try {
        const result = db ? await bookingQuery(db) : {data:readTestBookings(),error:null}
        if(result.error)throw result.error
        if(!closed)setData(prev=>prev && {...prev,entries:result.data})
      }catch {
        if(!closed)setNotice('Bookings could not refresh. Please retry.')
      }finally{pending=false}
    }
    const onStorage = (event:StorageEvent)=>{if(event.key===bookingKey || event.key===null)void refresh()}
    const timer = db ? window.setInterval(refresh,30000) : undefined
    if(!db)window.addEventListener('storage',onStorage)
    window.addEventListener('focus',refresh)
    if(tab==='Bookings')void refresh()
    return ()=>{
      closed=true
      window.clearInterval(timer)
      window.removeEventListener('storage',onStorage)
      window.removeEventListener('focus',refresh)
    }
  },[watchBookings,db,tab])

  function show(page:typeof tab){
    if(busy)return
    setMenu(false);setProfile(false);setTab(page);setQuery('');setEditor(null);setFilter('All');setNotice('')
    window.scrollTo({top:0,behavior:'instant'})
  }
  async function login(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    if(!db||busy)return
    const f=new FormData(e.currentTarget)
    setBusy(true); setNotice('')
    try {
      const {error}=await db.auth.signInWithPassword({email:String(f.get('email')).trim(),password:String(f.get('password'))})
      if(error) throw Error('Unable to sign in. Check your credentials and try again.')
      setData(await loadData(db))
    }catch(err){
      await db.auth.signOut({scope:'local'}).catch(()=>{})
      setNotice(err instanceof Error?err.message:'Sign-in failed.')
    }finally{setBusy(false)}
  }
  function exit(){
    setData(null);show('Overview')
    if(db)void db.auth.signOut({scope:'local'})
  }
  const logoImage=<img className="ka-logo" src={logo} alt="K2 Trekking and Expedition"/>
  if(!data) return <div className="ka ka-auth">
    <section>
      {logoImage}
      <div className="ka-box">
        <h1>Admin sign in</h1>
        {local ? <button className="ka-primary" onClick={()=>setData(readPreview())}>Open local preview</button> :
          configured ? <form className="ka-form" onSubmit={login}>
            <label>Email<input name="email" type="email" autoComplete="username" required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            <button className="ka-primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
          </form> : <p>Admin sign-in is unavailable until the site owner connects Supabase.</p>}
        {notice && <p role="alert">{notice}</p>}
        <a href="/">Return to website <ExternalLink/></a>
      </div>
    </section>
  </div>

  async function change(operation:()=>Promise<Data>,message:string){
    if(busy)return
    setBusy(true);setNotice('')
    try{
      const next=await operation()
      if(local)storePreview(next)
      setData(next);setEditor(null);setNotice(message)
      if(editor)window.scrollTo({top:0,behavior:'instant'})
    }catch(err){
      setNotice(err instanceof Error ? err.message : 'Unable to save. Check your access and try again.')
      window.scrollTo({top:0,behavior:'instant'})
    }finally{setBusy(false)}
  }
  const {posts, dates, entries}=data
  const titleFor=(row:TripDate)=>catalogue.find(t=>t.path===row.path)?.title || row.path
  const matches=(text:string)=>text.toLowerCase().includes(query.trim().toLowerCase())
  const dateKey=(row:TripDate)=>row.path+row.start_date
  const today=pakistanDate()
  const active=(r:TripDate)=>r.start_date>today&&r.valid_through>=today
  const edit=(newEditor:NonNullable<typeof editor>)=>{
    if(busy)return
    show(newEditor.type==='post'?'Blog posts':'Departures'); setEditor(newEditor)
  }
  const saved=local?'Saved on this browser only.':'Saved. Public content updates on the next site build.'
  const savePost=(row:Post)=>change(async()=>{
    if(['mountains','page'].includes(row.slug)||articles.some(a=>a.path==='/blogs/'+row.slug+'/')||
      (editor?.type==='post'&&!editor.post&&posts.some(p=>p.slug===row.slug))) throw Error('Choose a different URL slug.')
    if(row.body.trim().length<100||row.title.trim().length<4)throw Error('Enter a complete title and article.')
    if(db){
      const {updated_at,slug,...fields}=row
      const table=db.from('k2_blog_posts')
      const {error}=await (updated_at?table.update(fields).eq('slug',slug).eq('updated_at',updated_at):table.insert({slug,...fields})).select('slug').single()
      if(error)throw Error('Could not save the post. Check the fields and refresh if it was edited elsewhere.')
      return loadData(db)
    }
    return {dates,entries,posts:[{...row,updated_at:new Date().toISOString()},...posts.filter(p=>p.slug!==row.slug)]}
  },saved)
  const saveDate=(row:TripDate,remove=false)=>change(async()=>{
    const updating=editor?.type==='date'&&editor.row
    if(!remove && !updating && dates.some(d=>dateKey(d)===dateKey(row)))throw Error('This tour already has a departure on that date.')
    if(db){
      const table=db.from('k2_departures')
      const {path,start_date,...fields}=row
      const action=remove||updating ? (remove?table.delete():table.update(fields)).eq('path',path).eq('start_date',start_date):table.insert(row)
      const {error}=await action.select('path').single()
      if(error)throw Error('Could not update the departure. Refresh and check the selected dates.')
      return loadData(db)
    }
    const rest=dates.filter(d=>dateKey(d)!==dateKey(row))
    return {posts,entries,dates:(remove?rest:[...rest,row]).sort((a,b)=>a.start_date.localeCompare(b.start_date))}
  },remove?'Departure removed.'+(local?'':' Rebuild the site to update public dates.'):saved)
  const updateStatus=(entry:Entry,status:string)=>change(async()=>{
    if(!db){
      const updated = readTestBookings().map(e=>e.id===entry.id ? {...e,status} : e)
      saveTestBookings(updated)
      return {posts,dates,entries:updated}
    }
    const {error}=await db.from('k2_enquiries').update({status}).eq('id',entry.id).eq('status',entry.status).select('id').single()
    if(error)throw Error('Could not change status. Refresh the inbox and retry.')
    return loadData(db)
  },'Booking status updated.')
  const postRows=[
    ...posts.map(post=>({title:post.title,date:post.updated_at!,image:post.image || '/media/karakoram-hero.webp',path:'/blogs/'+post.slug+'/',post})),
    ...articles.map(a=>({...a,post:null})),
  ].filter(p=>matches(p.title))
  const visibleEntries=entries.filter(e=>(filter==='All'||filter===e.status)&&matches([e.tour,e.name,e.contact].join(' ')))
  const visibleDates=dates.filter(d=>matches(titleFor(d)))
  const recent=(limit?:number)=>postRows.slice(0,limit).map(p=>{
    const contents=<><img src={p.image} alt=""/><span><strong>{p.title}</strong>
      <small><CalendarDays/>{formatDate(p.date)}{p.post ? !p.post.published_at?' · Draft':Date.parse(p.post.published_at)>Date.now()?' · Scheduled':' · Published' : ''}</small></span>
      {p.post?<ArrowRight/>:<ExternalLink/>}</>
    return p.post?<button className="ka-post" key={p.path} onClick={()=>edit({type:'post',post:p.post!})}>{contents}</button>:
      <a className="ka-post" href={p.path} target="_blank" rel="noreferrer" key={p.path}>{contents}</a>
  })
  const newPost=<button className="ka-primary" onClick={()=>edit({type:'post'})}><Plus/> New post</button>
  const add=<button onClick={()=>edit({type:'date'})}><Plus/> Add</button>
  const topDates=dates.filter(active).slice(0,2)
  const props={local,busy,catalogue,back:()=>show(tab)}
  const role=local?'Local preview':'Administrator'
  const heading=editor ? editor.type==='post'?editor.post?'Edit post':'New post':editor.row?'Edit departure':'New departure' :tab
  return <div className="ka ka-shell" onKeyDown={e=>{if(e.key==='Escape'){setMenu(false);setProfile(false)}}}>
    <aside className={menu?'ka-side open':'ka-side'} id="admin-sidebar">
      {logoImage}
      <nav aria-label="Admin">{tabs.map((t,i)=>{
        const Icon=icons[i]
        return <button key={t} aria-current={t===tab?'page':undefined} onClick={()=>show(t)}><Icon/>{t}</button>
      })}</nav>
      <div className="ka-bottom">
        <a href="/" target="_blank" rel="noreferrer"><ExternalLink/>View website</a>
        <button disabled={busy} onClick={exit}><LogOut/>{local?'Exit preview':'Sign out'}</button>
      </div>
    </aside>
    {menu&&<button className="ka-scrim" aria-label="Close menu" onClick={()=>setMenu(false)}/>}
    <div className="ka-canvas">
      <header>
        <button className="ka-menu" aria-label="Navigation" aria-expanded={menu} aria-controls="admin-sidebar" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
        <strong>K2 Trekking &amp; Expedition</strong>
        <button className="ka-user" aria-expanded={profile} aria-label={role} onClick={()=>setProfile(!profile)}><b>K2</b><span>{role}</span><ChevronDown/></button>
        {profile&&<div className="ka-profile ka-box"><p>{local?'Drafts, dates and test bookings stay in this browser.':'Only approved staff can access this workspace.'}</p>
          <button disabled={busy} onClick={exit}><LogOut/>{local?'Exit preview':'Sign out'}</button></div>}
      </header>
      <div className="ka-heading"><h1>{heading}</h1>
        {!editor&&(tab==='Departures'?<button className="ka-primary" onClick={()=>edit({type:'date'})}><Plus/> Add date</button>:tab==='Bookings'?
          <button key="refresh" className="ka-refresh" disabled={busy} onClick={()=>change(async()=>db?loadData(db):readPreview(),'Inbox refreshed.')}><RefreshCw/> Refresh</button>:newPost)}
      </div>
      {notice&&<p className="ka-note" role="status">{notice}</p>}
      {editor ? <>
        {local && <p className="ka-note">Local preview · Changes stay in this browser.</p>}
        {editor.type==='post'?<PostEditor {...props} post={editor.post} save={savePost}/>:<DateEditor {...props} row={editor.row} save={saveDate}/>}
      </> : tab==='Overview'?<>
        <div className="ka-banner">
          <a href="/tour/"><b>{catalogue.length}</b>Tours</a>
          <button onClick={()=>show('Blog posts')}><b>{postRows.length}</b>Blog posts</button>
          <a href="/blogs/mountains/"><b>{peaks}</b>Mountain guides</a>
        </div>
        <div className="ka-overview">
          <section><div className="ka-sub"><h2>Recent posts</h2><button onClick={()=>show('Blog posts')}>View all</button></div>{recent(4)}</section>
          <div className="ka-panels">
            <section className="ka-box"><div className="ka-sub"><h2>Departures</h2>{add}</div>
              {topDates.length?topDates.map(d=><button key={dateKey(d)} className="ka-compact" onClick={()=>edit({type:'date',row:d})}>{titleFor(d)}<small>{formatDate(d.start_date)} · {d.seats} seats</small></button>):
                <div className="ka-empty"><CalendarDays/>No upcoming departures.</div>}</section>
            <section className="ka-box"><div className="ka-sub"><h2>Bookings</h2><button onClick={()=>show('Bookings')}>View all</button></div>
              {entries.length?entries.slice(0,2).map(e=><button key={e.id} className="ka-compact" onClick={()=>{show('Bookings');setQuery(e.contact)}}>{e.name}<small>{e.tour} · {e.status}</small></button>):
                <div className="ka-empty"><Mail/>{local?'No test bookings yet.':'No booking requests yet.'}</div>}</section>
          </div>
        </div>
      </>:<>
        <div className="ka-tools"><input aria-label="Search" value={query} placeholder={'Search '+tab.toLowerCase()} onChange={e=>setQuery(e.target.value)}/>
          {tab==='Bookings'&&<select aria-label="Filter status" value={filter} onChange={e=>setFilter(e.target.value)}>{['All',...states].map(v=><option key={v}>{v}</option>)}</select>}</div>
        {tab==='Blog posts'?<>
          <p>Existing site articles open in a new tab. Edit dashboard posts here.</p>
          {postRows.length?recent():<p>No posts match your search.</p>}
        </>:tab==='Departures'?<>
          {!visibleDates.length&&<p>No matching departures. Add a confirmed trip date to get started.</p>}
          {visibleDates.map(d=><section className="ka-box ka-item" key={dateKey(d)}>
            <h2>{titleFor(d)}</h2><p>{formatDate(d.start_date)} – {formatDate(d.end_date)} · US${d.usd} · {d.seats} seats</p>
            <small>{active(d)?'Valid through '+formatDate(d.valid_through):'Expired'}</small>
            <div className="ka-actions">{d.start_date>today&&<button onClick={()=>edit({type:'date',row:d})}>Edit date details</button>}
              <button disabled={busy} onClick={()=>{if(confirm('Remove this departure from the schedule?'))void saveDate(d,true)}}>Remove</button></div>
          </section>)}
        </>:<>
          {local ? <div className="ka-note">
            <p>Test bookings stay in this browser. Use sample details only.</p>
            <div className="ka-actions">
              <a href="/contact-us/#plan" target="_blank" rel="noreferrer">Try the booking form <ExternalLink/></a>
              {entries.length>0&&<button disabled={busy} onClick={()=>{
                if(confirm('Clear all test bookings from this browser?'))void change(async()=>{
                  saveTestBookings([])
                  return {posts,dates,entries:[]}
                },'Test bookings cleared.')
              }}>Clear test bookings</button>}
            </div>
          </div> : <p>Latest 200 website requests. Refreshes every 30 seconds. Changing status does not notify the traveller.</p>}
          {!visibleEntries.length&&<p>No matching bookings.</p>}
          {visibleEntries.map(e=><section key={e.id} className="ka-box ka-item ka-booking">
            <div><small>{formatDate(e.created_at)} · {new Date(e.created_at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Karachi'})} PKT</small><h2>{e.name}</h2>
            <p>{e.contact}</p></div>
            <div><strong>{[e.tour,e.preferred_month,e.group_size && 'Group of '+e.group_size].filter(Boolean).join(' · ')}</strong>
            {e.question && <p style={{whiteSpace:'pre-line'}}>{e.question}</p>}</div>
            <label>Status<select disabled={busy} value={e.status} onChange={ev=>updateStatus(e,ev.target.value)}>{states.map(s=><option key={s}>{s}</option>)}</select></label>
          </section>)}
        </>}
      </>}
    </div>
  </div>
}
