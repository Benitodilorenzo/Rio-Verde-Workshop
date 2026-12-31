// Wind does not break stems. A hit from a shoe or shin starts a
// single, root-centred motion. Its azimuth survives a change of heading,
// a rerender at a different detail level and a trip out of the cell.
import {hill} from './terrain.ts'
import {stemCover} from './solids.ts'
import {woodSurface} from './windfall.ts'
import {strike,firstSupport} from '@forest/engine/contact/hinge.ts'

const {abs,cos,hypot,max,min,sin,sqrt}=Math
const down=new Map()
export let shootEpoch=0
const clip=x=>max(0,min(1,x))
export const cover=(x,z)=>max(stemCover(x,z,hill),woodSurface(x,z)||-Infinity)
let previous=-1,prune=0

export function saveShoots(now){
  const row=[]
  for(const [id,m] of down)if(m.restUntil+8>now)
    row.push({id,direction:/** @type {[number,number]} */([m.x,m.z]),angle:m.angle,restUntil:m.restUntil,
      sampledAt:m.sampledAt,velocity:m.velocity})
  return row
}
export function loadShoots(rows,now){
  ++shootEpoch;down.clear();previous=now;prune=now
  if(!Array.isArray(rows))return
  for(const row of rows){
    if(!row||!Array.isArray(row.direction)||typeof row.id!=='string'||!/^[hs]\d+\/\d+$/.test(row.id))continue
    const [x,z]=row.direction,{angle,restUntil}=row
    if(![x,z,angle,restUntil].every(Number.isFinite)||abs(hypot(x,z)-1)>.0001||
        angle<0||angle>Math.PI||restUntil+8<=now||restUntil>now+220)continue
    // A legacy row has no observation time. Its saved angle was the
    // last measured angle. Never fabricate a second fall on restore.
    const sampledAt=Number.isFinite(row.sampledAt)&&row.sampledAt>=0&&row.sampledAt<=now+.00001?
      min(now,row.sampledAt):now
    const velocity=Number.isFinite(row.velocity)&&abs(row.velocity)<=5.7?row.velocity:0
    down.set(row.id,{x,z,angle,restUntil,sampledAt,velocity})
  }
}
export function advanceStems(now){
  if(now<previous-.001){++shootEpoch;down.clear();prune=0}
  previous=now
  if(now<prune)return
  prune=now+4
  for(const [key,f] of down)if(now>f.restUntil+8)down.delete(key)
}

