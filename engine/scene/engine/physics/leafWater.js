import {volumeM3} from '../contact/dropBalance.ts'
import {setCast} from '../contact/sheet.ts'
import {movingFace,surfacePoint} from '../contact/movingFace.ts'
import {materialFaces,anchor,topology,movingSurface} from '../contact/material.ts'
import {Vector3} from 'three/webgpu'
import {randomStream} from '../core/frame.ts'
import {rainBend,splitImpact} from './rainImpact.js'

const {hypot,floor,max,min,abs,exp,sqrt}=Math
const vec=()=>new Vector3()
const shape=new Map([[198,[22,9]],[119,[17,7]],[50,[10,5]],[18,[6,3]]])
const sat=t=>min(1,max(0,t))

const dice=seed=>randomStream(seed,'leaf-rain')
const smooth=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)}

function sampleVertex(leaf,index,env){
  if(leaf.stamps[index]!==env.tick){
    const v=leaf.points[index]??=vec()
    if(env.windPoint)env.windPoint(leaf.attr,leaf.first+index,v,env)
    else v.fromBufferAttribute(leaf.attr.position,leaf.first+index)
    leaf.stamps[index]=env.tick
  }
  return leaf.points[index]
}

// The canopy generator uses the same rectangular grid and diagonal at
// each index level. Cache only the rows and columns actually drawn.
function layout(leaf,tri){
  const u=new Set(),v=new Set(),n=leaf.cols
  for(const off of tri){u.add((off/3)%n);v.add(floor(off/(3*n)))}
  const cols=[...u].sort((a,b)=>a-b),rows=[...v].sort((a,b)=>a-b)
  if(cols[0]!==0||rows[0]!==0||cols.at(-1)!==n-1||rows.at(-1)!==leaf.rows-1||
     tri.length!==(cols.length-1)*(rows.length-1)*6)return null
  let m=0
  for(let r=1;r<rows.length;r++)for(let c=1;c<cols.length;c++){
    const i=rows[r-1]*n+cols[c-1],j=rows[r-1]*n+cols[c]
    const k=rows[r]*n+cols[c-1],l=rows[r]*n+cols[c]
    for(const id of [i,j,k,k,j,l])if(tri[m++]!==3*id)return null
  }
  return {rows,cols,full:cols.length===n&&rows.length===leaf.rows}
}
function lower(grid,p){
  let k=0
  while(k<grid.length-2&&grid[k+1]<=p)k++
  return k
}
// Rest coordinates (u,v) and atlas UVs (s,t) are different at a
// toothed margin. Use the actual face order for the public address.
export function dropAnchor(leaf,d){
  if(d.invalid)return d.lastAnchor??null
  if(!leaf.patch||d.i==null)return null
  const p=d.second
    ?{i:d.j*3,j:d.k*3,k:d.i*3,u:d.wj,v:d.wk,w:d.wi}
    :{i:d.i*3,j:d.j*3,k:d.k*3,u:d.wi,v:d.wj,w:d.wk}
  return anchor(leaf.patch,leaf.owner,{...p,face:d.face,side:-d.orientation},leaf.frame.clock)
}
function mapToGrid(leaf,d,a){
  const tri=leaf.patch.tri,at=a.face*3,n=leaf.cols
  let x=0,y=0
  for(let j=0;j<3;j++){
    const id=tri[at+j]/3
    x+=a.uvw[j]*(id%n);y+=a.uvw[j]*floor(id/n)
  }
  d.u=sat(x/(n-1));d.v=sat(y/(leaf.rows-1))
  d.orientation=-a.side
}
// The selected render strip may change without replacing the attributes.
// Never reuse a local face number across that boundary.
function bindGrid(leaf,group,owner){
  const changed=leaf.indexVersion!==group.index.version||leaf.firstIndex!==group.drawRange.start||
    leaf.nIndex!==group.drawRange.count
  if(!changed)return !!leaf.grid&&!leaf.disabled
  leaf.indexVersion=group.index.version
  leaf.firstIndex=group.drawRange.start;leaf.nIndex=group.drawRange.count
  const first=leaf.first,stop=first+leaf.cols*leaf.rows
  const tri=materialFaces(group,first,stop,true)
  if(leaf.patch&&topology(tri)===topology(leaf.patch.tri))return !!leaf.grid
  const old=leaf.grid?[...leaf.drops,...leaf.landing].filter(d=>d.r&&d.i!=null).map(d=>[d,dropAnchor(leaf,d)]):[]
  const grid=layout(leaf,tri)
  if(!grid)return false
  leaf.grid=grid
  if(!leaf.patch){
    const l=first*3
    const rest=owner.slices?.[0]?.rest??leaf.attr.position.array.slice(l,3*stop)
    leaf.patch={l,rest,group,tri}
    leaf.owner=owner
    leaf.frame={clock:{},dt:0,wet:0,start:null,end:null}
    leaf.surface=movingSurface(leaf.patch,owner,leaf.frame)
  }else leaf.patch.tri=tri
  for(const [d,prior] of old){
    const next=leaf.surface.remap(prior,leaf.frame.clock)
    if(next)mapToGrid(leaf,d,next)
    else{d.invalid=true;d.lastAnchor=prior}
  }
  leaf.remapped=old.length
  return true
}
function branchAt(batch,i,hingeSize){
  const k=batch.list,x=k[i],y=k[i+1],z=k[i+2]
  let branch=0
  for(let m=i-hingeSize;m>=0&&k[m]===x&&k[m+1]===y&&k[m+2]===z;m-=hingeSize)branch++
  return {x,y,z,branch}
}
export function readySheet(leaf,group,owner,env,dt,bend,mark){
  // A draw range can temporarily omit a whole blade. Keep its last
  // material addresses, but withdraw it as a moving receiver until it
  // never infer velocity across an unobserved interval.
  if(!bindGrid(leaf,group,owner)){leaf.disabled=true;return false}
  if(leaf.disabled)dt=0
  leaf.disabled=false
  // Capture the unforced rest mesh before posing it for rain. The swept
  // surface and the renderer must then see the very same rigid transform.
  bend?.apply(leaf,env,mark)
  const frame=leaf.frame,n=leaf.cols*leaf.rows
  // The endpoint of one interval is the beginning of the next. On a
  // discontinuity there is no inherited carrier velocity.
  const reuse=frame.start
  frame.start=frame.end
  frame.end=reuse??new Float64Array(3*n)
  // Swept bounds for the whole patch. Do not visit individual rows
  // for every flying droplet on every neighbouring leaf.
  const e=frame.end
  let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
  for(let k=0,i=0;k<n;k++,i+=3){
    const p=sampleVertex(leaf,k,env)
    e[i]=p.x;e[i+1]=p.y;e[i+2]=p.z
    x=min(x,p.x);y=min(y,p.y);z=min(z,p.z)
    X=max(X,p.x);Y=max(Y,p.y);Z=max(Z,p.z)
  }
  const clock=env.clock??{epoch:0,realm:'island',tick:env.tick,sub:0}
  const regular=frame.start&&clock.realm===frame.clock.realm&&clock.epoch===frame.clock.epoch&&dt>0
  if(!regular){
    if(!frame.start)frame.start=new Float64Array(3*n)
    frame.start.set(frame.end)
  }
  frame.left=regular?min(frame.x,x):x;frame.right=regular?max(frame.X,X):X
  frame.low=regular?min(frame.y,y):y;frame.high=regular?max(frame.Y,Y):Y
  frame.near=regular?min(frame.z,z):z;frame.far=regular?max(frame.Z,Z):Z
  frame.x=x;frame.y=y;frame.z=z;frame.X=X;frame.Y=Y;frame.Z=Z
  frame.dt=regular?dt:0;frame.clock=clock;frame.wet=env.wet??0
  return true
}

