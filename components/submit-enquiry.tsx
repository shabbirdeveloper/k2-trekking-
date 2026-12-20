'use client'

import { useRef, useState, type MouseEvent } from 'react'

const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
const apikey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

export function SubmitEnquiry() {
  const [status, setStatus] = useState<'ready' | 'pending' | 'done' | 'failed'>('ready')
  const requestId = useRef('')
  if (!base || !apikey?.startsWith('sb_publishable_')) return null

  async function send(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form
    if (!form || !form.reportValidity() || status === 'pending' || status === 'done') return
    const values = new FormData(form)
    const read = (key: string) => String(values.get(key) ?? '').trim()
    setStatus('pending')
    try {
      requestId.current ||= crypto.randomUUID()
      const result = await fetch(base + '/rest/v1/k2_enquiries', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
        headers: { apikey: apikey!, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({
          id: requestId.current, name: read('name'), contact: read('contact'), tour: read('tour'),
          preferred_month: read('month') || null, group_size: Number(read('group')) || null, question: read('question') || null,
        }),
      })
      setStatus(result.ok ? 'done' : 'failed')
    } catch {
      setStatus('failed')
    }
  }
  return <div className="online-enquiry">
    {status !== 'done' && <>
      <p>Submit directly to save your contact details and trip request with our Skardu team for follow-up.</p>
      <button type="button" disabled={status === 'pending'} onClick={send}>
        {status === 'pending' ? 'Submitting…' : 'Submit enquiry online'}
      </button>
    </>}
    <p aria-live="polite">
      {status === 'done' && 'Enquiry received. Your trip dates still need confirmation.'}
      {status === 'failed' && 'We could not confirm receipt. Please try again or use WhatsApp or email.'}
    </p>
  </div>
}
