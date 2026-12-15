import { useLayoutEffect } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { App } from './App'
import { routes } from './Pages'
import 'lenis/dist/lenis.css'
import './index.css'
import { initMotion } from './motion'
import { QuickMenu } from './QuickMenu'

function revealSite() {
  const boot = document.getElementById('boot')
  if (!boot) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait = (ms:number) => new Promise(resolve=>setTimeout(resolve, ms))
  const model = document.querySelector('#index')
    ? new Promise<void>(resolve=>window.addEventListener('processor-ready',()=>resolve(),{once:true}))
    : Promise.resolve()
  Promise.race([
    Promise.all([document.fonts.ready, model, wait(reduced ? 0 : 1180)]),
    wait(3500)
  ]).then(()=>{
    boot.style.opacity='0'
    setTimeout(()=>boot.remove(),reduced ? 0 : 300)
  })
}

function legacyLink() {
  const route = location.hash.replace(/^#\/?/, '').toLowerCase()
  if (['about', 'projects', 'contact'].includes(route) && (location.hash.startsWith('#/') || !document.getElementById(route)))
    location.replace('/' + route + '/')
}

const routePath = (url: URL) => url.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')
const currentURL = () => new URL(location.href)
let path = routePath(currentURL())
const container = document.getElementById('root')!
function Client({route}: {route:string}) {
  useLayoutEffect(revealSite,[])
  useLayoutEffect(() => {
    legacyLink()
    updateHead()
    return initMotion()
  }, [route])
  return <><App path={route}/><QuickMenu key={route}/></>
}

const app = <Client route={path}/>
const root = container.hasChildNodes() ? hydrateRoot(container, app) : createRoot(container)
if (!container.hasChildNodes()) root.render(app)
let transition: gsap.core.Timeline | undefined
let currentSearch = location.search
const curtain = document.createElement('div')
curtain.className = 'curtain'
curtain.setAttribute('aria-hidden','true')
document.body.append(curtain)

function updateHead() {
  const route = routes.find(route => route.path === path)
  if (!route) return
  document.title = route.title
  document.querySelector('meta[name="description"]')?.setAttribute('content',route.description)
}

function navigate(url: URL, back = false) {
  transition?.kill()
  const target = routePath(url)
  function swap() {
    if (!back) {
      history.replaceState({...history.state, scroll: scrollY}, '', location.href)
      history.pushState(null, '', url)
    }
    path = target
    currentSearch = url.search
    flushSync(() => root.render(<Client route={path}/>))
    document.querySelector('main')?.focus({preventScroll: true})
    window.scrollTo(0, back ? history.state?.scroll ?? 0 : 0)
    if (url.hash) document.getElementById(url.hash.slice(1))?.scrollIntoView()
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.set(curtain, {clearProps:'all'})
    swap()
    return
  }
  const headerHeight = Math.max(0, document.querySelector('header')!.getBoundingClientRect().bottom)
  transition = gsap.timeline()
    .fromTo(curtain, {top:headerHeight, scaleY:0, transformOrigin:'bottom'}, {
      scaleY:1, duration:.32, ease:'power3.inOut'
    })
    .call(swap)
    .set(curtain, {transformOrigin:'top'})
    .to(curtain, {scaleY:0, duration:.48, ease:'power3.inOut', clearProps:'all'})
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
  const link = event.target instanceof Element && event.target.closest('a')
  if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download')) return
  const url = new URL(link.href)
  if (url.origin !== location.origin || !routes.some(route => route.path === routePath(url))) return
  if (url.pathname === location.pathname && url.search === currentSearch && url.hash) return
  event.preventDefault()
  if (url.pathname === location.pathname && url.search === currentSearch) {
    window.scrollTo({top:0})
    return
  }
  navigate(url)
})

window.addEventListener('popstate', () => {
  const url = currentURL()
  if (path !== routePath(url) || currentSearch !== url.search) navigate(url,true)
})
window.addEventListener('hashchange', legacyLink)