export function sheet(leaf,drop,env){
  if(drop.invalid||leaf.disabled)return false
  const {rows,cols,first,attr,grid}=leaf
  const u=drop.u*(cols-1),v=drop.v*(rows-1)
  const lod=grid&&!grid.full
  const col=lod?lower(grid.cols,u):min(cols-2,floor(u)),row=lod?lower(grid.rows,v):min(rows-2,floor(v))
  const left=lod?grid.cols[col]:col,top=lod?grid.rows[row]:row
  const dc=lod?grid.cols[col+1]-left:1,dr=lod?grid.rows[row+1]-top:1
  const du=(u-left)/dc,dv=(v-top)/dr
  const a=left+top*cols,b=a+dc,c=a+dr*cols,d=c+dc
  const second=du+dv>1
  drop.second=second;drop.face=2*(row*((grid?.cols.length??cols)-1)+col)+Number(second)
  const i=second?d:a,j=second?c:b,k=second?b:c
  const u1=second?1-du:du,v1=second?1-dv:dv,w1=1-u1-v1
  const A=sampleVertex(leaf,i,env),B=sampleVertex(leaf,j,env),C=sampleVertex(leaf,k,env)
  drop.at.copy(A).multiplyScalar(w1).addScaledVector(B,u1).addScaledVector(C,v1)
  drop.i=i;drop.j=j;drop.k=k
  drop.wi=w1;drop.wj=u1;drop.wk=v1
  drop.dx.subVectors(B,A).multiplyScalar((second?-1:1)*(cols-1)/dc)
  drop.dy.subVectors(C,A).multiplyScalar((second?-1:1)*(rows-1)/dr)
  drop.normal.crossVectors(drop.dy,drop.dx).normalize()
  // Pick a material side once, at deposition. Turning a blade upside
  // down cannot move a pinned bead through it onto the dry side.
  if(!drop.orientation&&drop.normal.lengthSq()>.5)drop.orientation=drop.normal.y<0?-1:1
  if(drop.orientation===-1)drop.normal.negate()
  const uv=attr.uv
  drop.s=uv.getX(first+i)*w1+uv.getX(first+j)*u1+uv.getX(first+k)*v1
  drop.t=uv.getY(first+i)*w1+uv.getY(first+j)*u1+uv.getY(first+k)*v1
  if(!env.atlas)return true
  const {data,width,height}=env.atlas
  const x=min(width-1,max(0,floor(drop.s*width))),y=min(height-1,max(0,floor(drop.t*height)))
  return data[4*(x+y*width)+3]>99
}
export function lamina(attr,first,count,seed){
  const [rows,cols]=shape.get(count)
  const mid=first+(rows>>1)*cols
  const p=attr.position
  const a=vec(),b=vec()
  const distance=(i,j)=>a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(p,j))
  const width=distance(mid,mid+cols-1)
  const chord=distance(first+(cols>>1),first+count-1-(cols>>1))
  const area=min(1,width*chord*.74)
  const tone=vec().fromBufferAttribute(attr.tint,mid+(cols>>1))
  return {first,attr,rows,cols,width,chord,area,tone,rng:dice(seed),shower:dice(seed^0x75ed8129),points:[],stamps:new Uint32Array(count),
    drops:[],landing:[],last:0,stamp:0}
}

