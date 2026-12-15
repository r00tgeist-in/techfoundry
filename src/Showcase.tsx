import { Icon } from './assets/icons/Icon'
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Bubbles, Collaborator, Sticker } from './assets/StudioArt'
import { projects } from './Projects'

const papers = [
  ['Lilac', '#ded9ff'],
  ['Mint', '#cef1de'],
  ['Peach', '#ffd7bf'],
  ['White', '#fff']
]

function Handles() {
  return <span className="handles" aria-hidden="true"><i/><i/><i/><i/></span>
}

function drawSequence(board: HTMLElement, field: HTMLInputElement) {
  const get = (selector: string) => board.querySelector<HTMLElement>(selector)!
  const a = get('.aaryaman'), n = get('.nilay')
  const art = get('.bubble-layer'), seal = get('.seal-layer')
  const headline = get('.headline')
  const card = get('.poster')
  const swatches = board.querySelectorAll('.swatches .paint')
  const timeline = gsap.timeline({ paused:true })

  // Work in board-relative coordinates so each pointer lands on its layer
  // even when the layout changes from landscape to portrait.
  function target(el: Element, u: number, v: number) {
    const b = board.getBoundingClientRect(), box = el.getBoundingClientRect()
    return {left: (box.left-b.left+box.width*u)/b.width*100+'%',
      top: (box.top-b.top+box.height*v)/b.height*100+'%'}
  }
  const typeAt = target(headline,.65,.65)
  gsap.set([art,seal],{clearProps:'transform,transformOrigin'})
  const resizeAt = target(art,0,1)
  const stampAt = target(seal,.72,.75)
  gsap.set(art,{transformOrigin:'100% 0%',scale:.68})
  const grabAt = target(art,0,1)
  const swatch = target(swatches[0],.5,.5)
  const begin = () => {
    field.style.removeProperty('font-size')
    field.value = 'Hey.'
    card.style.setProperty('--paper',papers[3][1])
    swatches.forEach((s,i)=>s.setAttribute('aria-pressed', String(i===3)))
  }
  const tint = () => {
    card.style.setProperty('--paper',papers[0][1])
    swatches.forEach((s,i)=>s.setAttribute('aria-pressed', String(i===0)))
  }
  const ring = (el:HTMLElement) => el.querySelector('.handles')!
  const press = (el:HTMLElement, at:number) => {
    timeline.to(el,{scale:.78,repeat:1,yoyo:true,duration:.115},at)
  }

  // Derive discrete edits from time so a fast seek or rewind restores the same frame.
  begin()
  let lilac = false
  timeline.eventCallback('onUpdate',()=>{
    const time = timeline.time()
    if (lilac !== (time>=3.8)) {
      lilac = !lilac
      if (lilac) tint()
      else begin()
    }
    const text = time<1.3 ? 'Hey.' : 'Hello.'.slice(0,1+Math.floor((time-1.3)/.16))
    if(field.value!==text) field.value=text
  })
  timeline.set([n,a],{opacity:1,scale:1})
    .set(n,{left:'4%',top:'15%'}).set(a,{left:'85%',top:'12%'})
    .set([ring(headline),ring(art),ring(seal)],{opacity:0})
    .set(seal,{scale:0,rotation:-35})
    .to(n,{...typeAt,duration:.88,ease:'power3.inOut'},.1)
    .to(a,{...grabAt,duration:1.05,ease:'power2.inOut'},.22)
    .set(ring(headline),{opacity:1},.96)
    .set(ring(art),{opacity:1},1.25)
    .to(art,{scale:1,duration:1.2,ease:'power3.inOut'},1.5)
    .to(a,{...resizeAt,duration:1.2,ease:'power3.inOut'},1.5)
    .to(n,{...target(headline,.9,.78),duration:1.1},1.38)
  press(n,.9)
  press(a,1.18)
  timeline.set(ring(headline),{opacity:0},2.65)
    .to(n,{...swatch,duration:1.05,ease:'power3.inOut'},2.7)
    .to(a,{...target(art,.54,.37),duration:1,ease:'power2.inOut'},2.95)
    .set(ring(art),{opacity:0},4)
    .to(a,{...stampAt,duration:.86,ease:'power3.inOut'},4)
    .to(n,{...target(headline,.68,.85),duration:1.45,ease:'power2.inOut'},4.15)
    .to(seal,{scale:1,rotation:0,duration:.62,ease:'back.out(2.2)'},4.87)
    .set(ring(seal),{opacity:1},5.22)
    .to(a,{...target(art,.7,.24),duration:1.15,ease:'power3.inOut'},5.6)
    .set(ring(seal),{opacity:0},6.2)
    .to(n,{...target(headline,.82,.49),duration:.95,ease:'power2.inOut'},5.94)
    .set(ring(headline),{opacity:1},6.8)
  press(n,3.71)
  press(a,4.78)
  return timeline
}

