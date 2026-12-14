import { useEffect, useRef, useState } from 'react'
import type { Sculpture } from './sculpture'
import { isLowPowerDevice } from './performance'

const names = ['Processor', 'Layers', 'Contacts']

export function Gallery() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<Sculpture | null>(null)
  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState<'poster' | 'loading' | 'live' | 'unavailable'>('poster')
  const live = status === 'live'
  const [requested, setRequested] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const drag = useRef<number | null>(null)

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    const lightweight = isLowPowerDevice()
    setPaused(lightweight)
    setRequested(!lightweight)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!requested) return
    const element = canvas.current!
    let active = true
    const lost = () => {
      if (!active) return
      scene.current?.dispose()
      scene.current = null
      setStatus('unavailable')
    }
    setStatus('loading')
    element.addEventListener('webglcontextlost', lost)
    import('./sculpture').then(({ createSculpture }) => {
      if (!active) return
      scene.current = createSculpture(element, isLowPowerDevice())
      setStatus(scene.current ? 'live' : 'unavailable')
    }).catch(lost)
    return () => {
      active = false
      element.removeEventListener('webglcontextlost', lost)
      scene.current?.dispose()
      scene.current = null
    }
  }, [requested])
  useEffect(() => { scene.current?.select(index) }, [index, live])
  useEffect(() => { scene.current?.pause(paused || reduced) }, [paused, reduced, live])
  const step = (n: number) => setIndex(i => (i + n + names.length) % names.length)

  return <>
    <div className="stage">
      <div className="art" onPointerDown={event => {
        drag.current = event.clientX
        event.currentTarget.setPointerCapture(event.pointerId)
      }} onPointerMove={event => {
        if (drag.current === null || !scene.current) return
        scene.current.rotate((event.clientX - drag.current) * .012)
        drag.current = event.clientX
      }} onPointerUp={event => {
        if (!live && drag.current !== null && Math.abs(event.clientX - drag.current) > 40)
          step(event.clientX < drag.current ? 1 : -1)
        drag.current = null
      }} onPointerCancel={() => { drag.current = null }}>
        {!live && <img src={'/processor-' + index + '.webp'} alt={names[index]} decoding="async" draggable={false}/>}
        <canvas ref={canvas} aria-label={names[index] + ' view. Use left and right arrows to rotate.'}
          tabIndex={live ? 0 : -1} hidden={!live} onKeyDown={event => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
              event.preventDefault()
              scene.current?.rotate(event.key === 'ArrowRight' ? .3 : -.3)
            }
          }}/>
      </div>
    </div>
    <div className="instrument">
      <span className="model-name">{names[index]}</span>
      {!live && <div>
        {status === 'poster' && <button className="enable-model" onClick={() => setRequested(true)}>Enable 3D</button>}
        {status === 'loading' && <span role="status">Loading 3D…</span>}
        {status === 'unavailable' && <span role="status">Image view</span>}
      </div>}
      {live && <div>Drag to rotate
        {!reduced && <button onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Resume rotation' : 'Pause rotation'}>{paused ? '▶' : 'Ⅱ'}</button>}
      </div>}
    </div>
    <div className="controls" role="group" aria-label="Processor views">
      <span aria-live="polite" aria-atomic="true"><b>0{index + 1}</b> / 03</span>
      <button aria-label="Previous view" onClick={() => step(-1)}><svg aria-hidden="true"><use href="#arrow"/></svg></button>
      <button aria-label="Next view" onClick={() => step(1)}><svg aria-hidden="true"><use href="#arrow"/></svg></button>
    </div>
  </>
}