export function droplet(){
  return {waterId:0,u:.5,v:.5,at:vec(),normal:vec(),dx:vec(),dy:vec(),su:0,sv:0,r:0}
}

// Follow the same material point across a step. Differencing successive
// drop centres here would count the downhill film velocity twice.
export function carrierMotion(leaf,d,out){
  if(d.invalid)return out.set(0,0,0)
  const address=dropAnchor(leaf,d)
  const sample=address&&leaf.surface.sample(address,leaf.frame.clock)
  return sample?out.fromArray(sample.velocityMps):out.set(0,0,0)
}
function nucleate(leaf,d,env,young){
  const r=leaf.rng
  for(let n=0;n<6;n++){
    d.invalid=false;d.lastAnchor=null;d.orientation=0
    d.v=.122+r()*.767
    d.u=.099+r()*.802
    if(sheet(leaf,d,env)&&d.normal.y>.123)break
    if(n===5){d.r=0;d.delay=.44;return false}
  }
  d.su=d.sv=d.speed=0
  d.age=0;d.delay=0;d.pause=.066+r()*.935
  // Small beads pin to the wax. Larger ones can roll even on a gentle slope.
  d.limit=(.00247+.00492*r()**1.59)*min(1,.69+leaf.width)
  d.r=d.limit*(young?.092:.46+.517*r())
  d.retention=.16+r()*.779
  return true
}
// A volume-weighted address must still lie on wet tissue within
// the two touching drops. Across a cutout or a fold the two nearby
// positions can belong to distant parts of the same sheet.
const contact=droplet()
function canJoin(leaf,d,e,env){
  const a=d.r**3,b=e.r**3
  const f=b/(a+b)
  contact.u=d.u+(e.u-d.u)*f
  contact.v=d.v+(e.v-d.v)*f
  contact.orientation=d.orientation
  if(!sheet(leaf,contact,env)||contact.normal.lengthSq()<.81)return false
  const reach=d.r+e.r
  return contact.at.distanceToSquared(d.at)<=reach*reach&&contact.at.distanceToSquared(e.at)<=reach*reach
}
function merge(d,e){
  const a=d.r**3,b=e.r**3
  const f=b/(a+b)
  d.u=contact.u;d.v=contact.v
  d.su+=(e.su-d.su)*f;d.sv+=(e.sv-d.sv)*f
  d.r=Math.cbrt(a+b)
  d.limit=max(d.limit,d.r);d.pause=0
  e.r=0;e.delay=.39
}

