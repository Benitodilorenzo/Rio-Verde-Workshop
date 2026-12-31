// Plant axes use relative, unbent coordinates at the same ring centres
// used by the renderer. The floor is supplied by the owning scene.
import type {SweptPoint} from './sheet.ts'
type Height=(x:number,z:number)=>number
export type Reed={x:number;y:number;z:number;r:number;axis:Float64Array}
const {sin,cos,min,max,hypot}=Math

// Distance between a swept shoe sample and the axis of a possibly
// inclined stipe. Compare the finite segments, including a stationary
// foot, without an extra reach dependent on running speed.
function distance2(ax:number,ay:number,az:number,u:number,v:number,w:number,
                   bx:number,by:number,bz:number,dx:number,dy:number,dz:number){
  const x=ax-bx,y=ay-by,z=az-bz
  const U=u*u+v*v+w*w,D=dx*dx+dy*dy+dz*dz,S=u*dx+v*dy+w*dz
  const A=u*x+v*y+w*z,B=dx*x+dy*y+dz*z
  const det=U*D-S*S
  let a=det>1e-14?max(0,min(1,(B*S-A*D)/det)):0
  let b=B+a*S
  if(b<=0){b=0;a=max(0,min(1,-A/max(U,1e-16)))}
  else if(b>=D){b=1;a=max(0,min(1,(S-A)/max(U,1e-16)))}
  else b/=D
  return (x+u*a-dx*b)**2+(y+v*a-dy*b)**2+(z+w*a-dz*b)**2
}
export function strike(reed:Reed,legs:SweptPoint[],n:number,kx=0,kz=0,bow=0,press=0){
  const {axis,x,y,z}=reed
  const c=cos(bow),s=sin(bow)
  for(let i=0;i<n;i++){
    const p=legs[i]
    if(p.part!=='foot'&&p.part!=='shin')continue
    let a=x,b=y,d=z
    for(let j=4;j<axis.length;j+=4){
      const U=axis[j],V=axis[j+1],W=axis[j+2],along=U*kx+W*kz
      const length=along*(c-1)+V*s
      const u=x+U+length*kx,v=y+V*c-along*s,w=z+W+length*kz
      const r=axis[j-1]
      if(max(b,v)+r<p.low||min(b,v)-r>p.high||max(a,u)+r<p.left||min(a,u)-r>p.right||
         max(d,w)+r<p.near||min(d,w)-r>p.far){
        a=u;b=v;d=w;continue
      }
      const q=distance2(p.x,p.y,p.z,p.dx,p.dy,p.dz,a,b,d,u-a,v-b,w-d)
      // A brush against the outside of a shin can bend a shoot.
      // Only a loaded step releases the root hinge. Use the same sweep
      // throughout and keep the original radius for already fallen stems.
      const inset=press*(p.part==='shin'?1.53:1)
      if(q<=max(0,r+p.r-inset)**2)return p
      a=u;b=v;d=w
    }
  }
  return null
}
// Advance to the first admissible support on the ground, a rock or on
// solid wood. Include the flower tip, both stem sections and at least
// nine axial locations; refine only the bracket at first impact.
export function firstSupport(a:Reed,kx:number,kz:number,ground:Height,solid:Height){
  const {axis,x,y,z}=a
  const last=axis.length-4
  let length=0
  for(let i=4;i<axis.length;i+=4)length=max(length,hypot(axis[i],axis[i+1],axis[i+2]))
  const step=min(.068,.034/max(.1,length)),ceiling=2.24
  let stop=ceiling,at=0,wood=false
  for(let i=4;i<=last;i+=4){
    const U=axis[i],V=axis[i+1],W=axis[i+2],along=U*kx+W*kz
    const L=hypot(U,V,W)
    if(L<.068)continue
    const t=min(1,L/max(.12,length))
    const init=ground(x,z)-y
    // A rooted stem leaves the surface at soil level. Taper the ground
    // clearance continuously so a buzzed foot cannot arrest its own case.
    const extra=t*(min(.073,max(.035,a.r*.86+.014))+max(0,init))-init
    const radius=axis[i+3]
    let obstacle=false
    const cut=(theta:number)=>{
      const sine=sin(theta),c=cos(theta)
      const reach=along*(c-1)+V*sine
      const X=x+U+kx*reach,Z=z+W+kz*reach,Y=y+V*c-along*sine
      const floor=ground(X,Z)
      const top=solid(X,Z)
      obstacle=top>floor+.059&&Y<=top+radius
      return obstacle||Y<=floor+extra
    }
    if(cut(0))continue
    let lo=0
    for(let h=step;lo<stop;h+=step){
      let hi=min(h,stop)
      if(!cut(hi)){lo=hi;continue}
      for(let j=0;j<12;j++){
        const mid=(lo+hi)*.5
        if(cut(mid))hi=mid
        else lo=mid
      }
      cut(hi);stop=lo;at=i/4;wood=obstacle;break
    }
  }
  return {angle:stop,index:at,wood,length}
}
// The only transform for the entire plant. Specimens at a random natural
// lean need not end up exactly perpendicular to their original axis.
export function swing(vertex:ArrayLike<number>,i:number,q:{x:number;y:number;z:number;kx:number;kz:number;sin:number;cos:number},out:Float32Array){
  const x=vertex[i],z=vertex[i+2]
  const along=(x-q.x)*q.kx+(z-q.z)*q.kz,rise=vertex[i+1]-q.y
  const L=rise*q.sin+(q.cos-1)*along
  out[i]=x+q.kx*L
  out[i+1]=q.y+rise*q.cos-along*q.sin
  out[i+2]=z+q.kz*L
}
