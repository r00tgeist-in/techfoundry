import { createHmac, randomUUID } from 'node:crypto'
import { isIP } from 'node:net'
import { contactEmail } from '../server/contact-email.js'

// One atomic reservation across all instances, using Redis time for rolling windows.
const reserve = `
local clock = redis.call('TIME')
local now = clock[1] * 1000 + math.floor(clock[2] / 1000)
if redis.call('EXISTS', KEYS[5]) == 1 then return 1 end
for i = 1, 4 do
  local window = tonumber(ARGV[i * 2 - 1])
  redis.call('ZREMRANGEBYSCORE', KEYS[i], '-inf', now - window)
  if redis.call('ZCARD', KEYS[i]) >= tonumber(ARGV[i * 2]) then return 2 end
end
for i = 1, 4 do
  redis.call('ZADD', KEYS[i], now, ARGV[9])
  redis.call('PEXPIRE', KEYS[i], ARGV[i * 2 - 1])
end
redis.call('SET', KEYS[5], '1', 'PX', 86400000)
return 0
`

const topics = new Set(['Collaboration', 'Partnerships', 'Sponsorships', 'r00tgeist', 'General enquiry'])
const mailbox = /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i
const maxBytes = 8192
const productionOrigins = new Set(['https://techfoundry.in', 'https://www.techfoundry.in'])
const fields = ['name', 'user_email', 'topic', 'message', 'website', 'token']
const headerControls = /[\p{C}\p{Zl}\p{Zp}]/u

function reply(status, error, extra = {}) {
  return Response.json(error ? {error} : {ok:true}, {
    status, headers: {'Cache-Control':'no-store', ...extra}
  })
}

async function readBody(request) {
  if (!request.body || Number(request.headers.get('content-length')) > maxBytes) return null
  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', {fatal:true})
  let bytes = 0
  let body = ''
  try {
    for (;;) {
      const {done, value} = await reader.read()
      if (done) return JSON.parse(body + decoder.decode())
      bytes += value.byteLength
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => {})
        return null
      }
      body += decoder.decode(value, {stream:true})
    }
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

export function createContactHandler(env, http = fetch) {
  return async request => {
    if (request.method !== 'POST') return reply(405,'method',{Allow:'POST'})
    const { CONTACT_ORIGIN, TURNSTILE_SECRET_KEY, UPSTASH_REDIS_REST_URL,
      UPSTASH_REDIS_REST_TOKEN, CONTACT_HASH_SECRET, RESEND_API_KEY } = env
    const vercelProduction = env.VERCEL_ENV === 'production'
    if ((!vercelProduction && !CONTACT_ORIGIN) || !TURNSTILE_SECRET_KEY || !UPSTASH_REDIS_REST_URL ||
        !UPSTASH_REDIS_REST_TOKEN || !CONTACT_HASH_SECRET || CONTACT_HASH_SECRET.length < 32 || !RESEND_API_KEY) {
      return reply(503,'unavailable')
    }
    const origin = request.headers.get('origin')
    let configuredOrigin
    try {
      if (!vercelProduction) configuredOrigin = new URL(CONTACT_ORIGIN.trim()).origin
    } catch {
      return reply(503,'unavailable')
    }
    const production = vercelProduction || productionOrigins.has(configuredOrigin)
    if (!origin || !(production ? productionOrigins.has(origin) :
      origin !== 'null' && origin === configuredOrigin)) return reply(403,'origin')
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415,'format')
    const data = await readBody(request)
    if (!data || Object.keys(data).length !== fields.length ||
        !fields.every(key => Object.hasOwn(data,key) && typeof data[key] === 'string')) return reply(400,'invalid')
    if (data.website !== '') return reply(400,'invalid')
    const name = data.name.trim()
    const email = data.user_email.trim()
    const message = data.message.trim()
    if (!name || data.name.length > 90 || headerControls.test(data.name) ||
        data.user_email.length > 160 || headerControls.test(data.user_email) || !mailbox.test(email) ||
        email.indexOf('@') > 64 || !topics.has(data.topic) || !message || data.message.length > 1200 ||
        /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u.test(data.message) ||
        !data.token || data.token.length > 2048 || /\s|\p{C}/u.test(data.token)) return reply(400,'invalid')

    // Vercel overwrites this header at ingress. Never accept an IP from the JSON body.
    const forwarded = request.headers.get('x-forwarded-for') ?? ''
    const ipType = isIP(forwarded)
    if (!ipType) return reply(503,'unavailable')
    const ip = ipType === 6 ? new URL('http://[' + forwarded + ']').hostname : forwarded
    const post = (url, body, headers = {}) => http(url, {
      method:'POST', headers:{'Content-Type':'application/json', ...headers},
      body:JSON.stringify(body), signal:AbortSignal.timeout(4500), redirect:'error'
    })
    const hash = value => createHmac('sha256', CONTACT_HASH_SECRET).update(value).digest('hex')
    try {
      const result = await http('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method:'POST', redirect:'error', signal:AbortSignal.timeout(4500),
        body:new URLSearchParams({secret:TURNSTILE_SECRET_KEY, response:data.token, remoteip:forwarded})
      })
      if (!result.ok) return reply(503,'unavailable')
      const proof = await result.json()
      if (!proof || typeof proof.success !== 'boolean') return reply(503,'unavailable')
      const codes = proof['error-codes']
      if (['internal-error','invalid-input-secret','missing-input-secret','bad-request'].some(code => codes?.includes(code))) {
        return reply(503,'unavailable')
      }
      if (proof.success !== true || proof.hostname !== new URL(origin).hostname ||
          proof.action !== 'contact') return reply(403,'verification')

      const fingerprint = hash(JSON.stringify([email.toLowerCase(), data.topic,
        message.normalize('NFKC').replace(/\s+/gu,' ').toLowerCase()]))
      const keys = ['ip:' + hash(ip), 'email:' + hash(email.toLowerCase()),
        'hour', 'day', 'duplicate:' + fingerprint].map(key => '{tf-contact}:v1:' + key)
      const reservation = await post(UPSTASH_REDIS_REST_URL,
        ['EVAL',reserve,5,...keys,900000,3,3600000,1,3600000,10,86400000,30,randomUUID()],
        {Authorization:'Bearer ' + UPSTASH_REDIS_REST_TOKEN})
      if (!reservation.ok) return reply(503,'unavailable')
      const decision = await reservation.json()
      if (decision.error) return reply(503,'unavailable')
      if (decision.result === 1) return reply(409,'duplicate')
      if (decision.result === 2) return reply(429,'limited')
      if (decision.result !== 0) return reply(503,'unavailable')

      const delivery = await post('https://api.resend.com/emails', {
        from:'TechFoundry <notifications@techfoundry.in>',
        to:['team@techfoundry.in'],
        reply_to: email,
        subject:'TechFoundry contact form · ' + data.topic,
        html:contactEmail({ topic:data.topic, name, email, message }),
        text:['Enquiry: ' + data.topic,'Name: ' + name,'Email: ' + email,'',message].join('\n')
      }, {Authorization:'Bearer ' + RESEND_API_KEY, 'Idempotency-Key':'contact/' + fingerprint})
      return delivery.ok ? reply(200) : reply(503,'unavailable')
    } catch {
      return reply(503,'unavailable')
    }
  }
}

export default {fetch: createContactHandler(process.env)}
