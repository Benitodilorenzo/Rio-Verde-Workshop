// Time-of-flight rainfall. Air parcels are tiled in the world, independent
// of camera yaw, height and path. Fade both sides of a recycled parcel well
// outside the visible volume. Only the trajectory facing the eye is extruded.
import * as T from 'three/webgpu'
import {
  vec2,vec3,vec4,float,attribute,uv,positionLocal as L,cameraPosition as eye,
  mix,varying,abs,sin,cos,pow,exp,length,normalize,dot,cross,max,min,floor,
  fract,smoothstep as s, texture
} from 'three/tsl'
import {dice,deck,deckUV,floor as ground,springLevel,springEdge,channel,creek,sample} from './terrain.ts'
import {center,eave,opening,roofRise,roofSlope,underPalmRoof} from './hallPlan.js'
import {coverAt} from './settlement/plan.ts'
import {rainWindow} from './probes.js'
import {shelterSample} from './settlement/materials.js'

const one=x=>float(1).sub(x)
const vertical=vec3(0,1,0)
function medium(name,p,c,alpha,glint=false) {
  const m=new T.NodeMaterial()
  m.name=name
  m.side=T.DoubleSide
  m.transparent=m.forceSinglePass=true
  m.depthWrite=m.toneMapped=false
  m.positionNode=p
  m.colorNode=c
  m.opacityNode=alpha
  if(glint)m.blending=T.AdditiveBlending
  return m
}
function veil(U,shade){
  const {t,day,rain}=U,q=uv()
  const param=attribute('tint','vec3')
  const big=param.x
  const drizzle=param.y
  const stretch=param.z
  const width=mix(float(13.5),float(43.4),big)
  const height=mix(float(11.6),float(23.6),big)
  const span=vec3(width,height,width)
  const rad=span.mul(.5)
  const gust=sin(t.mul(.738).add(L.z.mul(2))).mul(.273)
    .add(sin(t.mul(.242).sub(L.x.mul(3.81))).mul(.37))
  const speed=drizzle.mul(4.93).add(5.47)
  const seed=L.mul(vec3(7.69,1,6.16))
  const wind=vec3(speed.mul(-.0641).add(.212),speed.negate(),speed.mul(.026))
  const sway=import.meta.env?.AW_WALDLABOR?U.drizzle.w.mul(U.grove.w):float(0)
  const offset=wind.mul(t).add(vec3(gust,0,sin(t.mul(.366)).mul(.432)))
    .add(vec3(-1.29,0,.679).mul(sway))
  const p=fract(seed.add(rad.add(offset).sub(eye).div(span))).mul(span).sub(rad)
  const world=p.add(eye)
  const d=max(.001,length(p))
  const local=world.xz.sub(vec2(210,304))
  const du=dot(local,vec2(.87758,.47943))
  const dv=dot(local,vec2(.47943,-.87758))
  const built=shelterSample(world).r.mul(12.75)
  const roof=s(3.4,3.67,max(abs(du),abs(dv))).add(s(5.23,6.46,world.y)).min(1)
    .mul(one(s(1,2,built).mul(one(s(-.06,.16,world.y.sub(built))))))
  // Test in world space before extrusion. A viewer standing underneath
  // can still see the shower beyond the eaves and through the oculus.
  const radius=length(world.xz.sub(vec2(center[0],center[2])))
  const above=world.y.add(radius.mul(roofSlope)).sub(center[1]+roofRise)
  const covered=s(opening-.09,opening,radius).mul(one(s(eave,eave+.10,radius)))
    .mul(one(s(-.04,.18,above)))
  const shelter=texture(shade,world.xz.mul(.002)).level(0).a
  const bend=vec3(cos(t.mul(.738).add(L.z.mul(2))).mul(.201)
    .add(cos(t.mul(.242).sub(L.x.mul(3.81))).mul(.089)),0,cos(t.mul(.366)).mul(.158))
  // A passage travels in world space. Keep the existing shelter and impact maps.
  const passage=dot(world.xz,vec2(.124,.077)).sub(t.mul(.64))
  const surge=s(-.55,.84,sin(passage).add(cos(passage.mul(1.81).add(t.mul(.143))).mul(.36)))
  const front=surge.sub(.46).mul(U.shower36)
  const line=wind.add(bend).add(vec3(front.mul(-1.6),0,front.mul(.83)))
    .add(vec3(-.093,0,.052).mul(speed).mul(sway))
  const lateral=normalize(cross(p,line).add(.00001))
  const vane=cross(lateral,normalize(p))
  const travel=abs(dot(line,vane))
  const duration=.029
  const len=stretch.mul(.882).add(.343).mul(duration).mul(travel).add(.0043)
  const blur=d.mul(.00114).add(stretch.mul(.00087)).add(.00066)
  const point=world.add(lateral.mul(blur.mul(q.x))).sub(vane.mul(q.y.mul(len)))
  const near=mix(s(.28,1.09,d),s(3,8.4,d),big)
  const outer=one(s(.676,.968,d.div(width.mul(.5))))
    .mul(one(s(.791,.966,abs(p.y).div(height.mul(.5)))))
  const normalRain=s(.14,.81,shelter).mul(.46).add(.54)
  const pass=rainWindow(U,world,normalRain)
  // Modulate the population and soften the light on sheltered streaks.
  const coin=fract(L.z.mul(13.127).add(L.x.mul(41.831)).add(L.y.mul(7.451)))
  const gate=import.meta.env?.AW_WALDLABOR?one(s(pass.sub(.117),pass.add(.097),coin))
    .mul(U.grove.w).add(one(U.grove.w)):float(1)
  const open=import.meta.env?.AW_WALDLABOR?mix(normalRain,pass.mul(.53).add(.47),U.grove.w):normalRain
  const sparkle=pow(max(0,dot(p.div(d),U.sun)),8).mul(day)
  const lit=mix(vec3(.021,.046,.076),vec3(.773,.87,.933),day)
    .add(vec3(1.68,1.32,.78).mul(sparkle)).mul(open)
    .mul(transition(stretch))
  const passing=rain.mul(rain.mul(.55).add(.45)).mul(front.mul(.88).add(1)).mul(roof).mul(one(covered)).mul(near).mul(outer)
    .mul(mix(float(.217),float(.205),big)).mul(open).mul(gate)
    .mul(one(s(1.4,17.5,d).mul(.36)))
  const value=varying(vec4(lit,passing))
  const along=s(.0,.116,q.y).mul(one(s(.146,1,q.y)))
  const spine=one(s(.01,.99,abs(q.x)))
  return medium('Schauer',point,value.rgb,along.mul(spine).mul(value.w))
}
function transition(v){return v.mul(v).mul(.93).add(.417)}