// Project gravity into the two real tangent vectors of the current
// triangle (not an assumed down-screen or increasing-V direction).
export function advanceFilm(leaf,d,env,dt){
  if(!sheet(leaf,d,env))return false
  d.age+=dt
  if(env.wet<.007)d.r=max(0,d.r-dt*(.00033+.00052*(1-env.humidity)))
  else d.r+=min(max(0,d.limit-d.r),dt*(.00032+.00478*env.rain)*(.57+.59*d.retention))
  if(!d.r)return false
  const a=d.dx.lengthSq(),b=d.dx.dot(d.dy),c=d.dy.lengthSq()
  const det=a*c-b*b
  if(det<1e-8)return false
  // A paused bead has no drive. Its age, size, anchor and frame above
  // are current, but estimating a sliding threshold here has no effect.
  if(d.age<d.pause&&!d.su&&!d.sv){
    d.speed=0
    return d.u>0&&d.u<1&&d.v>.013&&d.v<.992
  }
  const slope=sqrt(max(0,1-d.normal.y*d.normal.y))
  const lock=(.067+.223*d.retention)*(.0048/max(.0014,d.r))**1.54
  const retain=d.speed>.031?.49:1
  // A bead held by surface tension has already sampled this step's
  // position, footprint and face. Avoid a second identical evaluation.
  if(!d.su&&!d.sv&&slope<=lock*retain){
    d.speed=0
    return d.u>0&&d.u<1&&d.v>.013&&d.v<.992
  }
  const gravity=d.age<d.pause?0:4.27*sat((slope-lock*retain)/max(.072,slope))
  const au=-(c*d.dx.y-b*d.dy.y)/det*gravity
  const av=-(a*d.dy.y-b*d.dx.y)/det*gravity
  const drag=4.32+5.33*d.retention
  const decay=exp(-dt*drag)
  // Scale both coordinates together. Clipping them independently on a
  // skewed triangle can turn the projected gravity vector uphill.
  d.su=d.su*decay+au*(1-decay)/drag
  d.sv=d.sv*decay+av*(1-decay)/drag
  const scale=max(1,abs(d.su)/1.94,abs(d.sv)/2.57)
  d.su/=scale;d.sv/=scale
  const u=d.u+dt*d.su, v=d.v+dt*d.sv
  d.u=sat(u);d.v=sat(v)
  const inside=sheet(leaf,d,env)
  d.speed=sqrt(max(0,d.su*d.su*a+2*d.su*d.sv*b+d.sv*d.sv*c))
  return inside&&u>0&&u<1&&v>.013&&v<.992
}


