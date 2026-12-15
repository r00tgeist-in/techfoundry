import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const files = await readdir('dist', { recursive: true })
assert.doesNotMatch(files.join(' '), /anesthesia/i)
for (const file of files.filter(path => path.endsWith('.html'))) {
  assert.doesNotMatch(await readFile('dist/' + file, 'utf8'), /anesthesia|register now|<!-- (header|footer|head) -->/i)
}

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = server.resolvedUrls.local[0]
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  const emailEndpoint = 'https://api.emailjs.com/api/v1.0/email/send'
  page.on('console', msg => {
    if (msg.location().url === emailEndpoint && msg.text().includes('422')) return
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => {
    if (r.url() === emailEndpoint && r.status() === 422) return
    if (r.status() >= 400) errors.push(r.url())
  })
  page.on('requestfailed', r => { if (!r.failure()?.errorText.includes('ABORTED')) errors.push(r.url()) })
  async function checkPortfolios() {
    for (const [name, href] of [['Nilay Mishra','https://nilay.is-a.dev'],['Aaryaman Shrivastav','https://aaryaman.xyz']]) {
      assert.equal(await page.getByRole('link',{name,exact:true}).getAttribute('href'),href)
    }
  }
  async function checkProjects() {
    const hrefs = await page.locator('.projects a').evaluateAll(links => links.map(link => link.href))
    assert.deepEqual(hrefs, ['straytext','bifrost-llm','neuralstudio'].map(name => 'https://github.com/aaryamanshrivastav0106/' + name))
  }
  const counter = page.locator('.controls b')
  const checkSlide = async number => {
    await counter.filter({hasText:number}).waitFor()
    await page.locator('canvas:visible').waitFor()
    assert.ok(await page.locator('canvas').evaluate(el => el.width > 0 && !!el.getContext('webgl2')))
  }
  for (const [width,height] of [[320,568],[375,667],[390,844],[412,915],[768,1024],[844,390],[1024,768],[1280,720],[1440,900],[1920,1080]]) {
    await page.setViewportSize({width,height})
    await page.goto(url)
    await page.evaluate(() => document.fonts.ready)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Overflow at ' + width)
    await checkPortfolios()
    await checkProjects()
    const menu = width <= 940 ? '.toggle' : 'nav'
    for (const [left,right] of [['header .brand',menu],[menu,'header .pill'],['.explore','.controls']]) {
      const a = await page.locator(left).boundingBox()
      const b = await page.locator(right).boundingBox()
      assert.ok(a.x + a.width <= b.x, left + ' overlaps ' + right + ' at ' + width)
    }
    assert.equal(await page.locator('.email').getAttribute('href'),'mailto:team@techfoundry.in')
    await page.getByRole('button',{name:'Next view'}).click()
    await checkSlide('02')
    await page.keyboard.press('Enter')
    await checkSlide('03')
    await page.keyboard.press('Space')
    await checkSlide('01')
    await page.getByRole('button',{name:'Previous view'}).click()
    await checkSlide('03')
    if (width <= 940) {
      await page.locator('.toggle').click()
      assert.ok(await page.locator('nav').isVisible())
      await page.keyboard.press('Escape')
      assert.ok(await page.locator('nav').isHidden())
      await page.locator('.toggle').click()
    }
    await page.locator('nav a[href="/about/"]').click()
    await page.waitForURL(url + 'about/')
    for (const path of ['about/', 'projects/', 'people/', 'r00tgeist/', 'contact/?topic=r00tgeist']) {
      if (path !== 'about/') await page.goto(url + path)
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all([...document.images].map(img => {img.loading='eager';return img.decode()}))
      })
      assert.equal(await page.locator('h1').count(),1)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Overflow at ' + width + path)
      assert.ok(await page.evaluate(() => [...document.querySelectorAll('.panel, footer')].every(el =>
        el.offsetHeight + (el.matches('main > :first-child') ? document.querySelector('header').offsetHeight : 0) >= innerHeight - 1)))
      if (path === 'people/') {
        await checkPortfolios()
        const members = page.locator('.directory li')
        assert.equal(await members.count(), 11)
        assert.equal(await members.filter({hasText:'Alokik Manchanda'}).locator('span').textContent(),'CMO')
        assert.equal(await members.filter({hasText:'Core Team Member'}).count(),4)
      }
      if (path === 'projects/') {
        await checkProjects()
        assert.equal(await page.locator('summary').count(), 6)
        for (const item of await page.locator('summary').all()) {
          if (!(await item.evaluate(el => el.parentElement.open))) await item.click()
          assert.ok(await item.evaluate(el => el.parentElement.open))
        }
      }
    }
    assert.equal(await page.locator('select').inputValue(),'r00tgeist')
    assert.ok(await page.locator('form').evaluate(form => !form.checkValidity()))
    await page.fill('[name=name]', 'Test')
    await page.fill('[name=user_email]', 'test@example.com')
    await page.fill('textarea', 'Hello & welcome')
    assert.ok(await page.locator('form').evaluate(form => form.checkValidity()))
    console.log(width + 'x' + height + ' passed')
  }
  // Exercise the contact form without sending mail to either recipient.
  const submitted = []
  let finishRequest
  const pending = new Promise(resolve => { finishRequest = resolve })
  await page.route('https://api.emailjs.com/**', async route => {
    const request = route.request()
    submitted.push({url:request.url(), method:request.method(), ...request.postDataJSON()})
    if (submitted.length === 1) await pending
    await route.fulfill({
      status: submitted.length === 1 ? 200 : 422,
      headers: {'Access-Control-Allow-Origin':'*'},
      body:submitted.length === 1 ? 'OK' : 'Test rejection',
    })
  })
  const submit = page.getByRole('button',{name:'Send message'})
  const status = page.locator('form [role=status]')
  await page.fill('[name=name]', '   ')
  await submit.click()
  assert.equal(submitted.length,0)
  await page.fill('[name=name]', ' Test ')
  await submit.click()
  await page.getByRole('button',{name:'Sending…'}).waitFor()
  assert.ok(await page.locator('form button').isDisabled())
  finishRequest()
  await status.filter({hasText:'Your message was sent'}).waitFor()
  assert.equal(submitted.length,1)
  const {user_id,...request} = submitted[0]
  assert.ok(user_id)
  assert.deepEqual(request,{
    url:'https://api.emailjs.com/api/v1.0/email/send',method:'POST',
    service_id:'service_nh51hwm',template_id:'template_1et4x9x',
    template_params:{name:'Test',user_email:'test@example.com',subject:'Test — test@example.com',
      topic:'r00tgeist',message:'Hello & welcome'}
  })
  assert.equal(await page.locator('textarea').inputValue(),'')
  assert.equal(await page.locator('select').inputValue(),'r00tgeist')
  await page.fill('[name=name]', 'Test')
  await page.fill('[name=user_email]', 'test@example.com')
  await page.fill('textarea', 'Keep my draft')
  await submit.click()
  await status.filter({hasText:'confirm delivery'}).waitFor()
  assert.equal(await page.locator('textarea').inputValue(),'Keep my draft')
  assert.ok(await submit.isEnabled())
  console.log('EmailJS mock submission and recovery passed')
  await page.goto(url + '#/projects')
  await page.waitForURL(url + 'projects/')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto(url)
  await page.locator('canvas:visible').waitFor()
  await page.locator('#boot').waitFor({state:'detached'})
  await page.getByRole('button',{name:'Pause rotation'}).click()
  const model = page.locator('canvas')
  const before = await model.screenshot()
  const box = await page.locator('.art').boundingBox()
  await page.mouse.move(box.x + 200, box.y + 100)
  await page.mouse.down()
  await page.mouse.move(box.x + 60, box.y + 100)
  await page.mouse.up()
  await checkSlide('01')
  assert.ok(!before.equals(await model.screenshot()), 'Drag must rotate geometry')
  const dragged = await model.screenshot()
  await model.press('ArrowRight')
  assert.ok(!dragged.equals(await model.screenshot()), 'Keyboard must rotate geometry')
  await page.getByRole('button',{name:'Resume rotation'}).click()
  await page.locator('.explore').click()
  await page.waitForFunction(() => Math.abs(document.querySelector('#collective').getBoundingClientRect().top) < 2)
  await page.locator('#collective .jump').click()
  await page.waitForURL(url + 'about/')
  await page.waitForFunction(() => document.title.startsWith('The collective') && document.querySelector('.curtain').getBoundingClientRect().height === 0)
  await page.locator('nav a[href="/people/"]').click()
  await page.waitForURL(url + 'people/')
  await page.locator('.directory').waitFor()
  await page.goBack()
  await page.locator('#charter').waitFor()
  await page.goForward()
  await page.locator('.directory').waitFor()
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this,type,...args)
    }
  })
  await page.setViewportSize({width:375,height:812})
  await page.goto(url)
  await page.locator('.toggle').click()
  await page.locator('nav.open').waitFor()
  await page.mouse.click(100,510)
  await page.locator('nav').waitFor({state:'hidden'})
  await page.getByRole('button',{name:'Next view'}).click()
  await page.locator('.art img').evaluate(img => img.decode())
  assert.equal(await page.locator('.art img').getAttribute('src'), '/processor-1.webp')
  assert.deepEqual(errors, [])
  console.log('Legacy routes, drag, scroll and resource checks passed')
} finally {
  await browser.close()
  await server.close()
}