// Radius, normal and crest of one expanding capillary packet. Keep the
// cell origin independent of pixel derivatives and of player distance.
// Within each overlapping lattice, packets vanish before the cell edge.
export function poolShower(U,textureField,p,d){
  const {t,rain}=U
  const layer=(grid,tone)=>{
    const cell=floor(grid)
    const field=texture(textureField,cell.mul(.2857).add(tone)).level(0)
    const cycle=t.mul(field.b.mul(.836).add(.63)).add(field.a.mul(13.77))
    const age=fract(cycle)
    const seed=texture(textureField,cell.mul(.162).add(floor(cycle).mul(vec2(.821,.473)))).level(0)
    const hit=vec2(.5).add(seed.ba.sub(.5).mul(.361))
    const r=fract(grid).sub(hit).mul(field.rg.mul(.183).add(.917))
    const len=length(r)
    const radius=age.mul(seed.a.mul(.133).add(.276))
    const delta=len.sub(radius).mul(1.23)
    const wrinkle=one(s(.0,.017,abs(delta)))
      .sub(one(s(.0,.022,abs(delta.add(.023)))).mul(.791))
      .add(one(s(.004,.017,abs(delta.add(.055)))).mul(.524))
      .sub(one(s(.0,.014,abs(delta.add(.083)))).mul(.217))
    const pulse=s(.0,.056,age).mul(one(s(.272,.914,age)))
      .mul(one(s(.267,.34,len))).mul(seed.b.mul(.816).add(.347))
    const fountain=one(s(.0,.163,age)).mul(one(s(.0,.035,len))).mul(1.416)
    const amount=wrinkle.mul(pulse)
    const facing=r.div(max(.012,len))
    const orient=dot(facing,vec2(.482,.871))
    const grazing=facing.y.abs().mul(.51).add(seed.r.mul(.37)).add(.203)
    const glint=max(0,amount.mul(orient).mul(.76).add(abs(amount).mul(.41))).mul(grazing).add(fountain)
    return vec3(facing.mul(amount),glint)
  }
  const near=layer(p.mul(1.784),.085)
  const across=vec2(dot(p,vec2(.803,.596)),dot(p,vec2(-.596,.803)))
  const far=layer(across.mul(2.795),.489)
  const n=vec2(dot(far.xy,vec2(.803,-.596)),dot(far.xy,vec2(.596,.803)))
  return near.add(vec3(n,far.z).mul(.676)).mul(rain).mul(one(s(6,26,d)))
}

