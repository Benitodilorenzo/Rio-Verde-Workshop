// A climber has its own round cross section. An expanded triangle and
// capsule envelope supplies a one-sided contact limit, never a texture chart.
import {Vector3,Triangle,Ray} from 'three/webgpu'
import {b15} from './b15.js'
import {stream} from './botany.js'
import {times} from '../src/mesh.js'
import {smooth,tau,hill} from '../src/terrain.ts'
import {budLeaf} from '../src/arbor.js'
const {cos,sin,min,max,ceil,floor,abs,atan2,sqrt}=Math
const vec=()=>new Vector3()
export const climbing=kind=>['clasp','curtain','braid'].includes(kind)

// Largest intersection parameter with a capsule, for a unit vector d.
function edge(o,d,e,R){
 const x=e.a.x-o.x,y=e.a.y-o.y,z=e.a.z-o.z
 const t=d.x*x+d.z*z,b=d.x*e.u.x+d.z*e.u.z
 const a=e.u.x*x+e.u.y*y+e.u.z*z,w=1-b*b
 const q=x*x+y*y+z*z-R*R
 const det=(t-a*b)**2-w*(q-a*a)
 let hit=-Infinity
 if(det>=0&&w>1e-10){
  const u=(t-a*b+sqrt(det))/w,h=u*b-a
  if(h>=0&&h<=e.len)hit=u
 }
 const A=t*t-q,B=(t+b*e.len)**2-q-e.len*(e.len+2*a)
 if(A>=0)hit=max(hit,t+sqrt(A))
 if(B>=0)hit=max(hit,t+b*e.len+sqrt(B))
 return hit
}
function envelope(wood,info){
 const {first,n,rows,x,z}=info
 const step=.33,space=new Map(),origins=[]
 const v=(i,j)=>vec().fromArray(wood.p,3*(first+i*(n+1)+j))
 function index(part,lo,hi){
  part.lo=lo;part.hi=hi
  const p=part.t||part
  const A=p.a,B=part.t?p.b:A.clone().addScaledVector(part.u,part.len),C=part.t?p.c:B
  const R=part.r||0
  part.x0=min(A.x,B.x,C.x)-R;part.x1=max(A.x,B.x,C.x)+R
  part.z0=min(A.z,B.z,C.z)-R;part.z1=max(A.z,B.z,C.z)+R
  for(let i=floor(lo/step);i<=floor(hi/step);i++){
   if(!space.has(i))space.set(i,[])
   space.get(i).push(part)
  }
 }
 function rod(a,b,r=0){
  const u=vec().subVectors(b,a),len=u.length()
  if(len>1e-9)index({a,u:u.normalize(),len,r},min(a.y,b.y)-r,max(a.y,b.y)+r)
 }
 function face(a,b,c){
  const t=new Triangle(a,b,c),normal=t.getNormal(vec())
  index({t,normal},min(a.y,b.y,c.y),max(a.y,b.y,c.y))
 }
 for(let i=0;i<rows;i++){
  const origin=vec()
  for(let j=0;j<n;j++){
   const a=v(i,j),b=v(i,j+1)
   origin.add(a)
   rod(a,b)
   if(i===rows-1)continue
   const c=v(i+1,j),d=v(i+1,j+1)
   rod(a,c);rod(b,c);face(a,b,c);face(b,d,c)
  }
  origin.divideScalar(n)
  const k=smooth(2,10,i)
  origin.x=x+k*(origin.x-x);origin.z=z+k*(origin.z-z)
  origins.push(origin)
 }
 function center(h){
  const j=origins.findIndex(o=>o.y>h)
  const a=origins[max(0,j-1)],b=origins[max(0,j)]
  return (j<0?origins.at(-1).clone():a.clone().lerp(b,max(0,min(1,(h-a.y)/max(1e-6,b.y-a.y))))).setY(h)
 }
 const ray=new Ray(),pos=vec(),p=vec()
 function stop(o,d,R){
   let best=0
   ray.direction.copy(d).negate()
   for(let j=floor((o.y-R)/step);j<=floor((o.y+R)/step);j++)for(const f of space.get(j)||[]){
    if(f.hi<o.y-R||f.lo>o.y+R)continue
    if(f.t){
      const dot=d.dot(f.normal)
      if(abs(dot)<1e-8)continue
      ray.origin.copy(o).addScaledVector(d,24).addScaledVector(f.normal,dot>0?-R:R)
      if(ray.intersectTriangle(f.t.a,f.t.b,f.t.c,false,pos))best=max(best,24-pos.distanceTo(ray.origin))
    }else best=max(best,edge(o,d,f,R+f.r))
   }
   return best
 }
 function gap(q,R,axis=null){
  let limit=axis?.014:1,clearance=limit
  for(let j=floor((q.y-R-limit)/step);j<=floor((q.y+R+limit)/step);j++)for(const f of space.get(j)||[]){
   const w=R+clearance
   if(f.hi<q.y-w||f.lo>q.y+w||f.x0>q.x+w||f.x1<q.x-w||f.z0>q.z+w||f.z1<q.z-w)continue
   if(f.t)f.t.closestPointToPoint(q,p)
   else if(f.r>0){
    const t=max(0,min(f.len,p.subVectors(q,f.a).dot(f.u)))
    p.copy(f.a).addScaledVector(f.u,t)
   }else continue
   const c=q.distanceTo(p)-(f.r||0)-R
   if(c<clearance){
    clearance=c
    if(axis)axis.subVectors(q,p).normalize()
   }
  }
  return clearance
 }
 return {center,stop,rod,gap,top:origins.at(-1).y}
}

