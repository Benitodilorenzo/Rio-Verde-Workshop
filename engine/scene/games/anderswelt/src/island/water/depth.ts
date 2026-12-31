// The continuous wave is the vertex input. A receiver between vertices
// must see the actual rendered triangle, as do the pads in victoria.js.
import {bed,N,waterline} from '../../terrain.ts'
import {swellAt} from '../../basin.js'
import {sheetLevel} from '../../mooring.js'
import {pressure} from './pressure.mjs'

export function surfaceAt(x:number,z:number,t:number){
  return .018*Math.sin(x*1.38+z*.82-t*1.21)+.011*Math.cos(z*2.07-x*.4+t*1.55)
}
const vertex=(x:number,z:number,t:number)=>surfaceAt(x,z,t)*swellAt(x,z)+pressure.vertex(x,z,t)
export const lakeAt=(x:number,z:number,t:number)=>sheetLevel(x,z,t,vertex)
export function waterSurface(x:number,z:number,t:number){
  if(x<=0||x>=N-1||z<=0||z>=N-1)return x>500?1:0
  return waterline(x,z)||lakeAt(x,z,t)
}

type Vector={x:number;y:number;z:number}
export type Landing={x:number;y:number;z:number;wet:boolean;tau:number}
function sample(hit:Landing,x:number,z:number,t:number){
  const wet=waterSurface(x,z,t)
  const dry=x<=0||x>=N-1||z<=0||z>=N-1?-Infinity:bed(x,z)
  hit.x=x;hit.z=z;hit.wet=wet>dry;hit.y=hit.wet?wet:dry
  return hit.y
}
// Share the same sweep interval as moving leaf faces. The earlier
// intersection owns the water. Use a short bracket for the current
// bank, stream or deck instead of freezing its height at departure.
export function landing(out:Landing,start:Vector,end:Vector,t:number,dt:number){
  out.tau=Infinity
  const dx=end.x-start.x,dy=end.y-start.y,dz=end.z-start.z
  const length=Math.max(Math.abs(dx),Math.abs(dz))
  const steps=Math.max(1,Math.ceil(length/.08))
  if(start.y<=sample(out,start.x,start.z,t-dt)){out.tau=0;return true}
  let prev=0
  for(let i=1;i<=steps;i++){
    let hi=i/steps
    if(start.y+dy*hi>sample(out,start.x+dx*hi,start.z+dz*hi,t+(hi-1)*dt)){prev=hi;continue}
    let lo=prev
    for(let n=0;n<12;n++){
      const u=(lo+hi)*.5
      if(start.y+dy*u>sample(out,start.x+dx*u,start.z+dz*u,t+(u-1)*dt))lo=u
      else hi=u
    }
    sample(out,start.x+dx*hi,start.z+dz*hi,t+(hi-1)*dt)
    out.tau=hi
    return true
  }
  return false
}

