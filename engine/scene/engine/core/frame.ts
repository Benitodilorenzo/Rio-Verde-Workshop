// Time is measured in simulated seconds. Only the host can advance a tick.
import type {XYZ} from '../contracts.ts'
export const dayLength=2160
export function solarTime(previous:number,dt:number,held:boolean){
  const n=previous+(held?0:dt)
  if(n>=0&&n<dayLength)return n
  return ((n%dayLength)+dayLength)%dayLength
}
export function randomStream(seed:number,family:string) {
  let state=(seed|0)^0x811c9dc5
  for(const ch of family)state=Math.imul(state^ch.charCodeAt(0),0x01000193)
  return ()=>{
    state=(state+0x6d2b79f5)|0
    let x=Math.imul(state^(state>>>15),1|state)
    x^=x+Math.imul(x^(x>>>7),61|x)
    return ((x^(x>>>14))>>>0)/4294967296
  }
}
export function tuple(v:XYZ):XYZ{return Object.freeze([v[0],v[1],v[2]] as const)}
