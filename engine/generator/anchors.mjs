// A growing place is selected only with the wood of all five nets.
// The beams are perpendicular to the original bark surface.
// The testing of moving triangles between the steps prevents:
// that there is temporary air under the blade handle when an edge change.
import {Ray,Vector3,Triangle} from 'three'
import {halteSchaft} from './shaft.mjs'
const {min,max}=Math
function suchfeld({A,I,n,l}){
 const s=A.length/n,box=new Float32Array(I.length*2)
 for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){
  let a=Infinity,b=-Infinity
  for(let j=0;j<3;j++){
   const h=s*I[i+j]+k,x=A[h],y=x+A[h+15]
   a=min(a,x,y);b=max(b,x,y)
  }
  box[i*2+k]=a-.052;box[i*2+k+3]=b+.052
 }
 const x=new Vector3(),y=new Vector3(),z=new Vector3(),hit=new Vector3(),probe=new Ray()
 const ecke=(i,t,v)=>{
  const j=s*I[i]
  return v.set(A[j]+t*A[j+15],A[j+1]+t*A[j+16],A[j+2]+t*A[j+17])
 }
 return (p,n,bereich)=>{
  const aus=[]
  for(let i=0;i<I.length;i+=3){
   const b=i*2
   if(p[0]<box[b]||p[0]>box[b+3]||p[1]<box[b+1]||p[1]>box[b+4]||p[2]<box[b+2]||p[2]>box[b+5])continue
   aus.push(i)
  }
  if(!aus.length)return false
  probe.direction.fromArray(n).normalize().negate()
  probe.origin.fromArray(p).addScaledVector(probe.direction,-.044)
  const schritte=l===4?1:24
  const normale=new Vector3()
  for(let j=0;j<schritte;j++){
   let hoehe=-Infinity
   const t=j/schritte
   for(const i of aus){
    if(!probe.intersectTriangle(ecke(i,t,x),ecke(i+1,t,y),ecke(i+2,t,z),false,hit))continue
    const d=.044-hit.distanceTo(probe.origin)
    // At a folding surface, the same point can once inside
    // and are just next to it outside. No leaf base on such a
    // Edge, even if the extreme cut looks good.
    if(d>-.038&&Triangle.getNormal(x,y,z,normale).dot(probe.direction)>-.235)return false
    hoehe=max(hoehe,d)
   }
   if(hoehe<-.034||hoehe>.033)return false
   bereich.min=min(bereich.min,hoehe);bereich.max=max(bereich.max,hoehe)
   if(bereich.max-bereich.min>.024)return false
  }
  // In a narrow branch bag, a second branch can be closer than
  // the selected exterior wall. In this case choose another location.
  bereich.nachprobe.push(tiefe=>{
   const sitz=new Vector3().fromArray(p).addScaledVector(probe.direction,-tiefe)
   const tri=new Triangle(x,y,z),k=new Vector3()
   const zahl=l===4?1:36
   for(let j=0;j<zahl;j++){
    const t=j/zahl
    let d=1e6,s=0,st=0
    for(const i of aus){
     ecke(i,t,x);ecke(i+1,t,y);ecke(i+2,t,z)
     tri.closestPointToPoint(sitz,hit)
     const w=hit.distanceToSquared(sitz)
     if(w<.016**2&&tri.getArea()>1e-10&&tri.getNormal(k).dot(probe.direction)>-.12)return false
     if(w<d){
      d=w;tri.getNormal(k);s=k.dot(hit.sub(sitz));st=-k.dot(probe.direction)
     }
    }
    if(st<.22||s<.0027||d>.038**2)return false
   }
   return true
  })
  return true
 }
}
export function gemeinsameRinde(B,holz){
 if(!holz?.length)return null
 if(B.schaft&&B.gerichtet!==holz){
  halteSchaft(B.F,holz)
  B.gerichtet=holz
 }
 const probe=[4,3,2,1,0].map(l=>suchfeld(holz.find(t=>t.l===l)))
 return (p,n)=>{
  const bereich={min:Infinity,max:-Infinity,nachprobe:[]}
  for(const test of probe)if(!test(p,n,bereich))return null
  const tiefe=bereich.min-.011
  return bereich.nachprobe.every(f=>f(tiefe))?tiefe:null
 }
}
