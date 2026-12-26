'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { isBookingPreview, submitTestBooking } from '../lib/booking-preview'

type Channel = 'none' | 'email' | 'booking' | 'preview'
// Production redirects slashless URLs. Both requests intentionally reject redirects.
const enquiryEndpoint = '/api/enquiry/'

export function useSubmitEnquiry() {
  const [channel, setChannel] = useState<Channel>('none')
  const [status, setStatus] = useState<'ready' | 'sending' | 'sent' | 'error' | 'limit'>('ready')
  const requestId = useRef('')

  useEffect(() => {
    if (isBookingPreview()) {
      setChannel('preview')
      return
    }
    const controller = new AbortController()
    fetch(enquiryEndpoint, { signal: controller.signal, cache: 'no-store', redirect: 'error' })
      .then(async response => response.ok && response.json())
      .then(info => {
        if (info?.configured) setChannel(info.bookings ? 'booking' : 'email')
      })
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
      if (channel === 'preview') {
        submitTestBooking(requestId.current, values)
        setStatus('sent')
        return
      }
      const response = await fetch(enquiryEndpoint, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(32000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(values), id:requestId.current }),
      })
      if (response.status === 429) return setStatus('limit')
      const info = response.ok && await response.json()
      setStatus(info.saved || info.sent ? 'sent' : 'error')
    } catch { setStatus('error') }
  }

  return { channel, status, send }
}
