import type {Drop12,Surface12,Time12,XYZ} from '../contracts.ts'

// Volume-equivalent radius, matching the r³ conservation law of coalescence.
export const volumeM3=(r:number)=>4*Math.PI/3*r*r*r
type Account='film'|'flight'|'initial'|'rain'|'dew'|'earth'|'water'|'perimeter'|'drain'|'evaporated'|'reset'|'overflow'
type Payment=Drop12&{kind:'transfer';from:Account;to:Account;time:number;tau01:number;joined?:string;at?:XYZ}
type Step=Time12&{kind:'stock';time:number;start:number;film:number;flight:number;flux:Partial<Record<Account,number>>;error:number}
type Observe=(record:Payment|Step)=>void
type Bead={r:number;waterId:number}
const inside=(a:Account)=>a==='film'||a==='flight'

// Only attach the leather if there is an observer. The physical ID and
// ownership change do not depend on recording, draw count or camera.
export function dropBalance(observe?:Observe){
  if(!observe)return null
  let clock:Time12,time=0,start=0,incoming=0,outgoing=0
  let flux:Step['flux']={}
  function begin(c:Time12,t:number){
    clock=c;time=t
    incoming=outgoing=0;flux={}
  }
  function change(from:Account,to:Account,v:number){
    if(!inside(from)){incoming+=v;flux[from]=(flux[from]??0)+v}
    if(!inside(to)){outgoing+=v;flux[to]=(flux[to]??0)-v}
  }
  // One paired record, never separate source and recipient messages.
  function transfer(d:Bead,from:Account,to:Account,cause:string,anchor:Surface12|null,
                    velocityMps:XYZ,tau01=1,joined?:number,at?:XYZ){
    const amount=volumeM3(d.r)
    change(from,to,amount)
    observe!({...clock,kind:'transfer',time,tau01,cause,id:String(d.waterId),from,to,
      anchor,volumeM3:amount,velocityMps,at,joined:joined?String(joined):undefined})
  }
  function finish(film:number,flight:number){
    const error=start+incoming-outgoing-film-flight
    observe!({...clock,kind:'stock',time,start,film,flight,flux,error})
    start=film+flight
  }
  return {begin,change,transfer,finish}
}
