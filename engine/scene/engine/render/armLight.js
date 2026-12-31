import {primaryStem} from '#biome'
// Attachment of light to an existing graft. All coordinates are local to
// this tree. The art, its indices, depth test and normal fields stay intact.
import {ring,diff,lerp,S} from '../forest/trees/surface.js'
const wrap=(d,n)=>d-n*Math.round(d/n)
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
// Intersect a single material edge with the indexed shoulder of the limb,
// returning fractional (row, column) coordinates on that same triangle.
function sample(a,b,f){
 const x=a[0]-f.x,y=a[1]-f.y,z=a[2]-f.z
 const d0=x*f.nx+y*f.ny+z*f.nz
 const d1=(b[0]-f.x)*f.nx+(b[1]-f.y)*f.ny+(b[2]-f.z)*f.nz
 if(d0*d1>0||Math.abs(d0-d1)<1e-14)return
 const t=d0/(d0-d1),u=x+t*(b[0]-a[0]),v=y+t*(b[1]-a[1]),w=z+t*(b[2]-a[2])
 const h=u*f.hx+v*f.hy+w*f.hz,k=u*f.kx+v*f.ky+w*f.kz
 if(h< -1e-6||k< -1e-6||h+k>1.000001)return
 return {row:f.i+h*f.sign,col:f.j+k*f.sign,t}
}
function triangle(a,b,c,i,j,sign){
 const [x,y,z]=a,[l,m,n]=diff(b,a),[r,s,t]=diff(c,a)
 const nx=m*t-n*s,ny=n*r-l*t,nz=l*s-m*r
 const d=nx*nx+ny*ny+nz*nz
 if(d<1e-17)return
 return {x,y,z,i,j,sign,nx,ny,nz,
  hx:(s*nz-t*ny)/d,hy:(t*nx-r*nz)/d,hz:(r*ny-s*nx)/d,
  kx:(ny*n-nz*m)/d,ky:(nz*l-nx*n)/d,kz:(nx*m-ny*l)/d}
}
export function armField(net,g){
 if(!g)return []
 const targets=g.pieces.filter(q=>q[2]>=8).map((part,id)=>{
  const support=ring(g,part),{n,last}=support
  const p=(i,k)=>diff(support.at(i,k),net.origin)
  const tip=p(last,0),bins=new Map()
  // Keep the search on the small graft surface, below any separated tips.
  // Cache by vertical band so a nest-high edge never sees an upper limb.
  const key=y=>Math.floor(y*4)
  const points=Array.from({length:7},(_,i)=>Array.from({length:n+1},(_,k)=>p(i,k)))
  function put(a,b,c,i,j,s){
   const f=triangle(a,b,c,i,j,s)
   if(!f)return
   const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0])
   const z0=Math.min(a[2],b[2],c[2]),z1=Math.max(a[2],b[2],c[2])
   Object.assign(f,{x0,x1,z0,z1})
   const limit=key(Math.max(a[1],b[1],c[1]))
   for(let band=key(Math.min(a[1],b[1],c[1]));band<=limit;band++){
    if(!bins.has(band))bins.set(band,[])
    bins.get(band).push(f)
   }
  }
  for(let i=0;i<6;i++)for(let j=0;j<n;j++){
   const a=points[i][j],b=points[i+1][j],c=points[i][j+1],d=points[i+1][j+1]
   put(a,b,c,i,j,1);put(d,c,b,i+1,j+1,-1)
  }
  function entry(a,b){
   const end=key(Math.max(a[1],b[1]))
   let found
   for(let band=key(Math.min(a[1],b[1]));band<=end;band++){
    const region=bins.get(band)
    if(!region)continue
    for(const f of region){
     if(a[0]<f.x0&&b[0]<f.x0||a[0]>f.x1&&b[0]>f.x1||a[2]<f.z0&&b[2]<f.z0||a[2]>f.z1&&b[2]>f.z1)continue
     const edge=sample(a,b,f)
     if(edge&&(!found||found.t>edge.t))found=edge
    }
   }
   return found
  }
  // Carved bark and the lip are two overlapping surfaces. A centreline
  // can pass behind the open bottom of the sleeve without crossing a face.
  // Search its lower hem as well, using the same tolerance as the forest.
  const hem=points[0],Y=hem.map(v=>v[1])
  const low=Math.min(...Y)-.18,high=Math.max(...Y)+.18
  function lip(a,b){
   if(b[1]<low||a[1]>high)return
   let best=.106,edge
   for(let k=Math.floor(n*.16);k<n*.84;k++){
    const c=hem[k],d=hem[k+1]
    if(a[1]>Math.max(c[1],d[1])+.11||b[1]<Math.min(c[1],d[1])-.11)continue
    const l=diff(b,a),m=diff(d,c),w=diff(c,a)
    const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2]
    const ll=dot(l,l),mm=dot(m,m),lm=dot(l,m),den=ll*mm-lm*lm
    if(den<1e-14)continue
    const t=(mm*dot(l,w)-lm*dot(m,w))/den
    if(t<0||t>1)continue
    const u=Math.min(1,Math.max(0,(lm*t-dot(m,w))/mm))
    const gap=Math.hypot(w[0]+u*m[0]-t*l[0],w[1]+u*m[1]-t*l[1],w[2]+u*m[2]-t*l[2])
    if(gap<best){best=gap;edge={t,row:0,col:k+u,gap}}
   }
   return edge
  }
  return {id,support,p,entry,lip,tip,feeds:[],exit:[]}
 })
 return targets
}
export function passages(net,keep,arms){
 const {paths}=net
 if(!arms.length)return arms
 const limit=new Map()
 for(const [id,p] of paths.entries())if(keep[id]&&p.parent>=0){
  limit.set(p.parent,Math.min(limit.get(p.parent)??Infinity,p.from))
 }
 for(const [id,q] of paths.entries()){
  if(!keep[id]||q.kind!=='stem')continue
  for(const arm of arms){
   for(let i=1;i<q.path.length;i++){
    const e=arm.entry(q.path[i-1],q.path[i])??arm.lip(q.path[i-1],q.path[i])
    if(!e)continue
    arm.feeds.push({id,i:i-1,...e,power:q.strength})
    break
   }
  }
 }
 for(const v of net.branches){
  const id=v.id,q=paths[id]
  if(!keep[id])continue
  const end=q.path.at(-1),d=arm=>distance(end,arm.tip)
  const arm=arms.reduce((a,b)=>d(a)<d(b)?a:b)
  if(d(arm)>.4)continue
  const first=q.path.findIndex((p,j)=>j>0&&!p.mat)
  const density=net.seed===primaryStem?6:4,steps=arm.support.last*density
  const offset=q.path.length-1-steps
  // These are actual samples of the original branch. The downstream
  // nodes (including every socket for a finer twig) are reused verbatim.
  const max=Math.min(11*density,(limit.get(id)??Infinity)-offset-1)
  if(max<=7*density)continue
  const start=Math.min(10*density,max)
  function locate(step){
   const {support}=arm,p=q.path[offset+step]
   const u=step/density
   let gap=Infinity,col=0
   const anchor=x=>diff(support.anchor(u,x).p,net.origin)
   for(let j=0;j<support.n;j++){
    const s=distance(anchor(j),p)
    if(s<gap){col=j;gap=s}
   }
   for(let f=.5;f>1e-6;f*=.5)for(const k of [col-f,col+f]){
    const s=distance(anchor(k),p)
    if(s<gap){col=k;gap=s}
   }
   return {col,gap}
  }
  const {col,gap}=locate(start)
  if(gap>.001)continue
  arm.exit.push({id,first,start:start+offset,row:start/density,col,gap,base:locate(4*density).col})
 }
 return arms
}

