const nodemailer = require('nodemailer')

const origins = new Set(['https://www.k2trekkingandexpedition.com', 'https://k2trekkingandexpedition.com'])
const maxBytes = 16 * 1024

function prepare(data) {
  if (!data || typeof data !== 'object' || data.company) return null
  const fields = {}
  for (const [name, limit] of Object.entries({ name: 100, contact: 160, tour: 200, month: 40, group: 3, question: 1500 })) {
    const value = data[name] ?? ''
    if (typeof value !== 'string' || value.length > limit || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) return null
    if (name !== 'question' && /[\r\n]/.test(value)) return null
    fields[name] = value.trim()
  }
  const {name, contact, tour, month, group, question} = fields
  if (!name || !tour || (group && !/^(?:[1-9]\d?|100)$/.test(group))) return null
  const email = /^[a-z0-9._%+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(contact)
  if (!email && !(/^\+?[\d ().-]+$/.test(contact) && /^\d{7,15}$/.test(contact.replace(/\D/g,'')))) return null
  const text = [
    'Trip enquiry from the K2 website',
    'Name: ' + name,
    'Email or WhatsApp: ' + contact,
    'Tour: ' + tour,
    month && 'Preferred month: ' + month,
    group && 'Group size: ' + group,
    question && 'Questions:\n' + question,
  ].filter(Boolean).join('\n')
  return {
    booking: {
      id: data.id, name, contact, tour, preferred_month: month || null,
      group_size: group ? Number(group) : null, question: question || null,
    },
    message: { text, ...(email ? {replyTo: { address: contact, name: '' }} : {}) },
  }
}

function setting(env, key) {
  let value = env[key]?.trim() || ''
  if (value.startsWith(key + '=')) value = value.slice(key.length + 1).trim()
  return value.replace(/^(['"])(.*)\1$/, '$2').trim()
}

function createHandler(env = process.env, createTransport = nodemailer.createTransport, request = fetch) {
  // Keep the Gmail destination server-side. Website visitors cannot supply a recipient.
  // Select credentials as a pair so one account never uses another one's password.
  const legacy = env.K2_GMAIL_ADDRESS?.trim() || env.K2_GMAIL_APP_PASSWORD?.trim()
  const user = setting(env, legacy ? 'K2_GMAIL_ADDRESS' : 'GMAIL_USER').toLowerCase()
  const pass = setting(env, legacy ? 'K2_GMAIL_APP_PASSWORD' : 'GMAIL_APP_PASSWORD').replace(/\s/g, '')
  const recipient = env.MAIL_TO?.trim() ? setting(env, 'MAIL_TO').toLowerCase() : user
  const gmail = /^[a-z0-9.]+@gmail\.com$/
  const mailEnabled = gmail.test(user) && gmail.test(recipient) && /^[a-zA-Z0-9]{16}$/.test(pass)
  if (!mailEnabled && (user || pass || recipient)) {
    if (!gmail.test(user)) console.warn('Gmail sender is missing or invalid.')
    if (!gmail.test(recipient)) console.warn('Gmail destination is missing or invalid.')
    if (!/^[a-zA-Z0-9]{16}$/.test(pass)) console.warn('Gmail app password is missing or invalid.')
  }
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
  const apikey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  const bookings = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url || '') && apikey?.startsWith('sb_publishable_')
  const configured = Boolean(bookings || mailEnabled)
  // Best-effort per-instance throttling. Also set an edge limit on POST /api/enquiry.
  const attempts = new Map()
  const sent = new Map()
  let transport
  return async (req, res) => {
    const reply = (code, data) => {
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Content-Type', 'application/json')
      res.statusCode = code
      res.end(JSON.stringify(data))
    }
    if (req.method === 'GET') return reply(200, bookings ? {configured, bookings:true, mailConfigured:mailEnabled} : {configured})
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST')
      return reply(405, {sent:false})
    }
    if (!origins.has(req.headers.origin)) return reply(403, {sent:false})
    if (!configured) return reply(503, {sent:false})
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return reply(415, {sent:false})
    if (Number(req.headers['content-length']) > maxBytes) return reply(413, {sent:false})
    let data
    try {
      data = req.body
      if (data === undefined) {
        const chunks = []
        let size = 0
        for await (const chunk of req) {
          size += chunk.length
          if (size > maxBytes) return reply(413, {sent:false})
          chunks.push(chunk)
        }
        data = Buffer.concat(chunks)
      }
      if (Buffer.isBuffer(data)) data = data.toString('utf8')
      if (typeof data === 'string') data = JSON.parse(data)
    } catch { return reply(400, {sent:false}) }
    const submission = prepare(data)
    if (!submission || typeof data.id !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(data.id || '')) return reply(400, {sent:false})
    const now = Date.now()
    for (const [key, entry] of sent) if (now >= entry.until) sent.delete(key)
    for (const [key, entry] of attempts) if (now >= entry.until) attempts.delete(key)
    const ip = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown'
    const key = ip + '/' + data.id
    if (sent.has(key)) {
      const outcome = sent.get(key).outcome
      return outcome ? reply(200, outcome) : reply(409, {sent:false})
    }
    const bucket = attempts.get(ip) || {count:0, until:now + 600_000}
    if (bucket.count >= 4 || attempts.size >= 500 || sent.size >= 100) return reply(429, {sent:false})
    bucket.count++
    attempts.set(ip, bucket)
    const record = {outcome:null, until:now + 600_000}
    sent.set(key, record)
    const complete = (outcome) => {
      record.outcome = outcome
      return reply(200, outcome)
    }
    const failed = () => {
      sent.delete(key)
      return reply(502, {sent:false})
    }

    // Store first. Only the request that inserted the row should notify Gmail.
    if (bookings) {
      try {
        const result = await request(url + '/rest/v1/k2_enquiries', {
          method:'POST', redirect:'error', signal:AbortSignal.timeout(7000),
          headers:{ apikey, 'Content-Type':'application/json', Prefer:'return=minimal' },
          body:JSON.stringify(submission.booking),
        })
        if (result.status === 409 && (await result.json()).code === '23505') {
          return complete({saved:true})
        }
        if (!result.ok) return failed()
      } catch { return failed() }
      if (!mailEnabled) return complete({saved:true})
    }
    let accepted = false
    try {
      transport ||= createTransport({
        host:'smtp.gmail.com', port:465, secure:true, auth:{user, pass}, tls:{minVersion:'TLSv1.2', rejectUnauthorized:true},
        connectionTimeout:6000, greetingTimeout:5000, socketTimeout:10000,
        disableFileAccess:true, disableUrlAccess:true,
      })
      const result = await transport.sendMail({
        from: {name:'K2 Trekking & Expedition', address:user},
        to:recipient, subject:'New trip enquiry from the website',
        messageId:'<'+data.id+'@k2trekkingandexpedition.com>',
        ...submission.message,
      })
      accepted = result.accepted?.includes(recipient) === true
    } catch (error) {
      // Never log credentials, raw errors or visitor details.
      if (error?.code === 'EAUTH') console.warn('Gmail rejected the sender credentials.')
      if (error?.code === 'ETIMEDOUT') console.warn('Gmail connection timed out.')
    }
    if (bookings) {
      if (!accepted) console.warn('Booking saved but the Gmail notification failed.')
      return complete({saved:true, sent:accepted})
    }
    return accepted ? complete({sent:true}) : failed()
  }
}

module.exports = {createHandler}
