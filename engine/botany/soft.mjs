import {parts,edgeStrip} from './substrate.mjs'

// Keep this function self-contained. The scene exporter embeds the same
// selector for each tree instance. Both offsets address the index buffer.
export function softRanges(schedule,t){
 const {from,to}=schedule
 function boundary(side,x){
   const threshold=x*(65535/.64)
   let a=0,b=side.keys.length
   while(a<b){
     const i=(a+b)>>>1
     if(side.keys[i]<threshold)a=i+1
     else b=i
   }
   return side.offset[a]
 }
 // Keep a one-microstep guard around shader float rounding at both ends.
 const last=from.offset[from.keys.length],first=to.offset[0]
 const a=t>=1?last:boundary(from,t-.36-1e-6)
 const b=t<=0?first:boundary(to,t+1e-6)
 return {from:[last-a,a],to:[b-first,first]}
}

export const shootKey=id=>(Math.imul(id,2654435761)+1013904223)>>>16

// Each spray grid is still in source order here, before the atlas remap.
// The original giant sheds grids, but preserves their insertion vertices.
function incomingIds(base,edited,l){
 const grids=k=>parts(base.netze.find(g=>g.m==='spray'&&g.l===k)).cards
 const first=grids(0),later=grids(l)
 const same=first.length===later.length&&later.every((c,i)=>c.k===first[i].k)
 const anchor=c=>c.A.subarray(29*c.base,29*c.base+3).join('/')
 const lookup=same?null:new Map(first.map((c,i)=>[anchor(c),i]))
 return edited.order[l].map(i=>same?i:lookup.get(anchor(later[i]))??first.length+i)
}

// Only change the packed Hybrid copy. The editable source and GLB grids
// keep their original order, positions, colours, UVs and wind attachments.
// Target alpha selects a shoot (1), a frond (2) or a woody shoot (3+).
// Fronds keep both longitudinal weights. Wood keeps the parent's patina.
export function scheduleShoots(model,controls,base,data,edited,palm){
 const {mesh,masse}=model,l=controls.clusterStart
 const idx=new Uint32Array(mesh.buffer,mesh.byteOffset+masse.count*60)
 const [n,start]=masse.levels[l-1],wood=controls.wood[l-1]
 const [length,first]=controls.grouped
 const src=data.meta[l-1]
 const origin=level=>{
   let offset=0
   for(const g of data.netze)if(g.l<level||(g.l===level&&g.m!=='spray'))offset+=g.n
   return offset
 }
 const stamp=(at,count,id)=>{
   if(!Number.isInteger(id)||id<0||id>65535)throw Error('Invalid shoot assignment')
   for(let p=at*60;p<(at+count)*60;p+=60){
     mesh[p+47]=1;mesh[p+58]=id&255;mesh[p+59]=id>>>8
   }
 }
 if(!palm){
   const low=origin(l-1)
   if(src.shieldIds){
     const stride=(src.g.n-src.offset)/src.shieldIds.length
     src.shieldIds.forEach((id,r)=>stamp(low+src.offset+r*stride,stride,id))
   }else{
     for(let q=low*60;q<(low+src.g.n)*60;q+=60){
       if(mesh[q+19]===126)mesh[q+47]=1
     }
   }
   const high=origin(l),ids=incomingIds(base,edited,l)
   const {cards,etc}=parts(edited.netze.find(g=>g.m==='spray'&&g.l===l))
   const assign=(c,i)=>stamp(high+c.base,c.n,ids[i])
   if(cards.length!==ids.length)throw Error('Missing shoot grid')
   cards.forEach(assign)
   if(src.shieldIds)etc.filter(edgeStrip).forEach(assign)
 }else{
   for(const level of [l-1,l]){
     const a=origin(level),b=a+data.meta[level].g.n
     for(let p=60*a;p<60*b;p+=60)if(mesh[p+19]>0&&mesh[p+19]<127)mesh[p+47]=2
   }
 }
 const seed=i=>{
   const p=i*60
   return mesh[p+47]===2?mesh[p+19]-1:mesh[p+47]?mesh[p+58]+256*mesh[p+59]:-1
 }
 // A missing partner is a one-sided local fade, even when counts were
 // edited down to one blade. Fruits and accessories use the global fade.
 function layer(first,n,incoming){
   const groups=new Map()
   for(let i=first;i<first+n;i+=3){
     const id=seed(idx[i])
     if(seed(idx[i+1])!==id||seed(idx[i+2])!==id)throw Error('Cross-shoot triangle')
     const key=id<0?(incoming?0:65535):shootKey(id)
     let bucket=groups.get(key)
     if(!bucket){bucket=[];groups.set(key,bucket)}
     bucket.push(idx[i],idx[i+1],idx[i+2])
   }
   const keys=[...groups.keys()].sort((a,b)=>a-b),offset=[first]
   let out=first
   for(const key of keys){
     const bucket=groups.get(key)
     idx.set(bucket,out);out+=bucket.length;offset.push(out)
   }
   return {keys,offset}
 }
 return {from:layer(start+wood,n-wood,false),to:layer(first,length,true)}
}