function particles(n) {
  const pos=new T.BufferAttribute(new Float32Array(n*12),3)
  const meta=new T.BufferAttribute(new Float32Array(n*12),3)
  const index=[],coords=[]
  for(let i=0;i<n;i++){
    const k=i*4
    index.push(k,k+1,k+2,k+2,k+1,k+3)
    coords.push(-1,0,1,0,-1,1,1,1)
  }
  const g=new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',pos)
  g.setAttribute('tint',meta)
  g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
  const set=(i,x,y,z,r,s,t)=>{
    for(let a=i*4;a<(i+1)*4;a++){
      pos.setXYZ(a,x,y,z)
      meta.setXYZ(a,r,s,t)
    }
  }
  const update=count=>{
    g.setDrawRange(0,count*6)
    pos.needsUpdate=meta.needsUpdate=true
  }
  return {g,set,update}
}

// An individual bead hangs on a leaf tip before gravity releases it, then
// catches a narrow image of the bright sky on the upper hemisphere.
function eaves(U){
  const {t,rain,day}=U
  const q=uv(),m=attribute('tint','vec3')
  const interval=m.x.mul(1.646).add(.852)
  const local=fract(t.div(interval).add(m.y)).mul(interval)
  const age=max(0,local.sub(interval).add(.977))
  const gather=s(0,.617,local).mul(one(s(.0,.11,age)))
  const fall=age.mul(age).mul(4.905)
  const drift=age.mul(age).mul(.183).mul(m.z.add(.31))
  const p=L.add(vec3(drift.negate(),fall.negate().sub(.013),drift.mul(.381)))
  const face=normalize(eye.sub(p))
  const side=normalize(cross(vertical,face))
  const normal=cross(face,side)
  const d=length(eye.sub(p))
  const h=age.mul(.097).add(.0077).add(gather.mul(.0107)).mul(m.z.add(.467))
  const w=m.x.mul(.00357).add(.00198).add(d.mul(.00052))
  const Y=q.y.sub(.5).mul(2)
  const point=p.add(normal.mul(h.mul(Y))).add(side.mul(w.mul(q.x)))
  const r=length(vec2(q.x,Y))
  const refraction=one(s(.493,.962,r))
  const highlight=exp(length(vec2(q.x.add(.19),Y.add(.38))).mul(-5.34))
    .add(s(.472,.823,r).mul(.277))
  const emit=mix(vec3(.058,.137,.238),vec3(.94,1.07,1.19),day)
  const light=emit.mul(highlight.mul(2.97).add(.397))
  const strength=rain.mul(s(.0,.23,local)).mul(one(s(13,23,d)))
    .mul(s(1.17,1.38,p.y)).mul(one(s(.704,.954,age)))
  return medium('Perlen an der Traufe',point,light,varying(strength).mul(refraction).mul(.615))
}

