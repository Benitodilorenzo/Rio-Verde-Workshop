import {WEDEL,frondLayout,paintPinna} from '../generator/frond-map.mjs'
import {norm,plus,sk,dist} from '../generator/surfaces.mjs'
import {HYBRID_START} from '../botany/levels.mjs'
export {geometryControl} from '../botany/canopy.mjs'

const W=29,clamp=x=>Math.max(0,Math.min(1,x))
const {sin,PI,min,max,round}=Math
export const isPalm=plan=>plan?.stamm?.trieb==='rohr'&&!!WEDEL[plan.blaetter?.form]
const levels=netze=>[0,1,2,3,4].map(l=>netze.find(g=>g.m==='spray'&&g.l===l))
const totals=netze=>[0,1,2,3,4].map(l=>netze.reduce((s,n)=>s+(n.l===l?n.I.length/3:0),0))
const countOf=cards=>1+cards.reduce((n,c)=>max(n,c.frond),-1)
const tagOf=c=>c.fruit?255:c.tag>=129?c.tag:c.frond<125?129+c.frond:128
const makeMesh=(l,n,t)=>({l,n,t,m:'spray',A:new Float32Array(W*n),I:new Uint32Array(3*t)})

// Each independently tessellated source grid is either a frond surface or a
// berry cluster. Keep superimposed rows of the same feather on one petiole.
function grids({A,I},F){
 const out=[]
 let index=0
 for(let start=0;start<I.length;){
  const first=I[start],cols=I[start+5]-first
  let end=start,last=first
  do{last=max(last,I[end],I[end+1],I[end+2]);end+=3}while(end<I.length&&I[end]<=last)
  const n=last-first+1,rows=n/cols
  if(cols<2||!Number.isInteger(rows)||(rows-1)*(cols-1)*6!==end-start)throw Error('Expected a workshop frond grid')
  const k=round((A[first*W+9]-.0025)*4)+(A[first*W+10]<.5?2:0)
  const fruit=k===3,frond=fruit?-1:Math.floor(index++/F.lagen)
  out.push({A,I,start,end,first,cols,rows,n,k,fruit,frond,tag:A[first*W+13],id:out.length})
  start=end
 }
 return out
}

// Piecewise-linear interpolation follows the same diagonal as grid.mjs.
function sample(c,x,y){
 const a=clamp(x)*(c.cols-1),b=clamp(y)*(c.rows-1)
 const i=min(c.cols-2,Math.floor(a)),j=min(c.rows-2,Math.floor(b))
 const u=a-i,v=b-j,P=(c.first+j*c.cols+i)*W,Q=P+W*(c.cols+1)
 const R=P+W*(u>=v?1:c.cols),s=1-max(u,v),t=min(u,v)
 const o=[]
 for(let k=0;k<12;k++)o.push(s*c.A[P+k]+t*c.A[Q+k]+(1-s-t)*c.A[R+k])
 return o
}

