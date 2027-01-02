import {parts,at} from './substrate.mjs'

// Each spray gets one light-space surface anchored to the same twig at
// every tessellation. UV interpolation keeps the alpha mask in register
// on both the caster and receiver. Never remap unrelated legacy grids.
export function solarOffsets(source,edited,netze,start,sizes){
 const src=source.netze.filter(g=>g.m==='spray').sort((a,b)=>a.l-b.l)
 const cards=src.map(g=>parts(g).cards),last=cards[4]
 if(!last.length||!cards.every(layer=>layer.length===last.length&&layer.every((c,i)=>c.k===last[i].k)))return
 const bases=last.map(c=>at(c,384,760.32,[]))
 const order=edited.order
 let offset=0,first=-1
 const positions=[]
 for(let l=0;l<=4;l++)for(const g of netze.filter(n=>n.l===l)){
   if(g.m==='spray'&&l>=start){positions[l]=offset;if(first<0)first=offset}
   offset+=g.n
   // The impostor and the precise ray path both sample the original
   // LOD 4 triangle. Its offsets must stay exactly zero.
   if(g.m==='spray'&&l===3)positions.end=offset
 }
 if(first<0)return
 // First two words delimit a dense vertex range. Each of its two
 // endpoint deltas uses three signed bytes and a shared magnitude.
 const drift=new Uint32Array(2+2*(positions.end-first))
 drift[0]=first;drift[1]=positions.end
 const pack=(x,y,z)=>{
   const s=Math.min(127,Math.ceil(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))*32))
   if(!s)return 0
   const q=v=>Math.max(-127,Math.min(127,Math.round(v*4064/s)))&255
   return q(x)|(q(y)<<8)|(q(z)<<16)|(s<<24)
 }
 for(let l=start;l<4;l++){
   const g=edited.netze.find(q=>q.m==='spray'&&q.l===l)
   const cs=parts(g).cards,ids=order?.[l]??cards[l].map((_,i)=>i)
   if(cs.length!==ids.length)return
   const next=new Set(order?.[l+1]??ids)
   for(const [j,c] of cs.entries()){
     const id=ids[j],A=c.A
     if(c.k!==last[id].k)return
     const a=29*c.base,u0=A[a+9]+.1225,v0=A[a+10]
     for(let v=c.base;v<c.base+c.n;v++){
       const p=29*v,o=2+2*(positions[l]-first+v)
       for(let end=0;end<2;end++){
         if(end&&(l===3||!next.has(id)))continue
         const u=(A[p+(end?27:9)]-u0)/.1225,t=(A[p+(end?28:10)]-v0)/.49
         // Retain the actual roll of the tip instead of flattening the
         // four corners onto a single parallelogram.
         const ref=at(last[id],384+376.32*u,760.32-752.64*t,[])
         const scale=t>1e-5?sizes[l+end]:1
         const delta=j=>bases[id][j]+scale*(ref[j]-bases[id][j])-A[p+j]-(end?A[p+15+j]:0)
         drift[o+end]=pack(delta(0),delta(1),delta(2))
       }
     }
   }
 }
 return drift
}
