import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger)
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis({ lerp: .105, anchors: true, stopInertiaOnNavigate: true })
    const raf = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.lagSmoothing(0)

    const intro = document.querySelectorAll('#index h1, .panel:first-child h1, .intro, .instrument')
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
    const resize = new ResizeObserver(() => ScrollTrigger.refresh())
    resize.observe(document.querySelector('main')!)
    return () => {
      resize.disconnect()
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  })
  return () => media.revert()
}