// The signed patina channel is unused on a leaf. It records longitudinal
// position on the *parent* frond so a split pinna cannot select a nearby stem.
function stamp(A,i,c,T,U){
 A[i+13]=tagOf(c)
 if(!c.fruit){A[i+12]=2*T-1;A[i+18]=2*U-1}
}
const originalT=(c,v)=>clamp((v-(c.k>=2?.005:.505))/.49)
// Scale across the curved midrib, keeping the petiole and the mature
// frond length almost unchanged. Ease the downward extension as it uses
// up the remaining clearance. This leaves the unscaled mesh untouched.
function scaledPoint(c,index,size){
 const k=(c.first+index)*W,point=[c.A[k],c.A[k+1],c.A[k+2]]
 if(size===1)return point
 const row=Math.floor(index/c.cols),t=row/(c.rows-1)
 const centers=c.centers??=[]
 const center=centers[row]??=sample(c,.5,t),root=centers[0]??=sample(c,.5,0)
 const start=min(1,t*8)
 const ext=point.map((p,j)=>(size-1)*(start*(p-center[j])+.036*(center[j]-root[j])))
 const clearance=max(0,point[1]-min(.025,root[1]*.015))
 const fall=-ext[1],free=.55*clearance
 if(fall<=free)return plus(point,ext)
 if(!clearance)return point
 const soft=clearance-free
 return plus(point,ext,(free+soft*(1-Math.exp(-(fall-free)/soft)))/fall)
}
function subset(cards,l,keep,size,nextSize,next){
 const n=cards.reduce((s,c)=>s+c.n,0),t=cards.reduce((s,c)=>s+(c.end-c.start)/3,0)
 const g=makeMesh(l,n,t),{A,I}=g
 let a=0,b=0
 for(const c of cards){
  const root=sample(c,.5,0)
  const to=keep(c)?nextSize:0
  A.set(c.A.subarray(c.first*W,(c.first+c.n)*W),a*W)
  for(let k=c.start;k<c.end;k++)I[b++]=a+c.I[k]-c.first
  for(let j=0;j<c.n;j++){
   const h=W*a++
   stamp(A,h,c,originalT(c,A[h+10]),originalT(c,A[h+28]))
   if(c.fruit||size===1&&to===1)continue
   const dest=next[c.id]
   // Use the exact same row and column collapse as the source generator,
   // including rows with an odd number of transverse sections.
   const y=round(Math.floor(j/c.cols)*(dest.rows-1)/(c.rows-1))
   const x=round((j%c.cols)*(dest.cols-1)/(c.cols-1))
   const end=to?scaledPoint(dest,y*dest.cols+x,to):root
   A.set(scaledPoint(c,j,size),h)
   for(let d=0;d<3;d++)A[h+15+d]=Math.fround(end[d])-A[h+d]
   A[h+14]=A[h+1];A[h+26]=A[h+1]+A[h+16]
   if(!to){A[h+22]=0;A[h+18]=-1}
  }
 }
 return g
}

export function adjustPalmClusters(base,counts,sizes){
 const {plan,netze}=base,F=WEDEL[plan.blaetter.form]
 const cards=levels(netze).map(g=>grids(g,F))
 const defaults=cards.map(countOf)
 counts=counts?.slice()??defaults.slice()
 sizes=sizes??[1,1,1,1,1]
 if(counts.length!==5||counts.some((n,l)=>!Number.isInteger(n)||n<1||n>defaults[l]||l&&n>counts[l-1]))throw Error('Choose a decreasing number of whole fronds')
 if(sizes.length!==5||sizes.some(s=>!Number.isFinite(s)||s<1||s>5))throw Error('Frond size must be 1–5')
 // Alternate across the crown, not in age order. Even the last retained
 // fronds need to include younger as well as older members of a rosette.
 const ids=Array.from({length:defaults[0]},(_,i)=>i)
 const key=i=>((i+1)*.41421356237)%1
 ids.sort((a,b)=>key(a)-key(b))
 const rank=ids.map((_,i)=>ids.indexOf(i))
 const keep=l=>c=>c.fruit||rank[c.frond]<counts[l]
 const adjusted=cards.map((v,l)=>{
  const m=min(l+1,4)
  return subset(v.filter(keep(l)),l,keep(m),sizes[l],sizes[m],cards[m])
 })
 return {netze:netze.map(g=>g.m==='spray'?adjusted[g.l]:g),counts,defaults}
}

