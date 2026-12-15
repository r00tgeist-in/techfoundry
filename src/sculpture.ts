import { OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { gsap } from 'gsap'
import { processor } from './processor'

const views = [
  { spread: .28, pitch: .70, yaw: -.53, roll: -.105 },
  { spread: 1.24, pitch: .42, yaw: -.76, roll: .025 },
  { spread: .06, pitch: -.69, yaw: .49, roll: -.12 },
]

export function createSculpture(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2',{alpha:true, antialias:true})
  if (!context) return null
  const renderer = new WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const camera = new OrthographicCamera(-4,4,4,-4,.1,30)
  camera.position.z = 12
  const scene = new Scene()
  const model = processor()
  scene.add(model.body)
  const pose = { ...views[0] }
  let index = 0, rotation = 0, aspect = 1, visible = false, dirty = true
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
  let last = 0, elapsed = 0
  function draw() {
    const scroll = paused ? 0 : Math.min(1, window.scrollY / innerHeight)
    const turn = scroll * scroll * (3 - 2 * scroll)
    const spread = pose.spread + (1.36 - pose.spread) * Math.sin(Math.PI * turn)
    model.spread(spread)
    model.body.rotation.set(pose.pitch * (1-turn) + .95*turn - .36*Math.sin(Math.PI*turn) + .075*Math.sin(elapsed*.71),
      pose.yaw + rotation + 2.2*turn + .24*Math.sin(elapsed*.48),pose.roll + turn * .24,'ZXY')
    const half = Math.max(3.18 / aspect, 2.65 + .49*spread)
    camera.left = -half*aspect
    camera.right = half*aspect
    camera.top = half
    camera.bottom = -half
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    dirty = false
  }
  const observer = new ResizeObserver(([entry]) => {
    const {width,height} = entry.contentRect
    if (!height || !width) return
    aspect = width / height
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.5),2,1680/Math.max(width,height)))
    renderer.setSize(width,height,false)
    draw()
  })
  observer.observe(canvas.parentElement!)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    dirty = true
  })
  visibility.observe(canvas.parentElement!)
  let frame = 0
  function tick(ms: number) {
    frame = requestAnimationFrame(tick)
    const time = ms / 1000
    if (!visible || document.hidden || (!dirty && (paused || time-last < .025))) return
    if (!paused) elapsed += Math.min(.05,time-last)
    last = time
    draw()
  }
  frame = requestAnimationFrame(tick)
  return {
    select(i: number) {
      if (i === index) return
      index = i
      pose.yaw += rotation % (2*Math.PI)
      rotation = elapsed = 0
      gsap.killTweensOf(pose)
      if (paused) Object.assign(pose, views[i])
      else gsap.to(pose, {...views[i], duration: 1.12, ease: 'power3.inOut'})
      dirty = true
    },
    rotate(delta: number) { rotation += delta; dirty = true },
    pause(value: boolean) {
      paused = value
      if (value && gsap.isTweening(pose)) {
        gsap.killTweensOf(pose)
        Object.assign(pose,views[index])
      }
      dirty = true
    },
    dispose() {
      gsap.killTweensOf(pose)
      cancelAnimationFrame(frame)
      visibility.disconnect()
      observer.disconnect()
      model.dispose()
      renderer.dispose()
    }
  }
}
export type Sculpture = NonNullable<ReturnType<typeof createSculpture>>
