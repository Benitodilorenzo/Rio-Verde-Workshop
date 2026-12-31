// A plant retains its rest mesh. The mechanical units are carried in pairs
// of vertex ranges, one on the blade atlas and one on the stems. A whole
// shoot and all its leaflets share one hinge. No per-leaf draw calls.
import {Vector3} from 'three/webgpu'
import {registerPlantNormals} from './pack.js'
import {updateShade} from './island/flora/leafNormals.js'
import {freeBlade,takeBlade,giveBlade,windPoint} from './island/flora/leafAir.js'
import {hill} from './terrain.ts'
import {newAxis,turnAxis,rotateStem} from '@forest/engine/contact/axis.ts'
import {swingState,liftPetiole,orientRings} from '@forest/engine/contact/petiole.ts'
import {swing} from '@forest/engine/contact/hinge.ts'
import {footprint,loadSheet,soilPins,attachRoots} from '@forest/engine/contact/footprint.ts'
import {skirtLimb,relaxAgainstStep,limbPlane,laminaSupport,slideSheet,strainEnergy,relaxEdges,underTension,limitStroke} from '@forest/engine/contact/lamina.ts'
const stacks=laminaSupport()
import {advanceStems,cover as stalkFloor,hangingStem,topple,remembered,shootEpoch} from './yielding.js'
const {abs,min,max,hypot,sin,cos,exp,sqrt}=Math
const smooth=(a,b,x)=>{
  const t=min(1,max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export const hingeSize=16
// A blade and petiole may occupy distinct material buffers. A run
// records the ranges which must move together at a particular hinge.
export function hingeRun(b,root,joint,first,stem,h,kind=0,seed=0,shoot=0,rings=0){
  const n=b.a.herb?.f.length??0, m=b.a.lamina?.f.length??0
  if(n<=first&&m<=stem)return
  const p=b.hinges??=[]
  ;(p.origins48??=[])[p.length/16]=arguments[10]??0
  p.push(...root,...joint,first,n,stem,m,h,0,kind,seed&65535,seed>>>16,shoot+rings*65536)
}
const specimens=[],dirty=new Map(),moving=new Set(),nearby=[]
import {sheetContacts} from '@forest/engine/contact/sheetContacts.ts'
import {stemResistance} from '@forest/engine/contact/resistance.ts'
import {contactHands} from '@forest/engine/actors/brush.ts'

// History belongs to the rig. The scene keeps geometry and patch motion.
// A second actor can never see this one's reaching hand or last footprint.
const histories=new WeakMap()
function history(pose){
  let actor=histories.get(pose.root)
  if(!actor){
    actor={
      stance:{x:0,y:0,z:0,rx:0,rz:0,time:0},lastWhisper:-1,
      canopy:{need:0,tuck:0,turn:0,weight:0,left:0},
      sole:footprint(),castIndex:castIndex(),brush:contactHands(),passage:stemResistance(),sheets:sheetContacts(),past:[],body:{low:0,high:0,soles:[],arms:[],nearby:[],groups:[],selected:[]},bodies:[],casts:[],
      tips:[new Vector3(),new Vector3()],count:0
    }
    actor.feel=(k,a)=>feelBlade(actor,k,a)
    histories.set(pose.root,actor)
  }
  return actor
}
function previous(x,z,pose){
  const actor=histories.get(pose.root)
  if(!actor||actor.realm!==pose.realm||actor.epoch!==pose.epoch)return
  const p=actor.stance
  return (p.x-x)**2+(p.z-z)**2<1.02?actor:null
}

export function closeFronds(){return nearby}
export function rootedFronds(){return specimens}
export function unbindFronds(p){
  if(!p)return
  const index=specimens.indexOf(p)
  if(index>=0)specimens.splice(index,1)
  if(p.loose.size||moving.has(p))retire(p)
}
export function bindFronds(records,herb,stems,permanent=false){
  if(!records?.length)return null
  registerPlantNormals(herb,records,6,hingeSize)
  registerPlantNormals(stems,records,8,hingeSize)
  const p={herb,stems,list:records,blade:herb?.attributes,reach:new Float32Array(records.length/hingeSize),leaf:herb?.attributes.position,stem:stems?.attributes.position,
    loose:new Map(),parent:new Map(),xmin:Infinity,xmax:-Infinity,zmin:Infinity,zmax:-Infinity}
  for(let i=0;i<records.length;i+=hingeSize){
    const x=records[i],z=records[i+2]
    p.xmin=min(p.xmin,x);p.xmax=max(p.xmax,x)
    p.zmin=min(p.zmin,z);p.zmax=max(p.zmax,z)
  }
  if(permanent)specimens.push(p)
  return p
}
function remember(p,i){
  const k=p.list
  const a={run:i/hingeSize,x:k[i],y:k[i+1],z:k[i+2],x0:k[i+3],y0:k[i+4],z0:k[i+5],
    H:k[i+10],pin:(k[i+11]-1)*3,t:k[i+12],angle:0,omega:0,held:0,span:0,slices:[],tx:0,tz:0,nx:0,nz:0,reach:0}
  a.branch=0
  for(let m=i-hingeSize;m>=0&&k[m]===a.x&&k[m+1]===a.y&&k[m+2]===a.z;m-=hingeSize)a.branch++
  // A central stalk is emitted last. The radial shoots carry a positive
  // pin into it. A negative pin denotes a forked woody shoot. A red flower
  // has an ordinary attachment for its petioles and a branded stem end.
  if(a.pin>=0||a.pin===-6||a.t===-2||(a.pin===-3&&i>=hingeSize&&k[i-hingeSize+11]>0)){
    let m=i
    while(k[m+11]>0)m+=hingeSize
    if(!p.parent.has(m))p.parent.set(m,{frame:-1,shoot:hangingStem(k,m,p.stem),rings:Math.floor(k[m+15]/65536)})
    a.flare=p.parent.get(m)
    if(a.flare.shoot&&a.pin<0){
      a.x0=a.x;a.y0=a.y;a.z0=a.z
    }
  }
  a.hung=a.pin===-3&&a.y>hill(a.x,a.z)+.394
  if(a.pin<0&&a.flare)a.flare.stem=a
  a.signal=0
  for(let f=0;f<2;f++){
    const buffer=f?p.stem:p.leaf
    const l=3*k[i+6+2*f],e=3*k[i+7+2*f]
    if(e<=l)continue
    const rest=buffer.array.slice(l,e)
    const b={l,e,buffer,rest,group:f?p.stems:p.herb,jump:rest.length>348?12:rest.length>121?6:3,
      xmin:Infinity,xmax:-Infinity,ymin:Infinity,ymax:-Infinity,zmin:Infinity,zmax:-Infinity}
    b.foil=!f
    b.soilTop=max(a.y+.29,hill(a.x,a.z)+.193)
    a.slices.push(b)
    a.motion=0
    let far=0
    for(let j=0;j<rest.length;j+=3){
      b.xmin=min(b.xmin,rest[j]);b.xmax=max(b.xmax,rest[j])
      b.ymin=min(b.ymin,rest[j+1]);b.ymax=max(b.ymax,rest[j+1])
      b.zmin=min(b.zmin,rest[j+2]);b.zmax=max(b.zmax,rest[j+2])
      const vx=rest[j]-a.x0,vz=rest[j+2]-a.z0,d=vx*vx+vz*vz
      if(d>a.span){a.span=d;a.tx=vx;a.tz=vz}
      far=max(far,(rest[j]-a.x)**2+(rest[j+2]-a.z)**2)
    }
    a.reach=max(a.reach,sqrt(far))
    if(!b.foil&&a.pin===-3&&!a.flare&&!a.hung&&a.slices.length===1&&b.ymax-a.y<.781)
      b.pins=soilPins(rest,a.x,a.y,a.z)
    if(b.foil||b.pins){
      // Stable lamina order even while more than one blade is pressed
      // against the same soil triangle. No tie at the old common stop.
      const id=sin(rest[0]*12.73+rest[2]*31.19+rest[1]*4.916+rest[rest.length-3]*2.17)*1387.941
      b.stand=.00072+.00975*(id-Math.floor(id))+.00313*smooth(.28,1.76,b.ymax-a.y)
      for(let j=0;j<rest.length;j+=24)b.soilTop=max(b.soilTop,hill(rest[j],rest[j+2])+.197)
    }
    b.barrier=barrierIn(b.xmin-.552,b.zmin-.552,b.xmax+.552,b.zmax+.552)
  }
  // A chord from the attachment to the most distant material point
  // is a conservative lower bound on the actual curved midrib length.
  let length2=0
  for(const s of a.slices){
    const p=s.rest
    for(let i=0;i<p.length;i+=3)
      length2=max(length2,(p[i]-a.x0)**2+(p[i+1]-a.y0)**2+(p[i+2]-a.z0)**2)
  }
  if(a.flare?.shoot){
    const f=a.flare.shoot;f.span=max(f.span,sqrt(length2)+hypot(a.x0-f.x,a.y0-f.y,a.z0-f.z))
  }
  a.length=sqrt(length2)
  a.limit=min(.548,a.length*.698)
  a.span=sqrt(a.span)
  if(a.span<.012){a.tx=cos(i);a.tz=sin(i)}
  else{a.tx/=a.span;a.tz/=a.span}
  p.reach[i/hingeSize]=max(a.reach+2.03,a.flare?.shoot?.length+2.03||0)
  p.loose.set(i,a)
  return a
}
// Only on distant restore without a resident instance. Measure the same
// support rings and material span without registering an actor or a patch.
export function unboundShoot(b){
  if(!b.hinges?.length)return
  const geometry=g=>({attributes:{position:{array:new Float32Array(g.p)}}})
  const p=bindFronds(new Float32Array(b.hinges),geometry(b.a.herb),geometry(b.a.lamina))
  for(let m=0;m<p.list.length;m+=hingeSize)remember(p,m)
  return p.parent.values().next().value?.shoot
}
const shading=new Set()
function mark(range,restore=false){
  const {buffer,l,e}=range
  if(range.rest&&range.group){range.restoreShade=restore;shading.add(range)}
  let r=dirty.get(buffer)
  if(!r)dirty.set(buffer,r=[])
  const last=r[r.length-1]
  if(last&&l>=last[0]&&l<last[1]+160)last[1]=max(last[1],e)
  else r.push([l,e])
}
function rest(a){
  a.swing=null;a.carryMode=0;a.jammed=false;a.clasp=false;a.axisDrive=null
  if(!a.moved)return
  for(const s of a.slices){
    giveBlade(s,mark)
    s.buffer.array.set(s.rest,s.l)
    if(s.calm){
      const buffer=s.group.attributes.flex,l=s.l/3
      buffer.array.set(s.calm,l);mark({buffer,l,e:s.e/3});s.calm=null
    }
    mark(s,true)
  }
  a.moved=false;a.active=false;a.motion=0;a.freeTime=0
}
function flush(){
  // Only the last material pose of a displayed frame is uploaded.
  for(const s of shading)updateShade(s,s.restoreShade,mark)
  shading.clear()
  for(const [b,r] of dirty){
    // Off-screen batches may not have been uploaded since the last
    // change. Keep those regions, but coalesce long queues into one write.
    if(r.length+b.updateRanges.length>42){
      let lo=Infinity,hi=0
      for(const q of b.updateRanges){lo=min(lo,q.start);hi=max(hi,q.start+q.count)}
      for(const [l,e] of r){lo=min(lo,l);hi=max(hi,e)}
      b.clearUpdateRanges()
      b.addUpdateRange(lo,hi-lo)
    }else for(const [l,e] of r)b.addUpdateRange(l,e-l)
    b.needsUpdate=true
  }
  dirty.clear()
}
function retire(p){
  for(const a of p.loose.values())rest(a)
  p.loose.clear()
  p.parent.clear()
  p.fallen=p.awake=false
  moving.delete(p)
}
import {emptyTouch,castTriangles,setCast,castIndex} from '@forest/engine/contact/sheet.ts'
import {plateStop,restOnRidge,barrierIn,clipStroke,supportRib,ring,guideAround,rootStep,lowTread,crown,turnPlane,seatTurn} from './island/cover.ts'
import {materialFaces as triangles} from '@forest/engine/contact/material.ts'

const brow=new Vector3()
function sphere(actor,x,y,z,r,part,hand=-1,side=hand,region=-1){
  const {body,bodies}=actor
  const q=bodies[body.size]??={}
  Object.assign(q,{x,y,z,r,part,hand,side,region})
  ++body.size
}
function volume(actor,pose,reset){
  const {stance,past,body,bodies,tips}=actor
  const {x,y,z,rx,rz,fx,fz}=stance
  body.size=0
  body.soles.length=0
  // Measured envelopes on the clothed hip, chest and lower limbs. The
  // shoulder lobes follow the body heading through a standing turn.
  for(let i=0;i<5;i++)sphere(actor,x,y-.67+.109*i,z,.164,'leg')
  for(let i=0;i<6;i++)sphere(actor,x,y-.165+i*.098,z,.219,'trunk')
  for(let i=0;i<4;i++)for(let side=-1;side<=1;side+=2){
    const shift=i>=2?.053:0
    sphere(actor,x+side*rx*.064+fx*shift,y+.202+i*.105,z+side*rz*.064+fz*shift,.216,'shoulder')
  }
  for(let i=0;i<4;i++)sphere(actor,x+fx*.056,y+.577+i*.084,z+fz*.056,.158,'head')
  body.centre=body.size
  if(pose.rig){
    const put=(a,r,part,k,b=null,t=0)=>{
      brow.copy(pose.rig.joints[a].position)
      if(b!=null)brow.lerp(pose.rig.joints[b].position,t)
      brow.applyQuaternion(pose.root.quaternion).add(pose.root.position)
      sphere(actor,brow.x,brow.y,brow.z,r,part,part==='upper'?k:-1,k)
    }
    for(const [k,j] of pose.rig.chains.entries()){
      put(j.arm,.109,'upper',k,j.elbow,.57)
      put(j.elbow,.091,'upper',k)
      put(j.thigh,.116,'thigh',k,j.knee,.533)
      put(j.knee,.099,'thigh',k)
      put(j.knee,.108,'shin',k,j.ankle,.277)
      put(j.knee,.107,'shin',k,j.ankle,.51)
      put(j.knee,.098,'shin',k,j.ankle,.812)
      const tread=pose.contacts[k],shoe=pose.rig.profile.sides[k].shoe
      for(let n=0;n<shoe.samples.length;n++){
        const v=tread.centres[n]
        body.soles.push(body.size)
        sphere(actor,v.x,v.y,v.z,shoe.samples[n].radius,'foot',-1,k,n+3)
      }
    }
    // The clavicles slide and roll as each hand reaches around a blade.
    // Include both actual deltoids in the fine contact pass.
    for(const j of pose.rig.chains){
      brow.copy(pose.rig.joints[j.arm].position).applyQuaternion(pose.root.quaternion).add(pose.root.position)
      sphere(actor,brow.x,brow.y,brow.z,.099,'deltoid')
    }
    const pouch=pose.rig.joints[pose.rig.bag]
    if(pouch)for(const pad of pose.rig.profile.pouch){
      brow.copy(pad.offset).applyQuaternion(pouch.quaternion).add(pouch.position)
        .applyQuaternion(pose.root.quaternion).add(pose.root.position)
      sphere(actor,brow.x,brow.y,brow.z,pad.r,'pouch')
    }
    // Looking and crouching move the skull relative to the upright proxy.
    // Append its two lobes and the eye only after both foot chains.
    if(pose.head){
      const {head,root,gaze}=pose
      for(let k=0;k<2;k++){
        brow.set(0,k?.008:.098,k?-.033:-.041).applyQuaternion(head.quaternion).add(head.position)
          .applyQuaternion(root.quaternion).add(root.position)
        sphere(actor,brow.x,brow.y,brow.z,k?.105:.132,'crown')
      }
      if(gaze)sphere(actor,gaze.x,gaze.y,gaze.z,.071,'crown')
    }
  }else for(let j=0;j<2;j++){
    const v=tips[j];sphere(actor,v.x,v.y,v.z,.072,'hand',j)
    // A replay without a skeleton supplies the pelvis and travel vector.
    // Approximate two narrow boot capsules, never a forward look-ahead.
    const u=stance.vx,w=stance.vz,left=(2*j-1)*.101
    for(const lead of [.011,.127,.218]){
      sphere(actor,x+left*u+lead*w,y-.814,z+left*w-lead*u,.091,'foot')
    }
    sphere(actor,x+left*u,y-.564,z+left*w,.082,'shin')
  }
  // The rolled rim is needed for the initial sheet test. Keep its small
  // witnesses out of the expensive iterative body-volume projection.
  body.volume=body.size
  actor.sole.points=body.soles;actor.sole.balls=past
  if(pose.rig)for(let k=0;k<2;k++){
    const lip=pose.rig.profile.sides[k].shoe.lip
    const edges=pose.contacts[k].edges
    for(let i=0;i<edges.length;i++){
      const v=edges[i]
      sphere(actor,v.x,v.y,v.z,lip,'foot',-1,k,5-(i>>1))
    }
  }
  // A single broadphase box per arm culls the small anatomical pads
  // together. The box itself never participates in a collision.
  body.arm=body.size
  if(pose.rig)for(let k=0;k<pose.arms.length;k++){
    const range=body.arms[k]??={}
    range.start=body.size
    range.base=range.start
    range.palm=-1
    for(const {at,p} of pose.arms[k]){
      if(p.region!==2&&range.palm<0){range.palm=body.size;range.base=body.size-1}
      if(p.bone===pose.rig.chains[k].digit[2][2])range.tip=body.size
      sphere(actor,at.x,at.y,at.z,p.r,p.region===2?'forearm':p.region===1?'finger':'hand',k,k,p.region)
    }
    range.end=body.size
  }
  body.arms.length=pose.rig?pose.arms.length:0
  // Arm probes are grouped by their anatomical regions. A group
  // is an acceleration structure only. Preserve the order of the pads.
  if(reset||past.length!==body.size){
    const groups=body.groups
    groups.length=0
    if(pose.rig){
      groups.push({start:body.centre,end:body.volume})
      for(const arm of body.arms){
        groups.push({start:arm.start,end:arm.palm},{start:arm.palm,end:arm.end})
      }
    }
    past.length=0
    for(let i=0;i<body.size;i++)past.push({...bodies[i]})
  }
}
function interpolate(actor,t){
  const {stance,past,body,bodies,casts}=actor
  body.low=1e6;body.high=-1e6;body.left=1e6;body.right=-1e6;body.near=1e6;body.far=-1e6
  for(let i=0;i<body.size;i++){
    const a=past[i],b=bodies[i]
    const q=setCast(casts[i]??={},a.x,a.y,a.z,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t,b.r,b.part,b.hand)
    q.side=b.side;q.region=b.region
    body.low=min(body.low,q.low);body.high=max(body.high,q.high);body.left=min(body.left,q.left)
    body.right=max(body.right,q.right);body.near=min(body.near,q.near);body.far=max(body.far,q.far)
    a.x+=q.dx;a.y+=q.dy;a.z+=q.dz
  }
  for(const a of body.arms){
    const A=casts[a.base],B=casts[a.tip]
    a.x=A.x;a.y=A.y;a.z=A.z
    a.dx=B.x-A.x;a.dy=B.y-A.y;a.dz=B.z-A.z
    a.inv=1/(a.dx*a.dx+a.dy*a.dy+a.dz*a.dz+1e-10)
    a.left=a.low=a.near=Infinity;a.right=a.high=a.far=-Infinity
    for(let i=a.start;i<a.end;i++){
      const c=casts[i]
      a.left=min(a.left,c.left);a.right=max(a.right,c.right)
      a.near=min(a.near,c.near);a.far=max(a.far,c.far)
      a.low=min(a.low,c.low);a.high=max(a.high,c.high)
    }
  }
  for(const g of body.groups){
    g.left=g.low=g.near=Infinity;g.right=g.high=g.far=-Infinity
    for(let i=g.start;i<g.end;i++){
      const c=past[i],r=c.r
      g.left=min(g.left,c.x-r);g.right=max(g.right,c.x+r)
      g.low=min(g.low,c.y-r);g.high=max(g.high,c.y+r)
      g.near=min(g.near,c.z-r);g.far=max(g.far,c.z+r)
    }
  }
  stance.x=past[0].x;stance.z=past[0].z;stance.y=past[0].y+.67
}
// Test the *unmoved* arm corridor against actual rendered triangles.
// A reach only cues the animation. The solver below receives physical
// contacts exclusively from the skin volumes. No moving attraction point.
const corridor=[],ahead=emptyTouch(),visor=emptyTouch()
// A separate corridor at eye level anticipates an overhanging leaf.
// Its effect is restricted to the body pose. It applies no plant force.
function bendUnder(actor,dt,reset){
  const {canopy}=actor
  if(reset){canopy.tuck=canopy.turn=canopy.left=canopy.weight=0;return}
  if(canopy.need>.041){
    canopy.left=.171
    if(!canopy.weight||canopy.need>.793)canopy.weight=canopy.lean
  }else canopy.left=max(0,canopy.left-dt)
  const desired=canopy.left?max(canopy.tuck*.827,canopy.need):0
  canopy.tuck+=(desired-canopy.tuck)*(1-exp(-dt*(desired>canopy.tuck?11.27:4.83)))
  if(!canopy.left&&canopy.tuck<.007)canopy.weight=0
  canopy.turn+=(canopy.tuck*canopy.weight-canopy.turn)*(1-exp(-dt*9.1))
}
export function overhead(x,z,pose){
  return previous(x,z,pose)?.canopy??null
}
function lookAhead(actor){
  const {stance,count}=actor
  const {x,y,z,rx,rz,vx,vz,fx,fz,actual}=stance
  const forward=vx*rx+vz*rz,across=vz*rx-vx*rz
  if(!count||actual<.09||forward<-.32)return false
  for(let i=0;i<2;i++){
    const s=i*2-1
    const step=max(0,across*s),lead=min(.394,.107+.146*actual)
    const px=x+s*.203*rx,pz=z+s*.203*rz
    const f=fx*(.213-.115*step)+vz*lead,u=fz*(.213-.115*step)-vx*lead
    setCast(corridor[i]??={},px+fx*.194,y+.17,pz+fz*.194,px+f,y+.386,pz+u,.142,'look',i)
    corridor[i].enabled=stance.advance>.53&&across*s>-.476
  }
  const high=min(.537,.21+actual*.20)
  setCast(corridor[2]??={},x+fx*.061,y+.694,z+fz*.061,x+vz*high,y+.724,z-vx*high,.159,'visor')
  return true
}
function anticipate(actor,a,b,p,l,extra,index){
  const {stance,brush,canopy}=actor
  if(!b.foil||a.H<.439||a.flare?.shoot?.lower>.15)return
  const head=corridor[2]
  if(!(b.xmax+extra<head.left||b.xmin-extra>head.right||b.zmax+extra<head.near||b.zmin-extra>head.far||b.ymax+extra<head.low||b.ymin-extra>head.high)){
    if(!b.tri)b.tri=triangles(b.group,b.l/3,b.e/3)
    visor.time=2;visor.depth=0
    if(castTriangles(p,l,b.tri,head,visor,index,true)){
      const dx=visor.x-stance.x,dz=visor.z-stance.z
      const d=dx*stance.rx+dz*stance.rz
      const need=smooth(.549,.716,visor.y-stance.y)*(1-.519*smooth(.762,.902,visor.y-stance.y))
        *(1-.473*smooth(.038,.197,abs(d)))*smooth(.13,.719,stance.actual)
      if(need>canopy.need){canopy.need=need;canopy.lean=max(-1,min(1,d*11.7))}
    }
  }
  for(let k=0;k<2;k++){
    const q=corridor[k]
    if(!q.enabled||b.xmax+extra<q.left||b.xmin-extra>q.right||b.zmax+extra<q.near||b.zmin-extra>q.far||b.ymax+extra<q.low||b.ymin-extra>q.high)continue
    if(!b.tri)b.tri=triangles(b.group,b.l/3,b.e/3)
    ahead.time=2;ahead.depth=0
    if(castTriangles(p,l,b.tri,q,ahead,index,true))brush.touch(stance,k,ahead,false,a)
  }
}
// For a hand, most triangles miss every pad. Test the group before
// descending to individual finger segments. Preserve impact times and
// barycentric coordinates from the same swept solver as the other limbs.
function scanArm(actor,a,b,p,l,index,rest,range){
  const {brush,casts,stance}=actor
  if(!b.tri)b.tri=triangles(b.group,b.l/3,b.e/3)
  const t=b.tri,candidate=brush.candidate
  for(let f=0;f<t.length;f+=3){
    const i=t[f]+l,j=t[f+1]+l,k=t[f+2]+l
    const x0=min(p[i],p[j],p[k]),x1=max(p[i],p[j],p[k])
    if(x0>range.right||x1<range.left)continue
    const y0=min(p[i+1],p[j+1],p[k+1]),y1=max(p[i+1],p[j+1],p[k+1])
    if(y0>range.high||y1<range.low)continue
    const z0=min(p[i+2],p[j+2],p[k+2]),z1=max(p[i+2],p[j+2],p[k+2])
    if(z0>range.far||z1<range.near)continue
    for(let n=range.start;n<range.end;n++){
      const c=casts[n]
      if(x0>c.right||x1<c.left||y0>c.high||y1<c.low||z0>c.far||z1<c.near)continue
      if(!castTriangles(p,l,t,c,a.hit,index,!rest,candidate,f,f+3))continue
      a.faces|=1<<index
      a.hands|=1<<c.hand
      if(!b.foil||rest&&a.moved)continue
      a.grip=1
      if(a.H>.304)brush.touch(stance,c.hand,candidate,false,a)
    }
  }
}

function scan(actor,a,b,index,rest){
  const {stance,brush,body,casts,count}=actor
  let p=rest?b.rest:b.buffer.array
  const l=rest?0:b.l
  const extra=rest?(actor.air?.wind?.206:0):a.motion
  const pre=body.look&&rest!==!!a.moved
  const side=b.xmax+extra>=body.left&&b.xmin-extra<=body.right&&b.zmax+extra>=body.near&&b.zmin-extra<=body.far&&b.ymax+extra>=body.low&&b.ymin-extra<=body.high
  if(!pre&&!side)return
  if(rest&&actor.air&&b.xmax+extra>=body.left-.36&&b.xmin-extra<=body.right+.36&&
      b.zmax+extra>=body.near-.36&&b.zmin-extra<=body.far+.36&&b.ymax+extra>=body.low&&b.ymin-extra<=body.high)
    p=freeBlade(b,actor.air,serial)?.position??p
  if(pre)anticipate(actor,a,b,p,l,extra,index)
  if(!side)return
  const hit=a.hit
  let requests=0
  for(let i=0;i<body.arm;i++){
    const c=casts[i]
    if(!count&&i>=body.centre&&c.hand<0)continue
    if(b.xmax+extra<c.left||b.xmin-extra>c.right||b.zmax+extra<c.near||b.zmin-extra>c.far||b.ymax+extra<c.low||b.ymin-extra>c.high)continue
    if(!b.tri)b.tri=triangles(b.group,b.l/3,b.e/3)
    const now=count&&(!rest||!a.moved)
    const marker=c.hand>=0||now?brush.candidate:undefined
    if(b.tri.length>=192&&++requests>1){
      if(requests===2)actor.castIndex.build(p,l,b.tri)
      if(!actor.castIndex.test(p,l,b.tri,c,hit,index,!rest,marker))continue
    }else if(!castTriangles(p,l,b.tri,c,hit,index,!rest,marker))continue
    a.faces|=1<<index
    if(now)actor.passage.touch(stance,a,b.foil,c,marker,actor.feet?.[c.side])
    if((!rest||!a.moved)&&b.foil){
      if(c.hand>=0)a.grip=1
      if(c.part==='foot')a.sole=1
      if(c.part==='shin')a.calf=1
    }
    if(i<body.centre||c.part==='crown'||c.part==='deltoid'||c.part==='pouch'){
      a.torso=true
      if(rest)a.core=true
      if(i<body.centre)i=body.centre-1
    }else if(c.hand>=0){
      const k=c.hand
      if(b.foil&&a.H>.304)brush.touch(stance,k,brush.candidate,rest&&a.moved,a)
      a.hands|=(1<<k)
    }else a.shin=true
  }
  for(const g of body.arms){
    if(b.xmax+extra<g.left||b.xmin-extra>g.right||b.zmax+extra<g.near||b.zmin-extra>g.far||b.ymax+extra<g.low||b.ymin-extra>g.high)continue
    scanArm(actor,a,b,p,l,index,rest,g)
  }
}
function detect(actor,a,fallen=false){
  const {stance}=actor
  a.checked=serial
  const hit=a.hit??=emptyTouch()
  hit.time=2;hit.depth=0
  a.faces=0
  a.hands=a.pads=a.sole=a.calf=a.grip=0;a.core=a.torso=a.shin=false
  for(let i=0;i<a.slices.length;i++){
    const b=a.slices[i]
    if(!fallen||!a.moved)scan(actor,a,b,i,true)
    if(a.moved)scan(actor,a,b,i,false)
  }
  if(hit.time>1)return 0
  a.lastTime=stance.time
  return a.torso||a.shin?1:.64
}
const directions=Array.from({length:40},(_,i)=>[cos(i*Math.PI/20),sin(i*Math.PI/20)])
// A fresh contact may slide along the midrib. We choose the tangent with
// the smallest travel of material and keep it until the contact clears.
// The cost of changing sides is measured on the last deformed blade.


function slip(actor,a,dt,reset){
  const {stance,count}=actor
  const px=stance.x,pz=stance.z,y=stance.y,ox=a.x-px,oz=a.z-pz
  const keep=a.moved&&a.motion>.018&&(a.nx||a.nz)
  let vx=ox,vz=oz,baseHeight=0
  if(a.pin>=0){
    const v=a.slices[1].buffer.array,I=a.pin,t=a.t
    vx=ring(v,I,0)*(1-t)+ring(v,I+18,0)*t-px
    vz=ring(v,I,2)*(1-t)+ring(v,I+18,2)*t-pz
    baseHeight=ring(v,I,1)*(1-t)+ring(v,I+18,1)*t-a.y
  }
  const cap=reset?10:dt*7.9
  const lam=a.slices[0].rest
  const jt=lam.length===594?12:lam.length===357?9:6
  const arc=lam[jt+1]-a.y0
  const radial=(lam[jt]-a.x0)**2+(lam[jt+2]-a.z0)**2
  if(!a.moved||a.motion<.007||a.under==null)a.under=a.hit.part==='head'&&a.hit.y>y+0.78
  a.over=a.hung||a.flare?.shoot&&a.pin>=0?a.hung||a.y0>y+.106:a.pin>=0&&(
    lam[jt+1]>a.y+1.79||lam[jt+1]>a.y+1.61&&a.under||a.slices[0].ymin>a.y+1.32&&radial<arc*arc*(arc>1.3?.081:.169)
  )
  let best=Infinity,ux=0,uz=0,gap=0,must=0
  const baseDistance=sqrt(vx*vx+vz*vz)
  // A loaded game may already straddle a high petiole. Prefer a
  // tangent perpendicular to the stalk, on the side of its fixed
  // root, to keep it from winding across the waist. Pick a side
  // only on first contact. The existing turn limiter then takes over.
  const X=lam[jt]-px,Z=lam[jt+2]-pz
  const ux0=lam[jt+2]-a.z0,uz0=a.x0-lam[jt]
  const rootSide=(a.x-a.x0)*ux0+(a.z-a.z0)*uz0
  const straddles=a.over&&!a.hung&&!a.flare?.shoot&&(reset||!keep)&&
    baseDistance<.46&&vx*X+vz*Z<0&&abs(rootSide)>0.002
  const dbase=min(.219,.89*baseDistance,baseDistance*.03+baseHeight*.819)
  const bypass=(a.over||a.pin>=0)&&!a.hung?1-smooth(.53,1.04,baseDistance):0
  for(let i=keep?-1:0;i<directions.length;i++){
    const nx=i===-1?a.nx:directions[i][0],nz=i===-1?a.nz:directions[i][1]
    const d=vx*nx+vz*nz
    if(!straddles&&d<dbase-.043-.099*bypass)continue
    
    const turn=keep?1-nx*a.nx-nz*a.nz:0
    let across=0,was=0,zone=0,cost=0
    const slope=abs(nx*stance.rx+nz*stance.rz)
    const lean=(nx*stance.fx+nz*stance.fz)*.056
    const waist=.207+.011*slope,top=waist+.054*slope+max(0,lean)
    for(const s of a.slices){
      if(a.over&&a.pin>=0&&s===a.slices[0]&&lam[jt+1]>a.y+1.74)continue
      const U=s.rest,v=s.buffer.array
      for(let j=0;j<U.length;j+=s.jump){
        const h=U[j+1]-y,k=s.l+j
        const u=(U[j]-px)*nx+(U[j+2]-pz)*nz
        const tx=(U[j]-px)*nz-(U[j+2]-pz)*nx
        const arc=min(.589,max(0,abs(tx)-.141))
        const reach=.297-arc*.751-max(0,abs(tx)-.73)*.29
        const ask=max(0,reach-u)+.081*arc
        if(h>-.83&&h<(a.over?.928:1.04)){
          across=max(across,ask)
          zone+=ask
        }
        const py=v[k+1]-y
        if(!reset&&py>-.755&&py<.903){
          const D=(v[k]-px)*nx+(v[k+2]-pz)*nz
          const R=py<-.268?.161:py<.117?waist:py<.587?top:.155+max(0,lean)
          const L=abs((v[k]-px)*nz-(v[k+2]-pz)*nx)
          const move=max(0,min(R-D-max(0,L-.119)*1.095,py+.744,.90-py))
          was=max(was,move)
          cost+=move
        }
      }
    }
    const horizontal=vx*stance.vx+vz*stance.vz
    const favor=stance.actual>.07&&abs(horizontal)>.055?
       (nx*stance.vx+nz*stance.vz)*(horizontal>0?1:-1):baseDistance<.01?1:d/baseDistance
    const toward=nx*stance.vz-nz*stance.vx
    const nextGap=(d-min(.31,stance.actual*.116)*toward)
    const forward=nx*stance.vz-nz*stance.vx
    const misalign=baseDistance<.874&&stance.actual>.04?max(0,abs(forward)-.203):0
    // A tall petiole starting at the ankle has to pass on the same side
    // of the waist as its socket. Pushing it straight ahead can tie it
    // across the next stride even with the whole plant initially at rest.
    const wrap=a.over&&a.pin>=0&&!a.flare?.shoot&&!keep&&baseDistance<.46&&abs(ox*stance.vx+oz*stance.vz)>.033
      ? 3.15*(1-abs(nx*stance.vx+nz*stance.vz))*(1-smooth(.13,.46,baseDistance)) : 0
    const transit=count&&a.pin>=0&&!a.flare?.shoot&&!a.over?max(0,across-.237+max(0,forward)*min(.51,.119+stance.actual*.313)):0
    const aim=straddles?-31*(nx*(Z-vz)+nz*(vx-X))*Math.sign(rootSide):0
    const score=aim+transit*4.77+wrap+across+2.17*max(0,dbase-d)+.002*zone+.82*max(0,across-.369)
      +.14*turn+.001*cost+22*max(0,was-cap*.568)+.176*was+.763*misalign+bypass*(1.75*(1-favor)+3.4*max(0,.204-nextGap)+.763*max(0,toward))
    if(score<best){best=score;ux=nx;uz=nz;gap=d;must=across}
  }
  if(a.pin<0&&a.flare){
    const l=sqrt(ox*ox+oz*oz)
    if(l>.001){
      const vx=ox/l,vz=oz/l
      const mix=keep?min(.79,0.23*smooth(.012,.19,l)):0
      const pressure=a.nx*vx+a.nz*vz
      const f=pressure>-.87?mix:0
      const u=vx*(1-f)+f*a.nx,v=vz*(1-f)+f*a.nz,d=sqrt(u*u+v*v)
      ux=u/d;uz=v/d;gap=ux*ox+uz*oz
    }
  }
  // Do not change sides of the stem in a single substep when two
  // candidate clearances exchange order, e.g. on a turn in place.
  if(keep&&!reset&&count&&!a.flare?.shoot){
    const dot=ux*a.nx+uz*a.nz
    const cross=uz*a.nx-ux*a.nz
    const limit=dt*min(11.9,3.8+stance.actual*2.39)
    const turn=max(-limit,min(limit,Math.atan2(cross,dot)))
    const C=cos(turn),S=sin(turn)
    ux=a.nx*C-a.nz*S;uz=a.nz*C+a.nx*S
    gap=vx*ux+vz*uz
  }
  a.must=must;a.nx=ux;a.nz=uz;a.d=gap;a.baseHeight=baseHeight;a.planted=!a.hung&&a.y-y<-.46
}
function standingOn(actor,a){
  const {past,body,count}=actor
  for(const s of a.slices){
    if(!s.hull){
      const p=s.buffer.array
      let x0=1e6,x1=-1e6,z0=1e6,z1=-1e6
      for(let j=s.l;j<s.e;j+=3){
        x0=min(x0,p[j]);x1=max(x1,p[j]);z0=min(z0,p[j+2]);z1=max(z1,p[j+2])
      }
      s.hull={x0:x0-.345,x1:x1+.345,z0:z0-.345,z1:z1+.345}
    }
    const {x0,x1,z0,z1}=s.hull
    for(const i of body.soles){
      const c=past[i]
      if(c.x>=x0&&c.x<=x1&&c.z>=z0&&c.z<=z1)return true
    }
  }
  return false
}
// A living sapling bends from the root with a stiff upper fork. Keep
// its initial side as the walker turns. Release by a damped recovery,
// never by storing a fallen pose for a still-rooted tree.
function springStem(actor,rod,a,dt,touch){
  const {stance}=actor
  if(touch&&(rod.spring<.011||rod.free>.083&&rod.spring<.202)){
    const dx=rod.x-stance.x,dz=rod.z-stance.z
    const l=dx*stance.vx+dz*stance.vz
    const sign=abs(l)>.018?(l<0?-1:1):a.nx*stance.vx+a.nz*stance.vz<0?-1:1
    const ahead=min(.4,max(-.4,(dx*stance.vz-dz*stance.vx)*.74))
    const side=sign*sqrt(1-ahead*ahead)
    rod.bx=side*stance.vx+ahead*stance.vz;rod.bz=side*stance.vz-ahead*stance.vx
  }
  rod.free=touch?0:(rod.free||0)+dt
  const flex=1-smooth(.019,.059,rod.r)
  // A leaf near the edge of the crown has little leverage on the
  // main stem. Only contact close to the axis loads the whole fork.
  let distance2=Infinity
  if(touch)for(let l=0;l<rod.axis.length;l+=4){
    const y=rod.y+rod.axis[l+1]-stance.y
    if(y<-.744||y>.908)continue
    const dx=rod.x+rod.axis[l]-stance.x,dz=rod.z+rod.axis[l+2]-stance.z
    distance2=min(distance2,dx*dx+dz*dz)
  }
  // Take load from a glancing forearm only when the shaft itself was
  // brushed. A leaf two metres away has no authority over the root.
  const scale=1-smooth(.22,.514,sqrt(distance2))
  const target=touch?(.194+.058*flex)*(a.torso?1:a.shin?.891:.668)*scale:0
  const k=touch?11.2:6.91,steps=max(1,Math.ceil(dt*120)),h=dt/steps
  for(let j=0;j<steps;j++){
    rod.rate+=((target-rod.spring)*k*k-(touch?1.77:1.55)*k*rod.rate)*h
    rod.spring+=rod.rate*h
  }
  if(!touch&&abs(rod.spring)+abs(rod.rate)<.00034)rod.spring=rod.rate=0
  const sinA=max(-.213,min(.213,rod.spring/max(.945,rod.h)))
  rod.sin=sinA;rod.cos=sqrt(1-sinA*sinA)
  rod.kx=rod.bx;rod.kz=rod.bz
}

// Preserve the free side of the nearest skin surface across direction
// reversals. Once the crown is outside this guard it is unconstrained.
// The outer projection still enforces material length and wood limits.
function slideCrown(actor,q,j,v,m){
  const {stance}=actor
  const y=q[j+1]-stance.y
  if(y<-.69||y>.875)return
  const head=y>.568
  const X=stance.x+(head?.047:.018)*stance.rz,Z=stance.z-(head?.047:.018)*stance.rx
  const dx=v[m]-X,dz=v[m+2]-Z
  const width=head?.181:y>.121?.284:y>-.214?.213:.162
  const l=dx*dx+dz*dz
  if(l<.0001||l>(width+.122)**2)return
  const norm=sqrt(l),nx=dx/norm,nz=dz/norm
  const d=width-(q[j]-X)*nx-(q[j+2]-Z)*nz
  if(d<=0)return
  const lift=head?smooth(.609,.777,y):0
  q[j]+=nx*d*(1-lift);q[j+2]+=nz*d*(1-lift)
  if(lift)q[j+1]+=min(d,.902-y)*lift
}
// Find the height of the moving boot over a local station of the blade.
// The surrounding petiole is free to bend rather than being stamped flat.
function bootLevel(actor,u,w,py,hip){
  const {past,body,count}=actor
  let y=py
  for(const f of body.soles){
    const c=past[f]
    const du=u-c.x,dw=w-c.z,d=du*du+dw*dw
    if(d>.323**2||c.y>hip-.46)continue
    const l=c.y-c.r
    const delta=py-l
    if(delta>0&&delta<.534)
      y=min(y,py-delta*(1-smooth(.056,.323,sqrt(d)))*(1-smooth(.285,.534,delta)))
  }
  return y
}
// A petiole with a fixed base can run out of sideways travel. Start
// yielding under a loaded edge as it approaches the end of its arc.
// Look in the incoming lane only. A long leaf behind the shoulders
// must not collapse just because its base is still near the feet.
function pressureRoom(actor,a,dt,reset){
  const {stance,count}=actor
  const b=a.slices[0],{x,y,z,actual,vx,vz}=stance
  if(!b.foil||a.over||!count||(!a.torso&&!a.shin&&!a.grip))return 0
  const p=b.rest,u=b.buffer.array,M=min(0.47,a.limit)
  let strain=0
  const advance=reset?0:min(.47,0.31*actual)
  const Y=y-.69
  for(let j=0,k=b.l;j<p.length;j+=3,k+=3){
    const U=u[k]-x,V=u[k+2]-z
    if(u[k+1]<Y||u[k+1]>y+.78)continue
    const radius=U*U+V*V
    if(radius>.52*.52)continue
    const along=U*vz-V*vx
    const du=u[k]-p[j],dv=u[k+2]-p[j+2]
    const take=sqrt(du*du+dv*dv)-M
    if(take<-.134-advance)continue
    const forward=(du*vz-dv*vx)
    const jam=max(0,min(advance,along))*smooth(.012,.13,forward)
    const close=smooth(.437,.184,sqrt(radius))
    strain=max(strain,smooth(-.134,.024,take+jam)*close)
  }
  return strain
}
function sweep(actor,a,dt,reset){
  const {stance,brush,past,body,casts,count}=actor
  const {x,y,z}=stance,rod=a.flare?.shoot
  if(a.recall){a.recall=false;reset=true}
  if(rod&&rod.frame!==serial){
    topple(rod,stance,dt,reset,casts,body.volume)
    rod.frame=serial
    rod.mix=1
  }
  if(reset){rest(a);a.motion=0;a.active=false}
  // A flower caught on a buttress can still have waist-high leaves.
  // Rest the hinge, but let its blade and socket react on a second pass.
  const perched=rod?.settled&&rod.onWood
  if(rod?.settled&&a.sleep&&!reset){
    if((a.x-x)**2+(a.z-z)**2>(rod.span+1.04)**2)return 0
    // Reopen just the contact patch under the sole. The main hinge
    // rests at its stop and neighbouring shoots remain asleep.
    if(!perched&&!a.tread&&(!count||!standingOn(actor,a)))return 0
    a.sleep=false
  }
  a.tread=false
  const fall=rod?rod.bow:0,stomp=rod?rod.lower:0
  const touch=detect(actor,a,!!rod?.settled)
  if(rod?.springy)springStem(actor,rod,a,dt,touch)
  const coupled=rod?.spring||a.pin>=0&&(a.flare?.stem?.moved||a.flare?.stem?.apply===serial)
  const foliage=a.slices[0],under=foliage.capTick===serial-1&&!reset
  if(!touch&&!fall&&!coupled&&!a.moved&&!under)return 0
  // A freely fluttering rest pose is not constrained by the midrib
  // solver. Continuing to solve it indefinitely after release both
  // damps the breeze and keeps old contacts on the CPU.
  const level=a.flare?.stem?.axisDrive?.load||0
  const unheld=!level&&!under&&actor.air&&!touch&&!fall&&!rod?.spring&&!a.flare?.stem?.active
  a.freeTime=unheld?(a.freeTime||0)+dt:0
  // This is a cumulative transition. Apply only the remaining fraction
  // for this substep, otherwise a quiet blade accelerates on release.
  const settle=1.19
  const already=smooth(.46,settle,max(0,a.freeTime-dt))
  a.release=smooth(.46,settle,a.freeTime)
  a.finish=(a.release-already)/max(1e-12,1-already)
  if(!level&&!under&&!touch&&!fall&&!coupled&&((a.residual??a.motion)<.00019||a.release===1)){rest(a);a.active=false;return 0}
  const groundBlade=foliage.ymin<a.y+.431&&a.calf||foliage.ymin<a.y+.373||foliage.ymax<a.y+.456
  a.carryMode=!rod&&count&&a.pin>=0&&foliage.foil&&(!under&&!groundBlade||level)?1:0
  const high=a.carryMode&&foliage.ymin>body.high+.045&&!(a.faces&1)
  if(high||level){
    a.over=true;a.must=0;a.nx=a.nz=0;a.d=1
  }else if(stomp<1&&!rod?.springy)slip(actor,a,dt,reset)
  let nx=a.nx,nz=a.nz
  let axis=0
  if(rod&&a.pin>=0&&fall&&stomp<1){
    const t=a.slices[1].buffer.array,I=a.pin,h=a.t
    const u=ring(t,I,0)*(1-h)+ring(t,I+18,0)*h-x
    const w=ring(t,I,2)*(1-h)+ring(t,I+18,2)*h-z
    const d=sqrt(u*u+w*w)
    if(d>.018){nx=u/d;nz=w/d;axis=min(.308,d)}
  }
  a.axis=axis
  const breadth=a.hands&&!a.torso?.323:(a.pin<0&&a.flare?.shoot ? .256:a.pin===-3&&a.flare?0.245:.31)
  const clearance=a.planted?min(.348,max(0,breadth-a.d)):0
  const maxDrop=min(.176,clearance*.655)
  const bend=touch&&!high&&!level&&!fall&&!rod?.springy?(1-stomp)*(count&&a.hands&&!a.torso&&!a.shin?.215:1):0
  const capH=min(count&&!rod?0.47:.542,a.limit)
  const low=y-.867,upper=y+.971
  const down=!a.over
  const post=a.pin<0&&a.flare
  // On spawn or restore the midsole can already bear on a flexible
  // stalk. Only then seat its low section under the foot. A brushing
  // toe leaves the lateral escape free. Release the history on exit.
  if(post&&!rod){
    if(reset){
      a.caught=false
      for(const i of body.soles){
        const c=past[i]
        if(casts[i].region!==4||!actor.feet?.[casts[i].side]?.load)continue
        if(abs(c.y-a.y)<.16&&(a.x-c.x)**2+(a.z-c.z)**2<=c.r*c.r)a.caught=true
      }
    }
    if(a.caught&&(a.x-x)**2+(a.z-z)**2>.65**2)a.caught=false
  }
  const fold=touch&&!fall&&!post
  const curl=post?0:smooth(.03,.24,a.must)
  // A palm at rib height sweeps across the chest. A boot folds a low
  // blade towards the ground. Use the actual leaflet, not the height
  // of a possibly very tall parent, and stay in the same bend while held.
  const crown=a.slices[0]
  if(!a.moved||reset||a.band===undefined||a.motion<.008){
    const high=.62*crown.ymax+.38*crown.ymin
    a.band=count&&crown.foil&&!post&&!rod?smooth(-.52,-.126,high-y):0
    a.load=0
  }
  const trip=!post&&!rod&&count
  const impulse=a.sole?1:a.calf?.834:!count?1:0
  a.load=touch?max(impulse,(a.load||0)*exp(-6*dt)):0
  const work=trip?smooth(.063,.52,a.load):1
  const carry=a.band
  const brushOnly=trip&&a.hands&&!a.torso&&!a.shin
  // A blade wider than the space beside the hip runs out of travel.
  // Guide it under the leg only after real load; do not pop it back
  // through the pelvis when a new free side opens up on a turn.
  if(!a.moved||reset||a.motion<.003)a.folding=0
  if(trip&&touch&&!a.over){
    const strain=pressureRoom(actor,a,dt,reset)
    const close=a.torso||a.shin?1:a.grip?.117:0
    const rate=reset?1:dt*min(8.42,4.6+stance.actual*1.71)
    a.folding=min(a.folding+rate,max(a.folding,strain*close))
  }else if(!touch)a.folding=max(0,(a.folding||0)-dt*2.7)
  const press=a.press=trip?max(a.folding||0,(1-carry)*work):1
  let delta=0
  // The target always starts in material coordinates. In particular no
  // point is transported with the hand after touching it on an earlier step.
  for(const s of a.slices){
    const p=s.rest,v=s.buffer.array,q=s.goal??=new Float32Array(p.length)
    // The 14 shaft rings and six lateral rings form one continuous
    // branch. Only the finer leaf-bearing sprays can flex independently.
    const root=post&&!rod&&!s.foil&&a.flare.rings>0
    if(root&&count){
      const drive=a.axisDrive??=newAxis(p,a.flare.rings*18)
      turnAxis(drive,past,dt,touch,min(.517,a.limit*.946,.53*drive.length),reset,stance,casts,body.volume,actor.feet,hill,stalkFloor)
      rotateStem(drive,p,q,p.length)
      s.fixed=p.length
      continue
    }
    const stick=s.fixed=root?18:rod?.springy&&s===a.slices.at(-1)?min(p.length,3*(15*7+7*6)):0
    for(let j=0;j<p.length;j+=3){
      let u=p[j],py=p[j+1],w=p[j+2]
      if(fall){
        swing(p,j,rod,q)
        u=q[j];py=q[j+1];w=q[j+2]
        const rise=p[j+1]-a.y
        if(axis&&touch){
          const m=s.l+j
          const d=(u-x)*nx+(w-z)*nz
          const push=max(0,axis-d)*(1-stomp)
          u+=nx*push;w+=nz*push
          py=min(py,v[m+1])
        }
        if(stomp>0){
          const soil=hill(u,w)
          let seat=min(.077,.044*abs(rise)/rod.length+.021)
          if(count&&stomp>.59){
            for(const f of body.soles){
              const boot=past[f]
              const d=(u-boot.x)**2+(w-boot.z)**2
              if(d>.343**2||boot.y>soil+.27)continue
              const weight=(1-smooth(.093,.331,sqrt(d)))*(1-smooth(.091,.263,boot.y-soil))
              seat+=weight*(.004-seat)
              a.tread=true
            }
          }
          py+=(soil+seat-py)*stomp*smooth(0,.138,abs(rise)+abs(u-a.x)+abs(w-a.z))
        }
      }
      if(rod?.springy){
        swing(p,j,rod,q)
        u=q[j];py=q[j+1];w=q[j+2]
      }
      if(bend){
        const d=(u-x)*nx+(w-z)*nz
        const h=py-y,up=max(0,py-a.y)
        const floor=clearance>0?min(clearance,up*.852):0
        const t=(u-x)*nz-(w-z)*nx
        const arc=min(.589,max(0,abs(t)-.141))*curl
        const reach=min((post?breadth:.297)-arc*.751-max(0,abs(t)-.73)*.29*curl,max(-.02,breadth-clearance)+floor)
        const give=max(0,reach-d)
        // Once the load has placed a blade below the ankle, support
        // changes to the litter. Release lateral compression in that
        // strip as a function of its actual height, not its target.
        const strip=trip&&down&&s.foil?1-smooth(.019,.204,v[s.l+j+1]-low):0
        const part=bend*(brushOnly?.44:1)*(1-0.59*strip)
        const side=min(capH*.75,arc*.34)*(t<0?1:-1)*part
        const push=min(sqrt(capH*capH-side*side),give)*part
        u+=nx*push+nz*side;w+=nz*push-nx*side
        if(!down&&!a.hung){
          const gain=bend*smooth(.018,.376,a.must)*smooth(.18,.925,h)*.401
          u+=(a.x-u)*gain;w+=(a.z-w)*gain
        }
        if(rod?.woody){
          const l=sqrt((p[j]-a.x)**2+(p[j+2]-a.z)**2)
          const rise=min(1,max(0,(py-a.y-.46)*1.27))
          if(s===a.slices[0]||j>=441)py=max(py,min(upper+.012,a.y+1.69+l*.597)*rise+.078*smooth(.33,.86,l))
        }
        if(down&&!rod?.springy)py-=min(maxDrop,up*.49)*bend*(post?.517:1)*(1-.877*carry)
        if(post&&!rod&&a.caught&&touch&&up>0&&a.y<y-.637){
          const closeness=1-smooth(0.13,0.286,sqrt((a.x-x)**2+(a.z-z)**2))
          const bendLow=(1-smooth(.34,.83,up))*closeness*0.86
          py+=min(0,y-.834-py)*bendLow
        }
        if(fold&&(down||a.hung||s===a.slices[0])){
          const hh=max(0,.392-give)*(down&&trip?1-a.folding:1)
          const hinge=p.length===594?12:p.length===357?9:6
          const length=(p[j]-p[hinge])**2+(p[j+2]-p[hinge+2])**2+(p[j+1]-p[hinge+1])**2
          let at=down?min(py,low+hh):a.hung?max(py,upper-hh):max(py,min(upper-hh,p[hinge+1]-.06+sqrt(length)))
          if(rod){
            const l=.836*sqrt((p[j]-a.x0)**2+(p[j+1]-a.y0)**2+(p[j+2]-a.z0)**2)
            at=down?max(at,a.y0-l):min(at,a.y0+l)
            if(down)at=max(a.y+.023,at-.103*smooth(.24,.713,l))
          }
          if(down&&trip){
            // Preserve a high sheet and its main vein until they are
            // physically lowered. The palm gives it local, shallow camber.
            const contact=carry*(a.grip?.073:.031)*smooth(.0,.244,give)
            const limit=py-min(max(0,py-at),.022+contact+.16*press)
            at=limit+(at-limit)*press
          }
          py+=(at-py)*bend
          const k=s.l+j,U=v[k]-x,V=v[k+2]-z,Y=v[k+1]-y
          if(Y<-.446&&U*U+V*V<.37**2&&press)
            py+=(min(py,low+max(0,sqrt(U*U+V*V)-.272))-py)*press
          if(trip&&a.load>.04&&h<-.32)py=bootLevel(actor,u,w,py,y)

        }
      }
      if(under&&s===foliage){
        const floor=bedAt(s,j,u,w)
        const lift=max(0,p[j+1]-floor)
        py=min(py,floor+max(0.03*lift,foliage.cap-floor))
      }
      q[j]=u;q[j+1]=py;q[j+2]=w
      const k=s.l+j
      if(rod?.springy&&a.moved&&touch&&j>=stick)slideCrown(actor,q,j,v,k)
      delta=max(delta,(u-v[k])**2+(py-v[k+1])**2+(w-v[k+2])**2)
    }
  }
  a.blocked=0;a.reseat=false
  if(!fall&&touch)for(const s of a.slices)if(s.barrier&&!s.fixed)a.blocked+=guideAround(s.rest,s.goal)
  if(a.blocked){
    for(let i=0;i<2;i++)if(a.hands&(1<<i))brush.block(i,a)
  }
  const cap=stance.budget*dt
  const limit=!reset&&delta>cap*cap?cap/sqrt(delta):1
  a.rate=touch&&!fall&&!rod?min(1,limit*1.12):fall||touch?limit:min(limit,1-exp(-dt*(a.H<.35?5.8:12.03)))
  if(rod){
    rod.mix=min(rod.mix,limit)
  }
  foliage.under=under
  a.underLeaf=under
  a.budget=reset?0:cap
  a.reset=reset;a.dt=dt;a.delta=delta;a.apply=serial;a.active=!!touch;a.sleep=false
  return rod?max(rod.impact,touch*(1-stomp)):touch
}
function links(s){
  if(!s.tri)s.tri=triangles(s.group,s.l/3,s.e/3)
  const p=s.rest,k=s.tri,E=[],m=new Set()
  for(let i=0;i<k.length;i+=3)for(let l=0;l<3;l++){
    const u=k[i+l],v=k[i+(l+1)%3]
    if(s.fixed&&u<s.fixed&&v<s.fixed)continue
    const key=min(u,v)*p.length+max(u,v)
    if(m.has(key))continue
    m.add(key)
    const dist=sqrt((p[u]-p[v])**2+(p[u+1]-p[v+1])**2+(p[u+2]-p[v+2])**2)
    E.push(u,v,dist+min(.011,(s.flexible||s.socket?.007:.026)*dist))
  }
  return new Float32Array(E)
}
function taut(s,p){
  return underTension(p,s.links??=links(s),.026)
}
// Resist a crease that would invert in a single substep. Project
// signed area on the previous local normal, distributing the change
// by the three area gradients. The body constraints still have priority.
function preserveArea(s,p,dt){
  const rest=s.rest,T=s.tri,o=s.l,v=s.buffer.array
  const area=s.faceArea??=new Float32Array(T.length/3)
  const speed=0.78*dt
  for(let f=0;f<T.length;f+=3){
    const i=T[f],j=T[f+1],k=T[f+2],z=f/3
    if(!area[z]){
      const ax=rest[j]-rest[i],ay=rest[j+1]-rest[i+1],az=rest[j+2]-rest[i+2]
      const bx=rest[k]-rest[i],by=rest[k+1]-rest[i+1],bz=rest[k+2]-rest[i+2]
      area[z]=sqrt((ay*bz-az*by)**2+(az*bx-ax*bz)**2+(ax*by-ay*bx)**2)
    }
    const a=area[z]*0.25
    const ux=p[j]-p[i],uy=p[j+1]-p[i+1],uz=p[j+2]-p[i+2]
    const vx=p[k]-p[i],vy=p[k+1]-p[i+1],vz=p[k+2]-p[i+2]
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,w=ux*vy-uy*vx
    
    const I=i+o,J=j+o,K=k+o
    const ax=v[J]-v[I],ay=v[J+1]-v[I+1],az=v[J+2]-v[I+2]
    const bx=v[K]-v[I],by=v[K+1]-v[I+1],bz=v[K+2]-v[I+2]
    let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
    const m=sqrt(nx*nx+ny*ny+nz*nz)
    if(m<1e-10)continue
    nx/=m;ny/=m;nz/=m
    const c=a-(x*nx+y*ny+w*nz)
    if(c<=0)continue
    const a0=vy*nz-vz*ny,a1=vz*nx-vx*nz,a2=vx*ny-vy*nx
    const b0=ny*uz-nz*uy,b1=nz*ux-nx*uz,b2=nx*uy-ny*ux
    const mass=a0*a0+a1*a1+a2*a2+b0*b0+b1*b1+b2*b2+(a0+b0)**2+(a1+b1)**2+(a2+b2)**2
    if(mass<1e-12)continue
    const u=min(0.36*c/mass,speed/sqrt(mass))
    p[j]+=a0*u;p[j+1]+=a1*u;p[j+2]+=a2*u
    p[k]+=b0*u;p[k+1]+=b1*u;p[k+2]+=b2*u
    p[i]-=(a0+b0)*u;p[i+1]-=(a1+b1)*u;p[i+2]-=(a2+b2)*u
  }
}
function project(s,p,iteration){
  relaxEdges(p,s.links??=links(s),iteration,-1)
}

function belowFoot(s,p,i,j,k,base){
  if(!s.foil||s.pass<20||base>=s.soilTop+.16)return true
  const gap=base-s.stand
  return bedAt(s,i,p[i],p[i+2])<=gap&&bedAt(s,j,p[j],p[j+2])<=gap&&bedAt(s,k,p[k],p[k+2])<=gap
}

function reachable(s,P,i,j,k,y){
  const h=s.hinge
  if(h==null||h<0||s.pass<55)return true
  const p=s.rest
  const dy=abs(P[h+1]-y)
  if(dy<.021)return true
  // The socket follows the petiole. An adjacent strip cannot reach
  // over the crown or below the foot without tearing at the hinge.
  for(let n=0;n<3;n++){
    const l=n===0?i:n===1?j:k
    const a=p[l]-p[h],b=p[l+1]-p[h+1],c=p[l+2]-p[h+2]
    if(a*a+b*b+c*c<(dy-.021)**2*.73)return false
  }
  return true
}
// Separating axis in the horizontal contact section. For a face crossing
// the axis use the closest exit, including contacts between sample rows.
function fan(actor,P,i,j,k,X,Z,R,base,limit,s){
  const {stance}=actor
  const u=P[i]-X,v=P[i+2]-Z,w=P[j]-X,z=P[j+2]-Z,x=P[k]-X,y=P[k+2]-Z
  const gap=max(min(u,w,x),-max(u,w,x),0),a=max(min(v,z,y),-max(v,z,y),0)
  if(gap*gap+a*a>=R*R)return false
  let d=-1e9,nx=1,nz=0
  for(let n=0;n<3;n++){
    const A=n===0?u:n===1?w:x,B=n===0?v:n===1?z:y
    const ex=(n===0?w:n===1?x:u)-A,ez=(n===0?z:n===1?y:v)-B
    const Q=ex*ex+ez*ez
    const t=Q<1e-12?0:min(1,max(0,-(A*ex+B*ez)/Q))
    let xx=A+t*ex,zz=B+t*ez
    const det=xx*xx+zz*zz
    if(det>1e-12){
      const f=1/sqrt(det);xx*=f;zz*=f
      const ax=u*xx+v*zz,bx=w*xx+z*zz,cx=x*xx+y*zz
      const lo=min(ax,bx,cx),hi=-max(ax,bx,cx)
      if(lo>=R||hi>=R)return false
      if(lo>d){d=lo;nx=xx;nz=zz}
      if(hi>d){d=hi;nx=-xx;nz=-zz}
    }
  }
  if(d< -1.1){nx=1;nz=0}
  if(s.crownExit&&max(P[i+1],P[j+1],P[k+1])>limit-.02&&min(P[i+1],P[j+1],P[k+1])>limit-.39){
    const c=0.68,f=1/(1+c*c),k0=limit-.055+c*(R-.009)
    let moved=false
    for(let n=0;n<3;n++){
      const m=n===0?i:n===1?j:k
      const d=k0-P[m+1]-c*((P[m]-X)*nx+(P[m+2]-Z)*nz)
      if(d<.00005)continue
      const dy=min(.036,d*f*0.7),dx=c*dy*1
      P[m]+=nx*dx;P[m+2]+=nz*dx;P[m+1]+=dy
      moved=true
    }
    return moved
  }
  if((!s.initial||max(s.initial[i+1],s.initial[j+1],s.initial[k+1])<base+stance.perFrame-.004)&&max(P[i+1],P[j+1],P[k+1])<base+.242&&max(P[i+1],P[j+1],P[k+1])-base<R+.05-d&&belowFoot(s,P,i,j,k,base)){P[i+1]=min(P[i+1],base-.005);P[j+1]=min(P[j+1],base-.005);P[k+1]=min(P[k+1],base-.005);return true}
  if(min(P[i+1],P[j+1],P[k+1])>limit-.263&&limit-min(P[i+1],P[j+1],P[k+1])<R+.057-d&&reachable(s,P,i,j,k,limit+.005)){P[i+1]=max(P[i+1],limit+.005);P[j+1]=max(P[j+1],limit+.005);P[k+1]=max(P[k+1],limit+.005);return true}
  // Don't select an invisible horizontal exit for a trapped strip.
  // Let the petiole settle before testing the reachable arc. Grounded
  // material uses the short foot projection above.
  if(s.corridor&&!s.over&&(s.jammed?s.pass>=9:s.pass>=55&&d<R-.014)){
    const top=max(P[i+1],P[j+1],P[k+1])-base
    if((s.jammed||top>.16)&&top<1.12){
      const p=s.rest
      const u=(p[i]-X)*nx+(p[i+2]-Z)*nz,v=(p[j]-X)*nx+(p[j+2]-Z)*nz,w=(p[k]-X)*nx+(p[k+2]-Z)*nz
      if(min(u,v,w)<R-s.corridor+.005&&reachable(s,P,i,j,k,base-.005)&&belowFoot(s,P,i,j,k,base)){
        for(let l=0;l<3;l++){
          const n=(l===0?i:l===1?j:k)+1
          P[n]=min(P[n],max(base-.005,P[n]-.25))
        }
        return true
      }
    }
  }
  if(s.hinge>=0&&s.corridor&&max(P[i+1],P[j+1],P[k+1])>base+1.12){
    const p=s.rest,r=R-s.corridor
    const ai=p[i]-X,bi=p[i+2]-Z,aj=p[j]-X,bj=p[j+2]-Z,ak=p[k]-X,bk=p[k+2]-Z
    const rest=min(ai*nx+bi*nz,aj*nx+bj*nz,ak*nx+bk*nz)
    if(rest<r+.005&&s.over&&s.pass>=0&&min(P[i+1],P[j+1],P[k+1])>limit-0.42&&reachable(s,P,i,j,k,limit+.005)){
      for(let l=0;l<3;l++){
        const n=(l===0?i:l===1?j:k)+1
        P[n]=max(P[n],min(limit+.005,P[n]+0.07))
      }
      return true
    }
    if(rest<r+0.005&&min(ai*s.nx+bi*s.nz,aj*s.nx+bj*s.nz,ak*s.nx+bk*s.nz)>r){
      nx=s.nx;nz=s.nz
    }
  }
  let largest=0
  for(let n=0;n<3;n++){
    const j0=n===0?i:n===1?j:k
    const shift=min(.055,R+.004-(P[j0]-X)*nx-(P[j0+2]-Z)*nz)
    if(shift<=0)continue
    largest=max(largest,shift)
    P[j0]+=nx*shift;P[j0+2]+=nz*shift
  }
  return largest>.00005
}

// Eliminate separation errors at an interior barycentric point as well as
// at the corners. The contact is frictionless: the normal is recomputed on
// every iteration; no material point is attached to a moving limb.
function face(P,i,j,k,X,Y,Z,R,L,v,sole=false,axis=null,limit=.061){
  const ax=P[i]-X,ay=P[i+1]-Y,az=P[i+2]-Z
  const dx=P[j]-X,dy=P[j+1]-Y,dz=P[j+2]-Z
  const fx=P[k]-X,fy=P[k+1]-Y,fz=P[k+2]-Z
  const x=max(min(ax,dx,fx),-max(ax,dx,fx),0)
  const y=max(min(ay,dy,fy),-max(ay,dy,fy),0)
  const z=max(min(az,dz,fz),-max(az,dz,fz),0)
  if(x*x+y*y+z*z>=R*R)return 0
  const u=dx-ax,t=dy-ay,w=dz-az
  const r=fx-ax,s=fy-ay,o=fz-az
  const uu=u*u+t*t+w*w,rr=r*r+s*s+o*o,ur=u*r+t*s+w*o
  const a=-u*ax-t*ay-w*az,b=-r*ax-s*ay-o*az
  const det=uu*rr-ur*ur
  let V=det<1e-18?-1:(rr*a-ur*b)/det
  let W=det<1e-18?-1:(uu*b-ur*a)/det
  let depth=0
  if(V<0||W<0||V+W>1){
    const U0=min(1,max(0,a/max(1e-17,uu)))
    const U1=min(1,max(0,b/max(1e-17,rr)))
    const U2=min(1,max(0,(b-a+uu-ur)/max(1e-17,uu+rr-2*ur)))
    const d0=(ax+U0*u)**2+(ay+U0*t)**2+(az+U0*w)**2
    const d1=(ax+U1*r)**2+(ay+U1*s)**2+(az+U1*o)**2
    const d2=(dx+U2*(r-u))**2+(dy+U2*(s-t))**2+(dz+U2*(o-w))**2
    if(min(d0,d1,d2)>=R*R)return 0
    if(d2<min(d0,d1)){V=1-U2;W=U2}
    else if(d1<d0){V=0;W=U1}
    else {V=U0;W=0}
  }
  const U=1-V-W
  let X0=ax+V*u+W*r,Y0=ay+V*t+W*s,Z0=az+V*w+W*o
  let D=X0*X0+Y0*Y0+Z0*Z0
  if(D>=R*R)return 0
  let d=sqrt(max(1e-18,D))
  if(axis){
    // Use the previous material point relative to the moving axis.
    // Preserve the entering side even when one pad has already
    // crossed the plane through the adjoining knuckle.
    const u=U*v[L+i]+V*v[L+j]+W*v[L+k]-axis.x
    const l=U*v[L+i+1]+V*v[L+j+1]+W*v[L+k+1]-axis.y
    const m=U*v[L+i+2]+V*v[L+j+2]+W*v[L+k+2]-axis.z
    const t=max(0,min(1,(u*axis.dx+l*axis.dy+m*axis.dz)*axis.inv))
    const a=u-t*axis.dx,b=l-t*axis.dy,c=m-t*axis.dz
    const prev=sqrt(a*a+b*b+c*c)
    if(prev>1e-8&&(a*X0+b*Y0+c*Z0)<.24*d*prev){
      d=(a*X0+b*Y0+c*Z0)/prev
      X0=a/prev;Y0=b/prev;Z0=c/prev
    }else{X0/=d;Y0/=d;Z0/=d}
  }else if(D<.38*R*R&&L>=0){
    const a=U*v[L+i]+V*v[L+j]+W*v[L+k]-X
    const b=U*v[L+i+1]+V*v[L+j+1]+W*v[L+k+1]-Y
    const c=U*v[L+i+2]+V*v[L+j+2]+W*v[L+k+2]-Z
    const l=a*a+b*b+c*c
    if(l>D&&a*X0+b*Y0+c*Z0<.19*l){
      const f=1/sqrt(l)
      d=(a*X0+b*Y0+c*Z0)*f
      X0=a*f;Y0=b*f;Z0=c*f
    }else{X0/=d;Y0/=d;Z0/=d}
  }else{X0/=d;Y0/=d;Z0/=d}
  if(sole&&((ay+dy+fy)/3)<.016){
    const y=ay+V*t+W*s
    if(y<-.052)return 0
    // Press into the litter along the sole normal instead of dragging
    // a low face across a toe when the other foot has already landed.
    X0=Z0=0;Y0=-1
    d=R-.054-y
  }
  const move=min(limit,(R-d+.0004)*1.023/(U*U+V*V+W*W))
  X0*=move;Y0*=move;Z0*=move
  P[i]+=X0*U;P[i+1]+=Y0*U;P[i+2]+=Z0*U
  P[j]+=X0*V;P[j+1]+=Y0*V;P[j+2]+=Z0*V
  P[k]+=X0*W;P[k+1]+=Y0*W;P[k+2]+=Z0*W
  return R-d
}
// Fine contacts at actual joint positions. Reuse an active list so a
// hand above a mat of ferns costs no sphere tests on the ground.
function around(actor,q,armOnly){
  const {past,body}=actor
  let x0=1e6,x1=-1e6,y0=1e6,y1=-1e6,z0=1e6,z1=-1e6,n=0
  for(let i=0;i<q.length;i+=3){
    x0=min(x0,q[i]);x1=max(x1,q[i]);y0=min(y0,q[i+1]);y1=max(y1,q[i+1]);z0=min(z0,q[i+2]);z1=max(z1,q[i+2])
  }
  let regions=0
  for(const g of body.groups){
    if(armOnly&&g.start<body.arm)continue
    if(g.right<x0||g.left>x1||g.high<y0||g.low>y1||g.far<z0||g.near>z1)continue
    for(let i=g.start;i<g.end;i++){
      const c=past[i]
      if(c.x+c.r<x0||c.x-c.r>x1||c.y+c.r<y0||c.y-c.r>y1||c.z+c.r<z0||c.z-c.r>z1)continue
      body.nearby[n++]=c
    }
    if(!n||regions&&body.selected[regions-1].to===n)continue
    const a=body.selected[regions]??={}
    a.from=regions?body.selected[regions-1].to:0
    a.to=n;a.box=g
    ++regions
  }
  return regions
}
function limbContacts(actor,s,q,late=false,armOnly=false){
  const n=around(actor,q,armOnly)
  if(!n)return 0
  const t=s.tri,{nearby:closest,selected}=actor.body
  // Several pads can touch the same material point. Their summed
  // correction belongs to one hand. It must not depend on mesh density.
  if(late&&(!actor.relax||actor.relax.length<q.length))actor.relax=new Float32Array(q.length)
  const snapshot=late?actor.relax:null
  if(snapshot)snapshot.set(q)
  let large=0
  for(let l=0;l<t.length;l+=3){
    const i=t[l],j=t[l+1],k=t[l+2]
    if(s.fixed&&i<s.fixed)continue
    const lo=min(q[i+1],q[j+1],q[k+1]),hi=max(q[i+1],q[j+1],q[k+1])
    const x0=min(q[i],q[j],q[k]),x1=max(q[i],q[j],q[k])
    const z0=min(q[i+2],q[j+2],q[k+2]),z1=max(q[i+2],q[j+2],q[k+2])
    for(let m=0;m<n;m++){
      const {from,to,box}=selected[m]
      if(to-from>2&&(box.high<lo||box.low>hi||box.right<x0||box.left>x1||box.far<z0||box.near>z1))continue
      let trap=0
      for(let b=from;b<to;b++){
        const c=closest[b],r=c.r
        if(c.y+r<lo||c.y-r>hi||c.x+r<x0||c.x-r>x1||c.z+r<z0||c.z-r>z1)continue
        const sole=c.part==='foot',arm=c.region>=0&&!sole
        const axis=c.region===0||c.region===1?actor.body.arms[c.side]:null
        const radius=c.part==='crown'||c.part==='pouch'?r
          :sole?r*(late?.86:1):arm?r-.0008
          :r*(c.part==='upper'?(late?.926:.992):late?.701:.89)
        const d=face(q,i,j,k,c.x,c.y,c.z,radius,s.l,s.buffer.array,sole,axis,late&&armOnly?.008:.061)
        // Give normal pressure the first few passes. A branch with
        // free space, a tread or a passing graze needs no tangent.
        if(s.foil&&s.jammed&&s.pass>=4&&(arm?d>.002:d>.006&&(c.part==='shin'||c.part==='thigh'))){
          const torso=arm?.305:c.part==='shin'?.176:.223
          skirtLimb(q,i,j,k,c.x,c.y,c.z,arm?radius:r*.94,actor.stance.x,actor.stance.z,torso)
        }
        large=max(large,d);trap=max(trap,d)
      }
      if(box.start>=actor.body.arm&&trap>(closest[from].region===2?.003:.0024))
        limbPlane(q,i,j,k,actor.past,box.start,box.end,late?.014:.027)
    }
  }
  if(large&&snapshot){
    const limit=armOnly?.008:0.014
    for(let j=0;j<q.length;j+=3){
      const x=q[j]-snapshot[j],y=q[j+1]-snapshot[j+1],z=q[j+2]-snapshot[j+2]
      const d=x*x+y*y+z*z
      if(d<=limit*limit)continue
      const w=limit/sqrt(d)
      q[j]=snapshot[j]+w*x;q[j+1]=snapshot[j+1]+w*y;q[j+2]=snapshot[j+2]+w*z
    }
  }
  return large
}
function protect(actor,a,s,q){
  const {stance}=actor
  const {x,y,z,rx,rz}=stance
  const t=s.tri??=triangles(s.group,s.l/3,s.e/3)
  let hit=0
  const y0=y-.78,y1=y+.912
  const pad=a.flare?.shoot?.woody?.011:a.flare?.shoot?0:.010
  for(let l=0;l<t.length;l+=3){
    const i=t[l],j=t[l+1],k=t[l+2]
    if(s.fixed&&i<s.fixed)continue
    const lo=min(q[i+1],q[j+1],q[k+1]),hi=max(q[i+1],q[j+1],q[k+1])
    if(hi<=y0||lo>=y1)continue
    if(min(q[i],q[j],q[k])>x+.336||max(q[i],q[j],q[k])<x-.336||
      min(q[i+2],q[j+2],q[k+2])>z+.336||max(q[i+2],q[j+2],q[k+2])<z-.336)continue
    if(s.over&&lo>y+.453&&s.hinge>=0&&a.flare?.stem?.axisDrive?.force>.01){
      // A face spanning the base of the neck must not change its
      // separation radius by 116 mm when one corner crosses a ring.
      const k0=smooth(.453,.596,lo-y)
      const reach=.279-.116*k0
      const centre=.027+.013*k0
      if(fan(actor,q,i,j,k,x+rz*centre,z-rx*centre,reach+pad,y0,y1,s))hit++
    }else if(hi<y-.219){
      if(fan(actor,q,i,j,k,x,z,.157+pad,y0,y1,s))hit++
    }else if(lo>y+.583){
      if(fan(actor,q,i,j,k,x+rz*.04,z-rx*.04,.163+pad,y0,y1,s))hit++
    }else if(hi<y+.136){
      if(fan(actor,q,i,j,k,x,z,.213+pad,y0,y1,s))hit++
    }else if(fan(actor,q,i,j,k,x+rz*.027,z-rx*.027,.279+pad,y0,y1,s))hit++
  }
  return hit
}

// Treat the rings as rigid bodies. Keep the centreline endpoints at the
// stem socket and lamina. The adjacent rib can yield when the stalk is taut.
const centreWind=new Vector3()
function movingRing(s,offset,eye,target,index,share){
  const g=s.group.attributes
  const p=s.buffer.array
  if(!eye?.wind||!g.flex||!g.flex.array[offset/3]){
    for(let d=0;d<3;d++)target[index+d]+=ring(p,offset,d)*share
    return
  }
  for(let i=0;i<5;i++){
    windPoint(g,offset/3+i,centreWind,eye)
    target[index]+=centreWind.x*.2*share
    target[index+1]+=centreWind.y*.2*share
    target[index+2]+=centreWind.z*.2*share
  }
}
function stemJoint(a,s,air,u){
  u[0]=u[1]=u[2]=0
  movingRing(s,a.pin,air,u,0,1-a.t)
  movingRing(s,a.pin+18,air,u,0,a.t)
}
function prepare(a,s,b,air){
  const v=s.buffer.array,i=a.pin,t=a.t
  const p=s.rest,k=s.goal,n=p.length/18
  const base=b.rest.length===594?12:b.rest.length===357?9:6
  const u=s.rings??=new Float64Array(n*16)
  const tip=(n-1)*16
  for(let j=0;j<n;j++){
    const o=j*16,l=j*18
    for(let d=0;d<3;d++){
      u[o+d]=ring(k,l,d)
      u[o+d+3]=ring(p,l,d)
      u[o+d+6]=ring(s.initial??v,s.initial?l:l+s.l,d)
    }
    const dx=p[l]-u[o+3],dy=p[l+1]-u[o+4],dz=p[l+2]-u[o+5]
    u[o+9]=sqrt(dx*dx+dy*dy+dz*dz)
    if(j){
      const U=u[o+3]-u[o-13],V=u[o+4]-u[o-12],W=u[o+5]-u[o-11]
      u[o+10]=sqrt(U*U+V*V+W*W)*1.012
    }
  }
  for(let d=0;d<3;d++){
    u[tip+d]=b.goal[base+d]
  }
  stemJoint(a,s,air,u)
  s.tip=tip;s.base=base
  let chord=0
  for(let i=16;i<=tip;i+=16)chord+=u[i+10]
  s.maxChord=chord*.993
  // A low petiole cannot sweep an arc under the litter. Start feeding
  // excess length back to the plate while there is still room to turn.
  const floor=1-smooth(.62,1.18,b.ymin-a.y)
  const near=max(floor,a.flare?.stem?.axisDrive?.fall||0)
  s.room=s.socket?.004:.065+near*(min(.065,.017*s.maxChord)-.065)
}
// A petiole pinched between two limbs needs room to escape. Keep
// pressure at the shoe even in late passes. Let the softer volumes
// recede incrementally, or the end of the blade can snap across the leg.
function ribClearance(c,it,radius){
  if(c.part==='foot')return c.r+radius+.003
  if(c.part==='crown'||c.part==='pouch')return c.r+radius
  if(c.part==='thigh'||c.part==='shin')return c.r*(it<34?1:.931)+radius
  return c.r*(it<11?.95:it<40?.86:.723)+radius
}
function rib(actor,s,b,it,pm){
  const {stance,past,body,count}=actor
  const r=s.rings,end=s.tip
  const {x,y,z}=stance
  for(let k=0;k<3;k++)r[end+k]=b.goal[s.base+k]
  for(let i=16;i<=end;i+=16){
    const j=it&1?i:end+16-i
    const u=r[j]-r[j-16],v=r[j+1]-r[j-15],w=r[j+2]-r[j-14]
    const len=u*u+v*v+w*w,C=r[j+10]
    if(len>C*C){
      const f=1-C/sqrt(len)
      const right=j===16?1.03:j===end?.423:.64,left=j===16?0:j===end?.772:.64
      r[j]-=f*right*u;r[j+1]-=f*right*v;r[j+2]-=f*right*w
      if(left){r[j-16]+=f*left*u;r[j-15]+=f*left*v;r[j-14]+=f*left*w}
    }
  }
  for(let i=16;i<=end;i+=16){
    // Remove slack kinks under tension by distributing curvature
    // between adjacent stations before the contacts are projected.
    if(s.socket&&i<end&&!(it%2)){
      const L=r[i+10],R=r[i+26],p=L/(L+R||1)
      for(let k=i;k<i+3;k++)r[k]+=.18*(r[k-16]*(1-p)+r[k+16]*p-r[k])
    }
    const d=i-16,dx=r[i]-r[d],dy=r[i+1]-r[d+1],dz=r[i+2]-r[d+2]
    const A=r[d]-x,B=r[d+2]-z
    let at=max(.05,min(.95,-(A*dx+B*dz)/(dx*dx+dz*dz+1e-10)))
    for(let k=0;k<5;k++,at=.25*k){
      const h=r[d+1]+at*dy-y
      if(h<-.778||h>.895)continue
      const u=A+dx*at,w=B+dz*at,D=u*u+w*w
      let R=(h<-.245?.171:h<.114?.224:h<.6?.291:.211)+r[d+9]
      if(s.socket&&i<=48){
        const base=sqrt((r[0]-x)**2+(r[2]-z)**2)
        R=min(R,base+.29*min(.31,(i/16-1+at)*r[i+10]))
      }
      if(D>=R*R)continue
      const c=1-at,zeta=(i===end?.27:1),weight=(d?c*c:0)+at*at*zeta
      if(weight<.019)continue
      const L=sqrt(D+1e-14)
      const p=min(.077,R-L)/weight
      if(h<-.536&&h+.793<R-L+.048&&max(r[d+7],r[i+7])<y-.778+pm){
        if(d)r[d+1]-=p*c;r[i+1]-=p*at*zeta
      }else if(h>.655&&.91-h<R-L+.05&&min(r[d+7],r[i+7])>y+.91-pm){
        if(d)r[d+1]+=p*c;r[i+1]+=p*at*zeta
      }else{
        const f=p/L
        if(d){ r[d]+=c*f*u;r[d+2]+=c*f*w }
        r[i]+=at*f*zeta*u;r[i+2]+=at*f*zeta*w
      }
    }
  }
  // A thin petiole may cross a wrist or a boot between adjacent rings.
  // Project the nearest point of each segment subject to a fixed base
  // and a less mobile leaf socket. The next length pass absorbs the load.
  if(count)for(let j=16;j<=end;j+=16){
    const l=j-16,X=r[l],Y=r[l+1],Z=r[l+2]
    const dx=r[j]-X,dy=r[j+1]-Y,dz=r[j+2]-Z
    const radius=max(r[l+9],r[j+9]),len=dx*dx+dy*dy+dz*dz+1e-10
    for(let n=body.centre;n<body.size;n++){
      if(n===body.volume)n=body.arm
      if(n===body.size)break
      if(n>=body.arm){
        const g=body.arms[n<body.arms[0].end?0:1]
        if(n===g.start&&(min(X,X+dx)>g.right+radius||max(X,X+dx)<g.left-radius||
           min(Y,Y+dy)>g.high+radius||max(Y,Y+dy)<g.low-radius||
           min(Z,Z+dz)>g.far+radius||max(Z,Z+dz)<g.near-radius)){
          n=g.end-1;continue
        }
      }
      const c=past[n],R=ribClearance(c,it,radius)
      const x=X-c.x,y=Y-c.y,z=Z-c.z
      if(abs(x)>abs(dx)+R||abs(y)>abs(dy)+R||abs(z)>abs(dz)+R)continue
      const t=min(1,max(0,-(x*dx+y*dy+z*dz)/len)),s=1-t
      const u=x+t*dx,v=y+t*dy,w=z+t*dz,L=u*u+v*v+w*w
      if(L>=R*R)continue
      const d=sqrt(max(1e-14,L)),mass=j===end?.48:1
      const area=max(.2,(l?s*s:0)+t*t*mass)
      let ex=u/d,ez=w/d,ey=v/d
      const gx=X+dx*t-stance.x,gz=Z+dz*t-stance.z,gh=Y+dy*t-stance.y
      const r2=gx*gx+gz*gz, inward=gx*ex+gz*ez
      const torso=(gh<-.245?.171:gh<.114?.224:gh<.6?.291:.211)+radius
      // The shortest separation from the arm can point into the body.
      // Continue around the rib cage on the same side of the pinch.
      if(inward<-.025&&gh>-.776&&gh<.895&&r2<(torso+.067)**2){
        const along=ex*gz-ez*gx
        const norm=1/sqrt(r2+1e-11)
        const sign=abs(along)>.016?Math.sign(along):Math.sign((r[l+6]-stance.x)*gz-(r[l+8]-stance.z)*gx)||1
        const blend=min(1,-inward*norm*1.52)
        ex+=(sign*gz*norm-ex)*blend;ez+=(-sign*gx*norm-ez)*blend
        ey*=1-.736*blend
      }
      const g=min(.052,(R-d+.0006)/area)
      if(l){r[l]+=ex*s*g;r[l+1]+=ey*s*g;r[l+2]+=ez*s*g}
      r[j]+=ex*t*mass*g;r[j+1]+=ey*t*mass*g;r[j+2]+=ez*t*mass*g
    }
  }
  let error=0,path=0
  for(let j=16;j<=end;j+=16){
     const u=r[j]-r[j+3],w=r[j+2]-r[j+5],L=u*u+w*w
     if(L>s.limit*s.limit){
       const d=1-s.limit/sqrt(L)
       r[j]-=u*d;r[j+2]-=w*d
     }
     if(pm){
       const x=r[j]-r[j+6],y=r[j+1]-r[j+7],z=r[j+2]-r[j+8],D=x*x+y*y+z*z
       if(D>pm*pm){
         const f=1-pm/sqrt(D)
         r[j]-=f*x;r[j+1]-=f*y;r[j+2]-=f*z
       }
     }
     const dx=r[j]-r[j-16],dy=r[j+1]-r[j-15],dz=r[j+2]-r[j-14]
     const span=sqrt(dx*dx+dy*dy+dz*dz)
     path+=span
     error=max(error,span-r[j+10])
  }
  // A soft stalk may curve around the body. The end-to-end chord
  // alone misses tension in the bent sections. Feed excess arclength
  // back along the terminal tangent while a woody socket stays axial.
  const slack=s.room
  if(s.socket||path>s.maxChord+slack){
    const from=s.socket?0:end-16
    const dx=r[end]-r[from],dy=r[end+1]-r[from+1],dz=r[end+2]-r[from+2]
    const len=sqrt(dx*dx+dy*dy+dz*dz)
    const extra=s.socket?max(len-s.maxChord,.24*(path-s.maxChord-slack)):path-s.maxChord-slack
    const amount=s.socket?.348*extra:min(.012,.35*extra)
    if(amount>0&&len>1e-8){
      const f=amount/len
      r[end]-=dx*f;r[end+1]-=dy*f;r[end+2]-=dz*f
      const base=s.base,g=b.goal,p=b.rest
      for(let j=0;j<p.length;j+=3){
        if(j===base)continue
        const u=p[j]-p[base],v=p[j+1]-p[base+1],w=p[j+2]-p[base+2]
        const d=max(0,1-(s.socket?1.42:1.02)*sqrt(u*u+v*v+w*w))
        if(d>0){
          const c=f*d
          g[j]-=c*dx;g[j+1]-=c*dy;g[j+2]-=c*dz
        }
      }
      error=max(error,extra)
    }
  }
  for(let j=0;j<3;j++)b.goal[s.base+j]=r[end+j]
  return error
}


// Redistribute arclength along a taut outside bend. Resampling keeps the
// measured socket and the lamina joint fixed. A chord between adjacent
// stations cannot be longer than the interval it replaces.
function balance(s,b,pm){
  const r=s.rings,E=s.tip
  for(let f=0;f<3;f++)r[E+f]=b.goal[s.base+f]
  let length=0,rest=0,error=0
  for(let j=16;j<=E;j+=16){
    const u=r[j]-r[j-16],v=r[j+1]-r[j-15],w=r[j+2]-r[j-14]
    const len=sqrt(u*u+v*v+w*w)
    r[j+11]=length+=len
    r[j+12]=rest+=r[j+10]
    error=max(error,len-r[j+10])
  }
  if(error<(s.socket?.001:s.room<.063?.004:.012))return
  let next=16
  const factor=length/rest
  for(let j=16;j<E;j+=16){
    const offset=r[j+12]*factor
    while(next<E&&r[next+11]<offset)next+=16
    const t=min(1,max(0,(offset-r[next-5])/max(1e-10,r[next+11]-r[next-5])))
    let d=1
    for(let k=0;k<3;k++)r[j+13+k]=r[next-16+k]*(1-t)+r[next+k]*t-r[j+k]
    const u=r[j+13],v=r[j+14],w=r[j+15]
    d=min(d,clipArc(r[j]-r[j+3],0,r[j+2]-r[j+5],u,0,w,s.limit))
    if(pm)d=min(d,clipArc(r[j]-r[j+6],r[j+1]-r[j+7],r[j+2]-r[j+8],u,v,w,pm))
    for(let f=0;f<3;f++)r[j+13+f]*=d
  }
  for(let j=16;j<E;j+=16)for(let f=0;f<3;f++)r[j+f]+=r[j+13+f]
}

function weld(s,b,limit,pm){
  balance(s,b,pm)
  const r=s.rings,p=s.rest,q=s.goal
  orientRings(s,b)
  // Tube cross-sections ovalise at tight bends. Both coupling rings
  // have five sides and a duplicated first vertex. Their means remain
  // exact while the outside of a crease softens.
  const e=s.links??=links(s)
  for(let it=0;it<(s.socket?12:8);it++){
    let tense=0
    for(let i=0;i<e.length;i+=3){
      const x=e[i],y=e[i+1],C=e[i+2]+(s.socket?min(.002,e[i+2]*.005):min(.005,e[i+2]*.014))
      const u=q[x]-q[y],v=q[x+1]-q[y+1],w=q[x+2]-q[y+2],D=u*u+v*v+w*w
      if(D<=C*C)continue
      const d=sqrt(D),g=.566*(1-C/d)
      q[x]-=g*u;q[x+1]-=g*v;q[x+2]-=g*w
      q[y]+=g*u;q[y+1]+=g*v;q[y+2]+=g*w
      tense=max(tense,d-C)
    }
    if(!tense)break
    for(let j=0,l=0;j<=s.tip;j+=16,l+=18){
      for(let f=0;f<3;f++){
        q[l+f]=q[l+15+f]=(q[l+f]+q[l+15+f])*.5
        const d=(j===s.tip?b.goal[s.base+f]:r[j+f])-ring(q,l,f)
        for(let v=l+f;v<l+18;v+=3)q[v]+=d
      }
      let blend=1
      for(let v=l;v<l+15;v+=3){
        const x=q[v]-p[v],y=q[v+1]-p[v+1],z=q[v+2]-p[v+2]
        if(x*x+z*z>limit*limit){
          const U=r[j]-r[j+3],V=r[j+2]-r[j+5]
          blend=min(blend,clipArc(U,0,V,x-U,0,z-V,limit))
        }
        if(!pm)continue
        const X=q[v]-s.initial[v],Y=q[v+1]-s.initial[v+1],Z=q[v+2]-s.initial[v+2]
        if(X*X+Y*Y+Z*Z>pm*pm){
          const U=r[j]-r[j+6],V=r[j+1]-r[j+7],W=r[j+2]-r[j+8]
          blend=min(blend,clipArc(U,V,W,X-U,Y-V,Z-W,pm))
        }
      }
      if(blend<1)for(let f=0;f<3;f++)for(let v=l+f;v<l+18;v+=3){
        const neutral=pm?s.initial[v]+(r[j+f]-r[j+6+f]):p[v]+r[j+f]-r[j+3+f]
        q[v]=neutral+(q[v]-neutral)*blend
      }
    }
    if(tense<.001)break
  }
}
function clipArc(x,y,z,u,v,w,limit){
   const b=x*u+y*v+z*w,d=limit*limit-x*x-y*y-z*z,n=u*u+v*v+w*w
   return max(0,(sqrt(max(0,b*b+n*d))-b)/max(1e-14,n))
}
// A pressure mark is carried in material coordinates. Only the socket
// may be below the soil. Every exposed station rides its local triangle,
// even on a steep shoulder where the player's hip is much lower.
function bedAt(s,j,x,z){
  const k=j/3
  let support=s.gap
  if(!support){
    const p=s.rest
    support=s.gap=new Float32Array(p.length/3)
    for(let n=0;n<p.length;n+=3){
      const h=p[n+1]-hill(p[n],p[n+2])
      support[n/3]=min(0,h-.0013)
    }
  }
  return hill(x,z)+support[k]+.0013
}

function seatBlade(s,q,repose=false,turn=0){
  if(!s.foil&&!s.pins)return
  const p=s.rest,buffer=s.group?.attributes.flex,offset=s.l/3
  let touched=0
  for(let j=0;j<q.length;j+=3){
    const y=q[j+1]
    if(y>s.soilTop+.16&&!s.calm)continue
    const x=q[j],z=q[j+2]
    let base=bedAt(s,j,x,z)
    // The lip can be between two stations. Include half a contact cell
    // either side of a blade only while it is actually nearing the floor.
    if(turn&&y-base<rootStep+.082){
      let support=max(lowTread(x,z,base),base+0.013)
      if(s.initial)support=min(support,s.initial[j+1]+turn*0.76)
      base=max(base,support)
    }
    const gap=y-base
    if(gap<.019){
      // Soft stop; a loaded blade is nearly flush, and a free hem
      // keeps the tiny rolling radius of the midrib.
      const float=min(s.under?min(s.stand,0.0025):s.stand,max(0,p[j+1]-base)*.977)*(1-.94*(s.press?.[j/3]||0))
      const d=max(0,float-gap)
      if(d>0){q[j+1]+=d;touched=max(touched,d)}
    }
    if(repose&&buffer&&(gap<.138||s.calm)){
      const freq=s.calm??=buffer.array.slice(offset,s.e/3)
      const l=j/3,h=offset+l,gain=smooth(.008,.137,gap)
      buffer.array[h]=freq[l]*gain
    }
  }
  if(repose&&s.calm)mark({buffer,l:offset,e:s.e/3})
  return touched
}

function forecast(actor,a){
  const {stance,count}=actor
  const rod=a.flare?.shoot
  const mix=rod?.bow?(a.pin<0?1:min(a.rate,rod.mix)):a.rate
  const loose=count&&!rod&&a.slices[0].foil&&!a.reset
  const quiet=loose&&a.active?1-0.82*(1-smooth(.03,.78,stance.actual)):1
  const settle=1-exp(-a.dt*quiet*min(22,9+4.4*stance.actual))
  const h=rod?.bow&&a.pin>=0&&a.active?max(.39,mix):rod?.bow?mix:a.active?loose?settle:.68:mix
  const drop=loose?min(max(h,a.active?a.folding*.294*quiet:0),a.active?.31:1-exp(-a.dt*6.79)):a.active&&!rod?1:mix
  const spread=loose&&!a.active?min(h,1-exp(-a.dt*6.49)):h
  // The blade first follows its midrib. Release is opposed by the
  // drag of the air and neighbouring leaves. The skin solver below
  // still overrides this free velocity at a real impact.
  // As a trapped blade reaches the lateral stop, it must clear the
  // next ankle before the shin crosses its swept arc.
  const lower=a.active&&a.shin&&a.torso&&!a.over?a.folding:0
  const sink=loose?a.dt*(a.active?(2.18+min(3.47,stance.actual*1.55)+1.4*lower):1.81):10
  const rise=loose?a.dt*(a.over&&a.active?4.37:2.05):10
  if(actor.air)for(const s of a.slices)takeBlade(s,actor.air,serial,actor.lastAir,mark)
  // The tip of a low spray has a much shorter lever than a canopy
  // blade. Limit sudden reversals at the edge of a walking shoe.
  const lever=rod?.bow ? .913 : a.slices[0].pins ? .493 : 1
  const pm=a.budget?stance.perFrame*lever:0
  // Determine bark contacts on the free arc and use the same planes
  // when constraining the final pose. No feedback from the last solve.
  if(rod?.bow&&a.slices[0].foil){
    a.bearing=crown(a.slices[0],pm,rod)
    if(a.bearing)for(const s of a.slices){
      if(s.foil||rod.woody)seatTurn(s.goal,a.bearing,s.foil?0:3*(15*7+7*6))
    }
  }
  if(pm&&a.cycle!==stance.cycle){
    for(const s of a.slices){
      const o=s.initial??=new Float32Array(s.rest.length)
      o.set(s.buffer.array.subarray(s.l,s.e))
    }
    a.cycle=stance.cycle
  }
  for(const s of a.slices){
    const v=s.buffer.array,q=s.goal,p=s.rest
    if(a.axisDrive)rotateStem(a.axisDrive,s.air?.physical?s.air.position:p,q,s.fixed)
    for(let j=s.fixed||0,k=s.l+j;j<q.length;j+=3,k+=3){
      // Reduce slip on the soil under sustained pressure. Keep a free
      // return when contact clears and let the skeleton resolve penetration.
      let drift=1
      if(loose&&a.active&&s.foil&&v[k+1]<s.soilTop+.16){
        const pressure=smooth(.04,.79,a.press)
        const slip=smooth(.017,0.243,v[k+1]-bedAt(s,j,v[k],v[k+2]))
        drift-=0.962*pressure*(1-slip)
      }
      q[j]=v[k]+(q[j]-v[k])*spread*drift
      const lift=(q[j+1]-v[k+1])*(a.underLeaf&&q[j+1]<v[k+1]?min(1,a.dt*30*2.2):drop)
      q[j+1]=v[k+1]+max(-sink,min(rise,lift))*(lift>0?drift:1)
      q[j+2]=v[k+2]+(q[j+2]-v[k+2])*spread*drift
      if(a.budget&&!(rod?.bow&&a.active&&a.pin>=0&&a.axis>.18)){
        const x=q[j]-v[k],y=q[j+1]-v[k+1],z=q[j+2]-v[k+2]
        const d=min(1,a.budget/sqrt(x*x+y*y+z*z+1e-14))
        q[j]=v[k]+x*d;q[j+1]=v[k+1]+y*d;q[j+2]=v[k+2]+z*d
      }
    }
  }
  a.frameLimit=pm
  a.hingeMix=mix
  a.sliding=loose
}

// Allow a little joint travel under load and more at a solid stop.
// join() carries that correction through every ring, holding the stem end fixed.
function reconcile(actor,a,s,socket,side,pm){
  const q=s.goal,p=s.rest,lock=socket?s.hinge:-1
  const x=q[lock],y=q[lock+1],z=q[lock+2]
  let wall
  if(s.barrier&&a.blocked){
    const size=p.length*2
    if(!actor.wall||actor.wall.length<size)actor.wall=new Float32Array(size)
    wall=actor.wall
    wall.fill(0,0,size)
  }
  const slack=wall ? s.flexible?.029:.076 : socket&&a.active ? 0.042 : 0
  if(slack)a.reseat=true
  if(!actor.candidate||actor.candidate.length<q.length)actor.candidate=new Float32Array(q.length)
  const best=actor.candidate
  let cost=Infinity,last=-1,at=-1
  for(let it=0;it<72;it++){
    relaxEdges(q,s.links,it,slack?-1:lock,wall)
    if((it& (s.over?3:1))!==(s.over?3:1))continue
    protect(actor,a,s,q)
    if(socket){
      let f=0
      if(slack){
        const dx=q[lock]-x,dy=q[lock+1]-y,dz=q[lock+2]-z,d=dx*dx+dy*dy+dz*dz
        if(d<=slack*slack)f=1
        else f=slack/sqrt(d)
      }
      if(f<1){
        q[lock]=x+f*(q[lock]-x)
        q[lock+1]=y+f*(q[lock+1]-y)
        q[lock+2]=z+f*(q[lock+2]-z)
      }
    }
    limitStroke(q,p,0,side,s.initial,pm)
    if(s.barrier)a.blocked+=clipStroke(p,q,s.buffer.array,s.l,wall)
    if(wall&&s.tri&&a.folding>.04&&!a.flare?.shoot)restOnRidge(q,p,s.tri,lock)
    seatBlade(s,q)
    if(s.flexible?!underTension(q,s.links,.034,true):!taut(s,q))return
    const strain=strainEnergy(q,s.links)
    last=it
    if(strain<cost){at=it;best.set(q);cost=strain}
    if(it-at>20)break
  }
  if(last!==at)q.set(best.subarray(0,q.length))
  if(wall&&lock<0&&s.foil&&underTension(q,s.links,.021)){
    relaxAgainstStep(q,s.links,best,cost,()=>{
      protect(actor,a,s,q)
      limitStroke(q,p,0,side,s.initial,pm)
      clipStroke(p,q,s.buffer.array,s.l,wall)
      seatBlade(s,q)
    })
  }
}

function settleJoint(b,t,side,pm){
  const q=b.goal
  // The last few millimetres on a short vein can represent more
  // Strain than an entere long edge near the outer rim.
  if(!underTension(q,b.links,.031,true))return
  const i=t.base,x=q[i],y=q[i+1],z=q[i+2]
  for(let it=0;it<26;it++){
    relaxEdges(q,b.links,it,i)
    q[i]=x;q[i+1]=y;q[i+2]=z
    limitStroke(q,b.rest,0,side,b.initial,pm)
    if((it&3)===3&&!underTension(q,b.links,.022,true))break
  }
}


// A speed bound applies to the transported blade as one piece. Independent
// vertex limits pull the far corners back while letting the joint advance.
function followHinge(a,b,t){
  const q=b.goal,v=b.buffer.array,l=b.l,r=t.rings
  let d=0
  for(let i=0;i<q.length;i+=3)
    d=max(d,(q[i]-v[l+i])**2+(q[i+1]-v[l+i+1])**2+(q[i+2]-v[l+i+2])**2)
  const f=a.dt*6.86/sqrt(d+1e-14)
  if(f>=1)return
  for(let i=0;i<q.length;i++)q[i]=v[l+i]+f*(q[i]-v[l+i])
  const p=t.buffer.array
  for(let j=16,i=t.l+18;j<=t.tip;j+=16,i+=18){
    const u=f+(1-f)*(1-j/t.tip)
    for(let k=0;k<3;k++){
      const c=ring(p,i,k)
      r[j+k]=c+u*(r[j+k]-c)
    }
  }
}

function commit(actor,a){
  const {stance,count}=actor
  const rod=a.flare?.shoot
  const pm=a.frameLimit,mix=a.hingeMix,loose=a.sliding
  let disp=0,residual=0
  const [b,t]=a.slices
  const socket=a.pin>=0
  const drive=a.flare?.stem?.axisDrive
  const extra=drive?.fall?Math.sqrt(drive.fall)*(a.length+.91):0
  const maxSide=rod?.bow?0:min(.542,a.limit)+extra
  if(loose&&a.active)slideSheet(b,b.goal,a.dt)
  if(socket){
    t.socket=!!rod
    t.limit=rod?.bow?100:min(.541,a.limit)+extra;prepare(a,t,b,actor.air)}
  let rigid=false
  if(a.carryMode){
    const plate=b.restrained??=new Float32Array(b.goal.length)
    const shaft=t.restrained??=new Float32Array(t.goal.length)
    plate.set(b.goal);shaft.set(t.goal)
    b.tri??=triangles(b.group,b.l/3,b.e/3)
    const over=liftPetiole(a.swing??=swingState(),t,b,actor.past,a.dt,maxSide,a.active,pm,drive,hill)
    const high=b.ymin>actor.body.high+.021&&!a.swing.plate&&!(a.faces&1)
    const check=b.probe??=new Float32Array(b.goal.length)
    if(a.moved&&!a.reset)followHinge(a,b,t)
    check.set(b.goal)
    const touch=protect(actor,a,b,check)
    const safe=over&&!a.blocked&&!touch
    // Do not change sides through a torso as a compressed leaf
    // reopens. Require a clear intermediate arc before returning.
    const jam=touch&&a.jammed
    const light=!jam&&a.swing.plate<.031&&!a.blocked&&(a.swing.plate<.014||!a.folding||a.folding<.43)
    // When shaft and plate are caught together near the stroke stop,
    // keep the same contact side until one of them clears the body.
    const clasp=a.clasp=a.faces===3&&a.torso&&(a.clasp||a.swing.moment>.002&&b.ymin<actor.stance.y+.57)
    // The lower edge can be at shin height while the far end is
    // caught across the waist. Respect a loaded split at the stop,
    // leaving a higher, hand-only contact completely free to turn.
    const split=a.torso&&a.folding>.36&&a.swing.stroke>.64&&
      b.ymin<actor.stance.y-.214&&b.ymax>actor.stance.y+.08
    const pinch=a.swing.shaft>.011||split
    const freeCrown=b.ymin>a.y+1.314&&a.swing.plate<.004&&!touch&&!a.blocked
    if((!safe&&!light||clasp||pinch)&&!high&&!extra&&!freeCrown){
      a.jammed=true
      b.goal.set(plate);t.goal.set(shaft)
      prepare(a,t,b,actor.air)
      a.carryMode=0
    }else{
      a.jammed=false
      a.blocked=0
      if(extra&&(b.barrier||t.barrier)){
        if(plateStop(b.rest,b.goal,t.rest,t.goal)<1){
          a.blocked++
          prepare(a,t,b,actor.air)
        }
      }else{
        if(b.barrier)a.blocked+=guideAround(b.rest,b.goal)
        if(t.barrier)a.blocked+=guideAround(t.rest,t.goal)
      }
      rigid=safe&&!a.blocked&&a.swing.shaft<.003
    }
  }
  a.rigid=rigid
  const airborne=a.carryMode&&!a.blocked&&!a.swing.plate&&b.ymin>actor.body.high+.021
  const edge=rod?.bow&&b.foil&&!rod.woody?a.bearing:null
  const walls=rod?.bow&&b.foil?(rod.woody?a.bearing:turnPlane(b,t.rings,pm,rod)):null
  if(rod)b.flexible=true
  for(const s of a.slices){
    if(socket&&s===t)continue
    const q=s.goal,p=s.rest
    let debt=0
    if(s.foil||s.pins){
      s.sole=count&&a.active?actor.sole:null
      if(s.press)s.press.fill(0)
      // A bent stalk limits the vertical reach of the hinge. Use a
      // sloping support tangent around the crown instead of pulling
      // the entire strip over the head.
      s.crownExit=a.over&&a.flare?.stem?.caught
      s.hinge=socket?t.base:-1;s.over=a.over;s.corridor=maxSide;s.jammed=a.folding>0.5;s.nx=a.nx||0;s.nz=a.nz||0
      seatBlade(s,q)
    }
    if(rigid||s.fixed===q.length&&a.axisDrive)continue
    if(!rod?.bow||!a.sleep)for(let it=0;it<84;it++){
      if((s.foil||s.pins)&&(it===0||it===6))loadSheet(s,q,!!a.sole)
      if(loose&&s.foil&&s.tri&&(it===1||it===6))preserveArea(s,q,a.dt)
      if(it)project(s,q,it)
      if(s.barrier&&s.foil&&s.tri&&a.blocked&&a.folding>.04&&!rod&&!(it%4))restOnRidge(q,p,s.tri,s.hinge)
      if(socket){
        if(airborne){
          const j=t.base,u=q[j],h=q[j+1],w=q[j+2]
          debt=rib(actor,t,b,it,pm)
          const dx=q[j]-u,dy=q[j+1]-h,dz=q[j+2]-w
          if(dx||dy||dz)for(let k=0;k<q.length;k+=3)if(k!==j){
            q[k]+=dx;q[k+1]+=dy;q[k+2]+=dz
          }
        }else debt=rib(actor,t,b,it,pm)
      }
      const detail=it<=(rod?.springy?22:15)
      const near=count&&it>0&&limbContacts(actor,s,q,!detail,!detail&&(rod||it>=37))>.003
      s.pass=it
      const hit=it>0&&protect(actor,a,s,q) || near
      if(edge&&s===b&&!(it%3))seatTurn(q,edge,0)
      if(walls&&!(it%4))seatTurn(q,walls,s===b?0:3*(15*7+7*6))
      // Leave room for sideways motion as a supported plate is
      // turning past the shin. The entire displacement budget cannot
      // be spent vertically on a downward contact in the same step.
      if(s.foil&&s.jammed&&!s.over&&pm){
        const minY=actor.stance.y-.18
        for(let i=1;i<q.length;i+=3)if(q[i]<minY)
          q[i]=max(q[i],min(minY,s.initial[i]-.873*pm))
      }
      limitStroke(q,p,s.fixed||0,maxSide,s.initial,pm)
      if(s.fixed===18&&!rod)for(let l=0;l<18;l++)q[l]=p[l]
      if(rod&&!s.fixed&&a.pin<0&&s===a.slices.at(-1)){
        const n=rod.woody?21:18
        for(let l=0;l<n;l+=3){if(rod.bow)swing(p,l,rod,q);else{q[l]=p[l];q[l+1]=p[l+1];q[l+2]=p[l+2]}}
      }
      if(s.pins)attachRoots(p,q,s.pins)
      if((s.foil||s.pins)&&!(it%4))seatBlade(s,q,false,rod?.bow?(pm||1):0)
      if(it>=(rod&&socket?25:rod?.woody?17:9)&&!hit&&debt<(rod&&socket ? .004 : .01)&&(!loose||it>=51||!taut(s,q)))break
    }
  }
  if(b.foil)seatBlade(b,b.goal)
  if(socket)weld(t,b,rod?.bow?100:a.limit+extra,pm)
  if(rod&&socket&&b.links)settleJoint(b,t,maxSide,pm)
  for(const s of a.slices){
    const v=s.buffer.array,q=s.goal,p=s.rest
    if(a.finish&&s.air?.physical){
      const free=s.air.position
      for(let j=0;j<q.length;j++)q[j]+=(free[j]-q[j])*a.finish
    }
    if(!rod?.bow&&s.barrier){
      if(s.fixed)a.blocked+=clipStroke(p.subarray(s.fixed),q.subarray(s.fixed),v,s.l+s.fixed)
      else a.blocked+=clipStroke(p,q,v,s.l)
    }
    if(s===t&&socket&&!rod&&a.blocked)supportRib(actor,t,maxSide,pm)
    if(s.barrier&&s.foil&&s.tri&&a.blocked&&a.folding>.04&&!rod)restOnRidge(q,p,s.tri,s.hinge)
    if(s.foil&&s.links&&!rod?.bow){
      const pinched=rod&&socket&&a.blocked&&s.barrier
      if(pinched?underTension(q,s.links,.04,true):underTension(q,s.links,.023))
        reconcile(actor,a,s,socket,maxSide,pm)
    }
    if(s.foil||s.pins)seatBlade(s,q,!s.air?.physical)
    if(s.pins){
      attachRoots(p,q,s.pins)
      // A pinned crown resists the last stretch even when the sole
      // compresses it. Keep the soil and the root fixed on every pass.
      if(s.links)for(let it=0;it<10&&underTension(q,s.links,.002);it++){
        relaxEdges(q,s.links,it,-1)
        limitStroke(q,p,0,maxSide,s.initial,pm)
        if(s.barrier&&a.blocked)clipStroke(p,q,s.buffer.array,s.l)
        seatBlade(s,q)
        attachRoots(p,q,s.pins)
      }
    }
    const free=s.air?.physical?s.air.position:p
    for(let j=0;j<q.length;j+=3){
      disp=max(disp,(q[j]-p[j])**2+(q[j+1]-p[j+1])**2+(q[j+2]-p[j+2])**2)
      residual=max(residual,(q[j]-free[j])**2+(q[j+1]-free[j+1])**2+(q[j+2]-free[j+2])**2)
    }
    if(s.foil&&s.tri&&count&&actor.sheets.ledger.enabled)actor.sheets.check(actor,a,s,v,q)
    v.set(q,s.l)
    mark(s)
  }
  a.residual=sqrt(residual)
  // During release, the pose converges on the same unladen flutter
  // as the vertex shader. Transition its lighting over that interval.
  const unheld=actor.air&&!a.active&&!rod?.bow&&!rod?.spring
  const shadeLoad=unheld?smooth(.0002,.006,a.residual)*(1-smooth(.03,.94,a.release)):1
  for(const s of a.slices)s.shadeLoad=shadeLoad
  a.motion=sqrt(disp)
  a.sleep=rod?.settled&&mix>=.9999
  if(!a.sleep)for(const s of a.slices)s.hull=null
  a.moved=true
}
// Ring vertices zero and five straddle the UV seam at the same position.
// Re-seat each petiole at the exact position along the *moving* central
// stem. Both ends are constrained. A bent petiole can run around an ankle
// instead of spanning the body like a taut cable.
const currentSocket=new Float64Array(3)
function join(a,air){
  const [blade,petiole]=a.slices
  const p=petiole.buffer.array, b=blade.buffer.array
  const l=petiole.l,e=petiole.e-18
  const rows=(e-l)/18, col=blade.rest.length/3, base=blade.l+(col===198?12:col===119?9:6)

  if(!a.moved)return
  if(a.apply===serial&&!a.blocked&&!a.reseat&&!a.finish&&!a.carryMode)return
  stemJoint(a,petiole,air,currentSocket)
  // Correct the small centreline offset introduced by interpolating
  // discrete stem rings along a bend. Interpolation retains the petiole
  // cross-section and distributes this correction over its whole length.
  for(let k=0;k<3;k++){
    const d0=currentSocket[k]-ring(p,l,k)
    const d1=b[base+k]-ring(p,e,k)
    if(abs(d0)+abs(d1)<.000003)continue
    mark(petiole)
    for(let i=0;i<=rows;i++){
      const delta=d0+(d1-d0)*(i/rows)
      const j=l+i*18+k
      for(let v=j;v<j+18;v+=3)p[v]+=delta
    }
  }
}

let serial=0
// Restore a sleeping shoot on the first frame of the replacement cell,
// even if the actor is no longer near the hinge. Its timer runs while
// far away, independently of the interaction radius and LOD.
function wake(p){
  p.awake=true
  const k=p.list
  for(let m=0;m<k.length;m+=hingeSize){
    if(k[m+11]!==-1&&k[m+12]!==-2||!remembered(k,m))continue
    let j=m
    while(j>0&&k[j-hingeSize+11]>0)j-=hingeSize
    for(;j<=m;j+=hingeSize)remember(p,j).recall=true
    p.fallen=true
  }
}
function process(actor,p,dt,reset){
  const {stance}=actor
  if(!p||p.tag===serial)return
  p.tag=serial
  const {x,z,y}=stance
  // A cached, motionless patch may already be awake before a load.
  if(p.awake&&p.shootEpoch!==shootEpoch)retire(p)
  if(!p.awake){p.shootEpoch=shootEpoch;wake(p)}
  if(!p.fallen&&(x+5.33<p.xmin||z+5.33<p.zmin||x>p.xmax+5.33||z>p.zmax+5.33)){
    if(moving.has(p))retire(p)
    return
  }
  nearby.push(p)
  const r=p.list
  for(let i=0;i<r.length;i+=hingeSize){
    const dx=r[i]-x,dz=r[i+2]-z,dy=r[i+1]-y,rr=dx*dx+dz*dz
    const H=r[i+10],range=p.reach[i/hingeSize]||1.47+1.79*H
    let a=p.loose.get(i)
    if(rr>range*range&&!a?.flare?.stem?.axisDrive?.load||dy>1.28+H*1.36||dy< -1.36-H*1.86){
      if(a?.recall||a?.flare?.shoot?.bow||a?.flare?.shoot&&a.moved)continue
      if(a){rest(a);p.loose.delete(i)}
      continue
    }
    if(!a)a=remember(p,i)
    if(reset){a.signal=a.held=a.nx=a.nz=a.angle=a.omega=0;a.slow=false}
  }
  for(const a of p.loose.values())if(a.pin<0)sweep(actor,a,dt,reset)
  for(const a of p.loose.values())if(a.pin>=0){
    const dx=a.x-x,dz=a.z-z
    const k=sweep(actor,a,dt,reset)
    if(k>stance.impact&&a.H>.29){
      stance.impact=k
      stance.side=dx*stance.rx+dz*stance.rz<0?-1:1
    }
  }
}

// Finish every hit test before writing any deformed patch. Parent
// stems are committed before their petioles and the joint repair.
function settle(actor,p){
  for(const a of p.loose.values())if(a.pin<0&&a.apply===serial)commit(actor,a)
  for(const a of p.loose.values())if(a.pin>=0&&a.apply===serial)commit(actor,a)
  p.fallen=false
  for(const a of p.loose.values()){
    const rod=a.flare?.shoot
    if(rod&&(rod.bow||a.moved))p.fallen=true
    if(a.pin>=0)join(a,actor.air)
  }
  if(p.loose.size)moving.add(p)
  else moving.delete(p)
}

// Recheck the selected surface after both hinges have actually settled.
// A stationary cast stops at the first deep hit. Two extra shrinking
// probes give a close estimate without retaining any vertex on the hand.
// Distance to the corrected face for the free approach only. Ownership
// of contact is decided by sheetContacts on the moving, corrected blade.
const palmHit=emptyTouch(),palmBall={}
const padState={distance:Infinity,x:0,y:0,z:0,under:false,grip:false,fold:0}
function feelBlade(actor,k,a){
  const {stance,past,body,count}=actor
  const blade=a.slices?.[0]
  if(a.checked!==serial||!blade?.foil||!blade.tri||!count)return null
  const free=!a.moved&&actor.air?freeBlade(blade,actor.air,serial)?.position:null
  const p=free??blade.buffer.array,hand=body.arms[k],l=free?0:blade.l,t=blade.tri
  let nearest=.194
  const found=padState
  found.grip=!!(a.pads&(1<<k))
  found.under=!!a.sole
  found.fold=a.folding||0
  found.x=stance.x;found.y=stance.y;found.z=stance.z
  for(let f=0;f<t.length;f+=3){
    const i=l+t[f],j=l+t[f+1],m=l+t[f+2],extra=max(0,nearest)
    const x0=min(p[i],p[j],p[m]),x1=max(p[i],p[j],p[m])
    if(x0>hand.right+extra||x1<hand.left-extra)continue
    const y0=min(p[i+1],p[j+1],p[m+1]),y1=max(p[i+1],p[j+1],p[m+1])
    if(y0>hand.high+extra||y1<hand.low-extra)continue
    const z0=min(p[i+2],p[j+2],p[m+2]),z1=max(p[i+2],p[j+2],p[m+2])
    if(z0>hand.far+extra||z1<hand.near-extra)continue
    for(let n=hand.palm;n<hand.end;n++){
      const {x,y,z,r}=past[n],reach=nearest+r
      if(reach<=0||x+reach<x0||x-reach>x1||y+reach<y0||y-reach>y1||z+reach<z0||z-reach>z1)continue
      const ball=setCast(palmBall,x,y,z,x,y,z,reach,'feel',k)
      palmHit.time=2;palmHit.depth=0
      if(!castTriangles(p,l,t,ball,palmHit,0,true,undefined,f,f+3))continue
      nearest-=palmHit.depth
      found.x=palmHit.x;found.y=palmHit.y;found.z=palmHit.z
    }
  }
  found.distance=nearest
  return found
}

// Called after the two wrists are solved, before drawing shadows or water.
export function partLeaves(patches,pose,dt,time,speed=1.6,sound,weather,distant){
  if(!pose)return
  const {root,yaw,tips:fingers}=pose
  const actor=history(pose)
  const {brush,stance,canopy,tips,body}=actor
  const reset=pose.reset||pose.realm!==actor.realm||pose.epoch!==actor.epoch
  const ledger=actor.sheets.ledger
  actor.air=weather??null
  if(reset||!weather)actor.lastAir=null
  actor.feet=pose.contacts
  ledger.begin({actor:pose.actorId,realm:pose.realm,epoch:pose.epoch,tick:pose.tick},reset,dt)
  if(pose.rig)pose.foliage=ledger.events
  if(reset){
    actor.lastWhisper=-1
    stance.px=pose.baseX??root.position.x;stance.pz=pose.baseZ??root.position.z
    actor.epoch=pose.epoch;actor.realm=pose.realm
  }
  const {x,y,z}=root.position
  const rx=cos(yaw),rz=sin(yaw)
  const px=pose.baseX??x,pz=pose.baseZ??z
  const dx=px-stance.px,dz=pz-stance.pz,dist=hypot(dx,dz)
  const vx=reset||!(dist>.002)?rx:-dz/dist,vz=reset||!(dist>.002)?rz:dx/dist
  nearby.length=0
  Object.assign(stance,{speed,x,y,z,px,pz,vx,vz,rx,rz,fx:rz,fz:-rx,time,impact:0,side:0})
  for(let j=0;j<2;j++)fingers[j].getWorldPosition(tips[j])
  actor.count=pose.rig?pose.rig.chains.length:0
  stance.actual=reset||!dt?0:dist/dt
  stance.sideLoad=pose.gait?.sideLoad||0
  const facing=pose.facing??yaw
  stance.advance=vx*cos(facing)+vz*sin(facing)
  if(pose.rig)pose.passage=actor.passage.motion
  advanceStems(time)
  volume(actor,pose,reset)
  stance.cycle=serial+1
  stance.budget=8.395
  stance.perFrame=min(.705,8.385*dt)
  const steps=reset?1:max(1,Math.ceil(dt*60))
  dt/=steps
  canopy.need=0
  for(let n=steps;n>0;n--){
    ledger.step(steps-n)
    brush.begin()
    actor.passage.begin(dt,reset)
    stance.time=time-(n-1)*dt
    if(weather)weather.t=stance.time
    interpolate(actor,1/n)
    body.look=n===1&&lookAhead(actor)
    nearby.length=0;serial++
    for(const p of specimens)process(actor,p,dt,reset)
    for(const node of patches.values())process(actor,node.userData.fronds,dt,reset)
    // Freeze the unconstrained motion for every contacting sheet.
    // Only collect unpressed low leaves under a displaced blade.
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity,down=Infinity
    for(const p of nearby)for(const a of p.loose.values())if(a.apply===serial){
      forecast(actor,a)
      const b=a.slices[0]
      if(!b.foil||a.flare?.shoot||a.hung||b.ymax-a.y<0.31)continue
      const q=b.goal,v=b.buffer.array,l=b.l
      for(let j=1;j<q.length;j+=3){
        if(q[j]>a.y+.46&&v[l+j]>a.y+.46)continue
        if(min(q[j],v[l+j])>b.rest[j]-.003)continue
        x0=min(x0,v[l+j-1]);x1=max(x1,v[l+j-1]);z0=min(z0,v[l+j+1]);z1=max(z1,v[l+j+1])
        down=min(down,q[j],v[l+j])
      }
    }
    if(actor.count){
      const {x,z}=stance
      stacks.begin(x,z)
      for(const p of nearby)for(const a of p.loose.values()){
        const b=a.slices[0]
        if(b)b.touching=0
        const low=b?.foil&&a.pin<0&&!a.flare?.shoot&&!a.hung&&b.ymax-a.y<0.31&&
          b.ymax>down-.027&&b.xmax+a.motion>x0-.12&&b.xmin-a.motion<x1+.12&&
          b.zmax+a.motion>z0-.12&&b.zmin-a.motion<z1+.12
        if(!b?.foil||a.flare?.shoot||!b.tri&&!low||b.xmax+a.motion<x-1.42||b.xmin-a.motion>x+1.42||
           b.zmax+a.motion<z-1.42||b.zmin-a.motion>z+1.42)continue
        b.drive=a.apply===serial
        stacks.add(b,a.active,low)
      }
      stacks.close(serial)
    }
    for(const p of nearby)settle(actor,p)
    for(const p of moving)if(p.tag!==serial)retire(p)
    ledger.finish()
    actor.passage.finish(stance)
    brush.advance(stance,dt,reset,dist/steps,stance.time,actor.feel)
    if(weather){
      const {x,z,t,wind,rain}=weather
      const last=actor.lastAir??={}
      Object.assign(last,{x,z,t,wind,rain})
      if(weather.eye){
        const eye=last.eye??={}
        eye.x=weather.eye.x;eye.z=weather.eye.z
      }else last.eye=null
      weather.step?.(dt,stance.time,steps-n,n===1,reset)
    }
  }
  dt*=steps
  distant?.(time,mark)
  flush()
  if(sound&&dt&&speed>.13&&stance.impact>.34&&time-actor.lastWhisper>.38+.24*(1-stance.impact)){
    sound.rustle(speed,stance.side,stance.impact)
    actor.lastWhisper=time
  }
  bendUnder(actor,dt,reset)
}

export function reachLeaves(x,z,pose){
  return previous(x,z,pose)?.brush.hands??null
}

export {mark,flush}
