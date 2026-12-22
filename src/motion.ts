import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

function homeFilm() {
  const scene = (trigger:string, start='top bottom', end='top top') =>
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger,start,end,scrub:true,invalidateOnRefresh:true}})

  // The first frame stays in place while the processor opens and the titles cross.
  scene('#collective','top 178%','top 4%')
    .to('#index h1',{scale:1.45,yPercent:-85,opacity:0,duration:.23},0)
    .to('#index .intro, #index .instrument, #index .controls, #index .explore',
      {autoAlpha:0,y:35,duration:.14},0)
    .to('.frame',{backgroundColor:'#002ee4',duration:.2},.06)
    .to('.stage',{y:()=>innerWidth<=760?innerHeight*.09:-innerWidth*.028,scale:1.12,duration:.3},0)
    .set('.kinetic',{visibility:'visible'},.1)
    .fromTo('.kinetic span',{xPercent:i=>i?110:-110},{xPercent:0,duration:.25,stagger:.035},.1)
    .to('.kinetic span',{xPercent:i=>i?-115:115,duration:.32,stagger:.03},.43)
    .to('.stage',{scale:.45,rotation:28,autoAlpha:0,duration:.34},.47)
    .from('#collective h3 span',{xPercent:-85,opacity:0,stagger:.065,duration:.24},.59)
    .from('#collective .symbol',{rotation:-100,scale:.32,duration:.4},.55)
    .from('#collective .symbol path',{yPercent:i=>i?-85:80,duration:.34},.6)
    .from('#collective .lead',{y:48,opacity:0,duration:.18},.8)

  scene('.reel','top bottom','top 5%')
    .from('#showcase',{clipPath:'inset(0% 15% 0% 15% round 50px)',duration:1},0)
    .from('.workspace',{yPercent:24,duration:.9},0)
    .from('.swatches',{opacity:0,duration:.4},.52)

  scene('#practice','top bottom','top 12%')
    .from('#practice h3',{xPercent:-35,rotation:-8,duration:.65},0)
    .from('#practice .projects li',{xPercent:-26,opacity:0,stagger:.09,duration:.45},.22)
  // Draw the two zeroes as a ghost, then hand off to the original wordmark.
  scene('.signal','top 62%','bottom bottom')
    .set('.transmission svg',{visibility:'visible'},0)
    .fromTo('.apparition path',{strokeDasharray:1,strokeDashoffset:1},
      {strokeDashoffset:0,ease:'power1.inOut',duration:.36},0)
    .from('.eye',{scaleY:0,transformOrigin:'center',duration:.14,stagger:.035},.22)
    .to('.eye',{scaleY:.04,transformOrigin:'center',duration:.04,repeat:1,yoyo:true},.47)
    .fromTo('.apparition',{x:110,scale:1.4,transformOrigin:'center'},
      {x:0,scale:1,duration:.25},.44)
    .fromTo('.transmission img',{clipPath:'inset(0% 90% 0% 0%)'},
      {clipPath:'inset(0% 0% 0% 0%)',ease:'none',duration:.32},.58)
    .fromTo('.scan',{x:60},{x:600,ease:'none',duration:.32},.58)
    .from('.scan',{opacity:0,duration:.04},.58)
    .to('.scan',{opacity:0,duration:.04},.86)
    .to('.apparition',{opacity:0,duration:.055},.705)
    .from('#team .lead',{y:28,opacity:0,duration:.22},.72)
    .from('#team .jump',{y:14,opacity:0,duration:.12},.86)
  scene('#people','top bottom','top 15%')
    .from('#people h3',{xPercent:-42,scale:.75,duration:.74},0)
    .from('.founders p',{xPercent:35,opacity:0,duration:.6,stagger:.12},.14)
  scene('#faq','top bottom','top 18%')
    .from('#faq h3',{rotation:-10,yPercent:65,duration:.6},0)
  for (const row of document.querySelectorAll('#practice details, #faq details')) {
    gsap.from(row,{x:64,opacity:0,ease:'power2.out',
      scrollTrigger:{trigger:row,start:'top 99%',end:'top 72%',scrub:true}})
  }
  scene('footer').from('footer .email',{scale:.65,transformOrigin:'left',y:65},0)
}

function pageReveals() {
  const intro = document.querySelectorAll('.panel:first-child h1')
  gsap.from(intro, { y: 26, opacity: 0, duration: .85, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity' })
  document.querySelectorAll('.panel, footer').forEach(panel => {
    const targets = panel.querySelectorAll('h3, article, .lead, .directory li, .projects li, .areas details, .email')
    if (!targets.length) return
    gsap.from(targets, {
      scrollTrigger: { trigger: panel, start: 'top 88%', once: true },
      y: 36, opacity: 0, duration: .78, ease: 'power3.out', stagger: .045,
      clearProps: 'transform,opacity'
    })
  })
  document.querySelectorAll('.symbol svg').forEach(mark => {
    gsap.fromTo(mark.querySelectorAll('path'), { yPercent: i => i ? -40 : 40 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: mark, start: 'top bottom', end: 'center 60%', scrub: .5 }
    })
  })
  document.querySelectorAll('.ghost, .study').forEach(image => {
    gsap.fromTo(image,{scale:.83,rotate:-5},{scale:1,rotate:0,ease:'none',
      scrollTrigger:{trigger:image,start:'top bottom',end:'center center',scrub:.35}})
  })
}

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger)
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const home = !!document.querySelector('#index')
    const pixelsPerSecond = 850
    const lenis = new Lenis({
      lerp: .105,
      anchors: home ? {duration: .9} : true,
      stopInertiaOnNavigate: true,
      virtualScroll: ({deltaY, event}) => {
        if (!home || event.type !== 'wheel' || event.ctrlKey) return true
        const target = gsap.utils.clamp(0, lenis.limit, lenis.targetScroll + deltaY)
        lenis.options.duration = Math.abs(target - lenis.animatedScroll) / pixelsPerSecond
        lenis.options.easing = progress => progress
        return true
      },
    })

    const raf = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.lagSmoothing(0)

    if (home) homeFilm()
    else pageReveals()
    const resize = new ResizeObserver(() => ScrollTrigger.refresh())
    resize.observe(document.querySelector('main')!)
    return () => {
      resize.disconnect()
      gsap.ticker.remove(raf)
      lenis.destroy()

    }
  })
  media.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)', () => {
    const badge = document.createElement('div')
    badge.className = 'cursor-badge'
    badge.setAttribute('aria-hidden','true')
    document.body.append(badge)
    const x = gsap.quickTo(badge,'x',{duration:.19,ease:'power3'})
    const y = gsap.quickTo(badge,'y',{duration:.19,ease:'power3'})
    const hide = () => badge.classList.remove('visible')
    function follow(e:PointerEvent) {
      if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return hide()
      const area = e.target.closest('[data-cursor], .projects a, .portfolio')
      if (!area) return hide()
      const text = area.getAttribute('data-cursor') || 'Open'
      if (badge.textContent !== text) badge.textContent = text
      x(Math.min(e.clientX+18, innerWidth-94))
      y(Math.min(e.clientY+18, innerHeight-52))
      badge.classList.add('visible')
    }
    window.addEventListener('pointermove',follow)
    window.addEventListener('scroll',hide)
    document.documentElement.addEventListener('pointerleave',hide)
    return () => {
      window.removeEventListener('pointermove',follow)
      window.removeEventListener('scroll',hide)
      document.documentElement.removeEventListener('pointerleave',hide)
      badge.remove()
    }
  })
  return () => media.revert()
}
