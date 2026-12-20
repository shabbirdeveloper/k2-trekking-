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
test('does not claim delivery on SMTP errors and throttles repeated attempts',async()=>{
  let count=0
  const handler=mail.createHandler(env,()=>({sendMail:async()=>{count++;throw Error('mail unavailable')}}))
  const data=example()
  for(let i=0;i<4;i++)assert.deepEqual(await request(handler,data),[502,{sent:false}])
  assert.equal((await request(handler,data))[0],429)
  assert.equal(count,4)
})