// A square atlas with the original 2×2 source cells in its top-left corner.
// Keep full resolution for berries and distant fronds. Extra cells contain
// isolated pinnae, so adjacent foliage can never bleed into a moving blade.
function paint(source,F,seed){
 const h=source.height,D=2*h
 const c=document.createElement('canvas');c.width=c.height=D
 const p=c.getContext('2d')
 p.drawImage(source,0,0,h,h,0,0,h,h)
 for(let i=0;i<8;i++){
  p.save()
  p.translate(h*(1.07+.45*(i%2)),h*(.09+.18*Math.floor(i/2)))
  p.scale(h*.36,h*.67)
  if(F.faecher){
   for(const side of [-1,1]){
    const fill=p.createLinearGradient(0,0,1,0)
    for(const [x,v,k] of [[0,84,.34],[.38,147,.61],[.78,158,.89],[1,128,.27]])
     fill.addColorStop(x,'rgb('+round(v+side*13)+',128,'+round(128+side*k*112)+')')
    p.fillStyle=fill;p.beginPath();p.moveTo(-.01,0);p.lineTo(-.01,side*.08)
    p.lineTo(.79,side*.08);p.quadraticCurveTo(.97,side*.08,1,0);p.fill()
    for(const [v,a] of [[.042,119],[.062,165],[.003,185]]){
     p.strokeStyle='rgb('+a+',128,128)';p.lineWidth=.0019
     p.beginPath();p.moveTo(0,v*side);p.lineTo(.97-1.42*v,v*side);p.stroke()
    }
   }
  }else{
   paintPinna(p,i>=4?F.riss||0:0,seed+i*173)
   // Seal the petiole connection against the first alpha mip.
   p.fillStyle='rgb(130,128,128)';p.fillRect(-.004,-.012,.025,.024)
  }
  p.restore()
 }
 p.fillStyle='rgb(142,128,128)';p.fillRect(.55*D,.55*D,.36*D,.36*D)
 return c
}

function atlas(g){
 for(let i=0;i<g.A.length;i+=W){
  g.A[i+10]=.5+.5*g.A[i+10];g.A[i+28]=.5+.5*g.A[i+28]
 }
 return g
}
function rankBlades(fronds,F,seed){
 const maps=frondLayout(F,seed),blades=[]
 for(const [i,c] of fronds.entries()){
  const pinnae=maps[c.k]
  for(const [j,leaf] of pinnae.entries()){
   const id=i*8192+j,tile=(id%4)+(leaf.split?4:0)
   // A nested, balanced sample on both sides. Retain the terminal pair.
   const score=leaf.terminal?-1:((j+1)*.38196601125+(i+1)*.75487766)%1
   const root=sample(c,...leaf.axis(0)),length=dist(root,sample(c,...leaf.axis(1)))
   blades.push({leaf,c,score,tile,root,length})
  }
 }
 return blades.sort((a,b)=>a.score-b.score)
}

// On a costapalmate fan, adjacent segments share a folded basal lamina.
// The gap between their *free ends* can widen, but never a gap at the base.
// Repartition that sheet across remaining segments after a density change.
function fanSectors(blades,n){
 const rows=new Map()
 for(const b of blades.slice(0,n)){
  if(!rows.has(b.c))rows.set(b.c,[])
  rows.get(b.c).push(b)
 }
 for(const group of rows.values()){
  const x=b=>b.leaf.axis(0)[0]
  group.sort((a,b)=>x(a)-x(b))
  for(const [j,item] of group.entries()){
   item.left=j?(x(group[j-1])+x(item))*.5:.009
   item.right=j+1<group.length?(x(group[j+1])+x(item))*.5:.991
  }
 }
}

// A ribbon follows its own midvein on the original curved frond. The fold
// rises above the surface, then the free tip sags under its own weight.
function row(item,t){
 const {leaf:f,c,length}=item
 let [x,y]=f.axis(t)
 let release=1
 if(f.fan){
  const u=clamp((t/f.join-.78)/.44)
  release=u*u*(3-2*u)
  x=f.axis(0)[0]*(1-release)+x*release
  y=t*(1-release)+y*release
 }
 const mid=sample(c,x,y),normal=norm(mid.slice(3,6))
 const span=f.fan?f.half*(t<f.join?1.073:f.width):f.half*1.14
 const delta=f.fan?[span,0]:[0,span]
 const left=sample(c,x-delta[0],y-delta[1]),right=sample(c,x+delta[0],y+delta[1])
 const width=sk(plus(right,left,-1),.5)
 const q=f.fan?max(0,(t-f.join)/(1-f.join)):t
 const droop=length*q*q*(.011+.016*f.jitter)
 const roll=length*.015*q*sin(7*t+f.jitter*8+item.tile)
 const axis=plus(mid,normal,roll)
 axis[1]-=droop
 return {mid,axis,width,normal,release,y}
}

