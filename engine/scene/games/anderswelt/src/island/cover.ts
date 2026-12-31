// Dense undergrowth and the walker use the same bark and stone raster.
// Empty half-metre tiles exit before sampling the terrain. All coordinates
// are in world metres. Litter and the organic film aren't barriers.
import {limitStroke,relaxEdges,strainEnergy,underTension} from '@forest/engine/contact/lamina.ts'
import {surfaceHeight,stemFaces,clearanceY,stemCover,hasCover,data,obscures} from '../solids.ts'
import {footing} from '../terrain.ts'
import {woodSurface,hasWood} from '../windfall.ts'
const {min,max,sqrt,floor,ceil,abs}=Math
export function occupied(x:number,y:number,z:number){
  const cut=stemCover(x,z,footing)
  if(y<=cut+.02)return true
  if(!hasWood())return false
  const p=woodSurface(x,z)
  return p!==0&&p+.014>=y
}
type Vec=Float32Array|number[]
// A sapling can brush bark above the walker’s crown.
export function brushCover(x:number,y:number,z:number){
  return occupied(x,y,z)||(y>footing(x,z)+1.85&&obscures(x,y,z,footing,0.012))
}
// Bound the whole stroke, not just its end. At least four intermediate
// points, and denser than a contact voxel for longer strokes. A material
// point initially on a host (epiphytes) may leave its original surface.
export function sweepLimit(px:number,py:number,pz:number,dx:number,dy:number,dz:number,hit=occupied){
  const length=max(abs(dx),abs(dz))
  const steps=max(5,ceil(32*length))
  let clear=true
  for(let n=1;n<=steps;n++){
    const t=n/steps
    if(!hit(px+dx*t,py+dy*t,pz+dz*t)){clear=true;continue}
    if(n===1&&hit(px,py,pz))clear=false
    if(!clear)continue
    let a=(n-1)/steps,b=t
    for(let i=0;i<5;i++){
      const m=(a+b)*.5
      if(hit(px+dx*m,py+dy*m,pz+dz*m))b=m
      else a=m
    }
    return max(0,a-.0002/max(.001,length))
  }
  return 1
}
export function barrierIn(x0:number,z0:number,x1:number,z1:number){
  return data.patches>0&&hasCover(x0,z0,x1,z1)
}
// Work on a fresh target. Shorten the requested horizontal stroke before
// folding downward. At a root buttress prefer a tangent to moving into it.
export function guideAround(p:Vec,q:Vec){
  let blocked=0
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2],dx=q[i]-x,dy=q[i+1]-y,dz=q[i+2]-z
    if(dx*dx+dy*dy+dz*dz<.00000025)continue
    const t=sweepLimit(x,y,z,dx,dy,dz)
    if(t===1)continue
    const u=x+t*dx,v=y+t*dy,w=z+t*dz
    const drop=min(.24*(1-t),max(0,v-footing(u,w)-.025),.84*sqrt(dx*dx+dz*dz))
    const fall=drop>0?drop*sweepLimit(u,v,w,0,-drop,0):0
    q[i]=u;q[i+1]=v-fall;q[i+2]=w
    blocked++
  }
  return blocked
}
// A carried blade meets the obstacle as one surface. Choose the first
// supported part of the arc, not a row of unrelated vertex stops.
export function plateStop(p:Float32Array,q:Float32Array,t:Float32Array,w:Float32Array){
  let fraction=1
  for(let i=18;i<t.length;i+=3){
    const x=t[i],y=t[i+1],z=t[i+2]
    fraction*=sweepLimit(x,y,z,(w[i]-x)*fraction,(w[i+1]-y)*fraction,(w[i+2]-z)*fraction)
    if(fraction<.005)break
  }
  if(fraction<1)for(let i=0;i<t.length;i++)w[i]=t[i]+(w[i]-t[i])*fraction
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2]
    fraction*=sweepLimit(x,y,z,(q[i]-x)*fraction,(q[i+1]-y)*fraction,(q[i+2]-z)*fraction)
    if(fraction<.005)break
  }
  if(fraction<1)for(let i=0;i<p.length;i++)q[i]=p[i]+(q[i]-p[i])*fraction
  return fraction
}

