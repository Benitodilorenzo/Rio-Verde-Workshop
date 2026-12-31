// A rooted stem has one elastic joint. Contact at any material height
// generates a moment about the root. The root itself never translates.
import {Vector3,Quaternion} from 'three/webgpu'
import {firstSupport,strike} from './hinge.ts'
import type {SweptPoint} from './sheet.ts'
const {sqrt,min,max,abs,hypot,sin,cos}=Math
type Point={x:number;y:number;z:number;r:number;part:string;region:number;side:number}
type Foot={load:number}
type Stance={x:number;z:number;vx:number;vz:number;actual:number;time:number}
type Floor=(x:number,z:number)=>number
const v=()=>new Vector3()
export function newAxis(p:Float32Array,top:number){
  // A second shoot may rise well above the leaf attachment. Its
  // closed rings share the root pivot. The open bud is not a ring.
  while(top+35<p.length&&p[top+18]===p[top+33]&&p[top+19]===p[top+34]&&p[top+20]===p[top+35])top+=18
  const first=v(),last=v()
  const axis=new Float64Array((top/18+1)*4)
  for(let j=0,i=0;j<=top;j+=18,i+=4){
    last.setScalar(0)
    for(let f=0;f<15;f+=3)last.add(pt.fromArray(p,j+f))
    last.multiplyScalar(.2)
    if(!j)first.copy(last)
    axis[i]=last.x-first.x;axis[i+1]=last.y-first.y;axis[i+2]=last.z-first.z
    axis[i+3]=pt.fromArray(p,j).distanceTo(last)
  }
  const rest=last.sub(first),length=rest.length(),radius=axis[3]
  const stiff=max(0,min(1,(radius-.012)*14))
  const reed={x:first.x,y:first.y,z:first.z,r:radius,axis}
  const live={...reed,axis:axis.slice()}
  return {first,length,radius,stiff,live,rest,tip:rest.clone(),velocity:v(),pose:new Quaternion(),reed,force:0,
    load:0,fall:0,origin:rest.clone(),catch:0,hold:0,stop:0,side:v(),direction:v(),down:v(),tracking:false}
}
type Axis=ReturnType<typeof newAxis>
const d=v(),want=v(),diff=v(),old=v(),normal=v(),from=v(),to=v(),pt=v()
function loadAxis(a:Axis,stance:Stance,pads:Point[],casts:SweptPoint[],n:number,feet:Foot[],active:boolean,dt:number,ground:Floor,solid:Floor){
  const {first,radius}=a
  const dx=first.x-stance.x,dz=first.z-stance.z
  const side=dx*stance.vx+dz*stance.vz
  const forward=dx*stance.vz-dz*stance.vx
  const walking=stance.actual>.097
  if(!a.tracking&&active){
    if(walking&&abs(side)>.012)a.side.set(stance.vx,0,stance.vz).multiplyScalar(Math.sign(side))
    else a.side.set(dx,0,dz).normalize()
    a.tracking=true
  }
  let load=0,foot=0
  if(dx*dx+dz*dz<.59**2&&(active||a.catch)){
    for(let i=0;i<n;i++){
      const c=pads[i]
      if(c.part!=='foot'||c.region!==4||!feet?.[c.side]?.load)continue
      const h=c.y-first.y
      if(h<-.033||h>.13)continue
      const offset=hypot(first.x-c.x,first.z-c.z)
      const strength=1-offset/(c.r+.69*radius)
      if(strength>0)foot=max(foot,strength*min(1,feet[c.side].load*3.4))
    }
    const central=walking&&forward>-.214&&abs(side)<.032+radius*.98
    // A brushing leg can graze an already deflectedstem. The rest
    // line behind it is no longer an obstacle and cannot topple it.
    const impact=central&&active&&strike(a.live,casts,n,0,0,0,.016+radius*.19)
    if(impact&&(a.stiff<.75||foot>.09))load=1
    if(foot>.18+.14*a.stiff)load=1
  }
  if(load){
    if(!a.catch){
      const cross=walking?min(.76,.38+abs(side)*1.59):.63
      const along=sqrt(1-cross*cross)
      a.direction.set(stance.vz*along,0,-stance.vx*along).addScaledVector(a.side,cross).normalize()
      if(a.direction.lengthSq()<.5)a.direction.set(1,0,0)
      const {x,z}=a.direction
      const support=firstSupport(a.reed,x,z,ground,solid)
      a.origin.copy(a.tip)
      a.stop=support.angle
      a.down.copy(a.rest).applyAxisAngle(pt.set(z,0,-x),a.stop)
      a.catch=1
    }
    a.hold=stance.time+.64+.29*(1-a.stiff)
  }
  if(a.catch&&stance.time>a.hold&&dx*dx+dz*dz>.61**2)a.catch=0
  const rate=a.catch?1.95-.52*a.stiff:.89+.19*a.stiff
  a.load=max(0,min(1,a.load+(a.catch?1:-1)*rate*dt))
  a.fall=a.load*a.load*(3-2*a.load)
}
export function turnAxis(a:Axis,balls:Point[],dt:number,active:boolean,cap:number,reset:boolean,stance:Stance,casts:SweptPoint[],n:number,feet:Foot[],ground:Floor,solid:Floor){
  const {first,tip,length:L,radius,stiff,velocity,rest,side}=a
  loadAxis(a,stance,balls,casts,n,feet,active,dt,ground,solid)
  const w=9+stiff*6
  old.copy(tip)
  // Implicit damping at the physics cadence, independent of display rate.
  diff.subVectors(rest,tip)
  velocity.addScaledVector(diff,w*w*dt).multiplyScalar(1/(1+dt*(w*1.52+w*w*dt)))
  want.copy(tip).addScaledVector(velocity,dt).setLength(L)
  a.force=0
  if(active&&a.fall<.93)for(let it=0;it<10;it++){
    const {x:dx,y:dy,z:dz}=want
    let peak=0
    for(const c of balls){
      if(c.part==='leg'&&c.y-first.y<.096)continue
      const x=c.x-first.x,y=c.y-first.y,z=c.z-first.z
      const f=min(1,max(0,(x*dx+y*dy+z*dz)/(L*L)))
      if(f<.025)continue
      const R=c.r+radius*(1-.46*f)+.008
      const u=f*dx-x,m=f*dy-y,g=f*dz-z
      const h=u*u+m*m+g*g
      if(h>=R*R)continue
      const depth=R-sqrt(h)
      const amount=depth/max(.145,f)
      if(amount<=peak)continue
      peak=amount
      normal.set(u,m,g).normalize()
      if(!a.catch&&side.lengthSq()>.8){
        const outward=normal.dot(side)
        normal.addScaledVector(side,max(.31,.77-outward)).normalize()
      }
      a.force=max(a.force,depth)
    }
    if(!peak)break
    want.addScaledVector(normal,min(.128,peak*.93)).setLength(L)
    if(want.y<L*.17){want.y=L*.17;want.setLength(L)}
    d.subVectors(want,rest)
    if(d.lengthSq()>cap*cap)want.copy(rest).addScaledVector(d,cap/d.length()).setLength(L)
  }
  if(a.fall){
    const phi=normal.copy(a.catch?a.origin:rest).angleTo(a.down)
    const s=sin(phi)
    if(s>.001){
      want.copy(normal).multiplyScalar(sin((1-a.fall)*phi)/s).addScaledVector(a.down,sin(a.fall*phi)/s)
    }else want.copy(a.down)
  }
  const maxStep=dt*(4.56-1.11*stiff)
  if(dt&&!reset&&tip.distanceToSquared(want)>maxStep*maxStep)
    tip.addScaledVector(diff.subVectors(want,tip),maxStep/diff.length()).setLength(L)
  else tip.copy(want)
  if(dt)velocity.subVectors(tip,old).multiplyScalar(1/dt).clampLength(0,1.52)
  a.pose.setFromUnitVectors(from.copy(rest).normalize(),to.copy(tip).normalize())
  for(let i=4;i<a.live.axis.length;i+=4)
    pt.fromArray(a.reed.axis,i).applyQuaternion(a.pose).toArray(a.live.axis,i)
}

export function rotateStem(a:Axis,p:Float32Array,out:Float32Array,count:number){
  for(let j=0;j<count;j+=3)
    pt.fromArray(p,j).sub(a.first).applyQuaternion(a.pose).add(a.first).toArray(out,j)
}
