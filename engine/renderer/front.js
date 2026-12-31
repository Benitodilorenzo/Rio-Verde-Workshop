import {abspielen,pose} from '../generator/wind.mjs'

// The remote model references the same UVs, normals and skin weights as
// Level 4. Only the index list is thinned. No new sheets.
export function wedelnetz(a,mesh){
 const [anz,first]=a.levels[4],f=new Float32Array(mesh.buffer,mesh.byteOffset,15*a.count)
 const T=new Uint32Array(mesh.buffer,mesh.byteOffset+60*a.count+first*4,anz)
 const out=[]
 for(let k=0;k<anz;){
   const start=k,lo=T[k]
   let hi=lo
   do{hi=Math.max(hi,T[k],T[k+1],T[k+2]);k+=3}while(k<anz&&T[k]<=hi)
   const kind=mesh[60*lo+15],n=hi-lo+1,cols=T[start+5]-lo,rows=n/cols
   const keep=()=>{for(let j=start;j<k;j++)out.push(T[j])}
   // Small spines and thorns are below the resolution of the remote stage.
   if(kind===1){
     if(n<=6)continue
     // Fine side branches under the dissolved leaf surface.
     // Carrying piece on the leaf root and high stilts remain.
     const y=f[lo*15+1]
     if(n<=16&&y>1&&Math.abs(f[hi*15+1]-y)<a.h*.065)continue
   }
   if(cols<=1||!Number.isInteger(rows)||(rows-1)*(cols-1)*6!==k-start){keep();continue}
   let grid=true
   for(let j=start;j<k;j+=6){
     const u=(j-start)/6,v=lo+u+Math.floor(u/(cols-1))
     if(T[j]!==v||T[j+1]!==v+1||T[j+2]!==v+cols+1||T[j+3]!==v||T[j+4]!==v+cols+1||T[j+5]!==v+cols){grid=false;break}
   }
   if(!grid){keep();continue}
   const lang=Math.abs(f[hi*15+6]-f[lo*15+6])
   const nx=Math.min(cols-1,kind===0?5:kind===1?3:(rows<=3&&cols>5?4:1))
   const ny=Math.min(rows-1,kind===0?4:kind===1?1:lang>.18?4:2)
   const index=(x,y)=>lo+Math.round(y*(rows-1)/ny)*cols+Math.round(x*(cols-1)/nx)
   for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
     const v=index(x,y),u=index(x+1,y),p=index(x+1,y+1),q=index(x,y+1)
     out.push(v,u,p,v,p,q)
   }
 }
 return out.length&&out.length<anz?Uint32Array.from(out):null
}

// The joints of the real pose create a trunk axis and four
// The distribution is determined once per model.
export function kronenpunkte(rig,h,palme){
 const J=rig.joints,gruppen=Array.from({length:5},()=>[])
 let maxStamm=0
 for(const p of J)if(p[5]===1||p[5]===3)maxStamm=Math.max(maxStamm,p[2])
 const enden=new Set(J.map(j=>j[0]))
 for(let i=1;i<J.length;i++){
   const [,x,y,z,,art]=J[i]
   if((art===1||art===3)&&y>=.87*maxStamm)gruppen[0].push(i)
   if(art!==(palme?4:2)||y<h*.35||enden.has(i))continue
   gruppen[1+(x>0?1:0)+(z>0?2:0)].push(i)
 }
 return function lesen(pal,o,b){
   for(let k=0;k<5;k++){
     const ids=gruppen[k],m=ids.length
     let dx=0,dy=0,dz=0
     for(const j of ids){
       const p=J[j],t=j*8
       dx+=pal[t+4]-p[1];dy+=pal[t+5]-p[2];dz+=pal[t+6]-p[3]
     }
     const v=b+4*k
     o[v]=m?dx/m:o[b];o[v+1]=m?dy/m:o[b+1];o[v+2]=m?dz/m:o[b+2]
     o[v+3]=m
   }
 }
}

// 16 Hz per load direction. Remote motion does not require single angles
// The tree has a second version of the 144 material photos.
export function windspur(rig,h,clip){
 const lesen=kronenpunkte(rig,h,rig.joints.some(t=>t[5]===4))
 const x=new Float32Array(rig.joints.length*3),pal=new Float32Array(rig.joints.length*8)
 const n=clip.w.dauer*16,z=new Float32Array(n*20)
 for(let j=0;j<n;j++){pose(rig,abspielen(clip,j/16,x),pal);lesen(pal,z,20*j)}
 return z
}
export function abtasten(src,time,out,offset){
 const n=src.length/20,t=(time*16%n+n)%n,k=Math.floor(t),u=t-k
 for(let j=0;j<20;j++)out[offset+j]=src[k*20+j]*(1-u)+src[(k+1)%n*20+j]*u
}

// The clearings and the river remain permeable. Behind high crowns
// The flow decreases on the ground. 6 meters per cell, two ranges in Lee.
export function windschutz(wald){
 const n=256,m=new Float32Array(n*n),out=new Uint8Array(n*n)
 for(const x of wald){
   if(!(x.h>4))continue
   const a=Math.round(x.x/6+128),b=Math.round(x.z/6+128)
   if(a<0||b<0||a>=n||b>=n)continue
   m[b*n+a]=Math.max(m[b*n+a],Math.min(1,x.h/15))
 }
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
   let tot=0,w=0
   for(let j=-1;j<=1;j++)for(let i=-4;i<=0;i++){
     const r=(j===0?1:.6)/(1-.23*i)
     if(x+i>=0&&z+j>=0&&z+j<n){tot+=m[(z+j)*n+x+i]*r;w+=r}
   }
   out[z*n+x]=Math.round(255*Math.min(1,2.1*tot/w))
 }
 return out
}
export function stufen(px,palme,tempo,weg,ruhe,genau=0,druck=0){
 // Estimation of the error in pixels. The wind force shifts
 // The threshold, the phase of the running gusts remains without influence.
 const s=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
 const last=Math.min(1.25,tempo/24)
 const fehler=px*(palme?.22:.049)*last
 if(palme){
   // Keep individual fiedrons longer in storm. The second transition
   // starts only when the first one is fully completed.
   const fein=Math.min(s(0,.62,ruhe),1-s(92,151,px))
   const alt=Math.min(s(.62,1,ruhe),1-s(32,65,px),1-s(5,12,fehler))
   // The moving contour solves the simplified net with low load
   // The first aperture may still be active from 92 px.
   const ziel=Math.min(s(.62,1,ruhe),1-s(65-24*druck,92-37*druck,px))
   const fern=alt+(ziel-alt)*genau
   // Each overlap has exactly two partners, even with a narrow field of view.
   const haut=Math.max(1-s(.14,1,fein),s(26,79,px),s(5,15,fehler))
   return [fein,fern,haut*(1-fern)]
 }
 return [0,ruhe,Math.max(1-s(38,50,weg),s(.4,5.4,fehler)*(1-ruhe))]
}

