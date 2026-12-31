import {Quaternion,Vector3} from 'three/webgpu'
const {min,max,cos,sin,exp}=Math
const smooth=x=>x*x*(3-2*x)

// A single damped hinge per sheet. q is the angle in radians, p the
// quadrature component. An impact adds angular momentum, never a dent.
// Integrate analytically so the return swing is independent of frame rate.
const decay=4.8,limit=.048
function advance(h,t){
  const dt=t-h.t
  if(!(dt>0))return
  const a=dt*h.omega,d=exp(-decay*dt),C=cos(a)*d,S=sin(a)*d
  const q=h.q
  h.q=C*q+S*h.p;h.p=C*h.p-S*q;h.t=t
}
const arm=new Vector3(),acrossRow=new Vector3()
const socket=new Vector3(),tip=new Vector3(),joint=new Vector3(),toward=new Vector3()
const rotation=new Quaternion(),pitch=new Quaternion(),identity=new Quaternion(),point=new Vector3()
function hingeAxis(p,mid,cols){
  return acrossRow.fromArray(p,3*(mid+cols-1)).sub(tip.fromArray(p,3*mid)).normalize()
}
function strikeBlade(leaf,drop,flight,t,age){
  const speed=max(0,-flight.v.dot(drop.normal))
  if(speed<.15||!leaf.attr.flex)return
  const {rows,cols,frame}=leaf,mid=(rows>>1)*cols
  const pos=frame.end,base=(cols>>1)*3
  // Use the surface that was actually hit, including its current tilt.
  const axis=hingeAxis(pos,mid,cols)
  const lever=arm.subVectors(drop.at,socket.fromArray(pos,base)).cross(drop.normal).dot(axis)
  const torque=-lever/max(.12,leaf.chord)
  const impulse=torque*min(.065,.0056*speed*(drop.r/.003)**3)
  if(!impulse)return
  const h=leaf.response??={t,q:0,p:0,omega:12+4/(1+leaf.chord*2)}
  advance(h,t)
  const u=impulse*exp(-age*decay)
  h.q+=u*sin(age*h.omega);h.p+=u*cos(age*h.omega)
  h.end=t+1.6
}

function ranges(leaf){
  const {first,cols,rows,attr}=leaf,count=cols*rows,l=3*first,e=l+3*count
  const buffer=attr.position,flex=attr.flex
  return {
    surface:{buffer,l,e,rest:buffer.array.slice(l,e),group:leaf.patch.group,foil:true},
    air:{buffer:flex,l:first,e:first+count},weights:flex.array.slice(first,first+count),
    mix:0,angle:0
  }
}

// The socket follows the petiole. Wind at the outer midrib supplies
// direction only. One rotation maps every point of the curved blade,
// including the ridges and torn edges. Never scale the chord or width.
function pose(leaf,m,env,mark){
  const {first,cols,rows,attr,response}=leaf
  const {surface,air,weights}=m
  const p=surface.buffer.array,w=air.buffer.array,base=cols>>1
  const outer=Math.round((rows-1)*.75)*cols+base,mid=(rows>>1)*cols
  const a=surface.rest
  a.set(p.subarray(surface.l,surface.e))
  weights.set(w.subarray(air.l,air.e))
  socket.fromArray(a,base*3)
  joint.copy(socket)
  rotation.identity()
  const blend=smooth(m.mix)
  if(blend&&env.windPoint&&env.wind){
    env.windPoint(attr,first+base,joint,env)
    env.windPoint(attr,first+outer,toward,env)
    tip.fromArray(a,outer*3).sub(socket)
    toward.sub(joint)
    if(tip.lengthSq()>.0001&&toward.lengthSq()>.0001){
      rotation.setFromUnitVectors(tip.normalize(),toward.normalize())
      if(blend<1)rotation.slerp(identity,1-blend)
    }
    joint.lerp(socket,1-blend)
  }
  m.angle=0
  if(response){
    advance(response,env.t)
    const axis=hingeAxis(a,mid,cols)
    if(axis.lengthSq()>0){
      m.angle=limit*Math.tanh(response.q/limit)
      rotation.multiply(pitch.setFromAxisAngle(axis,m.angle))
    }
  }
  for(let i=0;i<a.length;i+=3){
    point.fromArray(a,i).sub(socket).applyQuaternion(rotation).add(joint).toArray(p,surface.l+i)
  }
  if(blend){
    // Avoid applying wind twice in the renderer, culler or drop sampler.
    for(let i=air.l;i<air.e;i++)w[i]=weights[i-air.l]*(1-blend)
    mark(air)
  }
  surface.shadeLoad=max(blend,min(1,Math.abs(m.angle)/.006))
  mark(surface)
  m.mark=mark
}

