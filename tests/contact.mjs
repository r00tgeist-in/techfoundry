import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createContactHandler } from '../api/contact.js'

const env = {
  CONTACT_ORIGIN: 'https://techfoundry.in',
  TURNSTILE_SECRET_KEY: 'mock-secret',
  UPSTASH_REDIS_REST_URL: 'https://redis.example',
  UPSTASH_REDIS_REST_TOKEN: 'mock-redis-token',
  CONTACT_HASH_SECRET: 'test-only-secret-for-hashing-contact-identity',
  RESEND_API_KEY: 'mock-mail-key'
}
const good = {
  name: 'A visitor', user_email: 'visitor@example.com', topic: 'Collaboration',
  message: 'A legitimate enquiry.\nSecond line.', website: '', token: 'valid'
}

function fixture(options = {}) {
  const calls = { captcha: 0, redis: 0, mail: [] }
  const used = new Set()
  const events = new Map()
  const duplicates = new Map()
  let now = 86400000
  const mock = async (url, request) => {
    if (url.endsWith('/siteverify')) {
      assert.ok(request.body instanceof URLSearchParams)
      const body = Object.fromEntries(request.body)
      calls.captcha++
      assert.equal(body.secret, env.TURNSTILE_SECRET_KEY)
      if (options.captchaDown) throw Error('offline')
      if (options.captchaResponse) return Response.json(options.captchaResponse)
      const success = body.response.startsWith('valid') && !used.has(body.response)
      used.add(body.response)
      return Response.json({ success, hostname: 'techfoundry.in', action: 'contact' })
    }
    const body = JSON.parse(request.body)
    if (url === env.UPSTASH_REDIS_REST_URL) {
      calls.redis++
      if (options.redisDown) return Response.json({ error: 'unavailable' }, { status: 503 })
      if (options.redisResponse) return Response.json(options.redisResponse)
      const [command, script, keyCount, ...args] = body
      assert.equal(command, 'EVAL')
      assert.equal(keyCount, 5)
      assert.match(script, /redis.call\('TIME'\)/)
      assert.match(script, /ZREMRANGEBYSCORE/)
      const keys = args.slice(0, 5)
      const limits = args.slice(5, 13)
      assert.deepEqual(limits, [900000, 3, 3600000, 1, 3600000, 10, 86400000, 30])
      assert.ok(keys.every(key => key.startsWith('{tf-contact}:v1:')))
      if (duplicates.get(keys[4]) > now) return Response.json({ result: 1 })
      const within = keys.slice(0, 4).map((key, i) =>
        (events.get(key) ?? []).filter(time => time > now - limits[i * 2]))
      if (within.some((entries, i) => entries.length >= limits[i * 2 + 1])) return Response.json({ result: 2 })
      within.forEach((entries, i) => events.set(keys[i], [...entries, now]))
      duplicates.set(keys[4], now + 86400000)
      return Response.json({ result: 0 })
    }
    assert.equal(url, 'https://api.resend.com/emails')
    assert.equal(request.headers.Authorization, 'Bearer ' + env.RESEND_API_KEY)
    assert.match(request.headers['Idempotency-Key'], /^contact\/[0-9a-f]{64}$/)
    calls.mail.push(body)
    return Response.json({ id: 'mock' }, { status: options.mailDown ? 503 : 200 })
  }
  const handler = createContactHandler({ ...env, ...options.env }, mock)
  const send = (overrides = {}, ip = '192.0.2.10', headers = {}) =>
    handler(new Request(env.CONTACT_ORIGIN + '/api/contact', {
      method: 'POST', headers: {
        origin: env.CONTACT_ORIGIN, 'content-type': 'application/json',
        'x-forwarded-for': ip, ...headers
      }, body: JSON.stringify({ ...good, ...overrides })
    })).then(response => response.status)
  return { send, handler, calls, advance: ms => { now += ms } }
}

test('both production hosts work with proofs issued for the submitting host', async () => {
  const origin = 'https://www.techfoundry.in'
  const request = (host = origin) => new Request(host + '/api/contact', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.10' },
    body: JSON.stringify(good)
  })
  const { handler } = fixture({ captchaResponse: { success: true, hostname: 'www.techfoundry.in', action: 'contact' } })
  assert.equal((await handler(request())).status, 200)
  const production = fixture({
    env: { VERCEL_ENV: 'production', CONTACT_ORIGIN: 'stale value' },
    captchaResponse: { success: true, hostname: 'www.techfoundry.in', action: 'contact' }
  })
  assert.equal((await production.handler(request('https://internal.vercel.example'))).status, 200)
  assert.equal((await fixture().handler(request())).status, 403)
})

