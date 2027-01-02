import {parts,at} from './substrate.mjs'

// The three spray tiles reuse the same paint order as the blade atlas.
// Accumulate the relief of each recorded petiole in its parent shoot's
// frame. Different shoots may use the same blade at different angles.
const H=768,R=384,N=R*R
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const limit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
function bladeProfiles(source,ref){
 const cards=parts(source.netze.find(g=>g.m==='spray'&&g.l===0)).cards
 const bases=cards.map(c=>{
   const mid=at(c,384,384,[]),end=at(c,384,8,[]),root=at(c,384,760,[])
   const n=mid.slice(3,6),scale=Math.hypot(...n)||1
   return {mid,n:n.map(x=>x/scale),span:Math.max(.05,Math.hypot(...[0,1,2].map(d=>end[d]-root[d])))}
 })
 const banks=new Map()
 for(const {i,frame,f} of ref.ranked){
   const {mid,n,span}=bases[i]
   const h=(dot(frame.p,n)-dot(mid,n))/span
   const tip=dot(frame.u,n)/Math.max(1e-6,Math.hypot(...frame.u))
   const roll=dot(frame.v,n)/Math.max(1e-6,Math.hypot(...frame.v))
   let a=banks.get(f)
   if(!a){a=[];banks.set(f,a)}
   a.push([h,tip,roll])
 }
 // The painter already orders inner leaves before exposed tips. Match
 // its order to the population's measured range instead of using a
 // random normal per texel or baking the position of the sun.
 for(const a of banks.values())a.sort((x,y)=>x[0]-y[0])
 return banks
}

function relief(pool,profiles,ctx){
 const z=new Float32Array(N).fill(-1000),slope=new Float32Array(2*N)
 for(let j=0;j<pool.length;j++){
   const f=pool[j],bank=profiles.get(f)
   if(!bank?.length)continue
   const [base,pitch,roll]=bank[Math.floor((.16+.68*(j+.5)/pool.length)*bank.length)]
   const tile=ctx.getImageData(f.u,f.v,160,128).data
   const r=Math.ceil(1.5*f.L/2),x0=f.x*.5,y0=f.y*.5
   const lo=Math.max(0,Math.floor(x0-r)),hi=Math.min(R,Math.ceil(x0+r))
   for(let y=Math.max(0,Math.floor(y0-r));y<Math.min(R,y0+r);y++){
     for(let x=lo;x<hi;x++){
       const dx=x+.5-x0,dy=y+.5-y0
       const u=dx*f.co+dy*f.si,v=-dx*f.si+dy*f.co
       const a=Math.floor(65+2*u*f.s),b=Math.floor(64+2*v*f.s*f.sy)
       if(a<0||b<0||a>=160||b>=128||tile[4*(a+b*160)+3]<92)continue
       const k=x+y*R
       z[k]=limit(base*R,-.19*R,.19*R)+pitch*u+roll*v
       slope[2*k]=pitch*f.co-roll*f.si
       slope[2*k+1]=pitch*f.si+roll*f.co
     }
   }
 }
 // Sky visibility and the direction toward open sky. Only nearby
 // silhouettes above the receiver's tangent plane obscure the horizon.
 const rays=[]
 for(let i=0;i<8;i++){
   const dx=Math.cos(i*Math.PI/4),dy=Math.sin(i*Math.PI/4)
   rays.push([dx,dy,[4,10,21,38].map(r=>[Math.round(r*dx),Math.round(r*dy),1/r])])
 }
 const out=new Float32Array(3*N)
 for(let k=0;k<N;k++){
   if(z[k]<-900)continue
   const x=k%R,y=k/R|0,sx=slope[2*k],sy=slope[2*k+1]
   let sky=0,bx=0,by=0
   for(const [dx,dy,taps] of rays){
     let horizon=0
     for(const [u,v,r] of taps){
       if(x+u<0||x+u>=R||y+v<0||y+v>=R)continue
       horizon=Math.max(horizon,(z[k+v*R+u]-z[k]-sx*u-sy*v-.8)*r)
     }
     const blocked=horizon/Math.sqrt(1+horizon*horizon)
     sky+=blocked;bx-=dx*blocked;by-=dy*blocked
   }
   out[3*k]=sky/8
   out[3*k+1]=bx/8;out[3*k+2]=by/8
 }
 return {slope,out}
}

// R carries pigment and GB carry tangent slopes. Keep alpha, stems,
// padding and the lower-right epiphyte tile byte-for-byte unchanged.
// Sampling this same sheet in the impostor capture keeps its lighting
// independent of the direction used to view the tree in the editor.
export function lightSheet(original,source,ref,directions,occlusion){
 if(!directions&&!occlusion)return original
 const c=document.createElement('canvas')
 c.width=original.width;c.height=original.height
 const ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(original,0,0)
 const blade=ref.sheet.c.getContext('2d'),profiles=bladeProfiles(source,ref)
 for(let k=0;k<3;k++){
   const x0=(k%2)*H,y0=(k>>1)*H,img=ctx.getImageData(x0,y0,H,H),p=img.data
   const {slope,out}=relief(ref.sheet.leaves[k],profiles,blade)
   for(let y=0;y<H;y++)for(let x=0;x<H;x++){
     const i=4*(y*H+x)
     if(!p[i+3]||p[i]<100)continue
     const j=(y>>1)*R+(x>>1),u=p[i+1]-128,v=p[i+2]-128
     const vein=Math.abs(u-5)+Math.abs(v-4)<=4
     // Compress large slopes smoothly. The two halves of a leaflet
     // retain their fold, with one continuous tilt along the midrib.
     if(!vein){
       const ax=directions?1.84*u-63*slope[2*j]:u
       const ay=directions?1.84*v-63*slope[2*j+1]:v
       const scale=directions?1/Math.sqrt(1+(ax*ax+ay*ay)/24000):1
       p[i+1]=128+scale*ax+(occlusion?68*out[3*j+1]:0)
       p[i+2]=128+scale*ay+(occlusion?68*out[3*j+2]:0)
     }
     if(occlusion)p[i]=Math.max(100,p[i]*(1-.29*out[3*j]))
   }
   ctx.putImageData(img,x0,y0)
 }
 return c
}
