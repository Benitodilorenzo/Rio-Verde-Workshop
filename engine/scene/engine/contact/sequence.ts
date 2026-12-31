import type {Time12,Hit12,Observation12,Region12,Surface12} from '../contracts.ts'
import type {SurfacePoint} from './movingFace.ts'

type Session={actor:string;epoch:number;realm:string;tick:number}
type Cursor={actor:string;side:'L'|'R';region:Region12;target:string;sequence:number;seen:number;key:string;group:string}
type Sample=(p:SurfacePoint,clock:Time12)=>Surface12

// A contact belongs to a material target, never to the triangle currently
// beneath a finger. Its event may involve several pads of one hand or shoe.
export function contactSequences(){
 const open=new Map<string,Cursor>(),groups=new Set<string>()
 const events:Observation12[]=[]
 let clock={actor:'',epoch:-1,realm:'',tick:0,sub:0},serial=0,sequence=0,enabled=false
 const stamp=(p:Cursor)=>({epoch:clock.epoch,tick:clock.tick,sub:clock.sub,realm:clock.realm,
   actor:p.actor,side:p.side,region:p.region,target:p.target})
 function publish(p:Cursor,phase:Observation12['phase'],hit:Hit12|null,load01=0,gesture01=0){
   const event:Observation12={...stamp(p),sequence:p.sequence,phase,hit,load01,gesture01}
   if(phase==='touch'&&!groups.has(p.group)){
     groups.add(p.group)
     events.push({...event,eventId:JSON.stringify([clock.epoch,clock.realm,p.actor,p.sequence])})
   }else events.push(event)
 }
 function begin(session:Session,reset:boolean,dt:number){
   events.length=0
   enabled=dt>0&&!reset
   if(reset||clock.epoch!==session.epoch||clock.realm!==session.realm||clock.actor!==session.actor){
     for(const p of open.values())publish(p,'cancel',null)
     open.clear();groups.clear()
   }
   clock={...session,sub:0}
 }
 function step(sub:number){
   clock.sub=sub
   ++serial
 }
 function confirm(target:string,k:number,region:Region12,first:SurfacePoint,last:SurfacePoint,
                  weight:number,gesture:number,surface:Sample){
   if(!enabled||first.time>1)return
   const side=k===0?'L':'R'
   const key=side+region+':'+target
   let p=open.get(key)
   const record=(a:Cursor,q:SurfacePoint):Hit12=>({...stamp(a),gapM:q.gap,tau01:q.time,
     surface:surface(q,clock),at:[q.x,q.y,q.z],normal:[q.nx,q.ny,q.nz]})
   if(!p){
     const unit=region==='palm'||region==='finger'?'hand':
                region==='toe'||region==='heel'||region==='ball'?'foot':region
     p={actor:clock.actor,target,side,region,key,sequence:++sequence,seen:-1,group:side+unit+':'+target}
     open.set(key,p)
     publish(p,'touch',record(p,first),0,gesture)
   }
   if(last.time>1)return
   p.seen=serial
   if(weight>0)publish(p,'load',record(p,last),Math.min(1,weight),gesture)
 }
 function finish(){
   if(!enabled)return
   groups.clear()
   for(const p of open.values()){
     if(p.seen===serial)groups.add(p.group)
     else{publish(p,'release',null);open.delete(p.key)}
   }
 }
 return {events,begin,step,confirm,finish,get enabled(){return enabled}}
}