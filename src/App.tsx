import { useEffect, useRef, useState } from 'react'
import { Brand } from './Brand'
import { routes, Footer } from './Pages'

const links = ['Index', 'Collective', 'Work', 'People', 'r00tgeist']

function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)

  const button = useRef<HTMLButtonElement>(null)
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
  return <header id="top" onBlur={e => {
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
    <a className="pill" href="/contact/">Get in touch <svg aria-hidden="true"><use href="#arrow"/></svg></a>
  </header>
}

export function App({ path }: { path: string }) {
  const { Page } = routes.find(route => route.path === path) ?? routes[0]
  return <>
    <svg aria-hidden="true" className="symbols">
      <symbol id="arrow" viewBox="0 0 24 24">
        <path d="M3 12h18m-8-8 8 8-8 8" fill="none" stroke="currentColor" strokeWidth="1.6"/>
      </symbol>
    </svg>
    <Header key={path} path={path}/>
    <main tabIndex={-1}><Page/></main>
    {path === '/contact/'
      ? <div className="end"><Brand inverse/><a href="/">Return to index →</a></div>
      : <Footer/>}
  </>
}
