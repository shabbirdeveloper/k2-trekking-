'use client'

import { useState } from 'react'
import { email, waMessage } from '../lib/contact'
import { useSubmitEnquiry } from './submit-enquiry'

export function EnquiryActions({ draft }: { draft: string }) {
  const { channel, status, send } = useSubmitEnquiry()
  const [copied, setCopied] = useState(false)
  const [manualCopy, setManualCopy] = useState(false)
  const preview = channel === 'preview'

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopied(true)
    } catch { setManualCopy(true) }
  }

  return <>
    <div aria-live="polite">
      {status === 'sent' && <p>{preview ?
        <>Test booking saved in this browser. <a href="/admin/"><u>View in admin</u></a></> :
        'Booking request received. Our team still needs to confirm your dates.'}</p>}
      {status === 'error' && <p>We couldn’t confirm sending. Check before retrying, or use your email app or WhatsApp.</p>}
      {status === 'limit' && <p>Please wait 10 minutes before retrying, or contact us on WhatsApp.</p>}
    </div>
    {status !== 'sent' && <>
      <p className="email-recipient">{preview ? 'Local preview only. Use sample details. Test bookings stay in this browser and no email is sent.' :
        channel === 'booking' ? 'Submit your trip and contact details to our Skardu team for follow-up.' :
        channel === 'email' ? 'Send your enquiry directly to our team, or use your own email app.' : `Email your enquiry to ${email}`}</p>
      <div className="button-row">
        {channel !== 'none' && <button type="button" onClick={send} disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : preview ? 'Save test booking' : channel === 'booking' ? 'Submit booking request' : 'Send by email'}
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
