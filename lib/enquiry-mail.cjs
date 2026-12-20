const nodemailer = require('nodemailer')

const origins = new Set(['https://www.k2trekkingandexpedition.com', 'https://k2trekkingandexpedition.com'])
const maxBytes = 16 * 1024

function prepare(data) {
  if (!data || typeof data !== 'object' || data.company) return null
  const fields = {}
  for (const [name, limit] of Object.entries({ name: 100, contact: 160, tour: 200, month: 60, group: 3, question: 1500 })) {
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
  return { text, ...(email ? {replyTo: { address: contact, name: '' }} : {}) }
}

function createHandler(env = process.env, createTransport = nodemailer.createTransport) {
  // Keep the Gmail destination server-side. Website visitors cannot supply a recipient.
  const user = env.K2_GMAIL_ADDRESS?.trim().toLowerCase()
  const pass = env.K2_GMAIL_APP_PASSWORD?.replace(/\s/g, '')
  const configured = Boolean(user && /^[a-z0-9.]+@gmail\.com$/.test(user) && /^[a-zA-Z0-9]{16}$/.test(pass || ''))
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
    if (req.method === 'GET') return reply(200, {configured})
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
    const message = prepare(data)
    if (!message || typeof data.id !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(data.id || '')) return reply(400, {sent:false})
    const now = Date.now()
    for (const [key, entry] of sent) if (now >= entry.until) sent.delete(key)
    for (const [key, entry] of attempts) if (now >= entry.until) attempts.delete(key)
    const ip = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown'
    const key = ip + '/' + data.id
    if (sent.has(key)) {
      const accepted = sent.get(key).accepted
      return reply(accepted ? 200 : 409, {sent:accepted})
    }
    const bucket = attempts.get(ip) || {count:0, until:now + 600_000}
    if (bucket.count >= 4 || attempts.size >= 500 || sent.size >= 100) return reply(429, {sent:false})
    bucket.count++
    attempts.set(ip, bucket)
    const record = {accepted:false, until:now + 600_000}
    sent.set(key, record)
    try {
      transport ||= createTransport({
        host:'smtp.gmail.com', port:465, secure:true, auth:{user, pass}, tls:{minVersion:'TLSv1.2', rejectUnauthorized:true},
        connectionTimeout:6000, greetingTimeout:5000, socketTimeout:10000,
        disableFileAccess:true, disableUrlAccess:true,
      })
      const result = await transport.sendMail({
        from: {name:'K2 Trekking & Expedition', address:user},
        to:user, subject:'New trip enquiry from the website',
        messageId:'<'+data.id+'@k2trekkingandexpedition.com>',
        ...message,
      })
      record.accepted = result.accepted?.includes(user) === true
    } catch {
      // Never log credentials or visitor details, or return SMTP errors to a browser.
    }
    if (!record.accepted) sent.delete(key)
    return reply(record.accepted ? 200 : 502, {sent:record.accepted})
  }
}

module.exports = {createHandler}
