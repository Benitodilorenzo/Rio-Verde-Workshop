// Two world-locked windows on the forest from the sun, re-used when turning.
// One resolves the veins of a leaf at arm's length. The other covers the
// middle distance, where the crown of the next tree shadows the whole trail.
// All coordinates are in metres, independent of GPU clip-space conventions.
import * as T from 'three/webgpu'
import {distantLeaves} from './leafShadow.js'
import {closeFronds} from './parting.js'
import { Fn, If, uniform, vec2, vec3, float, texture, dot, mix, abs, max, smoothstep, uv } from 'three/tsl'

function canopyWindow(name,span,reach,back,resolution) {
  const centre=uniform(new T.Vector3())
  const west=uniform(new T.Vector3(1,0,0))
  const down=uniform(new T.Vector3(0,-1,0))
  const towards=uniform(new T.Vector3(0,0,-1))
  const enabled=uniform(0)
  const unit=uniform(1/resolution)
  const depth=new T.DepthTexture(resolution,resolution)
  depth.name=name
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const target=new T.RenderTarget(resolution,resolution,{depthTexture:depth, generateMipmaps:false,format:T.RedFormat})
  target.depthTexture=depth
  target.texture.name='Sonnenstand · '+name
  const thickness=reach+back
  const eye=new T.OrthographicCamera(-span*.5,span*.5,span*.5,-span*.5,0,thickness)
  function coord(point) {
    const local=point.sub(centre)
    return vec3(dot(local,west).div(span).add(.5), dot(local,down).div(span).add(.5),
      float(reach).sub(dot(local,towards)).div(thickness))
  }
  function inside(p) {
    const nd=abs(p.xy.sub(.5))
    return enabled.mul(smoothstep(.394,.498,max(nd.x,nd.y)).oneMinus())
      .mul(smoothstep(0,.068,p.z)).mul(smoothstep(.932,1,p.z).oneMinus())
  }
  function shade(point,normal,fallback,soft=false,solid=false,choose=false){
    // Offset by local texel width and slope. This keeps both sides of
    // translucent leaves free from detached shadows and grazing acne.
    const slope=dot(normal,towards)
    const facing=solid?normal:normal.mul(smoothstep(-.19,.19,slope).mul(2).sub(1)).add(towards.mul(smoothstep(0,.19,abs(slope)).oneMinus().mul(.48)))
    const bias=unit.mul(span).mul(abs(slope).oneMinus().mul(1.02).add(soft?1.1:.681))
    const p=coord(point.add(facing.mul(bias)))
    const z=p.z.sub(unit.mul(span*.445/thickness))
    const lookup=(i,j)=>texture(depth,p.xy.add(vec2(i,j).mul(unit))).compare(z)
    const direct=soft ? lookup(.57,-.52).add(lookup(-.63,-.26)).add(lookup(.14,.73)).mul(1/3)
                      : texture(depth,p.xy).compare(z)
    if(!choose)return mix(fallback,direct,inside(p))
    const weight=inside(p)
    return Fn(()=>{
      const visibility=float(0).toVar()
      If(weight.lessThan(1),()=>{visibility.assign(fallback)})
      If(weight.greaterThan(0),()=>{visibility.assign(mix(visibility,direct,weight))})
      return visibility
    })()
  }
  function direction(d){return vec3(dot(d,west).div(span),dot(d,down).div(span),dot(d,towards).div(-thickness))}
  return {direction,centre,west,down,towards,unit,enabled,resolution,span,reach,back,eye,depth,target,coord,inside,shade}
}
// A camera move must never be able to replace a visible shadow map. Project
// into the inactive texture and feather the two *visibility* estimates in world
// coordinates. The far and near updates run independently. Nothing is blended
// in screen space, so there is no history trailing behind the moving player.
function pair(name,span,reach,back,n) {
  const a=canopyWindow(name+' A',span,reach,back,n)
  const b=canopyWindow(name+' B',span,reach,back,n)
  const f=uniform(0)
  // f is a draw-uniform. Outside a handoff the second set of projections
  // and depth fetches can be skipped on the whole wavefront together.
  function blend(sample){
    return Fn(()=>{
      const value=float(0).toVar()
      If(f.lessThan(1),()=>{value.assign(sample(a))})
      If(f.greaterThan(0),()=>{value.assign(mix(value,sample(b),f))})
      return value
    })()
  }
  function beam(point){
    const read=w=>{
      const p=w.coord(point)
      return texture(w.depth,p.xy).compare(p.z).mul(w.inside(p))
    }
    return blend(read)
  }
  function shade(point,normal,fallback,soft=false,solid=false,choose=false){
    return blend(w=>w.shade(point,normal,fallback,soft,solid,choose))
  }
  function line(origin,stride){
    function project(w){
      const offset=w.coord(origin).toVar(),step=w.direction(stride).toVar()
      return t=>{
        const p=offset.add(step.mul(t))
        return texture(w.depth,p.xy).compare(p.z).mul(w.inside(p))
      }
    }
    const l=project(a),r=project(b)
    return t=>blend(w=>w===a?l(t):r(t))
  }
  return {a,b,f,beam,shade,line}
}
const close=pair('Kronenfenster',36,54,29,1792)
const grove=pair('Kronendach',136,117,91,1664)
export const beamAt=close.beam
export const outerBeam=grove.beam
export const nearLine=close.line,farLine=grove.line
export function occlusion(point,normal,fallback,soft=true,solid=false,choose=false) {
  return close.shade(point,normal,grove.shade(point,normal,fallback,false,solid,choose),soft,solid,choose)
}

