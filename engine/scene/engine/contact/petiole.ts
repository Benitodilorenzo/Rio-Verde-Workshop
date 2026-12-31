// A petiole is a lightly damped hinge. Shaft and lamina are transported
// from material coordinates every step. Only a pinched surface needs a
// second, local solve. No point of the plant is attached to the walker.
import {Quaternion,Vector3} from 'three/webgpu'
import {castTriangles,emptyTouch,setCast,type SweptPoint} from './sheet.ts'
type Ball={x:number;y:number;z:number;r:number;part:string}
type Skin={rest:Float32Array;initial?:Float32Array;goal:Float32Array;tri:Uint32Array;air?:{physical:boolean;position:Float32Array}}
type Joint=Skin&{rings:Float64Array;tip:number;base:number}
const {sqrt,min,max,abs}=Math
const vec=()=>new Vector3()
export function swingState(){
  return {turn:vec(),twist:vec(),speed:vec(),spin:vec(),moment:0,stroke:0,depth:0,shaft:0,plate:0,angle:0}
}
type State=ReturnType<typeof swingState>
const origin=vec(),socket=vec(),joint=vec(),load=vec(),torque=vec(),bend=vec(),twist=vec(),arm=vec()
const p1=vec(),q0=vec(),q1=vec(),line=vec(),edge=vec(),pt=vec(),normal=vec(),test=vec()
const base=new Quaternion(),face=new Quaternion(),axis=vec(),rest=vec()
const probe={} as SweptPoint,hit=emptyTouch()
function rotate(q:Quaternion,d:Vector3){
  const angle=d.length()
  if(angle<1e-8)return q.identity()
  return q.setFromAxisAngle(axis.copy(d).multiplyScalar(1/angle),angle)
}
function spring(to:Vector3,x:Vector3,v:Vector3,goal:Vector3,h:number,w:number){
  const g=h/(1+h*(1.39*w+h*w*w))
  to.copy(x).addScaledVector(v,g).addScaledVector(test.subVectors(goal,x),g*h*w*w)
}
function advance(t:Vector3,v:Vector3,goal:Vector3,dt:number,limit:number){
  if(dt>0)v.subVectors(goal,t).multiplyScalar(1/dt).clampLength(0,limit)
  t.copy(goal)
}
function station(s:Skin,P:Float32Array,off:Vector3,to:Vector3,rot:Quaternion){
  const q=s.goal
  for(let i=0;i<q.length;i+=3)pt.fromArray(P,i).sub(off).applyQuaternion(rot).add(to).toArray(q,i)
}
function render(t:Joint,b:Skin,P:Float32Array){
  const r=t.rings
  rotate(base,q0)
  rotate(face,q1)
  joint.fromArray(P,t.base).sub(origin).applyQuaternion(base).add(socket)
  for(let i=16;i<=t.tip;i+=16)
    pt.fromArray(r,i+3).sub(origin).applyQuaternion(base).add(socket).toArray(r,i)
  joint.toArray(r,t.tip)
  station(b,P,pt0.fromArray(P,t.base),joint,face)
}
const pt0=vec()
function range(s:Skin,limit:number,travel:number){
  const {goal:q,rest:p,initial:g}=s
  let a=0,b=0
  for(let i=0;i<q.length;i+=3){
    a=max(a,(q[i]-p[i])**2+(q[i+2]-p[i+2])**2)
    if(travel&&g)b=max(b,(q[i]-g[i])**2+(q[i+1]-g[i+1])**2+(q[i+2]-g[i+2])**2)
  }
  return max(sqrt(a)/limit,travel?sqrt(b)/travel:0)
}
// Closest material contact along the entire shaft. Using only its ends
// would miss a knee or a hand between two rings.
function onShaft(t:Joint,pads:Ball[]){
  const r=t.rings
  let depth=0
  for(let i=16;i<=t.tip;i+=16){
    pt.fromArray(r,i-16)
    line.fromArray(r,i).sub(pt)
    const inv=1/(line.lengthSq()+1e-12)
    const width=max(r[i-7],r[i+9])
    for(const c of pads){
      const R=c.r+width+.004
      if(abs(pt.x-c.x)>abs(line.x)+R||abs(pt.y-c.y)>abs(line.y)+R||abs(pt.z-c.z)>abs(line.z)+R)continue
      test.set(c.x-pt.x,c.y-pt.y,c.z-pt.z)
      const u=min(1,max(0,test.dot(line)*inv))
      if(i===16&&u<.095)continue
      test.addScaledVector(line,-u)
      const d=test.lengthSq()
      if(d>=(R-depth)**2||R<=depth)continue
      depth=R-sqrt(d)
      load.copy(pt).addScaledVector(line,u)
      normal.copy(test).negate().normalize()
    }
  }
  return depth
}
// Contact with a high blade applies a moment, never a per-vertex
// attraction. A horizontal component opens the blade like a fan.
function onBlade(b:Skin,pads:Ball[],depth:number){
  const p=b.goal
  let x0=1e6,x1=-1e6,y0=1e6,y1=-1e6,z0=1e6,z1=-1e6
  for(let i=0;i<p.length;i+=3){
    x0=min(x0,p[i]);x1=max(x1,p[i]);y0=min(y0,p[i+1]);y1=max(y1,p[i+1]);z0=min(z0,p[i+2]);z1=max(z1,p[i+2])
  }
  let best=depth
  for(const c of pads){
    const R=c.r+.005
    if(c.part==='leg'||R<=best||c.x+R<x0||c.x-R>x1||c.y+R<y0||c.y-R>y1||c.z+R<z0||c.z-R>z1)continue
    setCast(probe,c.x,c.y,c.z,c.x,c.y,c.z,R,c.part)
    hit.time=2;hit.depth=0
    if(!castTriangles(p,0,b.tri,probe,hit,0,true)||hit.depth<=best)continue
    best=hit.depth
    load.set(hit.x,hit.y,hit.z)
    normal.set(hit.x-c.x,hit.y-c.y,hit.z-c.z).normalize()
  }
  return best
}
function bounded(q:Vector3,prev:Vector3,dt:number,speed:number){
  if(!dt)return
  const dx=test.subVectors(q,prev),n=speed*dt
  if(dx.lengthSq()>n*n)q.copy(prev).add(dx.setLength(n))
}
// The pentagonal stations turn with their tangent. Translating a
// horizontal cross-section onto a leaning stem would collapse the
// visible tube and stretch the seam on its outside.
export function orientRings(s:Joint,b:Skin){
  const r=s.rings,E=s.tip
  for(let n=0;n<3;n++)r[E+n]=b.goal[s.base+n]
  for(let j=0,l=0;j<=E;j+=16,l+=18){
    const from=max(0,j-16),to=min(E,j+16)
    arm.fromArray(r,to+3).sub(pt.fromArray(r,from+3)).normalize()
    edge.fromArray(r,to).sub(pt.fromArray(r,from)).normalize()
    base.setFromUnitVectors(arm,edge)
    origin.fromArray(r,j+3)
    socket.fromArray(r,j)
    for(let i=l;i<l+18;i+=3)
      pt.fromArray(s.rest,i).sub(origin).applyQuaternion(base).add(socket).toArray(s.goal,i)
  }
}
export function liftPetiole(state:State,t:Joint,b:Skin,balls:Ball[],dt:number,limit:number,active:boolean,pm:number,parent?:{first:Vector3;pose:Quaternion;fall:number;stop:number;direction:Vector3},ground?:(x:number,z:number)=>number){
  const r=t.rings,k=t.base,P=b.air?.physical?b.air.position:b.rest
  socket.fromArray(r);origin.fromArray(r,3)
  const L=max(.05,pt.fromArray(P,k).distanceTo(origin))
  const stiff=min(1,max(0,(r[9]/L-.008)*73))
  const w=10.4+5.25*stiff
  rest.setScalar(0)
  if(parent)rest.set(parent.pose.x,parent.pose.y,parent.pose.z).multiplyScalar(.69)
  // A direct blow or a loaded instep tips the common stem. Carry the
  // whole petiole over the same arc until it rests above the litter.
  p1.setScalar(0)
  if(parent?.fall){
    const f=parent.fall*min(1,parent.stop/1.26)
    // Keep the terminal midrib tangent near the support. A blade that
    // grows upright should not stay upright on a prostrate shaft.
    pt0.fromArray(P,k)
    edge.fromArray(P,P.length-k-3).sub(pt0).normalize()
    axis.set(edge.z,0,-edge.x).normalize()
    p1.copy(axis).multiplyScalar(Math.asin(min(1,max(-1,edge.y))))
    rotate(face,p1)
    let low=0
    for(let i=0;i<P.length;i+=3)low=min(low,pt.fromArray(P,i).sub(pt0).applyQuaternion(face).y)
    p1.multiplyScalar(f)
    arm.copy(pt0).sub(origin).normalize()
    edge.copy(arm).applyQuaternion(parent.pose)
    // A petiole may land on the uphill side. Let its terminal ring
    // find support there before the individual leaf vertices land.
    edge.y=0
    edge.addScaledVector(parent.direction,.21).normalize()
    const bed=ground?ground(socket.x+L*edge.x,socket.z+L*edge.z):parent.first.y
    const rise=min(.63,max(.023,(max(parent.first.y,bed)+.039-low-socket.y)/L))
    edge.setLength(sqrt(1-rise*rise))
    edge.y=rise
    base.setFromUnitVectors(arm,edge)
    const target=2*Math.acos(min(1,base.w))
    test.set(base.x,base.y,base.z).setLength(target)
    rest.lerp(test,f)
  }
  spring(q0,state.turn,state.speed,rest,dt,w)
  spring(q1,state.twist,state.spin,p1,dt,w*.926)
  const a=7.06/(.57+L),h=7.85
  if(parent?.fall){
    const t=min(1,dt*19*parent.fall)
    q0.lerp(rest,t);q1.lerp(p1,t)
    bounded(q0,state.turn,dt,a)
    bounded(q1,state.twist,dt,h)
  }
  let depth=0
  state.moment=0
  for(let i=0;i<=(active?10:0);i++){
    render(t,b,P)
    const foot=onShaft(t,balls)
    depth=onBlade(b,balls,foot)
    if(depth<.001||!active||i===10)break
    const blade=depth>foot
    // Differential of a material point under a rotation is axis × lever.
    // Split the impulse between the stalk and a smaller twist at the blade.
    const lev=arm.subVectors(blade?joint:load,socket)
    if(blade&&normal.y<0&&load.y>socket.y){
      normal.y*=.28
      normal.normalize()
    }
    bend.crossVectors(lev,normal)
    if(blade){
      twist.crossVectors(edge.subVectors(load,joint),normal)
      twist.x*=.32;twist.z*=.32;twist.y*=1.33
    }else twist.setScalar(0)
    const weight=bend.lengthSq()+twist.lengthSq()+.0013
    const g=min((depth+.0015)/weight,.149/sqrt(weight))
    state.moment=max(state.moment,depth)
    torque.copy(bend).multiplyScalar(g)
    q0.add(torque).clampLength(0,1.14+(parent?.fall||0)*1.01)
    q1.addScaledVector(twist,g).addScaledVector(torque,.345).clampLength(0,1.34)
    bounded(q0,state.turn,dt,a)
    bounded(q1,state.twist,dt,h)
  }
  // Limit a stroke in the rest frame, then limit the angular step
  // relative to the *last* material frame, never back towards rest.
  state.stroke=range(b,limit,0)
  for(let i=0;i<5;i++){
    const f=range(b,limit,0)
    if(f<1.0001)break
    q0.multiplyScalar(.997/f);q1.multiplyScalar(.997/f)
    render(t,b,P)
  }
  if(pm)for(let i=0;i<4;i++){
    const f=range(b,Infinity,pm)
    if(f<1.0001)break
    q0.lerp(state.turn,1-.975/f);q1.lerp(state.twist,1-.975/f)
    render(t,b,P)
  }
  advance(state.turn,state.speed,q0,dt,min(a,.98/L))
  advance(state.twist,state.spin,q1,dt,1.86)
  station(t,t.rest,origin,socket,base)
  state.depth=depth;state.angle=q0.length()
  state.shaft=onShaft(t,balls)
  state.plate=onBlade(b,balls,0)
  return state.plate<.003&&range(b,limit,pm)<=1.0005
}