function writeVertex(A,i,item,r,t,side,keys,key){
 const {leaf:f,tile,root}=item,{mid,axis,width,normal,release}=r
 const shared=side&&release<1?sample(item.c,side<0?item.left:item.right,r.y):axis
 const radius=Math.hypot(...width),fold=radius*(f.fan?.43:.19)*sin(PI*t)
 const position=f.axis(0)[1]
 const uv=[.5*(1.07+.45*(tile%2)+.36*t),1-.5*(.09+.18*Math.floor(tile/2)+.67*side*(f.fan?.078:.0912))]
 const tilt=norm(plus(normal,norm(width),side*(f.fan?.33:.16)))
 for(let d=0;d<3;d++){
  const cross=width[d]*side*release+normal[d]*fold*(1-Math.abs(side))
  // LOD compensation mostly restores the missing *width*. Multiplying
  // the length of a pinnate leaf by five would overshoot the parent axis.
  const lengthPart=(axis[d]-root[d])*.036*release
  keys[key+d]=axis[d]*release+shared[d]*(1-release)-lengthPart
  keys[key+3+d]=cross+lengthPart
  A[i+d]=axis[d]+cross
  A[i+3+d]=tilt[d]
  A[i+6+d]=mid[6+d]*(f.tint/149)
 }
 A[i+9]=uv[0];A[i+10]=uv[1];A[i+11]=mid[11];A[i+14]=A[i+1]
 stamp(A,i,item.c,position,position)
}

function writeTarget(A,i,T,k){
 for(let d=0;d<3;d++){
  A[i+15+d]=T[k+d]-A[i+d];A[i+19+d]=T[k+3+d];A[i+23+d]=T[k+6+d]
 }
 A[i+18]=T[k+12];A[i+22]=T[k+11];A[i+26]=T[k+1]
 A[i+27]=T[k+9];A[i+28]=T[k+10]
}

function geometry(l,source,fronds,blades,ny,nx,n,scale,next,correctSides){
 const fruit=atlas(subset(source.filter(c=>c.fruit),l,()=>true,1,1))
 const ribs=blades[0].leaf.fan?[]:fronds
 if(!ribs.length)fanSectors(blades,n)
 const fixed=fruit.n+ribs.reduce((s,c)=>s+2*c.rows,0)
 const tri=fruit.t+ribs.reduce((s,c)=>s+2*(c.rows-1),0)
 const stride=(nx+1)*(ny+1)
 const g=makeMesh(l,fixed+n*stride,tri+n*nx*ny*2),{A,I}=g
 const K=new Float32Array(12*stride*n)
 let a=fruit.n,b=fruit.I.length
 A.set(fruit.A);I.set(fruit.I)
 function cell(start,cols,reverse=false){
  const across=start+1,diagonal=start+cols+1,along=start+cols
  I[b++]=start;I[b++]=reverse?diagonal:across;I[b++]=reverse?across:diagonal
  I[b++]=start;I[b++]=reverse?along:diagonal;I[b++]=reverse?diagonal:along
 }
 // Keep the entire rachis, including the bare part between surviving
 // pinnae. The same thin ribbon anchors every LOD to the same midline.
 for(const c of ribs)for(let y=0;y<c.rows;y++){
  const t=y/(c.rows-1)
  if(y)cell(a-2,2)
  for(const side of [-1,1]){
   const h=W*a++,v=sample(c,.5+side*(.013*(1-t)+.001),t)
   A.set(v,h);A[h+9]=.69+.02*side;A[h+10]=.18+.18*t;A[h+14]=A[h+1]
   stamp(A,h,c,t,t);writeTarget(A,h,A,h)
  }
 }
 let retire=g.n
 for(let j=0;j<n;j++){
  const item=blades[j],survives=!next||j<next.count
  // Pinna width follows the rachis. Its length runs out to either side,
  // so only the positive side reverses the parent frond's UV orientation.
  // Keep the entire leaflet consistent, including its folds and LODs.
  const reverse=correctSides&&!item.leaf.fan&&item.leaf.side>0
  if(!survives)retire=min(retire,a)
  const start=a
  for(let y=0;y<=ny;y++){
   const t=y/ny,r=row(item,t)
   for(let x=0;x<=nx;x++){
    if(x<nx&&y<ny)cell(a,nx+1,reverse)
    const i=a*W,key=(a-fixed)*12
    writeVertex(A,i,item,r,t,2*x/nx-1,K,key)
    for(let d=0;d<3;d++)A[i+d]=K[key+d]+K[key+3+d]*scale
    A[i+14]=A[i+1]
    if(next&&survives){
     const idx=j*next.stride+round(y*next.ny/ny)*(next.nx+1)+round(x*next.nx/nx)
     writeTarget(A,i,next.g.A,(next.offset+idx)*W)
     K.set(next.keys.subarray(12*idx,12*idx+6),key+6)
    }else{
     writeTarget(A,i,A,i)
     if(!survives){
      K.set(item.root.slice(0,3),key+6)
      for(let d=0;d<3;d++)A[i+15+d]=item.root[d]-A[i+d]
      A[i+22]=item.root[11];A[i+26]=item.root[1]
     }else K.set(K.subarray(key,key+6),key+6)
    }
    a++
   }
  }
  if(a-start!==stride)throw Error('Unexpected leaflet stride')
 }
 if(a!==g.n||b!==g.I.length)throw Error('Incomplete frond geometry')
 return {g,offset:fixed,retire,keys:K,nx,ny,stride,count:n}
}

