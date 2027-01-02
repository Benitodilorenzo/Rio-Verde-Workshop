import {parts,at,target,atlasUv,hash,edgeStrip} from './substrate.mjs'
import {suchbaum} from '../generator/distance.mjs'
import {HYBRID_START} from './levels.mjs'

// Cecropia already carries a single lobed leaf at each insertion, spiralling
// around the growing tip. Preserve these attachment sites and the long
// petioles. A regular, nested mesh gives the large blades their own folds.
const W=29
const levels=[8,4,2,2,2]
const sample=(card,x,y)=>at(card,768*(.01+.98*x),768*(.99-.98*y),[])

export function shieldLayers(base,sprays,requested,hybrid){
 const layers=sprays.map(parts),last=hybrid?HYBRID_START-1:4
 const cards=layers[0].cards,available=cards.length
 if(!available)throw Error('Missing lobed leaf sites')
 const defaults=[1,.94,.86,.75,.61].map(f=>Math.max(1,Math.round(f*available)))
 const scale=[1,1.03,1.08,1.15,1.28]
 const count=(requested??defaults).slice()
 if(count.length!==5||count.some((n,l)=>l<=last&&(!Number.isInteger(n)||n<=0||n>(l?count[l-1]:available))))throw Error('Invalid shield leaf allocation')
 const audit={available,leaves:available,groups:available,segments:available,footError:[],reseated:0}
 const order=cards.map((c,i)=>({i,rank:hash(base.plan.blaetter.saat+i)})).sort((a,b)=>a.rank-b.rank)
 const original=sprays.map((g,l)=>base.netze.reduce((s,n)=>s+(n.l===l?n.t:0),0))
 const result=base.netze.filter(n=>n.m!=='spray'),meta=[]
 for(let l=4;l>=0;l--){
  const source=sprays[l]
  if(l>last){
   count[l]=defaults[l]=layers[l].cards.length
   scale[l]=1
   const g={...source,A:source.A.slice()}
   for(let j=0;j<g.A.length;j+=W)atlasUv(g.A,j,false)
   result.push(g);meta[l]={g};continue
  }
  const surface=suchbaum(base.netze.filter(g=>g.l===l&&(g.m==='bole'||g.m==='bark')))
  const layer=layers[l],accessories=layer.etc.filter(c=>!edgeStrip(c))
  const size=levels[l],side=size+1,rows=size/2
  const per=side*side+2*(rows+1),off=accessories.reduce((s,c)=>s+c.n,0)
  const n=off+count[l]*per,A=new Float32Array(W*n)
  const I=new Uint32Array(6*(size*size+rows)*count[l]+accessories.reduce((s,c)=>s+c.end-c.i,0))
  let a=0,b=0
  for(const c of accessories){
   A.set(c.A.subarray(c.base*W,(c.base+c.n)*W),a*W)
   for(let k=0;k<c.n;k++)atlasUv(A,(a+k)*W,false)
   for(let j=c.i;j<c.end;j++)I[b++]=a+c.I[j]-c.base
   a+=c.n
  }
  const keys=new Float32Array((n-off)*12),roots=[]
  const next=meta[l+1],step=levels[l+1],perNext=(step+1)**2+step+2
  const nextCount=l===last?count[l]:count[l+1]
  const retire=off+per*nextCount
  let miss=0
  for(let r=0;r<count[l];r++){
   const {i,rank}=order[r],card=cards[i]
   const foot=sample(card,.5,0).slice(0,3)
   const root=Math.abs(surface(foot))<1e-5?foot:surface.punkt()
   if(root!==foot)audit.reseated++
   miss=Math.max(miss,Math.abs(surface(root)));roots.push(root)
   const length=Math.hypot(...sample(card,.5,1).slice(0,3).map((v,j)=>v-foot[j]))
   const stay=r<nextCount
   function grid(width,height,stem){
    const start=a
    for(let y=0;y<=height;y++)for(let x=0;x<=width;x++){
     const t=stem?y/(2*height):y/height,u=stem?.5:x/width
     const v=sample(card,u,t),w=x/width-.5
     // Keep the basal midrib at the original node. Fold the lateral
     // lamina gradually along the radial veins, never the main petiole.
     const ripple=stem?w*.019:Math.sin(7*Math.atan2(w,t-.552)+rank)*Math.abs(w)*.046*Math.min(1,3*t)
     const h=W*a,k=(a-off)*12
     A.set(v,h)
     if(stem)A[h+9]+=w*.0039
     A[h+10]=.5+.5*A[h+10]
     let q
     if(l<last&&stay){
      const idx=stem?(step+1)**2+2*Math.round(y*step/size)+x
       :Math.round(y*step/size)*(step+1)+Math.round(x*step/size)
      q=(next.offset+r*perNext+idx)*W
     }
     for(let j=0;j<3;j++){
      keys[k+j]=root[j]
      keys[k+3+j]=v[j]-foot[j]+length*ripple*v[j+3]
      keys[k+6+j]=q==null?root[j]:next.roots[r][j]
      keys[k+9+j]=!stay?0:q==null?keys[k+3+j]:next.keys[(q/W-next.offset)*12+3+j]
      A[h+j]=keys[k+j]+keys[k+3+j]*scale[l]
     }
     const targetPoint=q==null?A.subarray(h,h+12):next.g.A.subarray(q,q+12)
     target(A,h,targetPoint)
     if(!stay)for(let j=0;j<3;j++)A[h+15+j]=root[j]-A[h+j]
     A[h+27]=targetPoint[9];A[h+28]=targetPoint[10]
     A[h+14]=A[h+1];A[h+26]=A[h+1]+A[h+16]
     if(x&&y){
      const p=start+(y-1)*(width+1)+x-1
      I.set([p,p+width+1,p+1,p+1,p+width+1,p+width+2],b);b+=6
     }
     a++
    }
   }
   grid(size,size,false)
   grid(1,rows,true)
  }
  if(a!==n||b!==I.length)throw Error('Invalid lobed leaf topology')
  const g={...source,n,t:b/3,A,I}
  result.push(g);meta[l]={g,keys,offset:off,retire,roots}
  if(hybrid&&l===last)meta[l].shieldIds=order.slice(0,count[l]).map(c=>c.i)
  audit.footError[l]=miss
 }
 const totals=original.map((v,l)=>v+meta[l].g.t-sprays[l].t)
 return {audit,netze:result,count,defaults,scale,totals,meta,curvature:[0,0,count[0]],original,drift:0,hybrid}
}
