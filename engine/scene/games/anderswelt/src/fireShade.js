import {Vector4} from 'three'
import {Fn,If,uniform,float,dot,abs,max,smoothstep as s} from 'three/tsl'

// Each line stores a unit ray away from the hearth, distance to the
// occupant and projected half width. Compute these once for the real actors
// (including walking guests), not for their empty stone seats.
export function fireLines(count){
 return Array.from({length:count+1},()=>uniform(new Vector4(0,0,100,0)))
}
export function placeLine(out,fire,x,z,width){
 const u=x-fire.x,v=z-fire.z,d=Math.hypot(u,v)
 if(!(d>.4&&d<11))return out.set(0,0,100,0)
 return out.set(u/d,v/d,d,width)
}
export function fireShade(lines,delta,r2,day){
 return Fn(()=>{
  const mask=float(0).toVar()
  If(r2.lessThan(125).and(day.lessThan(1)),()=>{
   for(const a of lines){
    const behind=dot(delta,a.xy).sub(a.z)
    const side=abs(delta.x.mul(a.y).sub(delta.y.mul(a.x)))
    // A broad flame opens up the penumbra over the next few metres.
    const blur=max(0,behind).mul(.29).add(.085)
    const edge=s(max(0,a.w.sub(blur)),a.w.add(blur),side).oneMinus()
    const length=s(-.27,.14,behind).mul(s(.1,4.7,behind).oneMinus())
    mask.assign(max(mask,edge.mul(length)))
   }
  })
  return day.oneMinus().mul(mask).mul(.81).oneMinus()
 })()
}
