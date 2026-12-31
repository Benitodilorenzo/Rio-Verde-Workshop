// The cue is the last observed surface of one blade. Only the body can
// displace its mesh. A newly exposed patch cannot pull the same hand back.
import {emptyTouch,type Touch} from '../contact/sheet.ts'
type Observed={distance:number;x:number;y:number;z:number;under:boolean;grip:boolean;fold:number}
type Observe=(hand:number,blade:object)=>Observed|null
type Heading={x:number;y:number;z:number;rx:number;rz:number;speed:number;vx:number;vz:number;sideLoad?:number;advance?:number}
const {abs,min,max,exp}=Math
const clip=(x:number,lo=0,hi=1)=>max(lo,min(hi,x))
const ramp=(a:number,b:number,x:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
const follow=(a:number,b:number,n:number,t:number)=>a+(b-a)*(1-exp(-n*t))

function free(){
 return {force:0,prepare:0,work:0,lift:.185,part:0,timer:0,weight:0,cool:0,side:.24,reach:.27,
   release:0,finger:0,lead:0,depth:0,miss:0,point:false,
   x:0,y:0,z:0,source:-1,partName:'',time:-1,
   blade:null as object|null,contact:false,reached:false,loose:0,gap:1,turn:0,span:.16,draw:.10,sway:0,age:0,quiet:5,carry:0}
}
const cue=()=>({amount:0,side:0,reach:0,y:0,point:emptyTouch(),blade:null as object|null})
export function contactHands(){
 const hands=[free(),free()],raw=[cue(),cue()]
 let last=0
 const candidate=emptyTouch()
 const begin=()=>{for(const r of raw){r.amount=0;r.blade=null}}
 function touch(h:Heading,k:number,c:Touch,rest:boolean,blade:object|null=null){
   if(rest||(h.advance??(h.vx*h.rx+h.vz*h.rz))<.53)return
   const dx=c.x-h.x,dz=c.z-h.z,side=(dx*h.rx+dz*h.rz)*(k*2-1)
   const z=dx*h.rz-dz*h.rx,y=c.y-h.y
   const ahead=c.part==='look',a=hands[k]
   const lateral=(h.vz*h.rx-h.vx*h.rz)*(k*2-1)
   const cross=max(h.sideLoad||0,ramp(.45,.94,abs(lateral)))
   const following=a.timer>0&&a.blade===blade
   // Under the wrist the knee or shin folds the blade, not the hand.
   // The trailing arm on a sidestep cannot reach back into it.
   if(side<-.018||side>.796||z<-.106||y<-.031||y>.621||cross>.47&&lateral<-.19)return
   if(!following&&(z<.102-.109*max(0,lateral)||y<.014))return
   if(ahead&&(y<.051||side>.462||z<.144||z>.697||cross>.32&&(y<.161||side<.234)))return
   if(!following&&a.timer&&a.miss<.15)return
   const near=ahead?.854:c.part==='hand'?1:c.part==='finger'?.98:c.part==='forearm'?.954:.806
   const bias=ramp(-.094,.157,z+.165*max(0,lateral))*
     ramp(-.017,.122,y)*(1-.32*ramp(.481,.623,y))
   const weight=near*bias*(.937+.063*ramp(0,.026,c.depth))*(following?1.14:1)
   const r=raw[k]
   if(weight<=r.amount)return
   r.amount=weight;r.y=y;r.side=side;r.reach=z;r.blade=blade;Object.assign(r.point,c)
 }
 function advance(h:Heading,dt:number,reset:boolean,dist:number,now:number,observe?:Observe){
   if(reset){for(const a of hands)Object.assign(a,free());last=0;return}
   const speed=dt>0?min(h.speed,dist/dt):0
   const forward=h.vx*h.rx+h.vz*h.rz
   const cross=max(h.sideLoad||0,ramp(.45,.94,abs(h.vz*h.rx-h.vx*h.rz)))
   const travel=ramp(.072,.38,speed)*ramp(.53,.852,h.advance??forward)
   const first=raw[0].amount===raw[1].amount?1-last:+(raw[0].amount<raw[1].amount)
   for(let j=0;j<2;j++){
     const i=first^j,a=hands[i],b=hands[1-i],r=raw[i]
     const f=min(1,r.amount*travel),live=f>.088&&(!a.timer||a.blade===r.blade)
     a.cool=max(0,a.cool-dt)
     const repeat=r.blade&&a.blade===r.blade&&a.quiet<.47
     const shared=r.blade&&r.blade===b.blade&&(b.timer||b.quiet<.26)
     const start=!a.timer&&!a.cool&&!shared&&!repeat&&f>.299&&
           (!b.timer||b.timer>.375&&b.miss>.084||b.miss>.18)
     if(start){
       a.timer=.001;a.age=0;a.blade=r.blade;a.reached=false;a.loose=0
       a.sway=cross;a.carry=0;a.work=0;a.turn=.87+min(speed*.196,.614)
       a.weight=clip(.561+.493*f,.548,.976)*(1-cross*(.29-.273*ramp(.139,.358,r.y)))
       a.span=(.084+.117*ramp(.032,.39,r.y))*(1-.33*cross)
       a.draw=.063+.085*ramp(.134,.477,r.reach)
       a.part=0;last=i
     }
     // A refused suggestion has no owner. Never attach it to the last
     // gesture while that gesture is returning to rest.
     a.point=live&&!!a.timer&&r.blade===a.blade
     if(a.point){
       const p=r.point
       a.time=now;a.x=p.x;a.y=p.y;a.z=p.z;a.source=p.source;a.partName=p.part
       a.depth=p.depth;a.miss=0;a.quiet=0
     }else{a.miss+=dt;a.quiet+=dt}
     // A cast can predict an approaching blade but that blade can
     // deflect under a leg before the palm gets there. Check again in
     // the deformed mesh. Only contact transfers pressure into a sweep.
     const skin=a.timer&&observe&&a.blade?observe(i,a.blade):null
     a.gap=skin?.distance??1
     a.contact=!!skin&&skin.grip&&skin.distance<=0
     a.reached ||= a.contact
     if(a.timer){
       if(skin){
         a.loose=skin.distance>.066?a.loose+dt:0
       }
       a.age+=dt
       const engaged=live&&r.blade===a.blade
       if(engaged){
         if(!observe)a.reached ||= r.point.part==='hand'||r.point.part==='finger'
         a.carry+=dist
         // Measure reach from the pelvis, put the pad on the near side
         // of the surface and let the elbow absorb a late contact.
         const k=start?1:1-exp(-dt*(a.age<.134?14:7))
         a.lift+=k*(clip(r.y-.022+.019*a.sway,.025,.497)-a.lift)
         a.side+=k*(clip(r.side-.046*a.sway,.146,.323+.137*a.sway)-a.side)
         a.reach+=k*(clip(r.reach-.067,.25-.189*a.sway,.459-.148*a.sway)-a.reach)
       }
       if(skin&&skin.distance<.093){
         const w=(1-exp(-dt*12.7))*(1-ramp(.025,.093,skin.distance))
         const dx=skin.x-h.x,dz=skin.z-h.z
         a.lift+=w*(clip(skin.y-h.y-.039,-.041,.474)-a.lift)
         a.side+=w*(clip((dx*h.rx+dz*h.rz)*(i*2-1),.15,.42)-a.side)
         a.reach+=w*(clip(dx*h.rz-dz*h.rx-.048,.12-.071*cross,.428)-a.reach)
       }
       a.timer+=dt*a.turn
       if(engaged&&a.age<.79&&a.carry<.78&&a.timer>.477)a.timer=.477
       // Release into the current gait. Persistent contact is a brace,
       // not a periodic gesture. Re-arm only on separation or a new leaf.
       if(skin&&a.loose>(a.reached?.128:engaged?.356:.187)||a.timer>=.795||a.miss>.274&&a.timer>.411||!travel&&a.age>.18){
         a.cool=.246+.103*a.sway;a.timer=0
       }
     }
     const phase=a.timer
     const reach=ramp(.003,.205,phase)
     const hold=(1-ramp(.493,.801,phase))*(1-ramp(.124,.309,a.miss)*ramp(.294,.524,phase))
     // Aim and sweep have different causes. First lift the forearm to
     // a surface verified on this frame. Only load that hand once its
     // pads meet the blade. No force from a cast used to plan a reach.
     const poised=travel*reach*hold*a.weight
     const near=skin?1-ramp(.003,.026,skin.distance):observe?0:1
     const touch=skin?+a.contact:observe?0:1
     const approach=skin&&!skin.under&&skin.fold<.32?poised*
       (.34+.568*ramp(.002,.193,a.lift))*(1-ramp(.039,.124,a.miss)):0
     const wish=poised*(a.reached?.74+.26*touch:.47)*near
     const old=a.force
     // The blade can spring away faster than the relaxed hand. Allow
     // the pressure to decay first. The wrist still follows prepare.
     const away=skin&&a.reached?ramp(.012,.061,skin.distance):0
     a.force=clip(follow(old,wish,wish>old?21:12.4+8*away,dt),
       max(0,old-dt*(3.86+3.26*away)),min(1,old+dt*5.96))
     const prev=a.prepare
     const aim=max(approach,a.force)
     a.prepare=clip(follow(prev,aim,aim>prev?19.1:11.2,dt),max(0,prev-dt*3.36),min(1,prev+dt*5.2))
     a.work+=dt*touch
     const sweep=skin||observe?ramp(.012,.242,a.work):ramp(.116,.443,phase)
     a.part=follow(a.part,phase?sweep:a.part,16,dt)
     a.lead=follow(a.lead,max(.5*(old+a.force),.74*a.prepare),31,dt)
     a.finger=follow(a.finger,a.lead,25,dt)
     a.release=follow(a.release,max(0,a.finger-max(a.force,.74*a.prepare)),24,dt)
     if(!a.timer&&a.force<.0004)a.force=0
     if(!a.timer&&a.prepare<.0004)a.prepare=0
     if(!a.timer&&a.quiet>.51)a.blade=null
   }
 }
 return {hands,candidate,begin,touch,advance,block(i:number,blade?:object){if(!blade||blade===raw[i].blade)raw[i].amount*=.22}}
}
export type BrushContact=ReturnType<typeof free>
