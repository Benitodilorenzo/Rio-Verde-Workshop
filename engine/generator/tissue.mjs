// Small wrinkles between the leaf veins. The two derivatives of the same
// High altitude fields come into the slope channels of leaf drawing. They will
// filtered in the same mip as the pigment, also in the distance pictures.
import {zufall} from './shapes.mjs'
const {min,max,round}=Math
export function gewebe(p,x0,y0,H,saat,faktor=1){
 // Only the small leaf cell belongs to a frequently read area.
 // So the common play texture remains on their original canvas.
 const c=document.createElement('canvas');c.width=c.height=H
 const ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(p.canvas,x0,y0,H,H,0,0,H,H)
 const bild=ctx.getImageData(0,0,H,H),d=bild.data,r=zufall((saat^0x481012b3)|0)
 const ton=new Float32Array(H*H),gx=new Float32Array(H*H),gy=new Float32Array(H*H)
 for(const [z,band,licht,falte] of [[7,8,.117,8],[18,21,.098,8.5],[46,37,.082,6],[91,112,.054,3.8],[275,284,.062,2.7]]){
  const n=z+2,werte=Float32Array.from({length:n*(band+2)},()=>r()*2-1)
  for(let y=0;y<H;y++){
   const h=(y+.5)*band/H,j=h|0,t=h-j,u=t*t*(3-2*t),v=6*t*(1-t)
   for(let x=0;x<H;x++){
    const i=y*H+x
    if(d[4*i+3]<120)continue
    const a=(x+.5)*z/H,k=a|0,b=a-k,c=b*b*(3-2*b),e=6*b*(1-b)
    const p=j*n+k,A=werte[p],B=werte[p+1],C=werte[p+n],D=werte[p+n+1]
    const s=A+c*(B-A),q=C+c*(D-C)
    ton[i]+=(s+u*(q-s))*licht
    gx[i]+=e*((1-u)*(B-A)+u*(D-C))*falte
    gy[i]-=v*(q-s)*falte
   }
  }
 }
 for(let i=0,a=0;i<ton.length;i++,a+=4){
  if(d[a+3]<120||d[a]<63)continue
  const nerv=1-.47*min(1,max(0,(d[a]-159)/36))
  const rot=d[a]*(1+faktor*nerv*(ton[i]+.071*(r()-.5)))
  d[a]=round(rot<108?108-(108-rot)*.212:rot)
  d[a+1]+=gx[i]*faktor*nerv;d[a+2]+=gy[i]*faktor*nerv
 }
 p.putImageData(bild,x0,y0)
}