// Restore exact input buffers before acquiring a contact pose. Cross-fade
// wind ownership at the edge of the moving pool of rain receivers.
export function rainBend(){
  const moved=[],active=new Set()
  function apply(leaf,env,mark,resident=true){
    if(leaf.driven||!mark){
      if(leaf.motion)leaf.motion.mix=0
      leaf.response=undefined
      active.delete(leaf)
      return
    }
    if(leaf.response&&env.t>leaf.response.end)leaf.response=undefined
    // A light shower changes how often the blade is struck, never its
    // rigidity. Only the handover to/from ordinary wind needs a blend.
    const target=resident&&leaf.attr.flex&&env.windPoint&&env.wind&&env.rain>0?1:0
    if(!target&&!leaf.response&&!leaf.motion?.mix){active.delete(leaf);return}
    const m=leaf.motion??=ranges(leaf)
    const step=max(0,env.dt)/.24
    m.mix+=max(-step,min(step,target-m.mix))
    if(!m.mix&&!leaf.response){active.delete(leaf);return}
    active.add(leaf)
    pose(leaf,m,env,mark)
    moved.push(m)
  }
  function finish(env,mark,driven){
    for(const leaf of active){
      if(leaf.stamp===env.tick)continue
      const {batch,hinge}=leaf
      const loaded=env.batches.has?.(batch)??env.batches.includes(batch)
      leaf.driven=!loaded||leaf.disabled||!!driven?.(batch,hinge)
      apply(leaf,env,mark,false)
    }
  }
  function restore(){
    for(const {surface,air,weights,mix,mark} of moved){
      surface.buffer.array.set(surface.rest,surface.l)
      mark(surface,true)
      if(mix){air.buffer.array.set(weights,air.l);mark(air)}
    }
    moved.length=0
  }
  function clear(){
    restore()
    for(const leaf of active){leaf.motion.mix=0;leaf.response=undefined}
    active.clear()
  }
  return {strike:strikeBlade,apply,finish,restore,clear}
}

// Only a primary rain impact can scatter. The incoming volume becomes
// a pinned remnant and two smaller arcs. Never duplicate the incident drop.
const tangent=new Vector3(),across=new Vector3(),velocity=new Vector3()
export function splitImpact(d,flight,emit){
  const n=d.normal,impact=-flight.v.dot(n)
  if(flight.kind!=='rain'||impact<2||d.r<.002||n.y<=0)return
  const share=min(.29,.048*(impact-1)),r=d.r*Math.cbrt(share/2)
  d.limit=d.r=d.r*Math.cbrt(1-share)
  tangent.copy(d.dx).normalize()
  across.crossVectors(n,tangent)
  const angle=flight.waterId*2.39996323
  for(let i=0;i<2;i++){
    const a=angle+i*2.82
    velocity.copy(n).multiplyScalar(min(1.45,impact*(i?.19:.14)))
      .addScaledVector(tangent,.61*cos(a)).addScaledVector(across,.61*sin(a))
    emit(r,velocity)
  }
}
