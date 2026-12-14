import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, Group, InstancedMesh, Matrix4,
  Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, SRGBColorSpace,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { basePath, accentPath } from './mark'

// Studio reflections in view space. The grain stays fixed to each machined face.
function finish(color: string, polish: number) {
  return new ShaderMaterial({
    uniforms: { tint: { value: new Color(color) }, polish: { value: polish } },
    vertexShader: `
      varying vec3 N;
      varying vec3 local;
      void main() {
        local = position;
        vec4 p = vec4(position,1.);
        vec3 n = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
          n = mat3(instanceMatrix) * n;
        #endif
        N = normalMatrix * n;
        gl_Position = projectionMatrix * modelViewMatrix * p;
      }`,
    fragmentShader: `
      uniform vec3 tint;
      uniform float polish;
      varying vec3 N;
      varying vec3 local;
      float band(float x, float w){return exp(-x*x/(w*w));}
      void main() {
        vec3 n = normalize(N);
        vec3 r = reflect(vec3(0.,0.,-1.),n);
        float u = r.x - .45*r.y + .18*local.x + .14*local.z;
        float soft = .35+.34*n.y-.13*n.x+.15*n.z;
        float key = .85*band(u+.32,.38) + .46*band(u-1.,.3) + .6*band(r.y+.81,.17);
        float rim = .84*band(u+.78,.07)+.9*band(u-.55,.035)+.54*band(r.y-.1,.08);
        float grain = fract(sin(dot(floor(local.xz*vec2(50.,720.)),vec2(9.29,41.17)))*13758.);
        vec3 lit = tint * (soft + key*.58 + .105*(grain-.5));
        lit += vec3(.91,.94,1.)*polish*(rim+.23*key+.26*pow(1.-abs(n.z),3.));
        gl_FragColor = vec4(lit,1.);
        #include <colorspace_fragment>
      }`
  })
}

function engraving(lightweight: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = lightweight ? 512 : 1024
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / 1024, canvas.height / 1024)
  ctx.save()
  ctx.translate(512,478)
  ctx.scale(.71,.71)
  ctx.translate(-300,-300)
  ctx.fillStyle = '#171b24'
  ctx.fill(new Path2D(basePath))
  ctx.fillStyle = '#022ee5'
  ctx.fill(new Path2D(accentPath))
  ctx.restore()
  ctx.fillStyle = '#222938'
  ctx.font = 'bold 54px Inter, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('techfoundry',512,748)
  ctx.font = '22px monospace'
  ctx.fillText('DEVELOPMENT  /  ENGINEERING',512,800)
  ctx.textAlign = 'left'
  ctx.fillText('TF   /   01',72,100)
  ctx.fillStyle = '#002ee4'
  ctx.beginPath()
  ctx.moveTo(947,75)
  ctx.lineTo(947,122)
  ctx.lineTo(900,75)
  ctx.fill()
  ctx.fillStyle = '#222938'
  for(let i=0;i<42;i++) ctx.fillRect(75+i*6,912,i%3===0?4:2,34)
  ctx.fillText('INDIA',879,941)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = lightweight ? 1 : 4
  const decal = new Mesh(new PlaneGeometry(3.61,3.61), new MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  decal.rotation.x = -Math.PI/2
  decal.position.y = .155
  return decal
}

