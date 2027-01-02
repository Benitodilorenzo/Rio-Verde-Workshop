import {parts,at,markShoot} from './substrate.mjs'
import {balance} from './coverage.mjs'
import {bladeScale} from './canopy.mjs'
import {HYBRID_START} from './levels.mjs'

const {min,max,hypot}=Math
const clamp=(x,lo,hi)=>max(lo,min(hi,x))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const unit=a=>{const s=hypot(...a)||1;return a.map(x=>x/s)}
const axes=[]
for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)
 if(x||y||z)axes.push(unit([x,y,z]))
const angles=Array.from({length:24},(_,i)=>[Math.cos(i*Math.PI/12),Math.sin(i*Math.PI/12)])

// Sample alpha, not the padded corners of the leaf triangle. The same
// tile can represent blades of different sizes on different shoots.
function outline(ctx,x,y,w,h,step){
 const a=ctx.getImageData(x,y,w,h).data
 const edges=[]
 for(let j=0;j<h;j+=step){
  let l=w,r=-1
  for(let i=0;i<w;i+=step)if(a[4*(j*w+i)+3]>=100){l=min(l,i);r=i}
  if(r>=0)edges.push([l+.5,j+.5],[r+.5,j+.5])
 }
 if(!edges.length)return []
 return [...new Set(angles.map(([u,v])=>{
  let best=-Infinity,point
  for(const p of edges){
   const d=u*p[0]+v*p[1]
   if(d>best){best=d;point=p}
  }
  return point
 }))]
}
function targets(ref,count,size,tiles){
 const ctx=ref.sheet.c.getContext('2d')
 const goals=Array.from({length:ref.audit.groups},()=>Array(axes.length).fill(-Infinity))
 for(let i=0;i<count;i++){
  const {frame:r,f,i:id}=ref.ranked[i]
  let points=tiles.get(f)
  if(!points){
   points=outline(ctx,f.u,f.v,160,128,1).map(([x,y])=>[(x-65)/f.s,(y-64)/(f.s*f.sy)])
   tiles.set(f,points)
  }
  const limits=goals[id]
  for(const [x,y] of points){
   const p=r.p[0]+size*(x*r.u[0]+y*r.v[0]),q=r.p[1]+size*(x*r.u[1]+y*r.v[1]),s=r.p[2]+size*(x*r.u[2]+y*r.v[2])
   for(let j=0;j<axes.length;j++){
    const d=axes[j]
    limits[j]=max(limits[j],p*d[0]+q*d[1]+s*d[2])
   }
  }
 }
 return goals
}
const sample=(c,u,t)=>at(c,384+376.32*u,760.32-752.64*t,[]).slice(0,3)
function fit(c,goal,outline){
 if(!outline.length||!Number.isFinite(goal[0]))return null
 const root=sample(c,0,0),tip=sample(c,0,1),span=sub(tip,root)
 const side=sub(sample(c,1,.5),sample(c,-1,.5)).map(x=>.5*x)
 const length=hypot(...span),width=hypot(...side)
 if(length<.1||width<.05)return null
 const offset=[0,0,0]
 let stretch=0
 const edge=outline.map(([u,t])=>({u,t,p:sample(c,u,t)}))
 // Fit support planes in 26 directions. The three unknowns of the tip
 // and the symmetric half-width leave the insertion point stationary.
 for(let iteration=0;iteration<7;iteration++){
  let dw=0,ws=0,ts=0
  const delta=[0,0,0]
  for(let j=0;j<axes.length;j++){
   const d=axes[j],s=dot(side,d),h=dot(offset,d)
   let best=-Infinity,k
   for(const v of edge){
    const val=dot(v.p,d)+h*v.t+stretch*v.u*s
    if(val>best){best=val;k=v}
   }
   const weight=1+1.6*max(0,d[1])
   const err=clamp(goal[j]-best,-.45*length,.65*length)
   for(let a=0;a<3;a++)delta[a]+=weight*k.t*d[a]*err
   ts+=weight*k.t*k.t
   dw+=weight*k.u*s*err
   ws+=weight*(k.u*s)**2
  }
  for(let a=0;a<3;a++)offset[a]+=1.55*delta[a]/max(ts,1)-.036*offset[a]
  stretch=clamp(stretch+.59*dw/max(ws,.001)-.044*stretch,-.1,.65)
 }
 const scale=min(1,length*.65/max(hypot(...offset),.0001))
 const shift=offset.map(x=>scale*x)
 return {shift,side,span,wide:side.map(x=>stretch*x)}
}
// Turn the existing shaded normals with the spray. Preserve its folded
// profile and rotate the destination by its own angle at the LOD boundary.
function normalTransform(f){
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const a=unit(f.span),b=unit(f.span.map((x,j)=>x+f.shift[j]))
 const [x,y,z]=cross(a,b),w=1/(1+dot(a,b))
 return [1-w*(y*y+z*z),w*x*y-z,w*x*z+y,
         w*x*y+z,1-w*(x*x+z*z),w*y*z-x,
         w*x*z-y,w*y*z+x,1-w*(x*x+y*y)]
}
function turn(A,i,r){
 const x=A[i],y=A[i+1],z=A[i+2]
 for(let k=0;k<3;k++)A[i+k]=x*r[k*3]+y*r[k*3+1]+z*r[k*3+2]
}
const key=c=>c.A.subarray(c.base*29,c.base*29+3).join('/')
export function fittedSource(base,ref,count=ref.defaults[2],size=bladeScale[2],near=true){
 if(!(Number.isInteger(count)&&count>0&&count<=ref.available))throw Error('Invalid leaf allocation')
 const ctx=ref.sheet.c.getContext('2d'),tiles=new Map()
 const outlines=[0,1,2].map(k=>outline(ctx,(k%2)*768,(k>>1)*768,768,768,3).map(([x,y])=>[(x-384)/376.32,(760.32-y)/752.64]))
 const goals=targets(ref,count,size,tiles)
 const fine=near?targets(ref,ref.defaults[0],bladeScale[0],tiles):null
 const layers=Array.from({length:5},(_,l)=>parts(base.netze.find(n=>n.m==='spray'&&n.l===l)).cards)
 const same=layers.every(cs=>cs.length===layers[0].length&&cs.every((c,i)=>c.k===layers[0][i].k))
 const lookup=new Map(layers[0].map((c,i)=>[key(c),i]))
 const ids=layers.map(cs=>cs.map((c,i)=>same?i:lookup.get(key(c))))
 const fits=layers[0].map((c,i)=>fit(c,goals[i],outlines[c.k]))
 const close=fine?layers[0].map((c,i)=>fit(c,fine[i],outlines[c.k])):null
 const alpha=ctx.getImageData(0,0,3072,3072).data
 // Standalone clusters retain their existing reference. Hybrid fits the
 // first incoming grid against the actual blades leaving the screen.
 const targetLevel=near?3:HYBRID_START
 const farFit=balance(layers[targetLevel],ids[targetLevel],fits,ref,count,size,alpha)
 for(const f of fits)if(f){
  for(let j=0;j<3;j++){
   f.shift[j]*=farFit.amount
   f.wide[j]=farFit.amount*f.wide[j]+farFit.width*f.side[j]
  }
  f.rotation=normalTransform(f)
 }
 if(close){
  // Keep the gaps between close blades. Widen a sparse spray only when
  // both the coarse and the close projections are missing foliage.
  const extra=farFit.width>0?max(0,balance(layers[0],ids[0],close,ref,ref.defaults[0],bladeScale[0],alpha).width):0
  for(const f of close)if(f){
   for(let j=0;j<3;j++)f.wide[j]+=extra*f.side[j]
   f.rotation=normalTransform(f)
  }
 }
 const netze=base.netze.map(g=>{
  if(g.m!=='spray'||!near&&g.l<targetLevel)return g
  const A=g.A.slice(),l=g.l,next=new Set(ids[l+1])
  for(const [index,c] of layers[l].entries()){
   const id=ids[l][index],f=l===0?close[id]:fits[id]
   if(!f)continue
   const dest=next.has(id)&&fits[id]
   const u0=A[29*c.base+9]+.1225,v0=A[29*c.base+10]
   for(let i=29*c.base;i<29*(c.base+c.n);i+=29){
    const u=(A[i+9]-u0)/.1225,t=(A[i+10]-v0)/.49
    const u1=(A[i+27]-u0)/.1225,t1=(A[i+28]-v0)/.49
    turn(A,i+3,f.rotation)
    turn(A,i+19,(dest||f).rotation)
    if(l===targetLevel)markShoot(A,i,id,123)
    for(let d=0;d<3;d++){
     const target=A[i+d]+A[i+15+d]
     A[i+d]+=f.shift[d]*t+f.wide[d]*u
     A[i+15+d]=l===4?0:target+(dest?dest.shift[d]*t1+dest.wide[d]*u1:0)-A[i+d]
    }
    A[i+14]=A[i+1];A[i+26]=A[i+1]+A[i+16]
   }
  }
  return {...g,A}
 })
 return {...base,netze,farFit}
}