export function roofFringe(u,v,a=0){
  const [x,z]=deck(u,v)
  const swash=.072*Math.sin(13.63*u+v)+.097*Math.cos(u*37.53-v*12.53)+.043*Math.cos(u*71.19+a)
  return [x,1.76+4.336-.497*Math.abs(u)-.327+swash,z]
}

function impactMaterial(U){
  const q=uv(),A=attribute('tint','vec3')
  const time=U.t.mul(A.y.mul(1.56).add(1.143)).add(A.x)
  const age=fract(time.add(A.z.mul(.136)))
  const spin=A.z.mul(6.28318).add(floor(time).mul(2.418))
  const size=A.y.mul(.98).add(.44)
  const above=sin(age.mul(3.1416)).mul(.023).mul(size)
  const rim=age.mul(.077).mul(size)
  const point=L.add(vec3(cos(spin).mul(rim),above,sin(spin).mul(rim)))
  const d=length(eye.sub(point))
  const face=normalize(eye.sub(point))
  const x=normalize(cross(vertical,face).add(.00001))
  const y=cross(face,x)
  const r=d.mul(.00113).add(.00216).mul(size)
  const p=point.add(x.mul(q.x.mul(r))).add(y.mul(q.y.sub(.5).mul(3.1).mul(r)))
  const arrival=rainWindow(U,L)
  const gain=U.rain.mul(arrival).mul(one(s(.297,.946,age))).mul(s(.0,.058,age))
    .mul(one(s(4.6,11.83,d))).mul(s(.25,1,d))
  const shape=length(vec2(q.x,q.y.mul(2).sub(1)))
  const intensity=mix(vec3(.014,.059,.079),vec3(.69,.841,.937),U.day)
  return medium('Spritzwasser',p,intensity,one(s(.08,.838,shape)).mul(.406).mul(varying(gain)),true)
}

export function monsoon(scene,m,U,shadow){
  const random=dice(21537)
  const make=(n,shader,id)=>{
    const p=particles(n)
    m[id]=shader
    const mesh=new T.Mesh(p.g,shader)
    mesh.name=shader.name
    mesh.frustumCulled=false
    mesh.layers.set(1)
    mesh.renderOrder=4
    scene.add(mesh)
    return {...p,mesh}
  }
  const total=18810
  const sky=make(total,veil(U,shadow),'rain')
  for(let i=0;i<total;i++)sky.set(i,random(),random(),random(),i<4251?0:1,random(),random())
  const gutter=make(320,eaves(U),'eave')
  for(let i=0;i<320;i++){
    const u=random()*6.927-3.463
    const v=(i<198?1:-1)*(3.45+random()*.122)
    gutter.set(i,...roofFringe(u,v),random(),random(),random())
  }
  const water=make(3100,impactMaterial(U),'spatter')
  let old=-1
  return (cam,wet)=>{
    sky.mesh.visible=wet>.002
    gutter.mesh.visible=wet>.002&&Math.hypot(cam.x-210,cam.z-304)<25
    water.mesh.visible=sky.mesh.visible
    if(!water.mesh.visible)return
    const xi=Math.floor(cam.x/4),zi=Math.floor(cam.z/4)
    const now=xi+zi*512
    if(old===now)return
    old=now
    let n=0
    // Deterministic anchors on both sides of a cell boundary. Refresh only
    // after moving four metres. The transparent fringe hides the new cells.
    for(let i=xi-3;i<=xi+3;i++)for(let j=zi-3;j<=zi+3;j++){
      const r=dice(81310+i*1121+j*38167)
      for(let k=0;k<21;k++){
        const x=4*(i+r()),z=4*(j+r())
        const [u,v]=deckUV(x,z)
        const phase=r(),size=r()
        if((Math.abs(u)<3.47&&Math.abs(v)<3.46)||underPalmRoof(x,z)||coverAt(x,z))continue
        const level=sample(creek,x,z)<1.47?sample(channel,x,z)-.057:
          springEdge(x,z)<0?springLevel:0
        const y=Math.max(ground(x,z),level)
        for(let a=0;a<3;a++)water.set(n++,x,y+.006,z,phase,size,a*.3333+phase*.927)
      }
    }
    water.update(n)
  }
}
