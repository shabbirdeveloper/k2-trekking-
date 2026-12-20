'use client'

import { useState, type FormEvent } from 'react'
import { SubmitEnquiry } from './submit-enquiry'
import { email, waMessage } from '../lib/contact'

type FieldError = { field: 'name' | 'contact'; message: string }

function validContact(contact: string) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const phonePattern = /^\+?[\d\s().-]+$/
  const digits = contact.replace(/\D/g, '').length
  return emailPattern.test(contact) || (phonePattern.test(contact) && digits >= 7 && digits <= 15)
}

function revealDraft(panel: HTMLDivElement | null) {
  panel?.scrollIntoView({ block: 'nearest' })
}

export function TripPlanner({ id = 'plan', tours, months, selected = '', expanded = false }: {
  id?: string; tours: string[]; months: string[]; selected?: string; expanded?: boolean
}) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<FieldError | null>(null)
  const errorId = `${id}-error`

  function clearFeedback() {
    setDraft('')
    setError(null)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const input = new FormData(form)
    const name = String(input.get('name') ?? '').trim()
    const contact = String(input.get('contact') ?? '').trim()
    let invalid: FieldError | null = null
    if (!name) invalid = { field: 'name', message: 'Enter your name.' }
    else if (!validContact(contact)) invalid = { field: 'contact', message: 'Enter a valid email address or WhatsApp number.' }
    if (invalid) {
      setDraft('')
      setError(invalid)
      form.querySelector<HTMLInputElement>(`[name="${invalid.field}"]`)?.focus()
      return
    }
    const detail = [
      ['Name', name],
      ['Email or WhatsApp', contact],
      ['Preferred month', input.get('month')],
      ['Tour', input.get('tour')],
      ['Group size', input.get('group')],
      ['Questions', input.get('question')],
    ].filter(([, value]) => String(value ?? '').trim())
      .map(([label, value]) => `${label}: ${String(value).trim()}`)
    const message = ['Hello K2 Trekking & Expedition, I would like to plan a trip.', '', ...detail].join('\n')
    setError(null)
    setDraft(message)
  }

  const monthField = (
    <label>Preferred month<select name="month" defaultValue="">
      <option value="">Select a month</option>
      {months.map(month => <option key={month}>{month}</option>)}
    </select></label>
  )
  const tourField = (
    <label>Tour<select name="tour" defaultValue={selected} required>
      <option value="" disabled>Choose a tour</option>
      {tours.map(tour => <option key={tour} value={tour}>{tour}</option>)}
      <option>Custom trip</option>
    </select></label>
  )

  return (
    <section className="planner" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Plan your trek</h2>
      <form onSubmit={submit} onChange={clearFeedback}>
        <div className="form-pair">
          <label>Name<input name="name" autoComplete="name" placeholder="Your name" maxLength={100} required
            aria-invalid={error?.field === 'name' || undefined} aria-describedby={error?.field === 'name' ? errorId : undefined} /></label>
          <label>Email or WhatsApp<input name="contact" placeholder="Your email or number" maxLength={160} required
            aria-invalid={error?.field === 'contact' || undefined} aria-describedby={error?.field === 'contact' ? errorId : undefined} /></label>
          {error && <p className="form-error" id={errorId} role="alert">{error.message}</p>}
        </div>
        {expanded ? <>
          {tourField}
          <div className="form-pair">
            {monthField}
            <label>Group size<input name="group" type="number" min="1" max="100" placeholder="e.g. 4 travellers" /></label>
          </div>
          <label>Additional questions<textarea name="question" rows={3} maxLength={1500} placeholder="Tell us about your plans" /></label>
        </> : <div className="form-pair">{monthField}{tourField}</div>}
        <button className="button button-dark" type="submit">Plan My Trek <span aria-hidden="true">↗</span></button>
        <p className="form-hint"><a href="/booking-policy/" target="_blank" rel="noopener noreferrer"><u>Booking, payment and refund policy</u> (opens in a new tab)</a></p>
        {!draft && !error && <p className="form-hint">Prepare an enquiry to send by WhatsApp or email.</p>}
        {draft && <div className="form-status" role="status" ref={revealDraft}>
          <p>Your enquiry is ready.</p>
          <SubmitEnquiry />
          <div className="button-row">
            {/* Build private draft URLs only on demand, outside analytics' link tracking. */}
            <button type="button" onClick={() => window.open(waMessage(draft), '_blank', 'noopener,noreferrer')}>
              Continue in WhatsApp
            </button>
            <button type="button" onClick={() => window.location.assign(`mailto:${email}?subject=Trip%20enquiry&body=${encodeURIComponent(draft)}`)}>
              Send by email
            </button>
          </div>
        </div>}
      </form>
    </section>
  )
}
