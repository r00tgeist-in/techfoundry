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
  // Exercise the low-power defaults before enabling any live rendering.
  const low = await browser.newPage({viewport:{width:1366,height:768}})
  const cdp = await low.context().newCDPSession(low)
  await cdp.send('Emulation.setHardwareConcurrencyOverride', {hardwareConcurrency: 2})
  await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4})
  const scripts = []
  low.on('request', request => {
    if (request.resourceType() === 'script') scripts.push(request.url())
  })
  await low.goto(url)
  await low.getByRole('button', {name:'Enable 3D'}).waitFor()
  for (const index of [0,1,2]) {
    if (index) await low.getByRole('button',{name:'Next view'}).click()
    const image = low.locator('.art img')
    await image.evaluate(img => img.decode())
    assert.equal(await image.getAttribute('src'), '/processor-' + index + '.webp')
  }
  assert.ok(!scripts.some(s => /\/(three-core|sculpture|motion)-/.test(s)), 'Unexpected startup work')
  await low.getByRole('button', {name:'Enable 3D'}).click()
  await low.getByRole('button', {name:'Resume rotation'}).waitFor()
  const lowModel = low.locator('canvas:visible')
  await low.waitForFunction(() => document.querySelector('canvas').width > 300)
  assert.ok(await lowModel.evaluate(c => Math.max(c.width,c.height) <= 512))
  const paused = await lowModel.screenshot()
  await low.waitForTimeout(400)
  assert.ok(paused.equals(await lowModel.screenshot()), 'Low-power model should start paused')
  await lowModel.press('ArrowLeft')
  assert.ok(!paused.equals(await lowModel.screenshot()), 'Low-power model should respond to input')
  await low.close()
  console.log('Low-power startup, all views and interactive 3D passed')

  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', {value:8})
    Object.defineProperty(navigator, 'deviceMemory', {value:8})
  })
  const errors = []
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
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
    await page.fill('[name=sender]', 'Test')
    await page.fill('[name=email]', 'test@example.com')
    await page.fill('textarea', 'Hello & welcome')
    assert.ok(await page.locator('form').evaluate(form => form.checkValidity()))
    console.log(width + 'x' + height + ' passed')
  }
  await page.goto(url + '#/projects')
  await page.waitForURL(url + 'projects/')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto(url)
  await page.locator('canvas:visible').waitFor()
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
