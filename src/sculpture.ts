import { OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { gsap } from 'gsap'
import { processor } from './processor'

const views = [
  { spread: .28, pitch: .70, yaw: -.53, roll: -.105 },
  { spread: 1.24, pitch: .42, yaw: -.76, roll: .025 },
  { spread: .06, pitch: -.69, yaw: .49, roll: -.12 },
]

export function createSculpture(canvas: HTMLCanvasElement, lightweight: boolean) {
  const context = canvas.getContext('webgl2',{
    alpha: true, antialias: !lightweight, powerPreference: 'low-power',
  })
  if (!context) return null
  const renderer = new WebGLRenderer({canvas,context,alpha:true})
  const camera = new OrthographicCamera(-4,4,4,-4,.1,30)
  camera.position.z = 12
  const scene = new Scene()
  const model = processor(lightweight)
  scene.add(model.body)
  const pose = { ...views[0] }
  let index = 0, rotation = 0, aspect = 1, visible = false
  let paused = lightweight || matchMedia('(prefers-reduced-motion: reduce)').matches
  let last = 0, elapsed = 0
  function draw() {
    const scroll = paused ? 0 : Math.min(1, window.scrollY / innerHeight)
    const spread = pose.spread + scroll * .48
    model.spread(spread)
    model.body.rotation.set(pose.pitch - scroll * .3 + .075*Math.sin(elapsed*.71),
      pose.yaw + rotation + .24*Math.sin(elapsed*.48),pose.roll + scroll * .18,'ZXY')
    const half = Math.max(3.18 / aspect, 2.65 + .49*spread)
    camera.left = -half*aspect
    camera.right = half*aspect
    camera.top = half
    camera.bottom = -half
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
  }
  // Only run a frame loop while the model is visible and animating.
  // Manual rotation and pose changes request one frame even when paused.
  let frame = 0, timer = 0
  const interval = 1000 / (lightweight ? 16 : 30)
  function stop() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    frame = timer = last = 0
  }
  function requestDraw() {
    if (frame || !visible || document.hidden) return
    clearTimeout(timer)
    frame = requestAnimationFrame(tick)
  }
  function tick(ms: number) {
    frame = 0
    if (!visible || document.hidden) return
    if (!paused && last) elapsed += Math.min(.1,(ms-last)/1000)
    last = ms
    draw()
    if (!paused) timer = window.setTimeout(requestDraw, Math.max(0,interval - (performance.now()-ms) - 5))
  }
  function syncVisibility() {
    stop()
    requestDraw()
  }
  document.addEventListener('visibilitychange', syncVisibility)
  const observer = new ResizeObserver(([entry]) => {
    const {width,height} = entry.contentRect
    if (!height || !width) return
    aspect = width / height
    const scale = Math.min(devicePixelRatio, lightweight ? 1 : 1.5,
      (lightweight ? 512 : 1080) / Math.max(width,height))
    renderer.setSize(Math.round(width*scale), Math.round(height*scale), false)
    requestDraw()
  })
  observer.observe(canvas.parentElement!)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncVisibility()
  })
  visibility.observe(canvas.parentElement!)
  return {
    select(i: number) {
      if (i === index) return
      index = i
      pose.yaw += rotation % (2*Math.PI)
      rotation = elapsed = 0
      gsap.killTweensOf(pose)
      if (paused) Object.assign(pose, views[i])
      else gsap.to(pose, {...views[i], duration: 1.12, ease: 'power3.inOut'})
      requestDraw()
    },
    rotate(delta: number) { rotation += delta; requestDraw() },
    pause(value: boolean) {
      paused = value
      if (value && gsap.isTweening(pose)) {
        gsap.killTweensOf(pose)
        Object.assign(pose,views[index])
      }
      syncVisibility()
    },
    dispose() {
      gsap.killTweensOf(pose)
      stop()
      document.removeEventListener('visibilitychange', syncVisibility)
      visibility.disconnect()
      observer.disconnect()
      model.dispose()
      renderer.dispose()
      if (!context.isContextLost()) renderer.forceContextLoss()
    }
  }
}
export type Sculpture = NonNullable<ReturnType<typeof createSculpture>>