export function processor(lightweight: boolean) {
  const body = new Group()
  const lid = new Group(), core = new Group(), board = new Group(), socket = new Group()
  body.add(lid,core,board,socket)
  const silver = finish('#c4c8cf',.74)
  const edge = finish('#e5e8ed',1.1)
  const carbon = finish('#161b24',.09)
  const graphite = finish('#39404f',.22)
  const blue = finish('#002be6',.25)
  const alloy = finish('#d5b377',.55)
  function plate(parent: Group, width: number, height: number, y: number, material: ShaderMaterial, radius=.045) {
    const part = new Mesh(new RoundedBoxGeometry(width,height,width,lightweight ? 1 : 3,radius),material)
    part.position.y = y
    parent.add(part)
  }
  function repeat(parent: Group, geometry: BoxGeometry | CylinderGeometry, material: ShaderMaterial,
    count: number, place: (item: Object3D, index: number) => void) {
    const mesh = new InstancedMesh(geometry,material,count)
    const item = new Object3D()
    for(let i=0;i<count;i++){
      place(item,i)
      item.updateMatrix()
      mesh.setMatrixAt(i,item.matrix)
    }
    parent.add(mesh)
  }
  function perimeter(item: Object3D, i: number, perSide: number, distance: number, y: number, spacing: number) {
    const angle = Math.floor(i/perSide)*Math.PI/2
    item.rotation.y = angle
    item.position.set((i%perSide-(perSide-1)/2)*spacing,y,distance)
      .applyMatrix4(new Matrix4().makeRotationY(angle))
  }

  // Milled heat spreader, polished edges and a thin graphite gasket.
  plate(lid,3.68,.30,0,silver,.12)
  plate(lid,3.72,.065,-.1,edge,.03)
  plate(lid,3.6,.085,-.17,carbon)
  plate(lid,3.38,.043,-.22,graphite)
  lid.add(engraving(lightweight))
  repeat(lid,new BoxGeometry(.045,.075,.015),carbon,4*18,
    (item,i)=>perimeter(item,i,18,1.842,.013,.095))

  // Silicon tiles and parallel traces on the interposer.
  plate(core,3.48,.13,0,carbon)
  plate(core,3.42,.032,.073,graphite)
  repeat(core,new BoxGeometry(.022,.012,.62),alloy,4*38,
    (item,i)=>perimeter(item,i,38,1.32,.095,.052))
  plate(core,2.15,.09,.128,edge)
  plate(core,2.08,.066,.169,carbon)
  repeat(core,new BoxGeometry(.48,.05,.48),blue,16,(item,i)=>
    item.position.set((i%4-1.5)*.506,.209,(Math.floor(i/4)-1.5)*.506))
  repeat(core,new BoxGeometry(.085,.13,.055),silver,4*28,
    (item,i)=>perimeter(item,i,28,1.74,0,.112))

  plate(board,4.18,.18,0,blue,.085)
  plate(board,4.185,.021,-.032,edge)
  plate(board,3.95,.06,-.115,carbon)
  plate(board,3.48,.035,.092,graphite)
  repeat(board,new BoxGeometry(.067,.045,.22),alloy,4*35,
    (item,i)=>perimeter(item,i,35,1.894,.097,.103))
  repeat(board,new BoxGeometry(.115,.082,.16),carbon,4*20,
    (item,i)=>perimeter(item,i,20,1.62,.125,.153))
  repeat(board,new CylinderGeometry(.085,.085,.019,24),edge,4,
    (item,i)=>perimeter(item,i,1,1.875,.098,0))

  plate(socket,3.94,.19,0,graphite,.08)
  plate(socket,4,.04,.083,silver)
  plate(socket,3.82,.13,-.132,carbon)
  plate(socket,3.76,.04,-.198,graphite)
  repeat(socket,new CylinderGeometry(.033,.024,.26,lightweight ? 5 : 8),alloy,23*23,(item,i)=>
    item.position.set((i%23-11)*.151,-.34,(Math.floor(i/23)-11)*.151))
  repeat(socket,new BoxGeometry(.052,.162,.045),silver,4*38,
    (item,i)=>perimeter(item,i,38,1.971,-.012,.095))

  function spread(amount: number) {
    lid.position.y = .49 + amount * 1.12
    core.position.y = .025 + amount * .37
    board.position.y = -.21 - amount * .34
    socket.position.y = -.46 - amount * 1.02
  }
  function dispose() {
    body.traverse(obj => {
      if (obj instanceof InstancedMesh) obj.dispose()
      if (obj instanceof Mesh) {
        obj.geometry.dispose()
        if (obj.material instanceof MeshBasicMaterial) obj.material.map?.dispose()
      }
    })
    for (const material of [silver,edge,carbon,graphite,blue,alloy]) material.dispose()
  }
  return {body, spread, dispose}
}