export function Showcase() {
  const board = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const animation = useRef<gsap.core.Timeline | null>(null)
  const manual = useRef(false)
  const drag = useRef<{x:number;y:number;left:number;top:number} | null>(null)

  function finish() {
    if (!animation.current) return
    animation.current.progress(1).kill()
    animation.current = null
  }
  function play() {
    const root = board.current!
    finish()
    root.classList.remove('editing')
    root.querySelectorAll<HTMLElement>('.movable').forEach(layer=>{
      layer.style.removeProperty('left')
      layer.style.removeProperty('top')
    })
    manual.current = true
    animation.current = drawSequence(root,input.current!)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish()
    else animation.current.play()
  }
  useEffect(()=>{
    const root = board.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    gsap.registerPlugin(ScrollTrigger)
    const reel = root.closest('.reel')!
    const sync = (trigger:ScrollTrigger) => {
      if (manual.current || reduced.matches) return
      animation.current?.progress(Math.max(.001,Math.min(1,trigger.progress*1.08)))
    }
    const track = ScrollTrigger.create({
      trigger:reel,start:'top top',end:()=>'+='+(reel.clientHeight-root.parentElement!.clientHeight),
      onUpdate:sync,onRefresh:sync
    })
    const layout = () => {
      if (reduced.matches) return finish()
      if (manual.current) return
      animation.current?.kill()
      animation.current = drawSequence(root,input.current!)
      sync(track)
    }
    const observer = new ResizeObserver(layout)
    observer.observe(root)
    reduced.addEventListener('change',layout)
    return ()=>{
      observer.disconnect()
      track.kill()
      reduced.removeEventListener('change',layout)
      animation.current?.kill()
      animation.current = null
    }
  },[])

  function takeOver() {
    manual.current = true
    if (animation.current) {
      animation.current.kill()
      animation.current = null
      const root = board.current!
      gsap.set(root.querySelectorAll('.handles'), {clearProps:'opacity'})
      gsap.set(root.querySelector('.seal-layer'), {clearProps:'transform'})
      gsap.to(root.querySelector('.bubble-layer'),{scale:1,duration:.24,overwrite:true})
    }
    board.current!.classList.add('editing')
  }
  function position(el: HTMLElement,x: number,y: number) {
    const parent = el.offsetParent as HTMLElement
    const clamp=(n:number,limit:number)=>Math.max(0,Math.min(n,limit))
    el.style.left=100*clamp(x,parent.clientWidth-el.offsetWidth)/parent.clientWidth+'%'
    el.style.top=100*clamp(y,parent.clientHeight-el.offsetHeight)/parent.clientHeight+'%'
  }
  function down(e:PointerEvent<HTMLButtonElement>) {
    if(!e.isPrimary || e.button !== 0) return
    takeOver()
    const el=e.currentTarget
    el.focus({preventScroll:true})
    el.setPointerCapture(e.pointerId)
    drag.current={x:e.clientX,y:e.clientY,left:el.offsetLeft,top:el.offsetTop}
  }
  function move(e:PointerEvent<HTMLButtonElement>) {
    const start=drag.current
    if(!start || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    position(e.currentTarget,start.left+e.clientX-start.x,start.top+e.clientY-start.y)
  }
  function key(e:KeyboardEvent<HTMLButtonElement>) {
    const el=e.currentTarget
    const step=e.shiftKey?24:6
    if(!e.key.startsWith('Arrow')) return
    takeOver()
    e.preventDefault()
    position(el,el.offsetLeft+step*Number(e.key==='ArrowRight')-step*Number(e.key==='ArrowLeft'),
      el.offsetTop+step*Number(e.key==='ArrowDown')-step*Number(e.key==='ArrowUp'))
  }
  const handle = {onPointerDown:down,onPointerMove:move,onLostPointerCapture:()=>{drag.current=null},onKeyDown:key}
  return <section id="showcase" className="studio" aria-label="Collaborative design demo">
    <div className="bar studio-top">
      <h2>Design playground</h2>
      <button type="button" className="replay" onClick={play}>
        <Icon name="replay"/>
        Replay
      </button>
    </div>
    <div className="workspace" ref={board}>
      <div className="poster">
        <div className="poster-top">
          <strong><Icon name="chat"/>{projects[0].name}</strong>
          <a href="https://github.com/aaryamanshrivastav0106/straytext">GitHub <Icon name="external"/></a>
        </div>
        <div className="poster-copy">
          <div className="headline">
            <input ref={input} defaultValue="Hello." aria-label="Edit the poster headline" autoComplete="off"
              maxLength={18} spellCheck={false} onFocus={e=>{takeOver();e.target.select()}}
              onInput={e=>{
                const field = e.currentTarget
                field.style.fontSize = '1em'
                if (field.scrollWidth > field.clientWidth)
                  field.style.fontSize = field.clientWidth / (field.scrollWidth + 4) + 'em'
              }}
              onKeyDown={e=>{if(e.key==='Enter') e.preventDefault()}}/>
            <Handles/>
          </div>
          <p>Chat and share files directly between browsers.</p>
        </div>
        <div className="poster-note">Peer-to-peer &nbsp; / &nbsp; WebRTC</div>
        <button type="button" className="movable bubble-layer" aria-label="Move speech bubbles" {...handle}>
          <Bubbles/><Handles/>
        </button>
        <button type="button" className="movable seal-layer" aria-label="Move smiley sticker" {...handle}>
          <Sticker/><Handles/>
        </button>
      </div>
      <div className="swatches" role="group" aria-label="Artboard background">
        <button className="type-tool" onClick={()=>{input.current!.focus({preventScroll:true}); input.current!.select()}} aria-label="Edit text"><Icon name="type"/></button>
        {papers.map(([label,color],i)=><button key={label} className="paint" aria-label={label}
          aria-pressed={i===0} style={{background:color}} onClick={e=>{
            takeOver()
            board.current!.querySelector<HTMLElement>('.poster')!.style.setProperty('--paper',color)
            board.current!.querySelectorAll('.paint').forEach(el=>el.setAttribute('aria-pressed',String(e.currentTarget===el)))
          }}/>)}
      </div>
      <Collaborator name="Nilay"/><Collaborator name="Aaryaman"/>
    </div>
    <div className="bar studio-bottom"><span>Drag the artwork or edit the headline.</span><a href="/projects/">All projects <Icon name="external"/></a></div>
  </section>
}
