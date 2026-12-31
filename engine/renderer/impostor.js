import {baum} from './detail.js'
// Model room of the telephoto. The dome remains at 144 views.
// All measures relate to the last network unchanged, including:
// an asymmetric growth and if branch progress is activated.
export const ringe=[[0,32],[12,28],[25,25],[38,22],[51,18],[64,12],[77,6],[90,1]]
// The same table controls recording, projection and wire mesh.
const anfang=ringe.map((_,i)=>ringe.slice(0,i).reduce((s,r)=>s+r[1],0))
export const kuppelWGSL=[
 'const start=array<i32,8>('+anfang+');',
 'const count=array<i32,8>('+ringe.map(r=>r[1])+');',
 'const phi=array<f32,8>('+ringe.map(r=>r[0]+'.')+');'
].join('\n')
export function aufnahmen(a,raw,px){
 const {rad,h,ymin}=a,H=(h-ymin)*.5,Y=(h+ymin)*.5
 const radius=Math.hypot(rad,H)*1.06
 const d=a.bo?Math.max(56*a.fern,rad*5.85,H*5.4):Infinity
 const data=new Float32Array(16+4*(144+12))
 data.set([rad*1.05,H*1.052,Y,2*radius,a.breite,a.moos,a.count*15,a.relief,1/d,1/px,8*(1+a.index),(a.istBaum??baum(a.id))?1:-1])
 const [length,first]=a.levels[4],offset=raw.byteOffset
 const pos=new Float32Array(raw.buffer,offset,a.count*15)
 const indices=new Uint32Array(raw.buffer,offset+60*a.count+first*4,length)
 const pts=[]
 const bins=Array.from({length:12},()=>[0,Infinity,-Infinity,0])
 for(let k of new Set(indices)){
   const i=k*15,x=pos[i],y=pos[i+1]-Y,z=pos[i+2]
   pts.push(x,y,z)
   const b=bins[Math.min(11,Math.max(0,Math.floor((y/H+1)*6)))]
   b[0]=Math.max(b[0],Math.hypot(x,z));b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],y);b[3]=1
 }
 let off=12
 for(const [grad,anz] of ringe){
   const el=grad*Math.PI/180,u=Math.cos(el),v=Math.sin(el)
   for(let j=0;j<anz;j++,off+=4){
     if(!a.bo){data.set([.5,.5,.5/data[0],-.5/(data[0]*v+data[1]*u)],off);continue}
     const angle=2*Math.PI*j/anz,c=Math.cos(angle),s=Math.sin(angle)
     let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
     for(let i=0;i<pts.length;i+=3){
       const x=pts[i],y=pts[i+1],z=pts[i+2],radial=c*x+s*z
       const inv=1/(1-(radial*u+y*v)/d)
       const X=(s*x-c*z)*inv,Y=(y*u-radial*v)*inv
       l=Math.min(l,X);r=Math.max(r,X);b=Math.min(b,Y);t=Math.max(t,Y)
     }
     // Release at least half a filter core at the highest mip level.
     const safe=1-9/px
     const sx=safe/Math.max(.001,r-l),sy=-safe/Math.max(.001,t-b)
     data.set([.5-(l+r)*.5*sx,.5-(b+t)*.5*sy,sx,sy],off)
   }
 }
 for(const b of bins){
   if(b[3])data.set(b,off)
   off+=4
 }
 data.set([a.fern,a.filz?1:0,0,0],off)
 return data
}
