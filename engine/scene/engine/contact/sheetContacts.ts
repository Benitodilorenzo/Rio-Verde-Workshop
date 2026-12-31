import {type SurfacePoint,movingFace,surfacePoint} from './movingFace.ts'
import type {SweptPoint} from './sheet.ts'
import type {Time12,Region12,Surface12} from '../contracts.ts'
import {contactSequences} from './sequence.ts'

const {min,max,hypot}=Math
const regions:Region12[]=['palm','finger','forearm','heel','ball','toe']
type Probe=SweptPoint&{region:number;side:number}
import {anchor,bladeKey,type Blade,type Material} from './material.ts'
type Actor={casts:Probe[];body:{centre:number;size:number};brush:{hands:{blade:object|null;force:number}[]};
  feet:{load:number}[]}

export function sheetContacts(){
 const ledger=contactSequences()
 const slots=Array.from({length:regions.length*2},()=>({first:surfacePoint(),last:surfacePoint()}))
 const near:number[]=[],found:number[]=[]
 function check(actor:Actor,a:Blade&{pads:number},b:Material,start:Float32Array,end:Float32Array){
   const {casts,body}=actor
   const base=b.l,indices=b.tri
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity
   for(let v=0;v<end.length;v+=3){
     const n=base+v
     x0=min(x0,start[n],end[v]);x1=max(x1,start[n],end[v])
     y0=min(y0,start[n+1],end[v+1]);y1=max(y1,start[n+1],end[v+1])
     z0=min(z0,start[n+2],end[v+2]);z1=max(z1,start[n+2],end[v+2])
   }
   let count=0,touched=0
   for(let q=body.centre;q<body.size;q++){
     const c=casts[q]
     if(c.region<0||x0>c.right||x1<c.left||y0>c.high||y1<c.low||z0>c.far||z1<c.near)continue
     near[count++]=q
   }
   if(!count)return
   for(let h=0;h<indices.length;h+=3){
     const i=indices[h],j=indices[h+1],k=indices[h+2]
     const A=base+i,B=base+j,C=base+k
     const left=min(start[A],start[B],start[C],end[i],end[j],end[k])
     const right=max(start[A],start[B],start[C],end[i],end[j],end[k])
     const low=min(start[A+1],start[B+1],start[C+1],end[i+1],end[j+1],end[k+1])
     const high=max(start[A+1],start[B+1],start[C+1],end[i+1],end[j+1],end[k+1])
     const front=min(start[A+2],start[B+2],start[C+2],end[i+2],end[j+2],end[k+2])
     const back=max(start[A+2],start[B+2],start[C+2],end[i+2],end[j+2],end[k+2])
     for(let v=0;v<count;v++){
       const q=near[v],c=casts[q]
       if(left>c.right||right<c.left||low>c.high||high<c.low||front>c.far||back<c.near)continue
       const id=c.side*regions.length+c.region,s=slots[id],prev=s.first.time
       movingFace(start,base,end,i,j,k,c,s.first,s.last,h/3,q)
       if(prev>1&&s.first.time<=1)found[touched++]=id
     }
   }
   if(!touched)return
   const surface=(p:SurfacePoint,t:Time12)=>anchor(b,a,p,t)
   // Sort by actual entry within this interval. A finger and palm may
   // describe distinct contacts, but produce only one initial impulse.
   for(let v=1;v<touched;v++){
     const id=found[v]
     let j=v
     while(j&&slots[found[j-1]].first.time>slots[id].first.time){found[j]=found[j-1];j--}
     found[j]=id
   }
   for(let v=0;v<touched;v++){
     const {first,last}=slots[found[v]],p=casts[first.probe],k=p.side
     const hand=actor.brush.hands[k],foot=p.region>=3
     const gesture=p.region>=2||hand.blade!==a?0:hand.force
     // The weight of the stance belongs to the shoe. For the arm this
     // is geometric compression of the pad, not a force in newtons.
     let weight=0
     if(last.time<=1){
       if(p.region<2)a.pads|=1<<k
       const c=casts[last.probe]
       weight=foot?actor.feet[k].load*max(0,last.ny):max(0,-last.gap/c.r)
     }
     ledger.confirm(bladeKey(a),k,regions[p.region],first,last,weight,gesture,surface)
     first.time=last.time=2
   }
 }
 return {ledger,check}
}