export function clipStroke(p:Float32Array,q:Float32Array,v:Float32Array,start:number,support?:Float32Array){
  let count=0
  for(let i=0;i<p.length;i+=3){
    const j=i+start
    const x=v[j],y=v[j+1],z=v[j+2]
    let dx=q[i]-x,dy=q[i+1]-y,dz=q[i+2]-z
    if(dx*dx+dy*dy+dz*dz<1e-14)continue
    // So check the material stroke, so an oscillation cannot ratchet a
    // leaf around a trunk and onto its far side.
    const bx=p[i],by=p[i+1],bz=p[i+2]
    if(max(abs(q[i]-bx),abs(q[i+2]-bz))>.04){
      const f=sweepLimit(bx,by,bz,q[i]-bx,q[i+1]-by,q[i+2]-bz)
      if(f<1){
        const px=bx+(q[i]-bx)*f, pz=bz+(q[i+2]-bz)*f,py=by+(q[i+1]-by)*f
        dx=px-x;dz=pz-z
        // At a vertical trunk the blocked direction is horizontal.
        // Preserve the vertical motion if the swept way down is clear.
        const lift=q[i+1]-py
        dy=py-y+lift*sweepLimit(px,py,pz,0,lift,0)
        count++
      }
    }
    const t=sweepLimit(x,y,z,dx,dy,dz)
    if(t<1)count++
    const u=x+t*dx,w=z+t*dz,h=y+t*dy
    const down=(1-t)*dy,goal=q[i+1],gx=q[i],gz=q[i+2]
    q[i]=u;q[i+1]=t<1?h+down*sweepLimit(u,h,w,0,down,0):h;q[i+2]=w
    if(support){
      const vx=q[i]-gx,vy=q[i+1]-goal,vz=q[i+2]-gz,d2=vx*vx+vy*vy+vz*vz
      if(d2>1e-10){
        const scale=1/sqrt(d2),k=2*i
        support[k]=vx*scale;support[k+1]=vy*scale;support[k+2]=vz*scale
        support[k+3]=q[i];support[k+4]=q[i+1];support[k+5]=q[i+2]
      }
    }
  }
  return count
}

// A fallen leaf can be carried by a low root or the crest of a stone.
export const rootStep=0.387
// A leaf may span several 5 cm support cells even when all its vertices
// are clear. Probe the centre and each shared edge once. Transfer the
// displacement to the entire face to preserve its slope on the next pass.
export function restOnRidge(q:Float32Array,p:Float32Array,tri:ArrayLike<number>,hinge:number){
  for(let k=0;k<tri.length;k+=3){
    const i=tri[k],j=tri[k+1],l=tri[k+2]
    for(let n=0;n<4;n++){
      if((n===1&&j>l)||(n===2&&l>i)||(n===3&&i>j))continue
      const w=n===0?1/3:0.5
      const u=n===1?0:w,v=n===2?0:w,t=n===3?0:w
      const x=q[i]*u+q[j]*v+q[l]*t,z=q[i+2]*u+q[j+2]*v+q[l+2]*t
      if(surfaceHeight(x,z)<.06)continue
      const y=q[i+1]*u+q[j+1]*v+q[l+1]*t
      const h=stemCover(x,z,footing)
      const gap=h+.024-y
      if(!(gap>0&&gap<.224))continue
      // An existing attachment or a tall wall is not a step.
      const y0=p[i+1]*u+p[j+1]*v+p[l+1]*t
      if(h>footing(x,z)+1.16||y0<h+.024)continue
      const a=p[i]*u+p[j]*v+p[l]*t,b=p[i+2]*u+p[j+2]*v+p[l+2]*t
      if(occupied(a,y0,b))continue
      const d=min(.015,.85*gap)
      if(i!==hinge)q[i+1]+=d
      if(j!==hinge)q[j+1]+=d
      if(l!==hinge)q[l+1]+=d
    }
  }
}

export function lowTread(x:number,z:number,base:number){
  const y=clearanceY(x,z,1,0,0.018,0.018,footing,0,0,0.042,1.42)
  const log=woodSurface(x,z)
  return max(y>base&&y<base+rootStep?y+0.018:base,
    log&&log<base+rootStep?log+0.018:base)
}

// Support each side of the bending crown separately. The ribs share
// these same planes on the way back. A first touch fixes the support
// surface for this stem until it leaves the active sector.
// Five samples per cross-section plus a duplicate UV seam.
export function ring(v:ArrayLike<number>,i:number,k:number){
  return (v[i+k]+v[i+k+3]+v[i+k+6]+v[i+k+9]+v[i+k+12])*.2
}

type Tube=Blade & {links:Float32Array,initial:Float32Array}
type Work={wall?:Float32Array,candidate?:Float32Array}
// A blocked petiole can rest on a buttress between two station rings.
// Spread the load along the tube, preserving both seams and any contact
// with solid wood. Keep the candidate only when it reduces total strain.
export function supportRib(actor:Work,s:Tube,side:number,pm:number){
  const q=s.goal,p=s.rest,n=q.length
  if(!underTension(q,s.links,.013))return
  const size=2*n
  if(!actor.wall||actor.wall.length<size)actor.wall=new Float32Array(size)
  const wall=actor.wall
  wall.fill(0,0,size)
  if(!actor.candidate||actor.candidate.length<n)actor.candidate=new Float32Array(n)
  const best=actor.candidate
  best.set(q)
  let score=strainEnergy(q,s.links)
  for(let it=0;it<16;it++){
    relaxEdges(q,s.links,it,-1,wall)
    if(it%2!==1)continue
    for(let i=18;i<n-18;i+=18)for(let k=0;k<3;k++){
      const offset=ring(q,i,k)-ring(p,i,k)
      for(let j=i+k;j<i+18;j+=3)q[j]+=(p[j]+offset-q[j])*.77
      const d=(q[i+k]+q[i+15+k])*.5
      q[i+k]=q[i+15+k]=d
    }
    limitStroke(q,p,0,side,s.initial,pm)
    clipStroke(p,q,s.buffer.array,s.l,wall)
    for(let k=0;k<18;k++){q[k]=best[k];q[n-1-k]=best[n-1-k]}
    const now=strainEnergy(q,s.links)
    if(now<score){
      best.set(q);score=now
      if(score<.016)break
    }
  }
  q.set(best.subarray(0,n))
}

