import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer,preview} from 'vite'

const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const server=await preview({preview:{host:'127.0.0.1',port:0}})
try {
  // The dev client starts with an empty root, unlike the prerendered preview.
  const dev=await createServer({
    cacheDir:'build/test-vite',server:{host:'127.0.0.1',port:0,hmr:false},
    define:{'import.meta.env.VITE_TURNSTILE_SITE_KEY':JSON.stringify('mock-site-key')}
  })
  try {
    await dev.listen()
    const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'no-preference'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(dev.resolvedUrls.local[0])
    await page.locator('#index').waitFor()
    await page.locator('#boot').waitFor({state:'detached'})
    await page.mouse.move(640,360)
    await page.mouse.wheel(0,540)
    await page.locator('.kinetic').waitFor({state:'visible'})
    await page.waitForFunction(()=>scrollY>510)
    assert.equal(await page.locator('.frame').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(0, 46, 228)')
    await page.waitForFunction(()=>document.querySelector('header').getBoundingClientRect().bottom<=1)
    await page.mouse.move(640,5)
    await page.waitForFunction(()=>document.querySelector('header').getBoundingClientRect().top>=-1)
    await page.mouse.move(640,360)
    await page.waitForFunction(()=>document.querySelector('header').getBoundingClientRect().bottom<=1)
    await page.mouse.wheel(0,-560)
    await page.waitForFunction(()=>scrollY===0 && !document.documentElement.classList.contains('lenis-scrolling'))
    await page.mouse.wheel(0,await page.locator('.signal').evaluate(el=>Math.round(el.getBoundingClientRect().top)))
    await page.waitForFunction(()=>Math.abs(document.querySelector('.signal').getBoundingClientRect().top)<2)
    await page.locator('.apparition').waitFor({state:'visible'})
    await page.mouse.wheel(0,640)
    await page.waitForFunction(()=>document.querySelector('.signal').getBoundingClientRect().bottom < innerHeight)
    assert.equal(await page.locator('.apparition').evaluate(el=>getComputedStyle(el).opacity),'0')
    assert.equal(await page.locator('#team .jump').evaluate(el=>getComputedStyle(el).opacity),'1')
    assert.deepEqual(errors,[])
    console.log('Vite client mount, wheel and wordmark passed')
    let attempts = 0
    await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', route => route.fulfill({
      contentType:'text/javascript',
      body:`let id = 0, callback;
        window.turnstile = {
          render(el, options) {
            if (options.action !== 'contact') throw Error('Wrong widget action');
            callback = options.callback;
            callback('mock-token-' + ++id);
            return 'widget';
          },
          reset(widget) {
            if (widget !== 'widget') throw Error('Wrong widget ID');
            callback('mock-token-' + ++id);
          },
          remove() {}
        };`
    }))
    await page.route('**/api/contact/', async route => {
      const payload = route.request().postDataJSON()
      attempts++
      assert.deepEqual(payload,{name:'Test',user_email:'test@example.com',topic:'r00tgeist',
        website:'',message:'Keep my draft',token:'mock-token-'+attempts})
      await route.fulfill({status:attempts === 1 ? 429 : 200,json:{ok:attempts === 2}})
    })
    await page.goto(dev.resolvedUrls.local[0] + 'contact/?topic=r00tgeist')
    await page.locator('#boot').waitFor({state:'detached'})
    await page.getByLabel('Your name').fill('Test')
    await page.getByLabel('Email address').fill('test@example.com')
    await page.getByLabel('Message').fill('Keep my draft')
    const send = page.getByRole('button',{name:'Send message'})
    await send.click()
    await page.getByText('Submission limit reached.',{exact:false}).waitFor()
    assert.equal(await page.getByLabel('Message').inputValue(),'Keep my draft')
    await send.click()
    await page.getByText('Your message was sent.',{exact:false}).waitFor()
    assert.equal(await page.getByLabel('Message').inputValue(),'')
    assert.equal(attempts,2)
    assert.deepEqual(errors,[])
    console.log('Contact widget, retry and form reset passed')
    await page.close()
  } finally {await dev.close()}
  const url=server.resolvedUrls.local[0]
  for (const [width,height,motion] of [[1366,768,true],[390,844,true],[320,568,false]]) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:motion?'no-preference':'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.setDefaultTimeout(15000)
    await page.goto(url)
    await page.evaluate(()=>document.fonts.ready)
    if(motion) {
      await page.evaluate(()=>scrollTo(0,innerHeight*.76))
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('.kinetic')).visibility==='visible')
      assert.equal(await page.locator('#index h1').evaluate(el=>getComputedStyle(el).opacity),'0')
      await page.evaluate(()=>scrollTo(0,0))
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('#index h1')).opacity==='1')
    } else {
      assert.equal(await page.locator('.kinetic').isVisible(),false)
      assert.equal(await page.locator('#showcase').evaluate(el=>getComputedStyle(el).position),'static')
    }
    const seek = async fraction=>{
      await page.locator('.reel').evaluate((el,p)=>{
        window.scrollTo(0,scrollY+el.getBoundingClientRect().top+p*(el.clientHeight-el.firstElementChild.clientHeight))
      },fraction)
      await page.waitForTimeout(250)
    }
    await seek(0)
    const field=page.getByLabel('Edit the poster headline')
    const cursor=page.locator('.aaryaman')
    if (motion) {
      await page.waitForFunction(()=>document.querySelector('.headline input').value==='Hey.')
      const start=await cursor.boundingBox()
      await seek(.26)
      assert.notEqual((await cursor.boundingBox()).y,start.y)
      if(process.env.PREVIEWS)await page.screenshot({path:'build/designing'+width+'.png'})
      await seek(.97)
      assert.equal(await field.inputValue(),'Hello.')
      await seek(.05)
      assert.equal(await field.inputValue(),'Hey.')
      assert.equal(await page.locator('.paint[aria-pressed=true]').getAttribute('aria-label'),'White')
      await seek(.97)
    } else await page.waitForTimeout(400)
    if(process.env.PREVIEWS) await page.screenshot({path:'build/studio'+width+'.png'})
    assert.equal(await field.inputValue(),'Hello.')
    assert.equal(await page.locator('.paint[aria-pressed=true]').getAttribute('aria-label'),'Lilac')
    await page.getByRole('button',{name:'Edit text'}).click()
    await field.fill('Transmit')
    await field.press('Enter')
    assert.equal(page.url(),url)
    assert.equal(await field.inputValue(),'Transmit')
    await page.getByRole('button',{name:'Peach'}).click()
    assert.equal(await page.locator('.paint[aria-pressed=true]').getAttribute('aria-label'),'Peach')
    const sticker=page.getByLabel('Move smiley sticker')
    const before=await sticker.boundingBox()
    await page.mouse.move(before.x+before.width/2,before.y+before.height/2)
    await page.mouse.down()
    await page.mouse.move(before.x+before.width/2+42,before.y+before.height/2-26,{steps:6})
    await page.mouse.up()
    assert.ok((await sticker.boundingBox()).x>before.x+30)
    const bubbles=page.getByLabel('Move speech bubbles')
    const x=(await bubbles.boundingBox()).x
    await bubbles.press('ArrowLeft')
    assert.ok((await bubbles.boundingBox()).x<x)
    await page.locator('.replay').click()
    await page.waitForFunction(()=>document.querySelector('.headline input').value!=='Transmit')
    await page.locator('#faq').evaluate(el=>el.scrollIntoView())
    const questions=page.locator('#faq summary')
    await questions.first().click()
    await page.waitForTimeout(550)
    assert.ok(await page.locator('#faq details').first().evaluate(d=>d.open && d.querySelector('p').offsetHeight>0))
    await questions.nth(1).click()
    assert.equal(await page.locator('#faq details[open]').count(),1)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert.deepEqual(errors,[])
    console.log(width,'shared canvas passed')
    await page.close()
  }
}finally{await browser.close();await server.close()}