export function vines(b,v,kind){
 const garden=b15(kind)
 if(!garden&&!climbing(kind))return
 const trunk=b.a.bole,info=trunk.stems.at(-1),{first,offset,length,x,z}=info
 const g=b.get('bark'),l=b.get('lamina'),r=stream(v.seed,32918),rad=v.r
 const group=kind==='braid',vertical=kind==='curtain',hull=envelope(trunk,info)
 // Retain original root triangles even at the lowest detail band.
 const part=trunk.pieces.find(e=>e[1]===first&&e[5]==='ring')
 part[5]='summit';part[7]={low:trunk.i.slice(offset,offset+length),end:offset+length}
 function stem(angle,H,R,phase,minor,role=-1){
  const sides=minor?6:10
  // Start below soil. A small tangential way, an irregular turn and
  // tension between footholds determine the outline of each climber.
  const path=[]
  const stride=minor?.117:.105
  for(let h=-.19;h<H;){
   const t=max(0,h/H),a=angle(t)
   const o=hull.center(v.y+h),d=new Vector3(cos(a),0,sin(a))
   const radius=R*(1+.19*(1-t)**3+.062*sin(t*16+phase)+.055*cos(29*t+phase))*(1-.98*smooth(.71,1,t))
   const bound=hull.stop(o,d,radius+.001)
   path.push({t,o,d,radius,bound,reach:bound})
   h+=stride/sqrt(1+(rad*(angle(t+.002)-a)*500/H)**2)
  }
  const last=path.length-1
  function point(q){return q.o.clone().addScaledVector(q.d,q.reach)}
  function relax(rounds){
   // Minimise curvature subject to unilateral support. Distance is
   // allowed to increase in a hollow, never on a convex contact.
   for(let k=0;k<rounds;k++){
    for(let i=1;i<last;i++){
     const q=path[k%2?i:last-i],j=k%2?i:last-i
     const f=(path[j-1].reach+path[j+1].reach)*.5
     q.reach=max(q.bound,f*.995-.0009)
    }
   }
  }
  relax(24)
  // Mid-span points must also clear the host. This catches the sharp
  // fold of a buttress missed by testing only knots.
  for(let pass=0;pass<3;pass++){
   for(let j=1;j<=last;j++){
    const a=path[j-1],q=path[j],mid=point(a).lerp(point(q),.5)
    const o=hull.center(mid.y),dir=mid.sub(o),len=dir.length()
    const delta=hull.stop(o,dir.normalize(),(a.radius+q.radius)*.5+.0009)-len
    if(delta>0){
     a.bound=a.reach+=delta
     q.bound=q.reach+=delta
    }
   }
   relax(7)
  }
  const pts=path.map(point),rr=path.map(q=>q.radius)
  // Free the curve from the radial guides. Smooth and redistribute its
  // knots in 3D while projecting out of bark or earlier strands.
  const bias=vec(),pull=vec(),axis=vec(),mid=vec()
  const guide=pts.map(p=>p.clone())
  for(let j=0;j<21;j++){
   for(let i=1;i<last;i++){
    const k=j%2?i:last-i,p=pts[k]
    pull.copy(pts[k-1]).lerp(pts[k+1],.5).sub(p).multiplyScalar(.69)
    bias.subVectors(guide[k],p)
    pull.addScaledVector(bias,.014).clampLength(0,rr[k]*.39)
    p.add(pull)
    const gap=hull.gap(p,rr[k],axis)
    if(gap<.001)p.addScaledVector(axis,.001-gap)
   }
   if(j%4===0||j>16)for(let k=1;k<=last;k++){
    mid.copy(pts[k]).lerp(pts[k-1],.5)
    const gap=hull.gap(mid,(rr[k]+rr[k-1])*.5,axis)
    if(gap<.001){
     pts[k].addScaledVector(axis,.001-gap)
     pts[k-1].addScaledVector(axis,.001-gap)
    }
   }
  }
  // Spread a turn over neighbouring spans. Pulling the apex inward alone
  // would cut through the support. Project the entire local arc again.
  const A=vec(),B=vec(),V=vec()
  for(let pass=0;pass<11;pass++){
   const active=new Set()
   for(let j=1;j<last;j++){
    const i=pass%2?j:last-j,p=pts[i]
    A.subVectors(p,pts[i-1]);B.subVectors(p,pts[i+1])
    const L=min(A.length(),B.length())
    V.addVectors(A.normalize(),B.normalize())
    const turn=V.length()
    if(turn<.182)continue
    V.multiplyScalar(min(.029,.205*L*(turn-.164))/turn)
    if(i===1||i===last-1)V.y=0
    for(const dir of [-1,1]){
     for(let w=1;w<=4;w++){
       const k=i+w*dir
       if(k<0||k>last)continue
       pts[k].addScaledVector(V,[0,.96,.78,.42,.19][w])
       active.add(k)
     }
    }
   }
   if(!active.size)break
   for(const k of active){
    const p=pts[k]
    if(k>0&&k<last)p.lerp(mid.copy(pts[k-1]).lerp(pts[k+1],.5),.17)
    const gap=hull.gap(p,rr[k],axis)
    if(gap<.001)p.addScaledVector(axis,.001-gap)
   }
  }
  for(let pass=0;pass<3;pass++)for(let k=1;k<=last;k++)for(const u of [.25,.5,.75,1]){
   mid.copy(pts[k-1]).lerp(pts[k],u)
   const gap=hull.gap(mid,rr[k-1]*(1-u)+rr[k]*u,axis)
   if(gap<.001){
    pts[k].addScaledVector(axis,.001-gap)
    pts[k-1].addScaledVector(axis,.001-gap)
   }
  }
  // Additional section rings only at bends. Use a short quadratic fillet
  // with checks on the two arc ends, to avoid sharp chords at silhouettes.
  for(let pass=0;pass<2;pass++){
   for(let j=pts.length-2;j>0;j--){
    const p=pts[j],a=pts[j-1],b=pts[j+1]
    if(A.subVectors(p,a).angleTo(B.subVectors(b,p))<.25)continue
    const al=p.clone().lerp(a,.31),bl=p.clone().lerp(b,.31)
    const ra=rr[j]*.69+rr[j-1]*.31,rb=rr[j]*.69+rr[j+1]*.31
    const pm=p.clone().lerp(mid.copy(al).lerp(bl,.5),.5)
    const bound=hull.gap(pm,rr[j],axis)
    if(bound<.001){
     const d=.001-bound
     pm.addScaledVector(axis,d);al.addScaledVector(axis,d*.94);bl.addScaledVector(axis,d*.94)
    }
    pts.splice(j,1,al,pm,bl);rr.splice(j,1,ra,rr[j],rb)
   }
  }
  // A rounded corner changes the neighbouring chords. Recheck the new spans
  // against the same surface and against previously built strands.
  for(let pass=0;pass<4;pass++){
    let changes=0
    for(let k=1;k<pts.length;k++)for(const u of [.25,.5,.75,1]){
     mid.copy(pts[k-1]).lerp(pts[k],u)
     const gap=hull.gap(mid,rr[k-1]*(1-u)+rr[k]*u,axis)
     if(gap>=.00039)continue
     if(pass===3){
       // A thin runner can be pinched between two supports. Allow a small
       // continuous taper across neighbouring rings rather than pushing it back.
       for(const [index,strength] of [[k-2,.39],[k-1,1],[k,1],[k+1,.39]]){
         if(index>=0&&index<rr.length)rr[index]-=min(rr[index]*(index>=rr.length-6?.54:.06),(.00041-gap)*strength)
       }
       continue
     }
     const correction=(.00086-gap)/((1-u)**2+u**2)
     pts[k-1].addScaledVector(axis,correction*(1-u))
     pts[k].addScaledVector(axis,correction*u)
     changes++
    }
    if(!changes)break
  }
  // Inside a buttress crevice, successive nearest normals may oppose each
  // other. Lift the local arc out over the outer lip in that case, using
  // the same radial envelope that placed the strand initially.
  if(garden){
   for(let pass=0;pass<5;pass++){
    let lifted=false
    for(let k=1;k<pts.length;k++)for(const u of [.25,.5,.75,1]){
     mid.copy(pts[k-1]).lerp(pts[k],u)
     const R=rr[k-1]*(1-u)+rr[k]*u
     if(hull.gap(mid,R,axis)>=0)continue
     const o=hull.center(mid.y),dir=mid.clone().sub(o),d=dir.length()
     const lift=hull.stop(o,dir.normalize(),R+.001)-d
     if(lift<=0)continue
     const span=2+min(5,ceil(16*lift))
     for(let j=max(0,k-span);j<=min(pts.length-1,k+span-1);j++){
      const w=max(0,max(k-j-1,j-k))/span
      pts[j].addScaledVector(dir,lift*(.5+.5*cos(Math.PI*w)))
     }
     lifted=true
    }
    if(!lifted)break
   }
  }
  const ground=hill(pts[0].x,pts[0].z)
  if(pts[0].y>ground-.11){
   const back=pts[0].clone().sub(pts[1])
   const t=pts[0].clone()
   if(back.y<-.008)t.addScaledVector(back,(pts[0].y-ground+.16)/(-back.y))
   else t.setY(ground-.16)
   pts.unshift(t);rr.unshift(rr[0])
  }
  const i0=g.f.length
  const tone=times(garden?(minor?[.41,.63,.24]:role%2?[.64,.52,.33]:[.86,.68,.44]):minor?[.371,.32,.201]:vertical?[.525,.46,.337]:group?[.523,.366,.214]:[.355,.285,.184],.92+.19*cos(phase))
  g.branch(pts.map(p=>p.toArray()),rr,tone,pts.length-1,sides,.94)
  const low=[]
  for(let k=0;k<pts.length;k++){
   const row=i0+k*(sides+1),t=g.uv[2*row+1]
   for(let j=0;j<=sides;j++){
    const a=tau*j/sides,i=row+j
    const lobe=sin(3*a+phase+t*1.72)+.6*cos(a*5-t*2+phase)
    const shade=(.95+.10*lobe+.081*cos(a+5*t)+.06*cos(3*a+13*t))*(.62+.38*smooth(0,.84,pts[k].y-v.y))
    for(let d=0;d<3;d++){
     g.c[3*i+d]*=shade
     const mid=pts[k].getComponent(d)
     g.p[3*i+d]=mid+(g.p[3*i+d]-mid)*min(.999,.978+.019*lobe)
    }
    if(j%2===0&&j<sides&&k<pts.length-1){
     const u=i+sides+1
     low.push(i,i+2,u,u,i+2,u+2)
    }
   }
  }
  const part=g.pieces.at(-1)
  part[5]='summit';part[7]={low,end:g.i.length}
  if(b.audit){
    const gaps=[]
    for(let k=1;k<pts.length;k++)for(const u of [.25,.5,.75,1]){
     const p=pts[k-1].clone().lerp(pts[k],u)
     if(p.y>hill(p.x,p.z)+.01)gaps.push(hull.gap(p,rr[k-1]*(1-u)+rr[k]*u))
    }
    b.audit.push({kind,i0,sides,pts,rr,gaps})
  }
  for(let k=1;k<pts.length;k++)hull.rod(pts[k-1],pts[k],(rr[k-1]+rr[k])*.5)
  if(garden)return {pts,rr,role,phase,minor}
  const total=minor?1:3
  for(let j=0;j<total;j++){
   const index=pts.length-1-floor(j*.26*pts.length)
   const pt=pts[index].toArray(),az=atan2(pt[2]-z,pt[0]-x),size=(.18+.25*r())*rad
   for(let i=0;i<7;i++)budLeaf(l,pt,az+1.51*sin(i*2.39+phase),size*(.6+.44*r()),size*.151,size*(.85-i*.25),size*.55,.27,
    times([.137,.278,.068],.73+.61*r()),i+phase,.11)
  }
 }
 if(garden){
  // The target band is measured in metres, after the tree has bent.
  // Start the heavier strangler stems first. Secondary creepers then
  // have to find their way around both the bark and previous stems.
  const trails=[],height=hull.top-v.y-.15,azimuth=r()*tau
  const main=kind==='flute'?3:2
  for(let i=0;i<main;i++){
   const a=azimuth+i*tau/main+.32*r(),phase=tau*r(),turn=(i===1?-1:1)*(2.1+1.29*r())
   const angle=t=>a+turn*(.67*t+.33*smooth(.06,.98,t))+.18*sin(8*t+phase)+.048*sin(22*t+phase)
   const top=height*(.84+.15*r())
   trails.push(stem(angle,top,rad*(.064+.026*r()),phase,false,i))
   if(i===0)trails.push(stem(t=>angle(t*.92)+.24*cos(t*12+phase)-.13,top*.92,rad*.031,phase+1,true,3))
  }
  for(let i=0;i<4;i++){
   const a=azimuth+.5+tau*(i+.22*r())/4,phase=tau*r(),turn=(i%2?1:-1)*(.93+1.37*r())
   const angle=t=>a+turn*t+.17*sin(10*t+phase)+.055*cos(23*t+phase)
   trails.push(stem(angle,height*(.57+.32*r()),.012+.009*r(),phase,true,4+i))
  }
  // Find clear sectors at head height, not at the foot of the tree.
  // Crossings below that height are allowed: the new vine lies on the
  // previous one. Stagger the shoots and vary their direction of growth.
  const sight=1.6,centre=hull.center(v.y+sight)
  const bearings=trails.map(({pts})=>{
   const p=pts.reduce((a,b)=>abs(a.y-centre.y)<abs(b.y-centre.y)?a:b)
   return atan2(p.z-centre.z,p.x-centre.x)
  })
  for(let i=0;i<(kind==='flute'?7:5);i++){
   bearings.sort((a,b)=>a-b)
   let arc=0,from=0
   for(let j=0;j<bearings.length;j++){
    const delta=(j+1===bearings.length?bearings[0]+tau:bearings[j+1])-bearings[j]
    if(delta>arc){arc=delta;from=bearings[j]}
   }
   const pivot=from+arc*(.4+.2*r())
   bearings.push(pivot>Math.PI?pivot-tau:pivot)
   const phase=tau*r(),H=min(height*.95,2.89+1.86*r()),t0=sight/H
   const turn=(i%2===0?1:-1)*(.64+1.74*r())
   const angle=t=>pivot+turn*(t-t0)+.16*(cos(10*t+phase)-cos(10*t0+phase))+.059*sin(21*(t-t0))
   const thick=i===0||i===3
   trails.push(stem(angle,H,thick?.05+.026*r():.013+.012*r(),phase,!thick,i+8))
  }
  // Two older, winding roots bridge the vertical flutes. A subordinate
  // strand follows one of them but alternately crosses over and leaves it.
  for(let i=0;i<2;i++){
   const H=height*(i?.89:.96),offset=azimuth+i*3.13+.39*r(),phase=tau*r()
   const turn=(kind==='flute'?-1:1)*(5.31+1.29*r())
   const angle=t=>offset+turn*(.52*t+.48*smooth(.031,.88,t))+.18*sin(12*t+phase)+.055*cos(29*t)
   const R=rad*(i?.064:.081)
   const root=stem(angle,H,R,phase,false,16+i)
   trails.push(root)
   if(!i)trails.push(stem(t=>angle(t*.87)+.154*sin(14*t+phase)+.058*cos(32*t+phase),H*.87,.39*R,phase+.1,true,18))
  }
  return {trails,hull}
 }
 const count=group?2:vertical?6:1
 for(let k=0;k<count;k++){
  const phase=r()*tau
  const start=(group?1.07:vertical?.45:-.42)+k*tau/count+.28*(r()-.5)
  const H=min(hull.top-v.y-.22,(.45+.063*r())*v.h)
  const angle=t=>start+(vertical?.38*cos(phase):group?5.85+1.19*k:8.5)*(.22*t+.78*smooth(.04,.96,t))
      +.15*sin(8*t+phase)+.056*cos(16*t+phase)
  const width=rad*(vertical?.091:group?.125:.107)*(.91+.17*r())
  stem(angle,H,width,phase,false)
  if(k===0&&!vertical||group)stem(t=>angle(t*.92)+.24*sin(14*t+phase)+.11*cos(5*t+phase),H*.92,width*(group?.49:.32),phase+.87,true)
 }
}
