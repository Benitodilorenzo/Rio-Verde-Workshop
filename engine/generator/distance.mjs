// Distance to moving triangles on the trunk. The triangular numbers of a step remain the same.
// For each intermediate position, re-form the boundaries from the leaves.
// The query always checks the complete, moving triangles.
import {Vector3,Triangle,Ray} from 'three'
const BREIT=29
const {min,max,sqrt}=Math
export function suchbaum(netze){
 let punkte=0,seiten=0
 const teile=netze.map(({A,I,m})=>{
  const q={A,I,m,start:punkte*3}
  punkte+=A.length/BREIT;seiten+=I.length/3
  return q
 })
 const xyz=new Float32Array(punkte*3),E=new Uint32Array(seiten*3)
 const gewicht=new Float32Array(seiten*3),ordnung=new Uint32Array(seiten)
 let k=0
 for(const {A,I,m,start} of teile){
  for(let i=0;i<I.length;i+=3){
   // The old pipe coat runs around inside. A positive value
   // Also here should denote a distance before the surface.
   const reverse=m==='bark'&&A[I[i]*BREIT+13]!==14
   const a=I[i]*3+start,b=I[i+(reverse?2:1)]*3+start,c=I[i+(reverse?1:2)]*3+start
   ordnung[k/3]=k;E[k]=a;E[k+1]=b;E[k+2]=c;k+=3
  }
 }
 const setze=u=>{
  for(const {A,start} of teile){
   for(let i=0,j=start;i<A.length;i+=BREIT,j+=3)for(let l=0;l<3;l++)xyz[j+l]=A[i+l]+u*A[i+15+l]
  }
 }
 setze(0)
 for(let i=0;i<E.length;i+=3)for(let a=0;a<3;a++)gewicht[i+a]=(xyz[E[i]+a]+xyz[E[i+1]+a]+xyz[E[i+2]+a])/3
 const baue=(lo,hi)=>{
  const t={lo,hi,a:null,b:null,x:0,y:0,z:0,X:0,Y:0,Z:0}
  if(hi-lo<12)return t
  let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
  for(let r=lo;r<hi;r++){
   const j=ordnung[r]
   x=min(x,gewicht[j]);y=min(y,gewicht[j+1]);z=min(z,gewicht[j+2])
   X=max(X,gewicht[j]);Y=max(Y,gewicht[j+1]);Z=max(Z,gewicht[j+2])
  }
  const i=X-x>Y-y?X-x>Z-z?0:2:Y-y>Z-z?1:2
  const p=.5*(i===0?x+X:i===1?y+Y:z+Z)
  let m=lo
  for(let r=lo;r<hi;r++)if(gewicht[ordnung[r]+i]<p){
   const f=ordnung[r];ordnung[r]=ordnung[m];ordnung[m++]=f
  }
  if(m===lo||m===hi)m=lo+hi>>>1
  t.a=baue(lo,m);t.b=baue(m,hi)
  return t
 }
 const baum=baue(0,seiten)
 function haken(t){
  if(t.a){
   const a=t.a,b=t.b;haken(a);haken(b)
   t.x=min(a.x,b.x);t.y=min(a.y,b.y);t.z=min(a.z,b.z)
   t.X=max(a.X,b.X);t.Y=max(a.Y,b.Y);t.Z=max(a.Z,b.Z)
   return
  }
  let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
  for(let r=t.lo;r<t.hi;r++){
   const j=ordnung[r]
   for(let i=j;i<j+3;i++){
    const a=E[i]
    x=min(x,xyz[a]);y=min(y,xyz[a+1]);z=min(z,xyz[a+2])
    X=max(X,xyz[a]);Y=max(Y,xyz[a+1]);Z=max(Z,xyz[a+2])
   }
  }
  t.x=x;t.y=y;t.z=z;t.X=X;t.Y=Y;t.Z=Z
 }
 const p=new Vector3(),u=new Vector3(),v=new Vector3()
 const q=new Triangle()
 const kontakt=new Vector3(),normal=new Vector3()
 let d,dist,kante
 const mass=t=>{
  const x=max(0,t.x-p.x,p.x-t.X),y=max(0,t.y-p.y,p.y-t.Y),z=max(0,t.z-p.z,p.z-t.Z)
  return x*x+y*y+z*z
 }
 function suche(t){
  if(t.a){
   const a=mass(t.a),b=mass(t.b)
   if(a<b){if(a<=d+1e-14)suche(t.a);if(b<=d+1e-14)suche(t.b)}
   else {if(b<=d+1e-14)suche(t.b);if(a<=d+1e-14)suche(t.a)}
  }else{
   for(let r=t.lo;r<t.hi;r++){
    const j=ordnung[r];q.a.fromArray(xyz,E[j]);q.b.fromArray(xyz,E[j+1]);q.c.fromArray(xyz,E[j+2])
    if(q.getArea()<1e-11)continue
    q.closestPointToPoint(p,u)
    const s=p.distanceToSquared(u)
    if(s<d-1e-14||s<=d+1e-14&&j<kante){
     d=s;kante=j;kontakt.copy(u);q.getNormal(normal)
     dist=sqrt(d)*(v.subVectors(p,u).dot(normal)>=0?1:-1)
    }
   }
  }
 }
 // On the edges of deep furrows, the two neighbouring surfaces can be
 // provide different signs. Above the ground decides
 // the number of exits minus entrances along an oblique,
 // The beam never hits the open base.
 const strahl=new Ray(p,new Vector3(1,.0372694,.563359).normalize()),treffer=new Vector3(),seite=new Vector3()
 const ix=1/strahl.direction.x,iy=1/strahl.direction.y,iz=1/strahl.direction.z
 function kreuz(t){
  if(max(0,(t.x-p.x)*ix,(t.y-p.y)*iy,(t.z-p.z)*iz)>min((t.X-p.x)*ix,(t.Y-p.y)*iy,(t.Z-p.z)*iz))return 0
  if(t.a)return kreuz(t.a)+kreuz(t.b)
  let summe=0
  for(let r=t.lo;r<t.hi;r++){
   const j=ordnung[r]
   q.a.fromArray(xyz,E[j]);q.b.fromArray(xyz,E[j+1]);q.c.fromArray(xyz,E[j+2])
   if(strahl.intersectTriangle(q.a,q.b,q.c,false,treffer))summe+=Math.sign(q.getNormal(seite).dot(strahl.direction))
  }
  return summe
 }
 haken(baum)
 const f=P=>{
  p.fromArray(P);d=1e6;dist=1e3;kante=Infinity;suche(baum)
  // Inside a triangle, the solder is unique.
  // ambiguity of edges the additional beam is necessary.
  if(p.y>0&&d>1e-12&&(f.innen||Math.abs(v.subVectors(p,kontakt).dot(normal))<.99999*sqrt(d))){
   dist=(kreuz(baum)>0?-1:1)*sqrt(d)
   normal.copy(v).multiplyScalar(1/dist)
  }
  return dist
 }
 f.punkt=()=>kontakt.toArray()
 f.normale=()=>normal.toArray()
 // Interpolate the actual bark tint and patina at the last contact.
 // Read exactly the same triangle and winding used for attachment.
 f.bark=()=>{
   if(!Number.isFinite(kante))throw Error('Missing wood attachment')
   const a=E[kante],b=E[kante+1],c=E[kante+2]
   q.a.fromArray(xyz,a);q.b.fromArray(xyz,b);q.c.fromArray(xyz,c)
   q.getBarycoord(kontakt,u)
   const {A,start}=teile.find(g=>a>=g.start&&a<g.start+g.A.length/BREIT*3)
   const i=(a-start)/3*BREIT,j=(b-start)/3*BREIT,k=(c-start)/3*BREIT
   return [6,7,8,12].map(h=>u.x*A[i+h]+u.y*A[j+h]+u.z*A[k+h])
 }
 f.schritt=u=>{setze(u);haken(baum);return f}
 return f
}

