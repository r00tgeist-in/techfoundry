import { Icon } from './assets/icons/Icon'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import markUrl from './assets/mark.svg'

export function QuickMenu() {
  const [point,setPoint] = useState<{x:number,y:number}|null>(null)
  const [notice,setNotice] = useState('')
  const menu = useRef<HTMLDivElement>(null)
  const previous = useRef<HTMLElement | null>(null)

  useEffect(()=>{
    function open(e:MouseEvent) {
      if (e.defaultPrevented || e.shiftKey || !(e.target instanceof Element) ||
        e.target.closest('#boot,a,input,textarea,select,[contenteditable],video,audio') ||
        window.getSelection()?.toString() || ('pointerType' in e && e.pointerType==='touch')) return
      e.preventDefault()
      if (!menu.current) previous.current = document.activeElement as HTMLElement
      const rect = e.target.getBoundingClientRect()
      setPoint(e.clientX || e.clientY ? {x:e.clientX,y:e.clientY} : {x:rect.left,y:rect.top})
    }
    document.addEventListener('contextmenu',open)
    return ()=>document.removeEventListener('contextmenu',open)
  },[])

  useLayoutEffect(()=>{
    const el = menu.current
    if (!point || !el) return
    el.style.left = Math.max(8,Math.min(point.x,innerWidth-el.offsetWidth-8))+'px'
    el.style.top = Math.max(8,Math.min(point.y,innerHeight-el.offsetHeight-8))+'px'
    el.querySelector('a')?.focus({preventScroll:true})
    const close = () => setPoint(null)
    const outside = (e:Event) => {if(!el.contains(e.target as Node)) close()}
    document.addEventListener('pointerdown',outside,true)
    document.addEventListener('focusin',outside)
    window.addEventListener('blur',close)
    window.addEventListener('scroll',close)
    window.addEventListener('resize',close)
    return ()=>{
      document.removeEventListener('pointerdown',outside,true)
      document.removeEventListener('focusin',outside)
      window.removeEventListener('blur',close)
      window.removeEventListener('scroll',close)
      window.removeEventListener('resize',close)
    }
  },[point])

  useEffect(()=>{
    if (!notice) return
    const timer = setTimeout(()=>setNotice(''),2200)
    return ()=>clearTimeout(timer)
  },[notice])

  function dismiss() {
    setPoint(null)
    previous.current?.focus({preventScroll:true})
  }

  async function copy(text:string,message:string) {
    dismiss()
    try {
      await navigator.clipboard.writeText(text)
      setNotice(message)
    } catch {
      window.prompt('Copy this text',text)
    }
  }

  return <>
    {point && <div ref={menu} className="quick-menu" role="menu" aria-label="TechFoundry shortcuts"
      data-lenis-prevent="" onKeyDown={e=>{
        if (e.key==='Escape') return dismiss()
        const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role=menuitem]'))
        const index = items.indexOf(document.activeElement as HTMLElement)
        if (e.key===' ' && e.target instanceof HTMLAnchorElement) {
          e.preventDefault()
          e.target.click()
        }
        if (!['Home','End','ArrowDown','ArrowUp'].includes(e.key)) return
        e.preventDefault()
        const next = e.key==='Home'?0:e.key==='End'?items.length-1:index+(e.key==='ArrowUp'?-1:1)
        items[(next+items.length)%items.length].focus()
      }}>
      <div className="quick-title"><img src={markUrl} width="19" height="19" alt=""/>TechFoundry<kbd>Esc</kbd></div>
      <a href="/projects/" onClick={dismiss} role="menuitem"><Icon name="work"/>Projects</a>
      <a href="/people/" onClick={dismiss} role="menuitem"><Icon name="people"/>People</a>
      <hr/>
      <button role="menuitem" onClick={()=>copy(location.href,'Page link copied')}><Icon name="link"/>Copy page link</button>
      <button role="menuitem" onClick={()=>copy('team@techfoundry.in','Email copied')}><Icon name="email"/>Copy email</button>
      <hr/>
      <a href="#top" onClick={dismiss} role="menuitem"><Icon name="top"/>Back to top</a>
    </div>}
    {notice && <div className="quick-notice" role="status">{notice}</div>}
  </>
}
