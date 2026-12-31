// A stigma needs sustainable timber. The cylinder for a
// Clung must not open a branch, stilt or root bar.
// The test takes place only at the complete scaffolding.
// for the other building blocks remains independent.
import {zufall} from './shapes.mjs'
const {abs,sin,cos,min,max,hypot,PI}=Math
function frei(F,y,cx,cz,w,r,breite,tiefe){
 const h=cos(w),s=sin(w),von=r-tiefe-.036,bis=r+tiefe+.07
 for(const q of F.S){
  if(q.hi[1]<y-.65||!q.art&&q.lo[1]>y+.65)continue
  for(let i=1;i<q.a.length;i++){
   const a=q.a[i-1],b=q.a[i]
   // Capsule shell: The local radius of the cavity is
   // Wood thickness. Half the segment length also catches slanted kicks.
   const rho=max(a[3],b[3])*1.15+breite+.015
   if(max(a[1],b[1])+rho<y||!q.art&&min(a[1],b[1])-rho>y)continue
   const x=(a[0]+b[0])*.5-cx,z=(a[2]+b[2])*.5-cz
   const d=h*x+s*z
   const v=q.art?max(0,y-(a[1]+b[1])*.5):y-(a[1]+b[1])*.5
   const ziel=max(von-d,d-bis,0)
   if(hypot(v,z*h-x*s,ziel)<rho+.5*hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]))return false
  }
 }
 return true
}
export function narben(F,K){
 if(!K.loecher)return
 const g=F.o.gabel,alt=F.r
 F.r=zufall((K.saat^0x165bd47)|0)
 const unter=F.mantelachse?.find(t=>t[3]>.22)?.[0]??min(1.02,g*.27)
 const bis=max(unter,min(g*.791,g-1.11))
 F.narben=[]
 for(let k=0;k<K.loecher;k++){
  const p=F.z(.22,.80),winkel=F.z(0,2*PI),d0=F.z(.095,.169)*min(1.12,K.groesse**.54)
  for(let j=0;j<48;j++){
   const w=winkel+j*2.39996323,y=unter+(bis-unter)*((p+j*.42172)%1)
   if(F.narben.some(a=>abs(a.y-y)<.47))continue
   const [,x,z]=F.mitte(y),r=F.rR(w,y)
   const gross=min(d0*(j>20?.761:1),r*.273),tief=min(.22,r*.44)
   if(gross<.054||!frei(F,y,x,z,w,r,gross,tief+gross*2))continue
   const q=F.aussen(w,y)
   if(abs(q[3]-r)>.015)continue
   F.astloch({w,y,gross,tief})
   F.narben.push({w,y,gross,tief})
   break
  }
 }
 F.r=alt
}
