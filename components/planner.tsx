'use client'

import { useState, type FormEvent } from 'react'
import { email, waMessage } from '../lib/contact'

export function TripPlanner({ id = 'plan', tours, months, selected = '', expanded = false }: {
  id?: string; tours: string[]; months: string[]; selected?: string; expanded?: boolean
}) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = new FormData(event.currentTarget)
    if (!String(input.get('name') ?? '').trim() || !String(input.get('contact') ?? '').trim()) {
      setDraft('')
      setError('Enter your name and an email address or WhatsApp number.')
      return
    }
    const detail = [
      ['Name', input.get('name')],
      ['Email or WhatsApp', input.get('contact')],
      ['Preferred month', input.get('month')],
      ['Tour', input.get('tour')],
      ['Group size', input.get('group')],
      ['Questions', input.get('question')],
    ].filter(([, value]) => String(value ?? '').trim())
      .map(([label, value]) => `${label}: ${String(value).trim()}`)
    const message = ['Hello K2 Trekking & Expedition, I would like to plan a trip.', '', ...detail].join('\n')
    setError('')
    setDraft(message)
  }

  return (
    <section className="planner" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Plan your trek</h2>
      <form onSubmit={submit}>
        <label>Name<input name="name" autoComplete="name" placeholder="Your name" maxLength={100} required /></label>
        <label>Email or WhatsApp<input name="contact" placeholder="Your email or number" maxLength={160} required /></label>
        <div className="form-pair">
          <label>Preferred month<select name="month" defaultValue="">
            <option value="">Select a month</option>
            {months.map(month => <option key={month}>{month}</option>)}
          </select></label>
          <label>Tour<select name="tour" defaultValue={selected} required>
            <option value="" disabled>Choose a tour</option>
            {tours.map(tour => <option key={tour} value={tour}>{tour}</option>)}
            <option>Custom trip</option>
          </select></label>
        </div>
        {expanded && <>
          <label>Group size<input name="group" type="number" min="1" max="100" placeholder="Number of travellers" /></label>
          <label>Additional questions<textarea name="question" rows={3} maxLength={1500} placeholder="Tell us about your plans" /></label>
        </>}
        <button className="button button-dark" type="submit">Plan My Trek <span aria-hidden="true">↗</span></button>
        <p className="form-hint">Prepare an enquiry to send by WhatsApp or email.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {draft && <div className="form-status" role="status">
          <p>Your enquiry is ready.</p>
          <div className="button-row">
            <a href={waMessage(draft)} target="_blank" rel="noreferrer">Continue in WhatsApp</a>
            <a href={`mailto:${email}?subject=Trip%20enquiry&body=${encodeURIComponent(draft)}`}>Send by email</a>
          </div>
        </div>}
      </form>
    </section>
  )
}