// A flight intersects the material swept during this interval. A test
// against the final sheet alone misses a rising leaf and transfers a
// bead to the wrong address when a leaf slides under it.
function prepareRows(leaf,env){
  const n=leaf.cols,rows=leaf.rows,grid=leaf.grid
  const p=leaf.frame?.end??(leaf.static??=new Float64Array(3*n*rows))
  if(!leaf.frame)for(let k=0;k<n*rows;k++)sampleVertex(leaf,k,env).toArray(p,k*3)
  const q=leaf.frame?.start??p
  const h=leaf.hulls??=new Float64Array(6*rows)
  const w=grid?.cols.length??n
  for(let i=0;i<(grid?.rows.length??rows);i++){
    const a=3*(grid?grid.rows[i]:i)*n
    let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
    for(let j=0;j<w;j++){
      const k=a+3*(grid?grid.cols[j]:j)
      x=min(x,p[k],q[k]);y=min(y,p[k+1],q[k+1]);z=min(z,p[k+2],q[k+2])
      X=max(X,p[k],q[k]);Y=max(Y,p[k+1],q[k+1]);Z=max(Z,p[k+2],q[k+2])
    }
    const j=i*6
    h[j]=x;h[j+1]=y;h[j+2]=z;h[j+3]=X;h[j+4]=Y;h[j+5]=Z
  }
  leaf.boxAt=env.tick
}
const probe=droplet(),cast={},first=surfacePoint(),last=surfacePoint()
export function recapture(leaves,env,drop,from,limit=1.00001){
  const end=drop.p
  // Follow the centre, as in the pinned contact. A numerical skin keeps
  // the incoming side defined even when the centre crosses the plane.
  setCast(cast,from.x,from.y,from.z,end.x,end.y,end.z,1e-8,'drop')
  const {left:x,right:X,low:y,high:Y,near:z,far:Z}=cast
  let next,best=limit,f=0,g=0,orientation=0
  for(const a of leaves){
    if(a.disabled||a===drop.source&&(drop.kind!=='splash'||drop.life<.056))continue
    const box=a.frame
    if(box&&(box.left>X||box.right<x||box.low>Y||box.high<y||box.near>Z||box.far<z))continue
    if(a.boxAt!==env.tick)prepareRows(a,env)
    const h=a.hulls,grid=a.grid,n=a.cols
    const rows=grid?.rows.length??a.rows,cols=grid?.cols.length??n
    const start=a.frame?.start??a.static,stop=a.frame?.end??a.static
    for(let j=0;j<rows-1;j++){
      const m=j*6
      if(min(h[m],h[m+6])>X||max(h[m+3],h[m+9])<x||
        min(h[m+1],h[m+7])>Y||max(h[m+4],h[m+10])<y||
        min(h[m+2],h[m+8])>Z||max(h[m+5],h[m+11])<z)continue
      const top=grid?grid.rows[j]:j,bottom=grid?grid.rows[j+1]:j+1
      for(let i=0;i<cols-1;i++){
        const left=grid?grid.cols[i]:i,right=grid?grid.cols[i+1]:i+1
        const l=top*n+left,b=top*n+right,c=bottom*n+left,d=bottom*n+right
        for(let side=0;side<=1;side++){
          first.time=best;first.gap=-Infinity;last.time=2
          if(!movingFace(start,0,stop,3*(side?c:l),3*b,3*(side?d:c),cast,first,last)||first.time>=best)continue
          if(first.time===0&&first.motion<=0)continue
          const du=first.v+(side?first.w:0),dv=side?first.u+first.w:first.w
          probe.u=sat((left+(right-left)*du)/(n-1))
          probe.v=sat((top+(bottom-top)*dv)/(a.rows-1))
          probe.orientation=-first.side
          if(sheet(a,probe,env)&&probe.normal.lengthSq()>.81){
            next=a;f=probe.u;g=probe.v;best=first.time;orientation=probe.orientation
          }
        }
      }
    }
  }
  if(!next)return false
  // Residency limits must never open a hole in the upper sheet. At
  // saturation let the smallest pinned bead drain into the wet film.
  let d=next.landing.find(d=>!d.r)
  if(!d){
    if(next.landing.length>=12){
      d=next.landing.reduce((small,v)=>v.r<small.r?v:small)
      env.account?.change('film','drain',volumeM3(d.r))
    }else{
      d=droplet();next.landing.push(d)
    }
  }
  d.invalid=false;d.lastAnchor=null;d.orientation=orientation;d.u=f;d.v=g;d.limit=d.r=drop.r;d.speed=d.su=d.sv=d.age=0
  d.pause=.066+next.rng()*.106;d.retention=.024+next.rng()*.38
  sheet(next,d,env)
  d.waterId=drop.waterId
  env.receive?.(next,d,drop,best,from)
  return true
}