function caster(tex, source, threshold=.49) {
  const shade=new T.NodeMaterial()
  shade.name='Schattenriss '+(source?.name||'Holz')
  shade.side=T.DoubleSide
  shade.colorWrite=false
  shade.colorNode=vec3(0)
  if(tex){
    shade.opacityNode=texture(tex,uv()).a
    shade.alphaTest=threshold
  }
  if(source){
    shade.positionNode=source.positionNode
    // The camera's far silhouette must never cut holes in a sun map.
    if(source.maskNode&&!source.userData.viewVeil)shade.maskNode=source.maskNode
  }
  return shade
}

function castingView(pair, distant=false, single=false) {
  // On a cut both exposures have exactly the new transform. Until the
  // next real handoff, the first window can represent both. Allocate
  // the depth target up front so every binding remains valid.
  let identical=false
  let shadowOwners,leafMaterial
  const {a,b,f}=pair
  const {resolution,span,reach,back}=a
  const volume=new T.Scene(),memory=new WeakMap()
  const shadowLeaves=distant?distantLeaves():null
  const origin=new T.Vector3(1000,1000,1000),tmp=new T.Vector3()
  const sky=new T.Vector3(0,1,0)
  let last=-100, generation=-1, prevRange=resolution, active=a
  const saved=[]
  const duration=distant?1.32:.67
  let mixPhase=1,previousTime=-1,solarBlend=false
  const recorded=[],drawn=new Set()
  let waiting=-1
  const lastEye=origin.clone()
  let restX=Infinity,restZ=Infinity,stillAt=-100
  function remember(size){
    waiting=-1
    recorded.length=0
    const texel=span/size
    for(const p of closeFronds())for(const owner of p.loose.values()){
      const sheet=owner.slices[0]
      if(!owner.moved||owner.sleep||!(owner.residual>texel)||!sheet?.foil||
          !sheet.air?.physical||!drawn.has(sheet.buffer))continue
      // Only a sheet in this projection can leave a silhouette in it.
      tmp.set(owner.x,owner.y,owner.z).sub(active.centre.value)
      const radius=owner.reach+owner.motion+owner.H
      if(Math.abs(tmp.dot(active.west.value))>span/2+radius||
         Math.abs(tmp.dot(active.down.value))>span/2+radius||
         tmp.dot(active.towards.value)>reach+radius||tmp.dot(active.towards.value)<-back-radius)continue
      // Do not keep retired terrain batches alive for the lifetime of a map.
      recorded.push(new WeakRef(owner))
    }
    drawn.clear()
  }
  function released(now){
    let count=0
    for(const ref of recorded){
      const owner=ref.deref()
      if(!owner?.moved||owner.sleep)count++
    }
    if(!count){waiting=-1;return false}
    if(waiting<0)waiting=now
    // Let several nearby blades settle into a single new exposure.
    // A second, continuously held blade must not prevent the first release.
    return count===recorded.length||now-waiting>=.92
  }
  function cache(renderer,island,camera,U,m,mats,lite){
    shadowOwners=m.displayPass?.owners
    leafMaterial=m.lamina
    const size=lite?(distant?1024:1280):resolution
    const here=camera.position
    const dt=U.t.value-last
    let settled=false,inPlace=false
    if(!distant&&m.bladeEye){
      const {x,z}=m.bladeEye.value
      if(dt<0||(x-restX)**2+(z-restZ)**2>.008**2){
        restX=x;restZ=z;stillAt=U.t.value
      }
      settled=dt>.92&&U.t.value-stillAt>.35&&
        (x-lastEye.x)**2+(z-lastEye.z)**2>.5**2
    }
    const gap=origin.distanceToSquared(here)
    const turn=active.towards.value.distanceToSquared(U.sun.value)
    const reset=!active.enabled.value||size!==prevRange||gap>(distant?1600:100)||turn>.017||dt<0
    const elapsed=Math.max(0,U.t.value-previousTime)
    previousTime=U.t.value
    const parked=gap<.16&&!settled
    // At rest solar exposures cover consecutive intervals. Interpolate
    // linearly across the whole interval, with no speed-up near its centre.
    // Walking, moving leaves and camera cuts retain the short response.
    const period=distant?8:(U.shadowPeriod??2.6)
    if(!reset){
      const step=parked&&solarBlend?period:duration
      mixPhase=Math.min(1,mixPhase+elapsed/step)
      const k=mixPhase>1-1e-7?1:mixPhase
      const blend=solarBlend?k:k*k*(3-2*k)
      f.value=identical?0:active===a?1-blend:blend
      if(k<1)return
      const due=parked&&turn>1e-12&&dt>=period-.00001
      if(!due&&(distant||generation===m.changeAt||dt<.92)&&dt<(distant?13:5.7)&&
        gap<(distant?94:7)&&turn<(distant?.000239:.000022)&&
        (distant||generation!==m.changeAt||!released(U.t.value))){
        if(!settled)return
        inPlace=true
      }
    }
    solarBlend=!reset&&parked&&turn>1e-12
    mixPhase=reset?1:0
    last=U.t.value
    generation=m.changeAt
    lastEye.copy(here)
    if(!inPlace)origin.copy(here)
    prevRange=size
    if(reset){
      active=a
      f.value=0
      identical=(single||m.shareIdenticalShadows?.())&&typeof renderer.initRenderTarget==='function'
      if(identical){
        if(b.target.width!==size){b.target.setSize(size,size);b.unit.value=1/size}
        renderer.initRenderTarget(b.target)
      }else paint(b,renderer,island,U,mats,size)
    }else{
      identical=false
      active=active===a?b:a
    }
    paint(active,renderer,island,U,mats,size)
    if(!distant)remember(size)
  }
  function paint(win,renderer,island,U,mats,size){
    const {centre,west,down,towards,unit,enabled,eye,target}=win
    enabled.value=1
    if(target.width!==size){target.setSize(size,size);unit.value=1/size}
    const sun=towards.value.copy(U.sun.value)
    const x=west.value.crossVectors(sky,sun).normalize()
    const y=down.value.crossVectors(x,sun).normalize()
    const snap=v=>Math.round(v*size/span)*span/size
    const focus=centre.value.copy(origin)
    focus.addScaledVector(x,snap(focus.dot(x))-focus.dot(x))
    focus.addScaledVector(y,snap(focus.dot(y))-focus.dot(y))
    eye.position.copy(focus).addScaledVector(sun,reach)
    eye.lookAt(focus)
    volume.clear()
    // Proxies only borrow existing geometry buffers. For the wide shot we
    // select the smallest index range and immediately restore it afterwards.
    island.updateMatrixWorld()
    island.traverseVisible(o=>{
      const mat=mats.get(o.material?.canopyBase||o.material)
      if(o.userData.carved||!mat||!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return
      let g=o.geometry
      if(!g.drawRange.count)return
      if(!g.boundingSphere)g.computeBoundingSphere()
      const bs=g.boundingSphere
      tmp.copy(bs.center).applyMatrix4(o.matrixWorld).sub(focus)
      const radius=bs.radius*o.matrixWorld.getMaxScaleOnAxis()
      if(Math.abs(x.dot(tmp))>span/2+radius||Math.abs(y.dot(tmp))>span/2+radius||
          sun.dot(tmp)>reach+radius||sun.dot(tmp)<-back-radius)return
      if(shadowLeaves&&mat===mats.get(leafMaterial)){
        // Keep tree packets, not the live understorey or its screen mask.
        if(g.userData.fold!=='lamina')return
        g=shadowLeaves(g)
        if(!g)return
      }else if(distant && g.userData.levels && g.userData.levels[2][0]!==g.drawRange.start) {
        if(!g.userData.levels[2][1])return
        saved.push(g,g.drawRange.start,g.drawRange.count)
        g.setDrawRange(...g.userData.levels[2])
      }
      let p=memory.get(o)
      if(!p){
        p=new T.Mesh(g,mat)
        p.matrixAutoUpdate=false
        p.frustumCulled=false
        memory.set(o,p)
        const retire=()=>{
          p.removeFromParent()
          p.dispose()
          o.removeEventListener('dispose',retire)
          memory.delete(o)
        }
        o.addEventListener('dispose',retire)
      }
      p.geometry=g
      shadowOwners?.set(p,{surface:o.userData.surface,geometry:g,material:p.material,
        source:o.material.canopyBase||o.material,positionNode:p.material.positionNode})
      p.matrix.copy(o.matrixWorld)
      if(!distant&&win===active)drawn.add(g.attributes.position)
      volume.add(p)
    })
    const old=renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(target)
      renderer.render(volume,eye)
    } finally {
      renderer.setRenderTarget(old)
      for(let j=0;j<saved.length;j+=3)saved[j].setDrawRange(saved[j+1],saved[j+2])
      saved.length=0
    }
  }
  return cache
}

