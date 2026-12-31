// Resistance is the sum of *encountered* stems and fronds, not the
// density of the patch. A stipe, a blade and a hand on that same plant
// cannot apply three separate brakes. A short decay bridges probe gaps.
import type {SweptPoint,Touch} from './sheet.ts'
type Heading={x:number;y:number;z:number;vx:number;vz:number;actual:number;time:number;advance:number}
type Shape={H:number;pin:number;y:number;flare?:{shoot?:{lower:number};stem?:{axisDrive?:{fall:number;stiff:number}}}}
type Pad=SweptPoint&{region:number;side:number}
type Pressure={normal:number;until:number;dx:number;dz:number;toe:number;touch:number}
const {max,min,sqrt,exp}=Math
function ramp(a:number,b:number,x:number){
  const u=max(0,min(1,(x-a)/(b-a)))
  return u*u*(3-2*u)
}
export function stemResistance(){
  const roots=new Map<object,Pressure>()
  const motion={load:0,drag:0,dense:0,plants:0,dx:0,dz:0,trip:-Infinity,limp:0,impulse:0}
  let dt=0,stamp=0,catchSide=0,block=0
  function begin(step:number,reset:boolean){
    stamp++;dt=step;block=catchSide=0
    if(reset){
      roots.clear()
      motion.load=motion.drag=motion.dense=motion.plants=motion.impulse=motion.dx=motion.dz=motion.limp=0
      motion.trip=-Infinity
    }
  }
  // Called on the present surface only. Rest-volume contacts, broadphase
  // bounds, the camera and anticipated hand targets never enter this sum.
  function touch(h:Heading,a:Shape,blade:boolean,c:Pad,hit:Touch,foot?:{load:number}){
    if(!dt||h.actual<.066||c.part==='leg'||a.H<.22)return
    const base=a.flare,stem=base?.stem?.axisDrive
    const height=hit.y-h.y,shoot=base?.shoot
    const flat=max(stem?.fall||0,shoot?.lower||0)
    if(flat>.77||height>.882)return
    const x=hit.x-h.x,z=hit.z-h.z,u=x*h.vz-z*h.vx
    if(u<-.036)return
    const solidity=ramp(.22,1.52,a.H)
    const hub=!blade&&!!base&&a.pin<0
    const stiff=hub?.84+.48*(stem?.stiff||0):blade?.31:.64
    const low=blade?ramp(-.708,-.204,height):.64+.36*ramp(-.741,-.201,height)
    const force=(.29+.71*solidity)*stiff*(1-.88*flat)*low
      *(.42+.58*ramp(-.036,.19,u))*(c.hand>=0?.62:1)
    if(force<.012)return
    const key=base||a
    let r=roots.get(key)
    if(!r){
      r={normal:0,until:0,dx:0,dz:0,toe:-Infinity,touch:0}
      roots.set(key,r)
    }
    const now=h.time
    if(r.touch!==stamp){
      r.normal*=exp(-dt*5.4)
      r.touch=stamp
    }
    if(force>=r.normal){
      r.normal=force;r.dx=h.vz;r.dz=-h.vx
    }
    r.until=now+.102
    // A catch needs the leading, unloaded toe travelling into a real
    // upright shaft above ground. Never fire from a flattened blade.
    if(!blade&&c.part==='foot'&&c.region===5&&c.side>=0&&foot&&foot.load<.25&&
       flat<.24&&h.actual>.33&&h.advance>.53&&u>.098&&hit.y>a.y+.018&&hit.y<a.y+.28){
      const vx=(c.dx*h.vz-c.dz*h.vx)/dt
      const mass=(.25+.75*solidity)*stiff
      const impulse=ramp(.42,1.71,vx)*mass
      if(now-r.toe>.48&&impulse>block){
        catchSide=c.side?1:-1;block=impulse
      }
      r.toe=now
    }
  }
  function finish(h:Heading){
    const t=h.time
    let sum=0,count=0
    for(const [k,r] of roots){
      if(r.touch!==stamp&&t>=r.until)r.normal*=exp(-dt*10.4)
      if(r.normal<.009||t-r.until>.49){roots.delete(k);continue}
      const angle=max(0,h.vz*r.dx-h.vx*r.dz)
      const pressure=r.normal*(.14+.86*angle)
      sum+=pressure
      if(pressure>.09)count++
    }
    const travel=ramp(.036,.235,h.actual)
    const target=sum*travel
    motion.load+=(target-motion.load)*(1-exp(-dt*(target>motion.load?14:7.7)))
    motion.plants=count
    motion.dense=ramp(.39,1.91,motion.load)
    motion.drag=.15*ramp(.092,.73,motion.load)+.568*motion.dense
    if(target>.08){motion.dx=h.vz;motion.dz=-h.vx}
    if(catchSide&&t-motion.trip>3.64&&block>.27&&
       (sum>.82||motion.load>.68||block>.75&&h.actual>1.82)){
      motion.trip=t;motion.limp=catchSide;motion.impulse=block
    }
  }
  return {motion,begin,touch,finish}
}
export type Passage=ReturnType<typeof stemResistance>['motion']
// The last resisted direction is measured in world space. An immediate
// retreat, even after turning the camera, must always be possible.
export function passageSpeed(m:Passage|undefined,x:number,z:number){
  if(!m?.drag)return 1
  const forward=(x*m.dx+z*m.dz)/max(.0001,sqrt(x*x+z*z))
  return 1-m.drag*ramp(-.1,.71,forward)
}
