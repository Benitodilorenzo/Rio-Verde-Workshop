import {Box3,BufferAttribute,Sphere,type BufferGeometry} from 'three/webgpu'

// Specialized *construction* path for newly built W14 draw meshes. Keep
// triangle order, Float32 storage after each sum, and the same normalization
// operation as the installed Three. No live geometry, skin or morph updates.
export function initializeMesh(g:BufferGeometry,box=false){
 const pos=g.getAttribute('position'),index=g.index
 if(!pos||pos.normalized||pos.itemSize!==3||!('isBufferAttribute' in pos)||!index||
   index.normalized||index.itemSize!==1||index.count%3||g.getAttribute('normal')||
   g.morphAttributes.position||g.boundingSphere)return false
 const p=pos.array,ids=index.array
 if(!(p instanceof Float32Array)||!p.length||p.length%3||
   !(ids instanceof Uint16Array||ids instanceof Uint32Array))return false
 const n=new Float32Array(p.length)
 for(let i=0;i<ids.length;i+=3){
  const a=ids[i]*3,b=ids[i+1]*3,c=ids[i+2]*3
  if(a>=p.length||b>=p.length||c>=p.length)return false
  const bx=p[b],by=p[b+1],bz=p[b+2]
  const u=p[c]-bx,v=p[c+1]-by,w=p[c+2]-bz
  const x=p[a]-bx,y=p[a+1]-by,z=p[a+2]-bz
  const nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x
  n[a]+=nx;n[a+1]+=ny;n[a+2]+=nz
  n[b]+=nx;n[b+1]+=ny;n[b+2]+=nz
  n[c]+=nx;n[c+1]+=ny;n[c+2]+=nz
 }
 // Fold the box pass into normal normalization. Keep boundingBox lazy
 // for consumers that rebuild positions before requesting the first box.
 let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
 for(let i=0;i<p.length;i+=3){
  const a=n[i],b=n[i+1],c=n[i+2]
  const k=1/(Math.sqrt(a*a+b*b+c*c)||1)
  n[i]=a*k;n[i+1]=b*k;n[i+2]=c*k
  const x=p[i],y=p[i+1],z=p[i+2]
  x0=Math.min(x,x0);x1=Math.max(x,x1)
  y0=Math.min(y,y0);y1=Math.max(y,y1)
  z0=Math.min(z,z0);z1=Math.max(z,z1)
 }
 const sphere=new Sphere()
 const {x,y,z}=sphere.center.set((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5)
 let radius2=0
 for(let i=0;i<p.length;i+=3){
  const dx=p[i]-x,dy=p[i+1]-y,dz=p[i+2]-z
  radius2=Math.max(radius2,dx*dx+dy*dy+dz*dz)
 }
 if(!Number.isFinite(radius2))return false
 sphere.radius=Math.sqrt(radius2)
 const normal=new BufferAttribute(n,3)
 normal.needsUpdate=true
 g.setAttribute('normal',normal)
 g.boundingSphere=sphere
 if(box){
  g.boundingBox=new Box3()
  g.boundingBox.min.set(x0,y0,z0);g.boundingBox.max.set(x1,y1,z1)
 }
 return true
}