// The canopy can wait several seconds between captures. A foot or a
// swinging wrist cannot. A nearby floating leaf also belongs in this view.
// In rain or diffuse moonlight the contact penumbra is sufficient.
const silhouette=canopyWindow('Wanderin',2.93,2.1,5.7,384)
const ink=caster(),zenith=new T.Vector3(0,1,0)
ink.name='Schattenriss Wanderin'
ink.blending=T.NoBlending
ink.forceSinglePass=true
silhouette.eye.layers.enable(2)
export const bodyShade=(p,n,solid=false)=>silhouette.shade(p,n,float(1),true,solid)
const inverse=new T.Matrix4()
function castFloating(subject,pads,eye){
  if(!pads?.length)return
  let nearest=1e6
  subject.updateWorldMatrix(true,false)
  inverse.copy(subject.matrixWorld).invert()
  for(const pad of pads){
    if(!pad.images){
      pad.images=[pad.leaf,pad.flower].filter(Boolean).map(mesh=>{
        const twin=new T.Mesh(mesh.geometry,ink)
        twin.layers.set(4)
        twin.matrixAutoUpdate=false
        subject.add(twin)
        return {mesh,twin}
      })
    }
    const dx=subject.position.x-pad.state.x,dz=subject.position.z-pad.state.z
    const d2=dx*dx+dz*dz
    nearest=Math.min(nearest,d2)
    if(d2<120)pad.root.updateWorldMatrix(true,true)
    for(const {mesh,twin} of pad.images){
      twin.visible=d2<120
      if(!twin.visible)continue
      twin.matrix.multiplyMatrices(inverse,mesh.matrixWorld)
      twin.matrixWorldNeedsUpdate=true
    }
  }
  // Vary the span continuously at the edge of the shallows. Extend the
  // same camera, without another shadow lookup in the terrain shader.
  const blend=T.MathUtils.smoothstep(Math.sqrt(nearest),4.21,10.6)
  const zoom=1/(1+1.79*(1-blend))
  if(eye.zoom!==zoom){eye.zoom=zoom;eye.updateProjectionMatrix()}
}
silhouette.eye.layers.enable(4)
export function humanShadow(renderer,subject,U,lite,pads){
  const {centre,west,down,towards,unit,enabled,eye,target,reach}=silhouette
  const factor=Math.min(1,Math.max(0,U.day.value*6.66))*Math.min(1,Math.max(0,(.994-U.rain.value)*3.94))
  enabled.value=subject&&U.beyond.value<.99?factor:0
  if(!enabled.value)return
  castFloating(subject,pads,eye)
  const size=lite?224:384
  if(target.width!==size){target.setSize(size,size);unit.value=1/size}
  const sun=towards.value.copy(U.sun.value)
  west.value.crossVectors(zenith,sun).normalize()
  down.value.crossVectors(west.value,sun).normalize().multiplyScalar(eye.zoom)
  west.value.multiplyScalar(eye.zoom)
  centre.value.copy(subject.position)
  eye.position.copy(centre.value).addScaledVector(sun,reach)
  eye.lookAt(centre.value)
  const old=renderer.getRenderTarget(),previous=subject.overrideMaterial
  try{
    subject.overrideMaterial=ink
    renderer.setRenderTarget(target)
    renderer.render(subject,eye)
  }finally{
    subject.overrideMaterial=previous
    renderer.setRenderTarget(old)
  }
}

