import {parts,target,atlasUv,markShoot} from './substrate.mjs'
const add=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const s=1/(Math.hypot(...a)||1);return a.map(v=>v*s)}
const direction=(p,q)=>unit(add(q,p,-1))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
// Intermediate poses matter as well as both endpoints. A displaced support
// can put the elbow on the opposite side of the shoot in the next mesh.
// Compare the interpolated chord vectors directly, before mesh allocation.
function continuous(lines){
 for(let l=1;l<lines.length;l++){
  const p=lines[l-1],q=lines[l]
  for(let i=1;i<p.length-1;i++){
   const a=add(p[i],p[i-1],-1),b=add(p[i+1],p[i],-1)
   const c=add(add(q[i],q[i-1],-1),a,-1),d=add(add(q[i+1],q[i],-1),b,-1)
   for(let j=0;j<=40;j++){
    const t=j/40
    const x=a[0]+t*c[0],y=a[1]+t*c[1],z=a[2]+t*c[2]
    const u=b[0]+t*d[0],v=b[1]+t*d[1],w=b[2]+t*d[2]
    if(x*u+y*v+z*w<=.742*Math.sqrt((x*x+y*y+z*z)*(u*u+v*v+w*w)))return false
   }
  }
 }
 return true
}
// Only conflicting arcs need a shared bending plane. Both ends are fixed
// and the terminal tangent continues into the existing leafy axis. Try
// low deflections and few samples first. Never consume a plant RNG draw.
function sharedArc(s,limit){
 const [,joint,bend,tip]=s.points,out=direction(joint,bend)
 const u=unit(cross(out,Math.abs(out[1])>.8?[1,0,0]:[0,1,0])),v=cross(out,u)
 for(const count of [8,12,16,24,32]){
  if(count>limit)return
  for(const amount of [.18,.34,.50,.66])for(let i=0;i<12;i++){
   const t=i*Math.PI/6,side=add(u.map(x=>Math.cos(t)*x),v,Math.sin(t))
   const lines=s.roots.map(p=>{
    const d=add(joint,p,-1),h=Math.max(.16,distance(p,joint))
    const a=add(add(p,d,.27),side,amount*h),b=add(joint,out,-.54*h)
    const path=[p]
    for(let k=1;k<count;k++){
     const t=k/count,w=1-t
     path.push(p.map((x,j)=>x*w*w*w+3*a[j]*w*w*t+3*b[j]*w*t*t+joint[j]*t*t*t))
    }
    return [...path,joint,bend,tip]
   })
   if(continuous(lines))return lines
  }
 }
}
// Simplifying the supporting branch can move its attachment sideways.
// Round just the unoccupied collar. The joint and all leaf insertions
// beyond it stay in the same position in every mesh.
function collar(s){
 const [,joint,bend]=s.points,out=direction(joint,bend)
 let rows=1,previous
 const arcs=s.roots.map(p=>{
  const approach=direction(p,joint),c=dot(approach,out)
  const h=distance(p,joint)*(.08+.18*(1-c))
  const corner=add(joint,out,-h),u=direction(p,corner)
  const phi=Math.acos(Math.max(-1,Math.min(1,dot(u,out))))
  if(c<Math.cos(.56))rows=Math.max(rows,Math.ceil(phi/(phi>1.3?.48:.55)))
  // When successive roots turn back on opposite sides, the intermediate
  // chord can nearly reverse. Keep additional samples through the turn.
  const plane=unit(cross(out,approach))
  if(previous&&previous.c<-.5&&c<-.5&&dot(previous.plane,plane)<-.5)rows=Math.max(rows,12)
  previous={c,plane}
  return {p,h,u,corner,phi}
 })
 if(rows===1)return
 return {
  rows,apply(limit){
   let count=Math.min(rows,limit)
   s.lines=arcs.map(({p,h,u,corner,phi})=>{
    const path=[p,add(corner,u,-h)]
    // Sample a circular fillet in equal angular increments. A straight
    // level uses the same rows so its vertices have exact morph targets.
    const weights=[]
    let sum=0
    for(let i=1;i<count;i++){
     const w=phi<1e-6?i:Math.sin(phi*i/count)
     sum+=w;weights.push(w)
    }
    for(let i=1;i<count-1;i++){
     path.push(add(add(path.at(-1),out,h*weights[i-1]/sum),u,h*weights[count-i-1]/sum))
    }
    return [...path,...s.points.slice(1)]
   })
   if(!continuous(s.lines))s.lines=sharedArc(s,limit)??s.lines
   s.points=s.lines[0];count=s.points.length-3
   const [r,t]=s.radii
   const lengths=[0]
   for(let i=1;i<=count;i++)lengths.push(lengths[i-1]+distance(s.points[i-1],s.points[i]))
   s.radii=[r,...lengths.slice(1,-1).map(d=>r+(t-r)*d/(lengths[count]||1)),...s.radii.slice(1)]
   return count
  }
 }
}
export function refinePrimaries(wood,spare){
 const primaries=wood.filter(s=>s.roots).sort((a,b)=>b.radii[0]-a.radii[0])
 const bends=primaries.map(collar).filter(Boolean).sort((a,b)=>b.rows-a.rows)
 for(const b of bends){
  const limit=1+Math.floor(spare/6)
  if(limit<2)break
  spare-=6*(b.apply(limit)-1)
 }
 // Three extra rails turn the triangular primary into a hexagonal near tube.
 let rounding=0
 for(const s of primaries){
  const faces=3*(2*s.points.length-3)
  if(spare<faces)continue
  s.round=true;spare-=faces;rounding+=faces
 }
 // The same nested section works on terminal laterals. Spend up to six
 // extra triangles per spray on the widest exposed shoots, at LOD 0 only.
 const area=s=>s.radii[0]*distance(s.points[0],s.points.at(-1))
 const laterals=wood.filter(s=>!s.roots).sort((a,b)=>area(b)-area(a))
 spare=Math.min(spare,6*primaries.length)
 for(const s of laterals){
  if(spare<3)break
  const faces=3*(2*s.points.length-3)
  if(spare<faces)continue
  s.round=true;spare-=faces;rounding+=faces
 }
 return rounding
}
// Sweep a continuous profile along the shoot. The joint frame bisects
// the turn, and transport of the width axis avoids twisting at a bend.
// The first three (two at distance) root vertices must average to the
// insertion point used by wind-mesh.mjs, even when the owner branch moves.
const width=(s,l)=>!l?(s.round?7:4):l===1&&s.roots?3:2
function sweep(s,l){
 const result=[],w=width(s,l)
 const P=s.lines?.[l]??s.points
 let p=s.roots?s.roots[l]:P[0],along=direction(p,P[1]),side=s.side,flat
 for(let j=0;j<P.length-1;j++){
  const forward=direction(p,P[j+1]),axis=unit(add(along,forward,1))
  let v=cross(axis,side)
  if(Math.hypot(...v)<1e-5)v=cross(axis,Math.abs(axis[1])<.9?[0,1,0]:[1,0,0])
  v=unit(v)
  const u=unit(cross(v,axis)),r=s.radii[j]
  if(w===2){
   result.push([add(p,u,-r),v],[add(p,u,r),v])
   flat=v
  }else{
   const a=add([0,0,0],u,-Math.sqrt(.75)),b=add([0,0,0],u,Math.sqrt(.75))
   const A=add(a,v,-.5),B=add(b,v,-.5)
   const basal=w===3&&j===0
   result.push([add(p,basal?a:A,r),A],[add(p,basal?b:B,r),B],[add(p,v,basal?1.5*r:r),v])
   // The underside has its own seam. Collapse it onto the right rail
   // rather than folding a duplicate, reversed triangle over the front.
   if(w>=4)result.push(result.at(-3))
   if(w===7){
    for(const n of [add(A,v,1),add(B,v,1),add([0,0,0],v,-1)])result.push([add(p,n,r),n])
   }
  }
  along=forward;side=u;p=P[j+1]
 }
 result.push([p,flat??along])
 return result
}
// A closed triangular tube, a folded V and a flat taper are nested strips.
// At the handoff the removed faces all have exactly zero area.
const rails={2:[0,1],3:[0,2,1],4:[0,2,1,3],7:[0,4,2,5,1,6,3]}
export function shootMesh(source,wood,l,last){
 const {etc}=parts(source),W=29
 let n=etc.reduce((s,c)=>s+c.n,0),indices=etc.reduce((s,c)=>s+c.end-c.i,0)
 for(const s of wood){
  const w=width(s,l),rows=s.points.length-1
  n+=rows*w+1;indices+=3*(w-1)*(2*rows-1)
 }
 const A=new Float32Array(W*n),I=new Uint32Array(indices),patina=[]
 let vi=0,ii=0
 for(const s of wood){
  const base=vi,to=Math.min(last,l+1),w=width(s,l),v=width(s,to)
  const [red,green,blue,moss]=s.bark
  patina[s.id]=moss
  const vertices=sweep(s,l),next=l===to||(!s.roots&&w===v)?vertices:sweep(s,to)
  for(let k=0;k<vertices.length;k++){
   const c=k%w
   const [p,normal]=vertices[k], [q,N]=next[Math.floor(k/w)*v+(c<v?c:c===4?0:1)]
   const a=vi++*W
   A.set([...p,...normal,red,green,blue,.75,.875,0],a)
   target(A,a,[...q,...N,red,green,blue,.75,.875,0])
   markShoot(A,a,s.id,s.roots?124:125)
   A[a+14]=p[1]
  }
  const order=rails[w],tip=vi-1
  for(let row=base;row<tip;row+=w)for(let j=1;j<w;j++){
   const a=row+order[j-1],b=row+order[j]
   I[ii++]=a;I[ii++]=row+w===tip?tip:a+w;I[ii++]=b
   if(row+w!==tip){I[ii++]=b;I[ii++]=a+w;I[ii++]=b+w}
  }
 }
 for(const c of etc){
  A.set(c.A.subarray(c.base*W,(c.base+c.n)*W),vi*W)
  for(let k=0;k<c.n;k++)atlasUv(A,(vi+k)*W,false)
  for(let j=c.i;j<c.end;j++)I[ii++]=vi+c.I[j]-c.base
  vi+=c.n
 }
 if(vi!==n||ii!==I.length)throw Error('Incorrect shoot mesh')
 return {...source,n,t:ii/3,A,I,patina}
}
