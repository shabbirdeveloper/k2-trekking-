'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { email, waMessage } from '../lib/contact'

export function EnquiryActions({ draft }: { draft: string }) {
  const [available, setAvailable] = useState(false)
  const [status, setStatus] = useState<'ready' | 'sending' | 'sent' | 'error' | 'limit'>('ready')
  const [copied, setCopied] = useState(false)
  const [manualCopy, setManualCopy] = useState(false)
  const requestId = useRef('')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/enquiry', { signal: controller.signal, cache: 'no-store', redirect: 'error' })
      .then(async response => response.ok && (await response.json()).configured === true)
      .then(enabled => setAvailable(enabled))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  async function send(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form
    if (!form || !form.reportValidity() || status === 'sending' || status === 'sent') return
    const values = new FormData(form)
    setStatus('sending')
    try {
      requestId.current ||= crypto.randomUUID()
      const response = await fetch('/api/enquiry', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(25000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(values), id: requestId.current }),
      })
      if (response.status === 429) return setStatus('limit')
      setStatus(response.ok && (await response.json()).sent === true ? 'sent' : 'error')
    } catch { setStatus('error') }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopied(true)
    } catch { setManualCopy(true) }
  }

  return <>
    <div aria-live="polite">
      {status === 'sent' && <p>Your enquiry was accepted for email delivery. Your trip dates still need confirmation.</p>}
      {status === 'error' && <p>We couldn’t confirm sending. Check before retrying, or use your email app or WhatsApp.</p>}
      {status === 'limit' && <p>Please wait 10 minutes before retrying, or contact us on WhatsApp.</p>}
    </div>
    {status !== 'sent' && <>
      <p className="email-recipient">{available ? 'Send your enquiry directly to our team, or use your own email app.' : `Email your enquiry to ${email}`}</p>
      <div className="button-row">
        {available && <button type="button" onClick={send} disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send by email'}
        </button>}
        {status !== 'sending' && <>
          <button type="button" onClick={() => window.location.assign(`mailto:${email}?subject=Trip%20enquiry&body=${encodeURIComponent(draft)}`)}>
            Open email app
          </button>
          <button type="button" onClick={copy}>{copied ? 'Enquiry copied' : 'Copy enquiry'}</button>
          <button type="button" onClick={() => window.open(waMessage(draft), '_blank', 'noopener,noreferrer')}>
            Continue in WhatsApp
          </button>
        </>}
      </div>
      {manualCopy && <label>Copy this enquiry into your email<textarea readOnly value={draft} rows={7} onFocus={e => e.target.select()} /></label>}
    </>}
  </>
}