// A rolling jug must never leave a shadow behind in the two canopy
// photographs. This small, local sun view is reused once it goes to sleep.
const crockery=canopyWindow('Am Palmdach',8.24,4.52,6,640)
export const jugShade=(p,n)=>crockery.shade(p,n,float(1),true)
export function shadowOfJugs(bodies,U){
  const {centre,west,down,towards,unit,enabled,eye,target,reach}=crockery
  const scene=new T.Scene()
  const images=bodies.map(({mesh})=>{
    const twin=new T.Mesh(mesh.geometry,ink)
    twin.matrixAutoUpdate=false
    scene.add(twin)
    return twin
  })
  centre.value.set(212.39,1.42,302.43)
  return (renderer,camera,lite)=>{
    const size=lite?320:640
    const light=Math.min(1,Math.max(0,U.day.value*6.66))*Math.min(1,Math.max(0,(.994-U.rain.value)*3.94))
    const d=camera.position.distanceTo(centre.value)
    const previous=enabled.value
    enabled.value=light*Math.max(0,Math.min(1,(29-d)*.229))
    if(!enabled.value)return
    let dirty=previous===0||target.width!==size||towards.value.distanceToSquared(U.sun.value)>.000007
    for(let i=0;i<images.length;i++){
      const twin=images[i],mesh=bodies[i].mesh
      mesh.updateMatrix()
      if(!twin.matrix.equals(mesh.matrix)){
        twin.matrix.copy(mesh.matrix)
        twin.matrixWorldNeedsUpdate=true
        dirty=true
      }
    }
    if(!dirty)return
    if(target.width!==size){target.setSize(size,size);unit.value=1/size}
    const sun=towards.value.copy(U.sun.value)
    west.value.crossVectors(zenith,sun).normalize()
    down.value.crossVectors(west.value,sun).normalize()
    eye.position.copy(centre.value).addScaledVector(sun,reach)
    eye.lookAt(centre.value)
    const old=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,eye)
    }finally{renderer.setRenderTarget(old)}
  }
}
export function sunCache(U,leaf,bush,shoot,plates,single=import.meta.env?.VITE_AW13_SUN==='single') {
  const fine=castingView(close,false,single), broad=castingView(grove,true,single)
  const wood=caster(), mats=new Map(), large=new Map()
  const allowed=['ground','log','bark','palm','bole','runner','rock','outcrop','stone','plank','straw','beam','sling','linen','flat','carving','clay','char','brass','moss','leaf','bush','lamina','fallen','fan','spray','herb','amphibian','woven','person','gem','cord']
  return (renderer,island,camera,m,lite)=>{
    if(!island.visible){close.a.enabled.value=close.b.enabled.value=grove.a.enabled.value=grove.b.enabled.value=0;return}
    if(!mats.size){
      const bough=caster(shoot,m.spray,.419),blade=caster(plates,m.herb,.332),cover=caster(leaf,m.leaf,.67), under=caster(bush,m.bush), petal=caster(null,m.lamina)
      for(const key of allowed)if(m[key])mats.set(m[key], key==='herb'?blade:key==='spray'?bough:key==='leaf'?cover:key==='bush'||key==='fan'?under:key==='lamina'?petal:wood)
      for(const key of ['sling','linen'])if(m[key])mats.set(m[key],caster(null,m[key]))
      mats.set(m.fringe,caster(bush,m.fringe))
      for(const key of ['bark','palm','log','bole','rock','outcrop','plank','straw','beam','flat','leaf','spray','fan','bush','herb','lamina'])if(m[key])large.set(m[key],mats.get(m[key]))
      for(const [a,b] of [['elder','bole'],['elderBark','bark'],['elderRunner','runner'],['elderSpray','spray']]){
        if(!m[a])continue
        mats.set(m[a],mats.get(m[b]))
        if(large.has(m[b]))large.set(m[a],large.get(m[b]))
      }
    }
    m.castJugs?.(renderer,camera,lite)
    broad(renderer,island,camera,U,m,large,lite)
    fine(renderer,island,camera,U,m,mats,lite)
  }
}