function identity(k,m){
  return (k[m+11]===-1?'s':'h')+(k[m+13]+65536*k[m+14])+'/'+(k[m+15]&65535)
}
export function remembered(k,m){return down.size>0&&down.has(identity(k,m))}
import {staysRooted} from '@forest/engine/contact/passage.ts'
export function hangingStem(k,m,mesh){
  const woody=k[m+11]===-1
  if(!woody&&k[m+12]!==-2)return null
  const x=k[m],y=k[m+1],z=k[m+2],dx=k[m+3]-x,dz=k[m+5]-z,h=k[m+4]-y,H=k[m+10]
  const key=identity(k,m)
  const phase=abs(sin(k[m+13]*.798+k[m+14]*.32+(k[m+15]&65535)*4.997))
  const nap=woody?(phase<.68?3.7+6*phase:28+58*phase):100+phase*117
  const r=woody?k[m+12]:H*.021
  // The straight part of a red shoot ends at a second six-ring tube.
  // Read the actual curvature and natural lean of the fork, including
  // the lower member of the inflorescence.
  const sides=woody?6:5,first=3*k[m+8],height=h-.502*H
  const n=woody?14:(k[m+15]>>>16)||max(6,Math.ceil((height-.00002)/.158)),total=woody?n:n+5
  const axis=new Float64Array(4*(total+1))
  const v=mesh?.array
  for(let i=0;i<=total;i++){
    const j=first+(i+(i>n?1:0))*(sides+1)*3
    let u=0,b=0,w=0
    for(let d=0;d<sides;d++){
      if(!v)break
      u+=v[j+d*3];b+=v[j+d*3+1];w+=v[j+d*3+2]
    }
    const l=4*i
    axis[l]=v?u/sides-x:dx*i/total
    axis[l+1]=v?b/sides-y:h*i/total
    axis[l+2]=v?w/sides-z:dz*i/total
    axis[l+3]=v?hypot(v[j]-u/sides,v[j+1]-b/sides,v[j+2]-w/sides):r
  }
  // A shared base can carry seedlings and established stems. Classify
  // each separately, by the living axis, not the height of its leaves.
  const springy=woody&&staysRooted(r,h,hypot(dx,h,dz))
  return {x,y,z,dx,dz,h,key,woody,springy,nap,r,bow:0,velocity:0,latched:false,axis,
    spring:0,rate:0,bx:0,bz:0,
    length:hypot(dx,dz,h),kx:0,kz:0,held:false,span:hypot(dx,dz,h)}
}
function pin(a,ux,uz){
  a.kx=ux;a.kz=uz
  const support=firstSupport(a,ux,uz,hill,cover)
  a.stop=support.angle;a.onWood=support.wood;a.support=support.index
  a.base=hill(a.x,a.z)
  a.floor=hill(a.x+ux*a.length,a.z+uz*a.length)
}
// Same motion during absence and on screen. Stop iterating once the
// hinge is at rest. The two inelastic phases settle well within 8 s.
function integrate(a,attack,dt){
  if(!(dt>0)||(!a.velocity&&a.bow===(attack?a.stop:0)))return
  dt=min(8,dt)
  const ceiling=max(1.13,a.span)
  const ticks=max(1,Math.ceil(dt*120-1e-8)),h=dt/ticks
  const target=attack?a.stop:0
  for(let i=0;i<ticks;i++){
    const stiffness=attack?13.1-min(3,59*a.r):2.94
    const limit=(attack?(a.woody?5.7:4.85):2.43)/ceiling
    a.velocity+=(stiffness**2*(target-a.bow)-stiffness*(attack?1.31:1.75)*a.velocity)*h
    a.velocity=min(limit,max(-limit,a.velocity))
    a.bow+=a.velocity*h
    if(attack&&a.bow>a.stop){a.bow=a.stop;a.velocity*=-.113}
    if(a.bow<0){a.bow=0;a.velocity=0}
  }
  if(abs(a.bow-target)+abs(a.velocity)<.00046){a.bow=target;a.velocity=0}
}
function resume(a,memo,t){
  a.bow=min(memo.angle,a.stop)
  a.velocity=memo.velocity
  const from=memo.sampledAt
  integrate(a,true,min(t,memo.restUntil)-from)
  integrate(a,false,t-max(from,memo.restUntil))
  a.latched=t<=memo.restUntil
}
function orient(a){
  a.settled=!!(a.latched&&a.bow===a.stop&&a.velocity===0)
  a.sin=sin(a.bow);a.cos=cos(a.bow)
  const swing=clip(a.bow/(a.stop||1))
  a.lower=a.onWood?0:a.woody?clip((swing-.49)/.51):swing**2
  if(a.woody)a.lower*=a.lower*(3-2*a.lower)
}
// A display-only sample cannot trigger a second impact, extend contact,
// or restart recovery. Only topple writes the simulated state.
export function releasedShoots(){return down.keys()}
export function readShoot(id,t,source){
  const m=down.get(id)
  if(!m||m.restUntil+8<=t)return
  const model=m.source??=source()
  if(!model||model.springy)return
  if(model.init&&m.sampledAt===t)return model
  const a=m.preview??={...model}
  if(!a.stop||a.kx!==m.x||a.kz!==m.z||
     abs(a.base-hill(a.x,a.z))>.004||abs(a.floor-hill(a.x+m.x*a.length,a.z+m.z*a.length))>.004)
  {
    pin(a,m.x,m.z)
    a.rest=null
  }
  // Old saves can contain a mid-fall angle while the owner is absent.
  // Cache only to exact equilibrium, never to intermediate solver step.
  const r=a.rest
  if(r&&(r.start!==m.sampledAt||r.restUntil!==m.restUntil||r.sampledAt>t))a.rest=null
  resume(a,a.rest??m,t)
  orient(a)
  if((a.settled||!a.latched&&!a.bow)&&a.rest?.angle!==a.bow)
    a.rest={start:m.sampledAt,sampledAt:t,restUntil:m.restUntil,angle:a.bow,velocity:0}
  return a
}
export function topple(a,p,dt,reset,casts,n){
  const t=p.time,ox=a.x-p.x,oz=a.z-p.z,near=ox*ox+oz*oz
  // Do not carry a badly felled sapling across an A -> A.1 load.
  if(a.springy){
    if(reset||!a.init){
      down.delete(a.key)
      a.init=true;a.spring=a.rate=0;a.sin=0;a.cos=1;a.lower=0
    }
    a.impact=0
    return
  }
  let memo=down.get(a.key)
  if(memo)dt=min(dt,max(0,t-memo.sampledAt))
  if(reset||!a.init){
    a.init=true
    a.latched=!!memo
    if(memo){
      pin(a,memo.x,memo.z)
      resume(a,memo,t)
      dt=0 // The elapsed interval includes this update.
    }else a.bow=a.velocity=0
  }
  a.impact=0
  if(!a.latched&&!reset&&p.actual>.095&&near<2.04){
    const touch=strike(a,casts,n,a.kx,a.kz,a.bow,a.woody?.014+.32*a.r:.016)
    if(touch){
      const vx=touch.dx,vz=touch.dz
      const speed=min(4.5,max(p.actual,hypot(vx,vz)/max(.001,dt)))
      // Take the heading of the step, then bias the fall to the near
      // side of the leg. Once released the direction is immutable.
      const moving=p.actual>.075
      const d=max(1e-7,hypot(vx,vz))
      const ux=moving?p.vz:d>.0005?vx/d:p.fx,uz=moving?-p.vx:d>.0005?vz/d:p.fz
      const side=ox*-uz+oz*ux
      const lateral=(side<0?-1:1)*min(.88,.371+abs(side)*1.76)
      const l=sqrt(1-lateral*lateral)
      pin(a,l*ux-lateral*uz,l*uz+lateral*ux)
      a.latched=true;a.impact=1
      a.velocity=.58+.62*speed
      memo={x:a.kx,z:a.kz,restUntil:t+a.nap,angle:a.bow}
      down.set(a.key,memo)
    }
  }
  a.held=false
  if(a.latched){
    if(!memo)a.latched=false
    else{
      a.held=near<(a.length+.55)**2&&!!strike(a,casts,n,a.kx,a.kz,a.bow)
      if(a.held)memo.restUntil=t+a.nap
      // The ground support can be displaced by the living forest.
      if(abs(a.base-hill(a.x,a.z))>.004||abs(a.floor-hill(a.x+a.kx*a.length,a.z+a.kz*a.length))>.004)
        pin(a,a.kx,a.kz)
      if(t>memo.restUntil&&!a.held)a.latched=false
    }
  }
  // A normal step that crosses the release time has both phases.
  if(dt>0){
    if(memo&&!a.latched&&memo.restUntil>t-dt){
      integrate(a,true,memo.restUntil-(t-dt))
      integrate(a,false,t-memo.restUntil)
    }else integrate(a,a.latched,dt)
  }
  orient(a)
  if(memo){
    memo.source=a
    memo.angle=a.bow
    memo.velocity=a.velocity
    memo.sampledAt=max(t,memo.sampledAt??t)
    if(!a.latched&&a.bow===0)down.delete(a.key)
  }
}
