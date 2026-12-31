import {foldStart,foldEnd} from '../../fold.js'
import {smooth} from '../../terrain.ts'
import {Vector3} from 'three/webgpu'
const {min,max,sin,hypot}=Math
export const sheetFrequency=0.69
// CPU mirror of the near-leaf vertex stage. Sampling the wind just once
// at the centre of a drop lets it hover over a curved or folded triangle.
// Cache the three displaced corners instead and use the mesh diagonal.
export function windPoint(attr,index,target,env){
  const {x:px,z:pz}=env.eye??env
  const p=attr.position.array,j=3*index,x=p[j],y=p[j+1],z=p[j+2]
  const f=attr.flex.array[index],fold=attr.fold
  const r=hypot(x-px,z-pz)
  let dx=0,dy=0,dz=0
  if(r>foldStart&&fold){
    const amt=2*smooth(foldStart,foldEnd,r)
    dx=fold.getX(index)*amt;dy=fold.getY(index)*amt;dz=fold.getZ(index)*amt
  }
  if(!f||!env.wind)return target.set(x+dx,y+dy,z+dz)
  return inAir(target,x,y,z,f,env,dx,dy,dz)
}

function inAir(target,x,y,z,f,{t,wind},dx=0,dy=0,dz=0){
  const along=x*.913+z*.426,side=z*.822-x*.571
  const at=along*.477-t*1.619
  const pressure=sin(at+.78*sin(side*.318+t*.812))+.626*sin(along*.097-t*.544+y*.255)
  const gust=smooth(-.196,1.472,pressure)
  const air=wind*.739
  const breeze=.731*sin(at*1.178-y*.79)+.443*sin(y*1.45+t*2.343-z*.56)
  const luff=sin((along*2.64+side*.783+y*3.019)*sheetFrequency-t*4.73)
  const lead=breeze*.516+gust*1.43+luff*(gust*.23+.113)
  const eddy=sin(side*.73+t*1.427-y*.887)
  const sail=.835*min(1.34,max(0,f))+.165*f*f
  const pitch=lead*.391+luff*.347+eddy*.14
  return target.set(x+dx+lead*.057*sail*air,y+dy+pitch*.047*(f*f*.603+f*.397)*air,
    z+dz+(eddy*.029+lead*.021)*sail*air)
}

// Passive leaves follow the vertex stage. When a physical interval owns
// a blade, the CPU takes the same free motion as input to the constraints.
// Rest positions and the coefficients used on release remain immutable.
const here=new Vector3()
function flutter(p,to,coeff,env){
  for(let i=0,k=0;i<p.length;i+=3,k++){
    const x=p[i],y=p[i+1],z=p[i+2],f=coeff[k]
    if(f&&env.wind)inAir(here,x,y,z,f,env).toArray(to,i)
    else{to[i]=x;to[i+1]=y;to[i+2]=z}
  }
}
export function freeBlade(s,air,serial){
  const flex=s.group?.attributes.flex
  if(!flex||!air)return null
  const p=s.rest
  const state=s.air??={weight:s.calm??flex.array.slice(s.l/3,s.e/3),
     position:new Float32Array(p.length),serial:-1,physical:false}
  if(state.serial!==serial){
    flutter(p,state.position,state.weight,air)
    state.serial=serial
  }
  return state
}

export function takeBlade(s,air,serial,previous,mark){
  const state=freeBlade(s,air,serial)
  if(!state)return
  const flex=s.group.attributes.flex,l=s.l/3
  if(!state.physical){
    if(previous)flutter(s.rest,s.buffer.array.subarray(s.l,s.e),state.weight,previous)
    else s.buffer.array.set(state.position,s.l)
    state.physical=true
    flex.array.fill(0,l,s.e/3)
    mark({buffer:flex,l,e:s.e/3})
  }
  const p=s.rest,q=s.goal,u=state.position
  for(let i=s.fixed||0;i<p.length;i++)q[i]+=u[i]-p[i]
}
export function giveBlade(s,mark){
  const state=s.air
  if(!state?.physical)return
  const buffer=s.group.attributes.flex,l=s.l/3
  buffer.array.set(state.weight,l)
  mark({buffer,l,e:s.e/3})
  state.physical=false
}