type Axis={nx:number,nz:number,h:number}
type Shoot={x:number,y:number,z:number,cos:number,kx:number,kz:number,span:number,latched:boolean,woody:boolean,edge?:Axis[]}
type Blade={l:number,goal:Float32Array,rest:Float32Array,buffer:{array:Float32Array},panels?:Float64Array,wall?:Float64Array}

function planes(rod:Shoot){
  if(rod.edge)return rod.edge
  const {x,z,span}=rod,axes:Axis[]=[]
  for(const p of stemFaces(x,z,span+.17)){
    const L=sqrt(p.d),nx=(x-p.u)/L,nz=(z-p.v)/L
    if(axes.some(w=>w.nx*nx+w.nz*nz>.85))continue
    axes.push({nx,nz,h:p.u*nx+p.v*nz+(rod.woody?0.088:0.083)})
  }
  return rod.edge=axes
}
// In the first frame and on return the clearance must not move any
// vertex faster than the remaining arc of the shoot allows.
function approach(s:Blade,rod:Shoot,nx:number,ny:number,nz:number,h:number,step:number){
  const p=s.buffer.array,rest=s.rest
  for(let j=0,k=s.l;j<rest.length;j+=3,k+=3){
    if(step)h=min(h,nx*p[k]+ny*p[k+1]+nz*p[k+2]+step)
    const home=nx*rest[j]+ny*rest[j+1]+nz*rest[j+2]
    if(!rod.latched&&home<h){
      const U=(rest[j]-rod.x)*rod.kx+(rest[j+2]-rod.z)*rod.kz,V=rest[j+1]-rod.y
      h=min(h,home+sqrt(2*(1-rod.cos)*(U*U+V*V)))
    }
  }
  return h
}
export function crown(s:Blade,pm:number,rod:Shoot){
  const axes=planes(rod)
  if(!axes.length)return rod.woody?turnPlane(s,null,pm,rod):null
  let i=0
  const wall=s.panels??=new Float64Array(4*axes.length)
  for(const {nx,nz,h:limit} of axes){
    const h=approach(s,rod,nx,0,nz,limit,pm*.78)
    wall[i++]=nx;wall[i++]=0;wall[i++]=nz;wall[i++]=h
  }
  return wall
}

// Find the contact plane on the socket side of the solid.
export function turnPlane(s:Blade,r:ArrayLike<number>|null,pm:number,rod:Shoot){
  const q=s.goal,x=r?r[0]:rod.x,y=r?r[1]:rod.y,z=r?r[2]:rod.z
  let best=Infinity,at=-1
  for(let j=0;j<q.length;j+=3){
    const d=(q[j]-x)**2+(q[j+1]-y)**2+(q[j+2]-z)**2
    if(d<best&&brushCover(q[j],q[j+1],q[j+2])&&
       brushCover(q[j],q[j+1]+(rod.woody?0.237:.02),q[j+2])){best=d;at=j}
  }
  if(at<0)return
  const a=q[at]-x,b=q[at+1]-y,c=q[at+2]-z
  const t=sweepLimit(x,y,z,a,b,c,brushCover)
  if(t===1)return
  const u=x+a*t,v=y+b*t,w=z+c*t
  let nx=0,ny=0,nz=0
  if(b<0&&!brushCover(u,v+.032,w)&&brushCover(u,v-.004,w))ny=1
  else{
    // One ring of the same 5 cm support cells approximates a tangent
    // even at a stepped face. A thin point falls back to the spoke.
    for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++){
      if((i||k)&&brushCover(u+i*.05,v,w+k*.05)){nx-=i;nz-=k}
    }
    if(nx*a+nz*c>=0){nx=-a;nz=-c}
  }
  const f=1/sqrt(nx*nx+ny*ny+nz*nz+1e-14)
  nx*=f;ny*=f;nz*=f
  const h=approach(s,rod,nx,ny,nz,u*nx+v*ny+w*nz+0.053,pm)
  const wall=s.wall??=new Float64Array(4)
  wall[0]=nx;wall[1]=ny;wall[2]=nz;wall[3]=h
  return wall
}
export function seatTurn(q:Float32Array,wall:Float64Array,first:number){
  for(let i=0;i<wall.length;i+=4){
    const x=wall[i],y=wall[i+1],z=wall[i+2]
    for(let k=first;k<q.length;k+=3){
      const d=wall[i+3]-x*q[k]-y*q[k+1]-z*q[k+2]
      if(d>0){q[k]+=x*d;q[k+1]+=y*d;q[k+2]+=z*d}
    }
  }
}
