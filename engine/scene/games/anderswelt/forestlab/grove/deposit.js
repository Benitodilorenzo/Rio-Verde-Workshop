import {vec2,vec3,vec4,float,dot,normalize,abs,length,fract,max,log2,dFdx,dFdy,texture,
  mix,smoothstep as s,If,Fn,struct,cameraPosition as eye,positionWorld as P} from 'three/tsl'
import {localLayer} from './relief.js'

// Derive the footprint on all lanes of a quad. Only fetch colour and
// normal where this patch of earth (or projection of bark) contributes.
// Neutral values are finite even for a normal pointing straight up.
const scanned=struct({colour:'vec4',surface:'vec4'})
export function scanPair(atlas,layer,plain,coords,active){
  const pair=Fn(()=>{
    const dx=dFdx(plain).toVar(),dy=dFdy(plain).toVar()
    const sample=coords.toVar()
    const colour=vec4(.25,.25,.25,.5).toVar(),surface=vec4(.5,.5,1,1).toVar()
    If(active,()=>{
      colour.assign(texture(atlas,sample).depth(layer).grad(dx,dy))
      surface.assign(texture(atlas,sample).depth(layer+1).grad(dx,dy))
    })
    return scanned(colour,surface)
  })()
  return {tone:pair.get('colour'),relief:pair.get('surface')}
}

// A single map for ground, stone and buttress. Sample in world space even
// on a parallax surface. A film of clay must not climb a trunk with the eye.
export function bankAt(atlas){
  const grid=P.xz.sub(vec2(161,330)).mul(16)
  const cell=grid.clamp(0,511).add(512.5).div(1024)
  const v=texture(atlas,cell).depth(localLayer).level(0)
  const h=dot(v.rg,vec2(255*256/2048,255/2048)).sub(8)
  const edge=max(abs(grid.x.sub(256)),abs(grid.y.sub(256)))
  return {above:P.y.sub(h),channel:v.b,trap:v.a,area:s(211,250,edge).oneMinus()}
}
export function forestBed(atlas){
  const pos=P.xz.mul(2).clamp(0,1000).add(.5).div(1024)
  const map=texture(atlas,pos).depth(localLayer+1).level(0)
  const h=dot(map.rg,vec2(255*256/2048,255/2048)).sub(8)
  const outer=s(12.1,17.1,length(P.xz.sub(vec2(177,345))))
  return {above:P.y.sub(h),damp:map.b,scope:map.a,outer}
}
export const loamColour=vec3(.236,.149,.081)
export function washedEdge(atlas,normal,grain,damp,sheet){
  const site=bankAt(atlas)
  const {area}=site
  const above=mix(sheet.above,site.above,area)
  const channel=mix(sheet.damp.mul(.62),site.channel,area)
  const trap=mix(s(.35,.68,grain.b.mul(.51).add(sheet.damp.mul(.49))).mul(.614),site.trap,area)
  const run=grain.g.sub(.5).mul(.146).add(grain.b.sub(.49).mul(.086))
  const line=channel.mul(.052).add(trap.mul(.084)).add(run)
  const h=above.sub(line)
  const wicking=s(-.032,.197,h).oneMinus().mul(max(area,sheet.scope)).mul(s(-.43,-.07,above))
  const side=s(-.13,.53,normal.y)
  const wet=channel.mul(.52).add(trap.mul(.23)).add(damp.mul(.72)).clamp()
  const soil=loamColour.mul(grain.r.mul(.831).add(.654))
    .mul(mix(vec3(1.13,1.08,.94),vec3(.64,.711,.796),wet))
  const bud=s(.32,.68,trap.mul(.55).add(grain.b.mul(.37)).add(side.mul(.37)))
  const moss=vec3(.182,.227,.072).mul(grain.g.mul(.914).add(.523))
  return {rim:wicking.mul(side.mul(.39).add(.58)),tone:mix(soil,moss,bud),wet:wet.mul(wicking)}
}
export const footprints=uv=>log2(max(length(dFdx(uv)),length(dFdy(uv))).mul(1024).max(1))
export function occlusionAt(atlas,uv,tile,near){
  // Derivatives of the unwrapped scan decide the mip. Filter and fade
  // its last texels out towards the underlying, seamlessly tiled AO.
  const lod=footprints(uv).sub(1).max(0).toVar()
  return Fn(()=>{
    const value=vec4(127/255,127/255,1,1).toVar()
    If(near.greaterThan(.007).and(lod.lessThan(3.21)),()=>{
      const q=fract(uv),edge=abs(q.sub(.5))
      const weight=s(.465,.499,max(edge.x,edge.y)).oneMinus().mul(near).mul(s(1.7,3.21,lod).oneMinus())
      const cell=q.clamp(.01,.99).mul(.5).add(tile)
      value.assign(mix(value,texture(atlas,cell).depth(localLayer).level(lod),weight))
    })
    return value
  })()
}
export function clayUV(point,grain){
  return vec2(dot(point,vec2(.897,-.442)),dot(point,vec2(.442,.897)))
    .mul(.456).add(vec2(.732,.436)).add(grain.gr.sub(.5).mul(.042))
}
// The mineral scan provides actual displacement. The litter/pebble alpha
// channels store local occlusion, so those must not be used as heights.
export function reliefPoint(atlas,p,N,d,area,grain){
  const from=normalize(P.sub(eye)),angle=abs(dot(from,N))
  const near=area.mul(s(2.42,5.25,d).oneMinus()).mul(s(.116,.367,angle))
  const coords=clayUV(p.sub(vec2(176,347)),grain),lod=footprints(coords).toVar()
  return Fn(()=>{
    const shift=vec2(0).toVar()
    If(near.greaterThan(.004),()=>{
      const ray=from.sub(N.mul(dot(from,N))).xz.mul(.069).div(angle.max(.375))
      const height=texture(atlas,coords).depth(2).level(lod).a
      const lift=float(.36).sub(height).clamp(-.205,.204)
      shift.assign(ray.mul(lift).mul(near))
    })
    return p.add(shift)
  })()
}
