import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({preview:{host:'127.0.0.1',port:0}})
const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
  const url=server.resolvedUrls.local[0]
  const page=await browser.newPage({viewport:{width:1152,height:720},reducedMotion:'no-preference'})
  await page.addInitScript(()=>{
    let value
    Object.defineProperty(navigator,'clipboard',{value:{
      writeText:async text=>{value=text}, readText:async()=>value
    }})
  })
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  page.setDefaultTimeout(12000)
  let resume
  const slow = new Promise(resolve=>{resume=resolve})
  await page.route('**/assets/index-*.js',async route=>{await slow;await route.continue()})
  await page.goto(url,{waitUntil:'commit'})
  await page.locator('#boot').waitFor()
  await page.locator('#boot g').evaluate(g=>{const a=g.getAnimations()[0];a.pause();a.currentTime=1340})
  if(process.env.PREVIEWS) await page.screenshot({path:'build/loading.png'})
  resume()
  await page.locator('#boot').waitFor({state:'detached'})
  assert.match(await page.locator('body').evaluate(el=>getComputedStyle(el).cursor),/pointer-[\w-]+\.svg/)
  assert.match(await page.locator('.pill').evaluate(el=>getComputedStyle(el).cursor),/action-[\w-]+\.svg/)
  const menu=page.getByRole('menu')
  const open=async(x,y)=>{
    await page.mouse.click(x,y,{button:'right'})
    await menu.waitFor()
    await page.waitForTimeout(250)
  }
  await open(1140,710)
  const box=await menu.boundingBox()
  assert.ok(box.x+box.width<=1152 && box.y+box.height<=720)
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'People')
  await page.keyboard.press('Escape')
  await menu.waitFor({state:'hidden'})
  await open(820,250)
  await page.getByRole('menuitem',{name:'Copy email'}).hover()
  if(process.env.PREVIEWS) await page.screenshot({path:'build/shortcuts.png'})
  await page.getByRole('menuitem',{name:'Copy email'}).click()
  await page.getByText('Email copied').waitFor()
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'team@techfoundry.in')
  await open(820,250)
  await page.getByRole('menuitem',{name:'Copy page link'}).click()
  await page.getByText('Page link copied').waitFor()
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),url)
  assert.ok(await page.locator('.headline input').evaluate(el=>el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))))
  assert.ok(await page.locator('h1').evaluate(el=>el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,shiftKey:true}))))
  await open(820,250)
  await page.getByRole('menuitem',{name:'Projects'}).click()
  await page.waitForURL(url+'projects/')
  await page.locator('#projects').waitFor()
  assert.deepEqual(errors,[])
  console.log('Loading screen, cursors, menu, clipboard, keyboard and navigation passed')
} finally {
  await browser.close()
  await server.close()
}
