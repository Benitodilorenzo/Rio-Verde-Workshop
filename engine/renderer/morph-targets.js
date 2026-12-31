// Older cards are finer rectangular grid. Their original
// Gliding was partly on a different diagonal than the next level.
// Adjust only the copy for the GPU. The five networks remain unchanged.
function raster({I,A}){
 const karten=[]
 for(let i=0;i<I.length;){
  const start=I[i],w=I[i+1]-start
  if(w<2||I[i+2]!==start+1)return []
  let j=i
  while(j<I.length){
   const f=(j-i)/6,q=start+f+Math.floor(f/(w-1))
   if(I[j]!==q||I[j+1]!==q+w||I[j+2]!==q+1||I[j+3]!==q+1||I[j+4]!==q+w||I[j+5]!==q+w+1)break
   j+=6
  }
  const h=1+(j-i)/(6*(w-1))
  if(h<2||!Number.isInteger(h))return []
  const k=start*29
  karten.push({start,w,h,key:[A[k],A[k+1],A[k+2],A[k+9],A[k+10]].join('/')})
  i=j
 }
 return karten
}

// Check all remaining vertices, even with several leaves on the same stem.
function zuordnung(a,b,A,B){
 if(b.h>a.h||b.w>a.w)return
 const x=[],y=[]
 function passt(i,j){
   const p=(a.start+i)*29,q=(b.start+j)*29
   return [0,1,2,9,10].every(t=>A[p+t]===B[q+t])
 }
 for(let j=0,i=0;j<b.w;j++){
  while(i<a.w&&!passt(i,j))i++
  if(i>=a.w)return
  x.push(i++)
 }
 for(let j=0,i=0;j<b.h;j++){
  while(i<a.h&&!x.every((u,k)=>passt(i*a.w+u,j*b.w+k)))i++
  if(i>=a.h)return
  y.push(i++)
 }
 return {x,y}
}
const nahe=(liste,k)=>{
 let z=0
 while(z+1<liste.length&&Math.abs(k-liste[z+1])<Math.abs(k-liste[z]))z++
 return z
}
export function gleitziele(netze){
 return netze.map(n=>{
  if(n.m==='bole'||n.l===4)return n
  const next=netze.find(t=>t.m===n.m&&t.l===n.l+1)
  const karten=raster(n),folgen=new Map()
  if(!karten.length)return n
  if(next)for(const b of raster(next)){
    if(!folgen.has(b.key))folgen.set(b.key,[])
    folgen.get(b.key).push(b)
  }
  const A=n.A.slice(),B=next?.A
  for(const a of karten){
   for(const b of folgen.get(a.key)??[]){
    const q=zuordnung(a,b,A,B)
    if(!q)continue
    for(let i=0;i<a.h;i++)for(let j=0;j<a.w;j++){
     const v=29*(a.start+i*a.w+j)
     const t=29*(b.start+nahe(q.y,i)*b.w+nahe(q.x,j))
     for(let k=0;k<3;k++){
      A[v+15+k]=B[t+k]-A[v+k]
      A[v+19+k]=B[t+3+k]
      A[v+23+k]=B[t+6+k]
     }
     A[v+18]=B[t+12];A[v+22]=B[t+11]
     A[v+27]=B[t+9];A[v+28]=B[t+10]
    }
    break
   }
  }
  return {...n,A}
 })
}