// Bounded by the close view. The surrounding forest uses the wet material
// on the leaf itself, without baked drops or hundreds of separate objects.
function filmVolume(leaf){
  let q=0
  for(const d of leaf.drops)if(d.r)q+=volumeM3(d.r)
  for(const d of leaf.landing)if(d.r)q+=volumeM3(d.r)
  return q
}
export function runoff({atlas,account,enterRain,splash,windPoint,hingeSize=16,exposure}){
  const near=[]
  const bend=rainBend()
  const impact=vec()
  let tick=0,sourceId=0,occupied=false,generation=0
  function enter(l,accountName){
    for(const d of l.drops)if(d.r&&!d.waterId)d.waterId=++sourceId
    for(const d of l.landing)if(d.r&&!d.waterId)d.waterId=++sourceId
    account?.change(accountName,'film',filmVolume(l))
  }
  function receive(l,d,flight,tau,from){
    // dewdrops has already advanced velocity to the interval end.
    // The impact takes place earlier, at the swept intersection.
    flight.v.y+=9.81*(1-tau)*value.dt
    occupied=true
    account?.transfer(d,'flight','film','strike',dropAnchor(l,d),flight.v.toArray(),tau)
    const age=(1-tau)*value.dt
    if(!l.driven)bend.strike(l,d,flight,value.t,age)
    if(splash)splitImpact(d,flight,(r,velocity)=>{
      const child=splash(l,d,++sourceId,r,velocity,age,impact.lerpVectors(from,flight.p,tau))
      account?.transfer(child,'film','flight','splash',dropAnchor(l,d),velocity.toArray(),tau,d.waterId)
    })
  }
  // A sparse sample of the same slanting rain as the distant curtain.
  // Choose only an emission corridor. The first moving face along the
  // flight decides which blade is actually struck, if any.
  const aim=droplet()
  function shower(l,env,dt){
    if(!env.rain||!dt||!enterRain)return
    const random=l.shower
    l.wait??=.06+random()*.64
    l.wait-=dt*env.rain*Math.min(1.67,l.area*5.9)
    if(l.wait>0)return
    l.wait=.32+random()*.79
    aim.u=.18+.64*random();aim.v=.23+.58*random();aim.orientation=0
    if(!sheet(l,aim,env)||aim.normal.y<.29||exposure&&random()>exposure(aim.at))return
    enterRain(l,++sourceId,aim,.0019+.00153*random(),5.47+random()*2.13,.106+.058*random())
  }
  function select(env){
    near.length=0
    const radius=env.fast?3.9:5.6
    for(const batch of env.batches){
      const {list:r,blade:attr}=batch
      if(!attr)continue
      const pos=attr.position.array
      for(let i=0;i<r.length;i+=hingeSize){
        const h=r[i+10]
        if(h<.38)continue
        const reach=radius+1.79*h
        const u=r[i]-env.x,v=r[i+2]-env.z
        if(abs(u)>reach||abs(v)>reach||u*u+v*v>reach*reach)continue
        const first=r[i+6],count=r[i+7]-first
        if(!shape.has(count))continue
        const [rows,cols]=shape.get(count)
        const j=(first+(rows>>1)*cols+(cols>>1))*3
        // Include foreground leaves between eye and body. A contact solver
        // may be asleep or absent for every single one of these patches.
        const dx=pos[j]-env.x,dy=pos[j+1]-env.y,dz=pos[j+2]-env.z
        const distance=hypot(dx,dy,dz)
        if(distance>radius+h*.64)continue
        const rx=pos[j]-env.eye.x,ry=pos[j+1]-env.eye.y,rz=pos[j+2]-env.eye.z
        const range=hypot(rx,ry,rz)
        const dir=env.forward
        const depth=dir?rx*dir.x+ry*dir.y+rz*dir.z:range
        // A generous margin keeps large blades and incoming rain alive
        // just outside the image. Never gate on a single depth sample.
        if(range>radius+.85*h||depth+.94*h<.49*range)continue
        const map=batch.sheets??=new Map()
        let leaf=map.get(i)
        if(!leaf){
          const seed=((r[i]*185459)^(r[i+2]*143501)^((r[i+4]+i*.76239)*78431))>>>0
          leaf=lamina(attr,first,count,seed)
          map.set(i,leaf)
        }
        if(leaf.area<.007)continue
        leaf.batch=batch;leaf.hinge=i
        leaf.score=.25*distance+.75*range+1.6*max(0,.84*range-depth)-.54*leaf.chord-
          (leaf.stamp===tick-1?.45:0)
        near.push(leaf)
      }
    }
    near.sort((a,b)=>a.score-b.score)
    near.length=min(near.length,env.fast?14:24)
  }
  const value={tick:0,atlas,account,receive,windPoint,x:0,z:0,rain:0,t:0,wind:0,fast:false}
  function flow(eye,x,y,z,t,dt,wind,rain,humidity,fast,emit,release,clock,batches,mark,forward,driven){
    const env=Object.assign(value,{tick:++tick,x,y,z,t,wind,rain,fast,eye,batches,forward})
    const wet=max(rain,smooth(.82,.985,humidity)*.38)
    env.clock=clock;env.wet=wet;env.humidity=humidity;env.dt=dt
    if(!clock.sub){
      const previous=account?near.slice():null
      if(wet<.007&&!occupied)near.length=0
      else select(env)
      for(const l of near)l.resident=tick
      if(previous)for(const l of previous)if(l.resident!==tick&&!l.disabled)account.change('film','perimeter',filmVolume(l))
    }
    occupied=false
    const n=max(1,Math.ceil(dt*34)),step=dt/n
    const horizon=fast?3.9:5.6
    flow.receivers=0
    for(const leaf of near){
      // A stream may still hold the old record. Retire its anchor,
      // velocity and pending contacts before binding in a new epoch.
      if(leaf.stamp&&leaf.generation!==generation){
        leaf.stamp=0
        leaf.wait=leaf.response=undefined
        leaf.drops.length=0
        for(const d of leaf.landing)d.r=0
      }
      leaf.generation=generation
      if(leaf.stamp&&leaf.stamp!==tick-1&&t-leaf.last>1.3){
        leaf.drops.length=0
        leaf.wait=leaf.response=undefined
        for(const d of leaf.landing)d.r=0
      }
      const interval=leaf.stamp===tick-1&&leaf.stamp&&t>leaf.last?t-leaf.last:0
      const {batch,hinge}=leaf
      leaf.driven=!!driven?.(batch,hinge)
      if(!readySheet(leaf,batch.herb,leaf.owner??branchAt(batch,hinge,hingeSize),env,interval,bend,mark)){
        if(leaf.stamp&&leaf.stamp===tick-1)account?.change('film','perimeter',filmVolume(leaf))
        continue
      }
      flow.receivers++
      const born=leaf.stamp===0
      if(born||leaf.stamp!==tick-1){
        enter(leaf,born?'initial':'perimeter')
        leaf.since=t
      }
      leaf.stamp=tick;leaf.last=t
      shower(leaf,env,dt)
      const list=leaf.drops
      const goal=(1+leaf.area*45)*(.32+.68*wet)*(fast?.68:1)
      // Declining humidity controls new input. It cannot delete the
      // existing film by reducing the number of nucleation sites.
      const spawn=wet<.007?0:min(fast?10:17,Math.ceil(goal))
      const cap=max(spawn,list.length)
      const total=cap+leaf.landing.length
      for(let i=0;i<total;i++){
        let d=i<cap?list[i]:leaf.landing[i-cap]
        if(i>=spawn&&!d?.r)continue
        if(!dt&&d?.r){
          sheet(leaf,d,env)
          occupied=true
          continue
        }
        if(!dt&&!born)continue
        if(!d){
          d=droplet();list.push(d)
          if(!nucleate(leaf,d,env,!born))continue
          d.waterId=++sourceId
          account?.change(born?'initial':rain>0?'rain':'dew','film',volumeM3(d.r))
        }else if(!d.r){
          d.delay-=dt*(.036+.964*rain)
          if(d.delay>0||!nucleate(leaf,d,env,true))continue
          d.waterId=++sourceId
          account?.change(rain>0?'rain':'dew','film',volumeM3(d.r))
        }
        if(!dt){occupied=true;continue}
        for(let j=0;j<n;j++){
          const before=d.r
          const pinned=advanceFilm(leaf,d,env,step)
          if(account&&d.r<before)account.change('film','evaporated',volumeM3(before)-volumeM3(d.r))
          if(account&&d.r>before)account.change(rain>0?'rain':'dew','film',volumeM3(d.r)-volumeM3(before))
          if(!pinned){
            if(d.r>=.00246)release(d,leaf)
            else account?.change('film','drain',volumeM3(d.r))
            d.r=0;d.delay=.051+leaf.rng()*.696
            break
          }
        }
        if(!d.r)continue
        occupied=true
        for(let j=0;j<i;j++){
          const e=j<cap?list[j]:leaf.landing[j-cap]
          const reach=d.r+e.r
          if(e.r>0&&abs(e.at.x-d.at.x)<reach&&e.orientation===d.orientation&&
             e.at.distanceToSquared(d.at)<reach*reach&&d.r**3+e.r**3<=.0099**3&&canJoin(leaf,d,e,env)){
            account?.transfer(e,'film','film','merge',dropAnchor(leaf,e),
              [e.dx.x*e.su+e.dy.x*e.sv,e.dx.y*e.su+e.dy.y*e.sv,e.dx.z*e.su+e.dy.z*e.sv],1,d.waterId)
            merge(d,e)
            sheet(leaf,d,env)
            break
          }
        }
      }
      if(!emit)continue
      const presence=smooth(0,.19,t-leaf.since)
      for(let i=0;i<total;i++){
        const d=i<cap?list[i]:leaf.landing[i-cap]
        if(!d?.r||d.invalid)continue
        const distance=d.at.distanceTo(eye)
        const visible=presence*(1-smooth(horizon*.62,horizon,distance))*(i>=cap||spawn<cap?1:sat(goal-i))
        if(visible>.017&&d.r*visible>.00053*distance){
          emit(d,leaf,visible)
        }
      }
    }
    bend.finish(env,mark,driven)
  }
  flow.restore=bend.restore
  flow.clear=()=>{
    bend.clear()
    account?.change('film','reset',flow.inventory())
    generation++;near.length=0;occupied=false
  }
  flow.inventory=()=>near.reduce((v,l)=>v+(l.disabled?0:filmVolume(l)),0)
  flow.catch=(d,from,limit)=>recapture(near,value,d,from,limit)
  return flow
}
