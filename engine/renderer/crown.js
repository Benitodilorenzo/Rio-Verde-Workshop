import {Vector3} from 'three'
import {ConvexHull} from 'three/addons/math/ConvexHull.js'

export const STANDARD=Object.freeze([350,.135,.28,true])
export const BISHER=Object.freeze([0,0,0,false])

// In LOD 4 the last 3D sheets dissolve in the telephoto. A convex
// Hull is sufficient to find the perspective boundaries of these leaves.
// The lowest 32% leave ground-close stem and root growth outside.
export function krone(a,raw){
 const [length,first]=a.levels[4],offset=raw.byteOffset
 const pos=new Float32Array(raw.buffer,offset,a.count*15)
 const indices=new Uint32Array(raw.buffer,offset+60*a.count+first*4,length)
 const pts=[]
 for(const k of new Set(indices)){
   if(raw[k*60+15]<2||pos[k*15+1]<a.h*.32)continue
   pts.push(new Vector3(pos[k*15],pos[k*15+1],pos[k*15+2]))
 }
 if(pts.length<4)return null
 const hull=new ConvexHull().setFromPoints(pts)
 const set=new Set()
 for(const f of hull.faces)for(let e=f.edge;;){
   set.add(e.head().point);e=e.next;if(e===f.edge)break
 }
 if(!set.size)return null
 const P=new Float32Array(set.size*3)
 let n=0,r2=0
 for(const p of set){
   P[n++]=p.x;P[n++]=p.y;P[n++]=p.z
   r2=Math.max(r2,p.x*p.x+(p.y-.45*a.h)**2+p.z*p.z)
 }
 return {P,r2}
}

// Diameter in pixels as geometric mean of width and height.
// The exact projection of the enclosing ball avoids shell tests
// with clearly too small crowns. Pixel jitter is deliberately ignored.
export function pixel(k,x,dx,dy,dz,z,m,f,minPx,tx,ty,seitlich=0){
 const r2=k.r2*x.size*x.size,q=z*z-r2
 if(z<=0||q<=0)return Infinity
 const vx=dx*m[0]+dy*m[4]+dz*m[8],vy=dx*m[1]+dy*m[5]+dz*m[9]
 if(4*f*f*r2*(q+Math.max(vx*vx,vy*vy))<minPx*minPx*q*q)return 0
 const c=x.c*x.size,s=x.s*x.size
 const xx=m[0]*c+m[8]*s,xz=m[8]*c-m[0]*s,xy=m[4]*x.size
 const yx=m[1]*c+m[9]*s,yz=m[9]*c-m[1]*s,yy=m[5]*x.size
 const zx=-m[2]*c-m[10]*s,zz=-m[10]*c+m[2]*s,zy=-m[6]*x.size
 const h=.45*x.h,ox=vx-h*m[4],oy=vy-h*m[5],oz=z+h*m[6]
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
 const p=k.P
 for(let i=0;i<p.length;i+=3){
   const X=p[i],Y=p[i+1],Z=p[i+2]
   const w=1/(oz+zx*X+zy*Y+zz*Z)
   const u=(ox+xx*X+xy*Y+xz*Z)*w,v=(oy+yx*X+yy*Y+yz*Z)*w
   if(u<l)l=u;if(u>r)r=u;if(v<b)b=v;if(v>t)t=v
 }
 const width=Math.max(0,Math.min(tx,r)-Math.max(-tx,l))
 const height=Math.max(0,Math.min(ty,t)-Math.max(-ty,b))
 // Lateral retracting crowns already need the detail level at the edge
 // the whole silhouette. A cut-off shell would be much too late
 // change and even jump back with small pans.
 return f*Math.sqrt((width+(r-l-width)*seitlich)*(height+(t-b-height)*seitlich))
}

// At the edge of view, completely on the telephoto before the fadeout
// On the single stage there is no border of sight.
// would provide an interpolation between two infinite boundaries NaN.
export function ferngewicht(distanzanteil,kronenanteil,limit,d0){
 if(!Number.isFinite(limit)||d0<=limit*.64)return Math.min(distanzanteil,kronenanteil)
 const t=Math.min(1,(d0-limit*.64)/(limit*.78-limit*.64))
 return Math.min(distanzanteil,Math.max(kronenanteil,t*t*(3-2*t)))
}
