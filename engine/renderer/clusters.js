import {parts,hash,edgeStrip} from '../botany/substrate.mjs'
import {FORMEN} from '../generator/foliage.mjs'

// A cluster is a whole spray grid. Keep the same subset on both sides of
// each boundary, including the legacy forms which shed grids between LODs.
export function broadleafClusters({netze,plan,farFit},requested,sizes){
 const layers=Array.from({length:5},(_,l)=>parts(netze.find(n=>n.m==='spray'&&n.l===l)))
 const defaults=layers.map(s=>s.cards.length)
 const counts=requested??defaults,shield=!!FORMEN[plan?.blaetter?.form]?.schild
 if(!requested&&!sizes)return {netze,counts,defaults}
 const rank=new Map(),constant=defaults.every(n=>n===defaults[0])
 const anchor=c=>[0,1,2].map(j=>{
   const a=c.base*29+j,b=(c.base+c.cols-1)*29+j
   return c.cols%2?c.A[a+29*(c.cols>>1)]:(c.A[a]+c.A[b])*.5
 })
 for(let l=4;l>=0;l--){
   const list=layers[l],map=list.map=new Map()
   list.cards.forEach((c,i)=>{
    const key=constant?i:c.A.subarray(c.base*29,c.base*29+3).join('/')
    if(!rank.has(key))rank.set(key,{last:l,tie:hash(i+12697*l)})
    c.id=rank.get(key);c.p=anchor(c)
    map.set(c.id,c)
   })
   if(shield){
    // Both sides of the leaf stalk must grow and retire with the blade.
    const stalks=list.etc.filter(edgeStrip)
    if(stalks.length&&stalks.length!==list.cards.length)throw Error('Missing petiole strip at LOD '+l)
    stalks.forEach((c,i)=>{c.id=list.cards[i].id;c.p=list.cards[i].p})
   }
 }
 const order=[...rank.values()].sort((a,b)=>b.last-a.last||a.tie-b.tie)
 order.forEach((item,i)=>item.rank=i)
 const result=netze.map(g=>{
   if(g.m!=='spray')return g
   const l=g.l,layer=layers[l],next=layers[l+1],scale=sizes?.[l]??1,ns=sizes?.[l+1]??1
   const take=layer.cards.filter(c=>c.id.rank<counts[l])
   if(take.length!==counts[l])throw Error('Invalid cluster count at LOD '+l)
   if(take.length===defaults[l]&&scale===1&&ns===1&&(!next||counts[l+1]===defaults[l+1]))return g
   const keep=[...layer.etc.filter(c=>!c.id||c.id.rank<counts[l]),...take].sort((a,b)=>a.i-b.i)
   const n=keep.reduce((s,c)=>s+c.n,0),A=new Float32Array(n*29)
   const I=new Uint32Array(keep.reduce((s,c)=>s+c.end-c.i,0))
   let at=0,k=0
   for(const c of keep){
    A.set(g.A.subarray(c.base*29,(c.base+c.n)*29),at*29)
    for(let i=c.i;i<c.end;i++)I[k++]=g.I[i]-c.base+at
    if(c.id){
     const dest=next?.map.get(c.id),retiring=next&&c.id.rank>=counts[l+1]
     for(let q=at*29;q<(at+c.n)*29;q+=29){
      // Changing the width of the root row while the central vertex
      // collapses onto a corner slides the painted stalk off its support.
      // The tip and all other rows can still grow around that fixed base.
      const fixed=(shield||farFit)&&q<(at+c.cols)*29
      const toBase=(shield||farFit)&&Math.abs(A[q+28]-A[at*29+10])<1e-5
      for(let j=0;j<3;j++){
       const src=A[q+j],end=src+A[q+j+15]
       if(!fixed)A[q+j]=c.p[j]+scale*(src-c.p[j])
       const target=retiring?c.p[j]:dest&&!toBase?dest.p[j]+ns*(end-dest.p[j]):end
       A[q+j+15]=target-A[q+j]
      }
      A[q+14]=A[q+1];A[q+26]=A[q+1]+A[q+16]
      if(retiring){
       // Collapse without sliding the cutout across a shrinking leaf.
       A[q+27]=A[q+9];A[q+28]=A[q+10]
       A[q+22]=0
      }
     }
    }
    at+=c.n
   }
   return {...g,n,A,I,t:I.length/3}
 })
 const ids=layers.map((layer,l)=>layer.cards.flatMap((c,i)=>c.id.rank<counts[l]?[i]:[]))
 return {netze:result,counts,defaults,order:ids}
}
