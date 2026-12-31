// Conservative local-space bounds of the last mesh. The radii about
// the joint pivots are measured once when a model is opened.
export function bewegungsraum(a,raw,skin,rig){
 const [length,first]=a.levels[4]
 const indices=new Uint32Array(raw.buffer,raw.byteOffset+60*a.count+first*4,length)
 const v=new Float32Array(raw.buffer,raw.byteOffset,a.count*15)
 const arms=rig?new Float32Array(rig.joints.length).fill(-1):null
 let r2=0,lo=Infinity,hi=-Infinity
 for(const ix of indices){
   const off=ix*15,x=v[off],y=v[off+1],z=v[off+2]
   r2=Math.max(r2,x*x+z*z);lo=Math.min(lo,y);hi=Math.max(hi,y)
   if(!arms)continue
   const c=skin[ix*2]
   if(!c)continue
   for(let j=0;j<=12;j+=12){
     const n=(c>>j)&4095
     const p=rig.joints[n],dx=x-p[1],dy=y-p[2],dz=z-p[3]
     arms[n]=Math.max(arms[n],dx*dx+dy*dy+dz*dz)
   }
 }
 const ids=[]
 if(arms)for(let i=0;i<arms.length;i++)if(arms[i]>=0){ids.push(i);arms[i]=Math.sqrt(arms[i])}
 return {radius:Math.sqrt(r2)+.001,bottom:lo-.001,top:hi+.001,arms,ids}
}
// A scaled quaternion rotation displaces any local point by at most
// 2 |q.xyz| times its lever arm. Combine the two orthogonal wind tracks
// with Cauchy-Schwarz, then include the gust and the leaf tip offset.
export function biegegrenze(a){
 const {arms,ids}=a.huelle
 const f=a.bewegung.poseDaten
 if(!f||f[0]<=0||!arms)return 0
 const n=f[1],base=56+16*n
 let maxA=0,maxB=0
 for(let k=0;k<ids.length;k++){
   const j=ids[k],p=base+4*j
   let i=56+j*8
   const x=f[i+4]-f[p],y=f[i+5]-f[p+1],z=f[i+6]-f[p+2]
   const u=Math.sqrt(x*x+y*y+z*z)+2.001*arms[j]*Math.sqrt(f[i]**2+f[i+1]**2+f[i+2]**2)
   i+=8*n
   const X=f[i+4]-f[p],Y=f[i+5]-f[p+1],Z=f[i+6]-f[p+2]
   const v=Math.sqrt(X*X+Y*Y+Z*Z)+2.001*arms[j]*Math.sqrt(f[i]**2+f[i+1]**2+f[i+2]**2)
   maxA=Math.max(maxA,u);maxB=Math.max(maxB,v)
 }
 return 1.041*(Math.hypot(maxA,maxB)+.37*Math.abs(f[6]))+.005
}
export function feldgrenze(a,wind){
 if(!wind)return 0
 const r=a.rad*1.05,h=(a.h-a.ymin)*.526*1.9
 const f=a.bewegung.poseDaten
 if(!f||f[0]<=0)return f?.[1]?0:.57
 const pal=f[15],mix=.94-.49*pal
 let kraft=0,quer=0
 for(let i=16;i<56;i+=20){
   for(let j=i;j<i+3;j++){
     const v=f[j]*(1-mix)+(f[j+4]+f[j+8]+f[j+12]+f[j+16])*(.25*mix)
     kraft+=v*v
     if(j!==i+1)quer+=((f[j+8]+f[j+16]-f[j+4]-f[j+12])*.26)**2
   }
 }
 return 1.041*(Math.min(.28*h,.83*r,Math.sqrt(kraft))+Math.min(.27*r,Math.sqrt(quer)))+.001
}
