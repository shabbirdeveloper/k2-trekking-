import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import mail from '../lib/enquiry-mail.cjs'

const origin = 'https://www.k2trekkingandexpedition.com'
const inbox = 'mailbox.test@gmail.com'
const env = { K2_GMAIL_ADDRESS:inbox, K2_GMAIL_APP_PASSWORD:'fake pass word test' }
const example = () => ({ id: randomUUID(), name: 'Test', contact:'customer@example.org', tour:'K2', question:'Trip dates?' })
async function request(handler, body, method='POST', source=origin) {
  const response = { setHeader() {}, end(json) { this.body = JSON.parse(json) } }
  await handler({ method, body, headers: { origin:source, 'content-type':'application/json' } }, response)
  return [response.statusCode, response.body]
}

test('missing Gmail settings leave direct sending disabled', async () => {
  const handler = mail.createHandler({})
  assert.deepEqual(await request(handler, null, 'GET'), [200,{configured:false}])
  assert.equal((await request(handler, example()))[0],503)
})
test('limits recipient and reply-to, requires TLS and avoids duplicate sends', async () => {
  const messages=[]
  const handler=mail.createHandler(env, options=>{
    assert.equal(options.host,'smtp.gmail.com')
    assert(options.secure && options.tls.rejectUnauthorized)
    return {sendMail:async msg=>{messages.push(msg);return {accepted:[inbox]}}}
  })
  const data={...example(), to:'other@example.org', from:'other@example.org'}
  assert.deepEqual(await request(handler,null,'GET'),[200,{configured:true}])
  assert.equal(messages.length,0)
  for(let i=0;i<2;i++)assert.deepEqual(await request(handler,data),[200,{sent:true}])
  assert.equal(messages.length,1)
  assert.equal(messages[0].to,inbox)
  assert.equal(messages[0].from.address,inbox)
  assert.equal(messages[0].replyTo.address,data.contact)
  assert(messages[0].text.includes(data.question))
  await request(handler,{...example(),contact:'+923000000000'})
  assert.equal(messages[1].replyTo,undefined)
})
test('rejects cross-site traffic, spam and malformed submissions',async()=>{
  const handler=mail.createHandler(env,()=>{throw Error('no transport expected')})
  assert.equal((await request(handler,example(),'POST','https://other.example'))[0],403)
  for(const bad of [{company:'bot'},{contact:'x@y.com\r\nBcc: x@y.com'},{tour:''},{name:'  '},{group:'101'},{question:'x'.repeat(1501)},{id:'bad'}]){
    assert.equal((await request(handler,{...example(),...bad}))[0],400)
  }
})

test('branded enquiries escape guest input, preserve line breaks and link to saved bookings',async()=>{
  const messages = []
  const handler = mail.createHandler({...bookingEnv,...env},()=>({
    sendMail:async msg=>{messages.push(msg);return {accepted:[inbox]}}
  }),async()=>new Response(null,{status:201}))
  const data = {...example(), name:'Alice & <Bob>', tour:'K2 & Baltoro', group:'1', month:'July',
    contact:'traveller+trek@example.org',question:'First line\r\n<img src=x onerror="bad">'}
  await request(handler,data)
  const {html,text,subject} = messages[0]
  assert.ok(subject.includes('K2 & Baltoro'))
  assert.ok(subject.includes(data.id.slice(0,8).toUpperCase()))
  assert.ok(html.includes('Alice &amp; &lt;Bob&gt;'))
  assert.ok(html.includes('K2 &amp; Baltoro'))
  assert.ok(html.includes('First line<br>&lt;img'))
  assert.ok(!html.includes('<img src=x'))
  assert.ok(html.includes('1 traveller<'))
  assert.ok(html.includes('July'))
  assert.ok(html.includes('mailto:traveller%2Btrek@example.org'))
  assert.ok(html.includes(origin+'/admin/'))
  assert.ok(text.includes(data.question))
  assert.ok(text.includes(data.contact))
})

test('WhatsApp links require an international number and empty details stay hidden',async()=>{
  const messages = []
  const handler=mail.createHandler(env,()=>({
    sendMail:async msg=>{messages.push(msg);return {accepted:[inbox]}}
  }))
  for (const contact of ['+44 7700 900123','00447700900123','07700 900123']) {
    await request(handler,{...example(),contact,question:''})
  }
  for(const [index,{html,text}] of messages.entries()){
    assert.equal(html.includes('https://wa.me/447700900123'),index<2)
    assert.equal(text.includes('https://wa.me/447700900123'),index<2)
    assert.doesNotMatch(html,/mailto:|Open dashboard|Trip month|Group size|Traveller’s message/)
  }
  assert.equal(messages.length,3)
})
test('does not claim delivery on SMTP errors and throttles repeated attempts',async()=>{
  let count=0
  const handler=mail.createHandler(env,()=>({sendMail:async()=>{count++;throw Error('mail unavailable')}}))
  const data=example()
  for(let i=0;i<4;i++)assert.deepEqual(await request(handler,data),[502,{sent:false}])
  assert.equal((await request(handler,data))[0],429)
  assert.equal(count,4)
})