test('method, origin, honeypot, schema, size and unsafe headers fail before provider calls', async () => {
  const { send, handler, calls } = fixture()
  assert.equal((await handler(new Request(env.CONTACT_ORIGIN))).status, 405)
  assert.equal(await send({}, undefined, { origin: 'https://example.org' }), 403)
  assert.equal(await send({}, undefined, { 'content-type': 'text/plain' }), 415)
  assert.equal(await send({}, '192.0.2.10, 192.0.2.20'), 503)
  for (const invalid of [
    { token: '' }, { website: 'https://spam.example' }, { to: 'bad@example.com' },
    { name: 'Hello\r\nBcc: bad@example.com' }, { user_email: 'x@example.com\nBcc: y@example.com' },
    { user_email: 'a..b@example.com' }, { user_email: 123 }, { topic: 'other' }, { message: '   ' },
    { message: 'x'.repeat(1201) }, { message: '💙'.repeat(4200) }
  ]) assert.equal(await send(invalid), 400)
  assert.deepEqual(calls, { captcha: 0, redis: 0, mail: [] })
})

test('only one internal email is sent, even on replay or normalized duplicate', async () => {
  const { send, calls, advance } = fixture()
  assert.equal(await send(), 200)
  assert.equal(await send(), 403)
  advance(3600000)
  assert.equal(await send({
    name: 'Changed', user_email: 'VISITOR@example.com',
    message: ' a legitimate ENQUIRY.  Second line. ', token: 'valid2'
  }, '192.0.2.11'), 409)
  assert.equal(calls.mail.length, 1)
  const { html, ...delivery } = calls.mail[0]
  assert.match(html, /<h1[^>]*>Collaboration<\/h1>/)
  assert.match(html, /A visitor/)
  assert.match(html, /A legitimate enquiry\.<br>Second line\./)
  assert.deepEqual(delivery, {
    from: 'TechFoundry <notifications@techfoundry.in>', to: ['team@techfoundry.in'],
    reply_to: 'visitor@example.com',
    subject: 'TechFoundry contact form · Collaboration',
    text: 'Enquiry: Collaboration\nName: A visitor\nEmail: visitor@example.com\n\nA legitimate enquiry.\nSecond line.'
  })
})

test('visitor content stays text and the reply link preserves literal address characters', async () => {
  const { send, calls } = fixture()
  const message = '<img src="x"> & hello\r\n\r\nThanks'
  const email = 'test+tag%0a@example.com'
  assert.equal(await send({ name: "O'Brien <b>", message, user_email: email }), 200)
  const { html, text, reply_to } = calls.mail[0]
  assert.doesNotMatch(html, /<img|<b>/)
  assert.ok(html.includes('O&#39;Brien &lt;b&gt;'))
  assert.ok(html.includes('&lt;img src=&quot;x&quot;&gt; &amp; hello<br><br>Thanks'))
  assert.ok(html.includes('href="mailto:test%2Btag%250a@example.com"'))
  assert.equal(reply_to, email)
  assert.ok(text.endsWith(message))
})

test('forged tokens, wrong host and wrong action cannot reach Redis or email', async () => {
  for (const response of [
    { success: false }, { success: true, hostname: 'another.example', action: 'contact' },
    { success: true, hostname: 'techfoundry.in', action: 'other' }
  ]) {
    const { send, calls } = fixture({ captchaResponse: response })
    assert.equal(await send(), 403)
    assert.equal(calls.redis, 0)
    assert.equal(calls.mail.length, 0)
  }
})

test('rolling IP and email limits enforce reset windows and shared reservations', async () => {
  const { send, advance } = fixture()
  const submission = i => ({ token: 'valid' + i, user_email: 'visitor' + i + '@example.com' })
  assert.deepEqual((await Promise.all([1, 2, 3, 4].map(i => send(submission(i))))).sort(), [200, 200, 200, 429])
  advance(899999)
  assert.equal(await send(submission(5)), 429)
  advance(1)
  assert.equal(await send({ ...submission(6), user_email: 'VISITOR1@example.com', message: 'Different' }, '192.0.2.11'), 429)
  assert.equal(await send(submission(7)), 200)
  advance(2700000)
  assert.equal(await send({ ...submission(8), user_email: 'VISITOR1@example.com', message: 'Different' }), 200)
})

test('global caps apply across IP and email addresses', async () => {
  const { send, advance, calls } = fixture()
  const submission = i => send({ token: 'valid' + i, user_email: 'visitor' + i + '@example.com' }, '192.0.2.' + i)
  for (let group = 0; group < 3; group++) {
    for (let i = 1; i <= 10; i++) assert.equal(await submission(group * 11 + i), 200)
    assert.equal(await submission(group * 11 + 11), 429)
    advance(3600000)
  }
  assert.equal(await submission(34), 429)
  assert.equal(calls.mail.length, 30)
  advance(86400000 - 3 * 3600000)
  assert.equal(await submission(35), 200)
})

test('missing config, CAPTCHA and Redis failure are closed, and mail failure keeps the reservation', async () => {
  for (const options of [{ env: { RESEND_API_KEY: '' } }, { captchaDown: true },
  { captchaResponse: { success: false, 'error-codes': ['internal-error'] } }, { redisDown: true }, { redisResponse: { result: null } }]) {
    const { send, calls } = fixture(options)
    assert.equal(await send(), 503)
    assert.equal(calls.mail.length, 0)
  }
  const { send, calls } = fixture({ mailDown: true })
  assert.equal(await send(), 503)
  assert.equal(await send({ token: 'valid2' }), 409)
  assert.equal(calls.mail.length, 1)
})