export function buildPalmCanopy(base,requested=null,hybrid=false,correctSides=true){
 const {plan,netze,blatt}=base,F=WEDEL[plan.blaetter.form]
 const source=levels(netze).map(g=>grids(g,F)),fronds=source[0].filter(c=>!c.fruit)
 const blades=rankBlades(fronds,F,plan.blaetter.saat||11)
 const count=blades.length,defaults=[1,.75,.53,.35,.23].map(d=>max(1,round(count*d)))
 const wanted=requested?.slice()??defaults.slice()
 const start=hybrid?HYBRID_START:5
 for(let l=start;l<5;l++){defaults[l]=countOf(fronds);wanted[l]=countOf(source[l])}
 if(wanted.length!==5||wanted.some((n,l)=>!Number.isInteger(n)||n<1||l<start&&n>(l?wanted[l-1]:count)))throw Error('Invalid leaflet allocation')
 const scale=wanted.map((n,l)=>l>=start?1:min(5,(wanted[0]/n)**.92))
 const original=totals(netze),out=netze.filter(n=>n.m!=='spray'),meta=[]
 const budget=300000-original[0]-2*fronds.reduce((s,c)=>s+c.rows,0)
 const nx=budget>=8*count?2:1,ny=min(8,Math.floor(budget/(2*nx*count)))
 if(ny<1)throw Error('Reduce the number of fronds in the crown')
 const rows=[ny,min(4,ny),min(3,ny),min(2,ny),F.faecher?min(2,ny):1]
 for(let l=4;l>=0;l--){
  if(l>=start){
   const g=atlas(subset(source[l],l,()=>true,1,1))
   meta[l]={g}
  }else{
   const next=l+1<start?meta[l+1]:null
   meta[l]=geometry(l,source[l],fronds,blades,rows[l],l===0?nx:1,wanted[l],scale[l],next,correctSides)
  }
  out.push(meta[l].g)
 }
 const audit={fronds:countOf(fronds),pinnae:count,fan:!!F.faecher,segments:fronds.reduce((s,c)=>s+c.rows-1,0)}
 const sheet=paint(blatt,F,plan.blaetter.saat||11)
 return {audit,netze:out,blatt:sheet,count:wanted,defaults,scale,totals:totals(out),meta,original,drift:0,hybrid}
}
