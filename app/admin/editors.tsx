import { useState, type FormEvent } from 'react'
import { ArrowLeft, Eye, Pencil } from 'lucide-react'
import { pakistanDate } from '../../lib/trip-search'
import type { Catalogue, Post, TripDate } from './data'

type Props = { back:()=>void; busy:boolean; local:boolean; catalogue:Catalogue }
export function PostEditor({post, back, busy, local, catalogue, save}: Props & {
  post?:Post; save:(row:Post)=>void
}) {
  const [preview, setPreview] = useState(false)
  const [form,setForm] = useState(post ?? {title:'',slug:'',description:'',body:'',seo_title:'',image:'',published_at:null})
  const [published, setPublished] = useState(Boolean(form.published_at))
  const edit = (key: keyof Post, value:string) => setForm({...form,[key]:value})
  function submit(e:FormEvent) {
    e.preventDefault()
    save({...form, image:form.image || null, published_at:published ? form.published_at || new Date().toISOString() : null})
  }
  return <>
    <div className="ka-actions">
      <button onClick={back}><ArrowLeft/> Posts</button>
      <button onClick={()=>setPreview(!preview)}>{preview ? <><Pencil/> Edit</> : <><Eye/> Preview</>}</button>
    </div>
    {preview ? <article className="ka-box ka-preview">
      <img alt="" src={form.image || '/media/karakoram-hero.webp'} />
      <h2>{form.title || 'Untitled post'}</h2>
      {form.body.trim().split(/\n\s*\n/).map(s=>s.trim()).map((p,i)=> i && p.startsWith('## ') ? <h3 key={i}>{p.slice(3)}</h3> : <p key={i}>{p}</p>)}
    </article> : <form className="ka-box ka-form" onSubmit={submit}>
      <label>Article title<input required minLength={4} maxLength={170} value={form.title} onChange={e=>edit('title',e.target.value)}/></label>
      <label>URL slug<input required maxLength={110} readOnly={!!post} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="my-trek" value={form.slug} onChange={e=>edit('slug',e.target.value)}/><small>/blogs/{form.slug}/</small></label>
      <label>Article text<textarea rows={10} required minLength={100} maxLength={100000} value={form.body} onChange={e=>edit('body',e.target.value)} />
        <small>At least 100 characters. Leave a blank line between paragraphs. Start a heading with ## and a space.</small>
      </label>
      <label>Cover photo<select value={form.image ?? ''} onChange={e=>edit('image',e.target.value)}>
        <option value="">Karakoram panorama</option>
        {form.image && !catalogue.some(c=>c.cover===form.image) && <option value={form.image}>Current photo</option>}
        {catalogue.filter(c=>c.cover).map(c=><option key={c.path} value={c.cover}>{c.title}</option>)}
      </select></label>
      <label>SEO title<input required minLength={50} maxLength={60} value={form.seo_title} onChange={e=>edit('seo_title',e.target.value)}/><small>{form.seo_title.length} of 50–60 characters</small></label>
      <label>Search description<textarea rows={3} required minLength={140} maxLength={160} value={form.description} onChange={e=>edit('description',e.target.value)}/><small>{form.description.length} of 140–160 characters</small></label>
      {!local && <label className="ka-check"><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)}/> Include in the next site build{post?.published_at && Date.parse(post.published_at)>Date.now() ? ' after '+post.published_at.slice(0,10) : ''}</label>}
      <button disabled={busy} className="ka-primary">{busy?'Saving…':published?'Save for publication':'Save draft'}</button>
    </form>}
  </>
}

export function DateEditor({row, back, busy, local, catalogue, save}:Props & {row?:TripDate; save:(date:TripDate)=>void}) {
  const today=pakistanDate()
  const [start,setStart]=useState(row?.start_date || '')
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    save({path:row?.path || String(data.get('path')), start_date:start, end_date:String(data.get('end')),
      seats:Number(data.get('seats')),usd:Number(data.get('usd')),verified_on:today,valid_through:String(data.get('expiry'))})
  }
  return <>
    <div className="ka-actions"><button onClick={back}><ArrowLeft/> Departures</button></div>
    <form className="ka-box ka-form" onSubmit={submit}>
      <label>Tour<select name="path" required disabled={!!row} defaultValue={row?.path || ''}>
        <option value="" disabled>Choose a tour</option>{catalogue.map(t=><option value={t.path} key={t.path}>{t.title}</option>)}
      </select></label>
      <div className="ka-pair">
        <label>Departure<input type="date" required name="start" readOnly={!!row} min={new Date(Date.parse(today)+86400000).toISOString().slice(0,10)} value={start} onChange={e=>setStart(e.target.value)}/></label>
        <label>Return<input type="date" required name="end" min={start || today} defaultValue={row?.end_date}/></label>
        <label>Price per person (USD)<input type="number" required name="usd" step="0.01" min="0.01" max="99999999.99" defaultValue={row?.usd}/></label>
        <label>Available seats<input type="number" required name="seats" min="0" max="1000" defaultValue={row?.seats}/></label>
      </div>
      <label>Availability valid through<input type="date" name="expiry" required min={today} max={start} defaultValue={row?.valid_through}/></label>
      {!local && <label className="ka-check"><input type="checkbox" required/> I have verified this date, price and availability for the next site build.</label>}
      <button className="ka-primary" disabled={busy}>{busy?'Saving…':'Save departure'}</button>
    </form>
  </>
}