const bookingEnv = {
  NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co',
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_example',
}

const productionMail = { GMAIL_USER:' Sender.Test@Gmail.com ', GMAIL_APP_PASSWORD:'fake pass word test', MAIL_TO:inbox }
test('Vercel Gmail settings notify only the configured inbox after a booking is saved', async () => {
  const calls = []
  let auth, message
  const handler = mail.createHandler({...bookingEnv,...productionMail}, options => {
    auth = options.auth
    return {sendMail:async msg => {
      calls.push('notify')
      message = msg
      return {accepted:[inbox]}
    }}
  }, async () => {
    calls.push('save')
    return new Response(null,{status:201})
  })
  const data = {...example(), to:'other@example.org', bcc:'other@example.org', MAIL_TO:'other@example.org'}
  assert.deepEqual(await request(handler,data),[200,{saved:true,sent:true}])
  assert.deepEqual(calls,['save','notify'])
  assert.deepEqual(auth,{user:'sender.test@gmail.com',pass:'fakepasswordtest'})
  assert.equal(message.from.address,auth.user)
  assert.equal(message.to,inbox)
  assert.equal(message.bcc,undefined)
  assert.equal(message.replyTo.address,data.contact)
})

test('accepts quoted settings and distinguishes missing email settings from working bookings',async()=>{
  const settings = {...bookingEnv, ...productionMail, MAIL_TO:'MAIL_TO="' + inbox + '"', GMAIL_APP_PASSWORD:"'fake pass word test'"}
  for(const enabled of [true,false]){
    const handler = mail.createHandler(enabled ? settings : bookingEnv)
    assert.deepEqual(await request(handler,null,'GET'),[200,{configured:true,bookings:true,mailConfigured:enabled}])
  }
})

test('does not mix credential pairs or deliver to multiple recipients',async()=>{
  for(const overrides of [{K2_GMAIL_ADDRESS:inbox},{MAIL_TO:inbox+',other@gmail.com'},{MAIL_TO:inbox+'\r\nBcc: other@gmail.com'}]){
    const handler = mail.createHandler({...productionMail,...overrides})
    assert.deepEqual(await request(handler,null,'GET'),[200,{configured:false}])
  }
})

test('acceptance must match the selected inbox, defaulting to the sender', async () => {
  for (const destination of ['',inbox]) {
    const handler = mail.createHandler({...bookingEnv,...productionMail,MAIL_TO:destination},
      () => ({sendMail:async()=>({accepted:['sender.test@gmail.com']})}),
      async () => new Response(null,{status:201}))
    assert.deepEqual(await request(handler,example()),[200,{saved:true,sent:!destination}])
  }
})

test('website submission creates one admin booking before Gmail delivery, without client-controlled status', async () => {
  const calls = []
  const data = {...example(), group:'4', month:'July', status:'Confirmed', created_at:'2026-01-01'}
  const handler = mail.createHandler({...env,...bookingEnv}, () => ({
    sendMail:async msg => {
      calls.push('mail')
      assert.equal(msg.booking,undefined)
      return {accepted:[inbox]}
    }
  }), async (url,init) => {
    calls.push('save')
    assert.equal(url,'https://example.supabase.co/rest/v1/k2_enquiries')
    assert.equal(init.headers.apikey,bookingEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
    assert.deepEqual(JSON.parse(init.body),{
      id:data.id,name:data.name,contact:data.contact,tour:data.tour,
      group_size:4,preferred_month:'July',question:data.question,
    })
    return new Response(null,{status:201})
  })
  assert.deepEqual(await request(handler,null,'GET'),[200,{configured:true,bookings:true,mailConfigured:true}])
  for (let i=0;i<2;i++) assert.deepEqual(await request(handler,data),[200,{saved:true,sent:true}])
  assert.deepEqual(calls,['save','mail'])
})

test('bookings work without Gmail and retain records when notifications fail',async()=>{
  const store = async () => new Response(null,{status:201})
  const noMail = mail.createHandler(bookingEnv, undefined,store)
  assert.deepEqual(await request(noMail,example()),[200,{saved:true}])
  const brokenMail = mail.createHandler({...bookingEnv,...env},()=>({sendMail:async()=>{throw Error()}}),store)
  assert.deepEqual(await request(brokenMail,example()),[200,{saved:true,sent:false}])
})

test('retries after a database failure and suppresses duplicate notifications across instances',async()=>{
  let inserts=0, notifications=0
  const data=example()
  const handler=mail.createHandler({...env,...bookingEnv},()=>{notifications++},async()=>{
    inserts++
    if(inserts===1) return new Response(null,{status:503})
    return Response.json({code:'23505'},{status:409})
  })
  assert.equal((await request(handler,{...data,company:'spam'}))[0],400)
  assert.equal((await request(handler,{...data,month:'X'.repeat(41)}))[0],400)
  assert.deepEqual(await request(handler,data),[502,{sent:false}])
  assert.deepEqual(await request(handler,data),[200,{saved:true}])
  assert.equal(inserts,2)
  assert.equal(notifications,0)
})
