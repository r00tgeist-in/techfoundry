import { Icon } from './assets/icons/Icon'
import { useEffect, useRef, useState } from 'react'
import { Brand } from './assets/Brand'
import { routes, Footer } from './Pages'

const links = ['Index', 'Collective', 'Work', 'People', 'r00tgeist']

function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)

  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const element = header.current!
    const desktop = matchMedia('(hover: hover) and (pointer: fine)')
    let nearTop = false
    const update = () => {
      element.classList.toggle('header-away', desktop.matches && window.scrollY > element.offsetHeight && !nearTop)
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const visible = !element.classList.contains('header-away')
      nearTop = event.clientY <= (visible ? element.offsetHeight : 12)
      update()
    }
    const leave = () => {
      nearTop = false
      update()
    }
    window.addEventListener('scroll', update, {passive: true})
    window.addEventListener('pointermove', move, {passive: true})
    document.documentElement.addEventListener('pointerleave', leave)
    desktop.addEventListener('change', update)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      desktop.removeEventListener('change', update)
    }
  }, [])
  useEffect(() => {

    const close = () => setOpen(false)
    function escape(event: KeyboardEvent) {
      if (open && event.key === 'Escape') {
        close()
        button.current?.focus()
      }
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest("header")) close()
    }
    document.addEventListener("pointerdown", outside)
    window.addEventListener('keydown', escape)
    window.addEventListener('pageshow', close)
    return () => {
      document.removeEventListener("pointerdown", outside)
      window.removeEventListener('keydown', escape)
      window.removeEventListener('pageshow', close)
    }
  }, [open])
  return <header ref={header} onBlur={e => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }}>
    <Brand/>
    <button ref={button} aria-controls="navigation" aria-expanded={open}
      className="toggle"
      onPointerUp={e => { if (e.pointerType === "touch") setOpen(value => !value) }}
      onClick={e => {
        if ((e.nativeEvent as PointerEvent).pointerType !== "touch") setOpen(value => !value)
      }}>{open ? 'Close' : 'Menu'}</button>
    <nav onClick={() => setOpen(false)} id="navigation" className={open ? 'open' : ''} aria-label="Main">
      {links.map((label, i) => <a href={routes[i].path} key={label} className="page"
        aria-current={routes[i].path === path ? 'page' : undefined}>{label}</a>)}
    </nav>
    <a className="pill" href="/contact/">Get in touch <Icon name="arrow"/></a>
  </header>
}

export function App({ path }: { path: string }) {
  const { Page } = routes.find(route => route.path === path) ?? routes[0]
  return <>
    <div id="top" aria-hidden="true"/>
    <Header key={path} path={path}/>
    <main tabIndex={-1}><Page/></main>
    {path === '/contact/'
      ? <div className="end"><Brand inverse/><a href="/">Return to index <Icon name="arrow"/></a></div>
      : <Footer/>}
  </>
}