// Preserve angular order around the sleeve. Try every position of the
// circular seam. Matching is one-to-one, with the largest cost for
// leaving a strong incoming line orphaned on the lower face.
function match(arm){
 const n=arm.support.n
 const feeds=arm.feeds.filter(a=>a.row<2.1).sort((a,b)=>a.col-b.col)
 const exits=arm.exit.slice().sort((a,b)=>a.col-b.col)
 const m=feeds.length,l=exits.length
 if(!m||!l)return []
 let best={cost:Infinity}
 for(let r=0;r<l;r++){
  const table=Array.from({length:m+1},()=>Array(l+1))
  for(let i=0;i<=m;i++)for(let j=0;j<=l;j++){
   if(!i){table[i][j]={cost:0};continue}
   const a=feeds[i-1],prev=table[i-1][j]
   let step={cost:prev.cost+3+13*a.power,prev}
   if(j){
    const alt=table[i][j-1],pair=table[i-1][j-1],b=exits[(j-1+r)%l]
    const turn=Math.abs(wrap(b.col-a.col,n))*24/n
    const cost=pair.cost+turn*turn*(.18+.26*a.power)+.13*Math.abs(wrap(b.base-a.col,n))
    if(alt.cost<step.cost)step=alt
    if(turn<7.2&&cost<step.cost)step={cost,prev:pair,a,b}
   }
   table[i][j]=step
  }
  if(table[m][l].cost<best.cost)best=table[m][l]
 }
 const pairs=[]
 for(let s=best;s;s=s.prev)if(s.a)pairs.push(s)
 return pairs
}
// A secondary trace sometimes meets a stronger trace just before the
// sleeve and cannot be allocated its own exit. Fade to the stronger path
// where they touch. Keep the hidden continuation for the upper crown.
function converge(arm,matched,paths){
 let count=0
 for(const a of arm.feeds){
  if(matched.includes(a)||a.row>=2.1)continue
  const q=paths[a.id]
  let best=.073,join=-1
  for(const other of matched){
   if(other.power<a.power||Math.abs(wrap(a.col-other.col,arm.support.n))>arm.support.n*.116)continue
   const target=paths[other.id]
   for(let i=a.i;i>=0&&q.arc[a.i]-q.arc[i]<1.53;i--){
    for(let k=other.i;k>=0&&target.arc[other.i]-target.arc[k]<1.53;k--){
     const gap=distance(q.path[i],target.path[k])
     if(gap<best){best=gap;join=i}
    }
   }
  }
  if(join<0)continue
  q.fadeAt??=new Float32Array(q.path.length).fill(1)
  for(let i=0;i<q.arc.length;i++){
   const dim=1-S(-1.06,0,q.arc[i]-q.arc[join])
   const reopen=S(.36,1.93,q.arc[i]-q.arc[a.i])
   q.fadeAt[i]=Math.min(q.fadeAt[i],Math.max(dim,reopen))
  }
  count++
 }
 return count
}
export function routeArms(net,keep,g){
 const arms=passages(net,keep,armField(net,g))
 const {paths}=net
 const stats={arms:arms.length,attached:0,converged:0,turns:0,face:0,lip:0,maxGap:0,maxStep:0}
 for(const arm of arms){
  const {support}=arm
  const pairs=match(arm),matched=[]
  for(const {a,b} of pairs){
   const q=paths[b.id],host=paths[a.id],from=host.path[a.i]
   const delta=wrap(b.col-a.col,support.n)
   // Keep the original number of samples and all original twig addresses.
   // Along the new part, interpolate the material coordinates first.
   // Interpolating two world positions would cut through the wood.
   const path=q.path.slice()
   path[0]=from
   let gap=0,step=0
   for(let j=1;j<b.start;j++){
    const u=(j-1)/(b.start-1),row=lerp(a.row,b.row,u)
    const col=a.col+delta*S(.045,1,u)+.089*Math.sin(q.phase+7*u)*Math.sin(Math.PI*u)
    const p=diff(support.anchor(row,col).p,net.origin)
    path[j]=p
    if(j===1)gap=distance(from,p)
    else step=Math.max(step,distance(p,path[j-1]))
   }
   step=Math.max(step,distance(path[b.start],path[b.start-1]))
   if(gap>.245||step>.245)continue
   const arc=[host.arc[a.i]]
   for(let j=1;j<path.length;j++)arc.push(arc[j-1]+distance(path[j],path[j-1]))
   q.path=path;q.arc=arc;q.origin=arc[0]
   q.parent=a.id;q.from=a.i
   q.flowFamily=+(a.id>=net.split)
   q.hue=host.hue;q.phase=host.phase
   q.graft={id:arm.id,first:b.start,startRow:a.row,startCol:a.col,endRow:b.row,endCol:b.col}
   matched.push(a)
   stats.turns++;stats[a.row===0?'lip':'face']++
   stats.maxStep=Math.max(stats.maxStep,step)
   stats.maxGap=Math.max(stats.maxGap,gap)
  }
  if(matched.length)stats.attached++
  stats.converged+=converge(arm,matched,paths)
 }
 return stats
}
