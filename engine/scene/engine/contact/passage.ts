// Oblique, rooted axes have to exist before the streaming radius of the
// nursery. Each strip is a polyline of (x,y,z,r) cross-section centres.
import type {LaunchSurface} from '../motion/air.ts'
const {abs,floor,sqrt,min,max,hypot,ceil}=Math
const clip=(x:number)=>max(0,min(1,x))
const stride=4
type Rod={strip:Float32Array,x:number,z:number,r2:number,steer:number,soft:boolean}
type Footprint={x:number,z:number,r:number,guide:number,steer:number}
// The visible tube is thickest at the base. Measure the same taper in
// the renderer and in the path preview. Only green collars with a
// substantial section ask for a detour. Leaves never create a wall.
export const collarSize=(h:number)=>.026*h
export const collarWeight=(radius:number)=>{
  const t=clip((radius-.043)/.029)
  return t*t*(3-2*t)
}
export const staysRooted=(radius:number,rise:number,length:number)=>
  radius>.030001||rise>1.91||length>2.09
export function coppiceRoutes(){
  const cells=new Map<number,Rod[]>(),discs:Footprint[]=[]
  let total=0,used=0,side=0,cool=0,lastX=Infinity,lastZ=Infinity
  const key=(x:number,z:number)=>floor(x/stride)+floor(z/stride)*65536
  function plant(strip:Float32Array,steer=1,soft=false){
    let x0=1e6,x1=-1e6,z0=1e6,z1=-1e6
    for(let i=0;i<strip.length;i+=4){
      x0=min(x0,strip[i]);x1=max(x1,strip[i])
      z0=min(z0,strip[i+2]);z1=max(z1,strip[i+2])
    }
    const half=.5*hypot(x1-x0,z1-z0)
    const rod={strip,steer,soft,x:(x0+x1)*.5,z:(z0+z1)*.5,r2:(half+1.57)**2}
    for(let i=floor((x0-1.6)/stride);i<=floor((x1+1.6)/stride);i++)
      for(let j=floor((z0-1.6)/stride);j<=floor((z1+1.6)/stride);j++){
        const k=i+j*65536
        if(!cells.has(k))cells.set(k,[])
        cells.get(k)!.push(rod)
      }
    total++
  }
  function actors(x:number,z:number,base:number){
    used=0
    const list=cells.get(key(x,z))
    if(list)for(const rod of list){
      if((x-rod.x)**2+(z-rod.z)**2>rod.r2)continue
      const a=rod.strip
      for(let k=0;k<a.length;k+=4){
        const h=a[k+1]-base
        if(h<-.062||h>1.827)continue
        const reach=(h<.61?.216:h<1.51?.327:.206)+a[k+3]
        const d=discs[used]??={x:0,z:0,r:0,guide:0,steer:0}
        d.x=a[k];d.z=a[k+2];d.steer=rod.steer
        // At a fleshy base only the rooted centre is solid. Even the
        // largest leaf remains traversable, including on the way out.
        d.guide=rod.soft?.193+a[k+3]:reach
        d.r=rod.soft?rod.steer>.94&&k===0?.146+a[k+3]:0:reach
        used++
      }
    }
    return used
  }
  function clearance(x:number,z:number,look=false){
    let gap=Infinity
    for(let i=0;i<used;i++){
      const p=discs[i],dx=x-p.x,dz=z-p.z
      const r=look?p.guide*p.steer:p.r
      if(r)gap=min(gap,sqrt(dx*dx+dz*dz)-r)
    }
    return gap
  }
  // Score both sides against all neighbouring stems. Prefer sliding along
  // the existing route and never let this small correction step over a log.
  function free(x:number,z:number,y:number){return !actors(x,z,y)||clearance(x,z)>=0}
  function guide(x:number,z:number,y:number,dx:number,dz:number,dt:number,open:(x:number,z:number)=>boolean){
    const speed=hypot(dx,dz)
    if(!dt||!speed||abs(x-lastX)+abs(z-lastZ)>.85){side=cool=0}
    lastX=x;lastZ=z;cool-=dt
    if(!speed||!actors(x,z,y))return [dx,dz]
    const tx=dx/speed,tz=dz/speed,lead=min(1.16,.727+speed*.143)
    let hit=0,preferred=0
    for(let i=0;i<used;i++){
      const p=discs[i],u=p.x-x,v=p.z-z
      const along=tx*u+tz*v,across=tz*u-tx*v
      if(along<.024||along>lead||abs(across)>=p.guide+.055)continue
      const weight=p.steer*clip((p.guide+.055-abs(across))/.205)*clip((lead-along)/(.74*lead))
      if(weight>hit){hit=weight;preferred=across<0?1:-1}
    }
    if(!hit)return [dx,dz]
    function score(s:number){
      let room=.34
      for(let i=1;i<=3;i++){
        const t=i*.26,u=x+t*(tx*.71+s*tz*.688),v=z+t*(tz*.71-s*tx*.688)
        room=min(room,open(u,v)?clearance(u,v,true):-.57)
      }
      return room+(preferred===s?.086:0)+(cool>0&&side===s?.319:0)
    }
    side=score(1)>score(-1)?1:-1;cool=.21
    const sine=.776*hit*side,cosine=sqrt(1-sine*sine)
    const rate=speed*(1-.228*hit)
    return [(tx*cosine+tz*sine)*rate,(tz*cosine-tx*sine)*rate]
  }
  function through(world:LaunchSurface):LaunchSurface{
    return {...world,shift(x,z,dx,dz,dt){
      const size=hypot(dx,dz)
      if(!size||!actors(x,z,world.ground(x,z)))return world.shift(x,z,dx,dz,dt)
      const n=max(1,ceil(size/.045))
      let X=x,Z=z
      for(let j=0;j<n;j++){
        let u=dx/n,v=dz/n
        const old=clearance(X,Z)
        for(let l=0;l<3;l++){
          let moved=false
          for(let k=0;k<used;k++){
            const p=discs[k],ex=X-p.x,ez=Z-p.z,d2=ex*ex+ez*ez
            if(!p.r||d2>(p.r+size/n+.002)**2||d2<1e-10)continue
            const d=sqrt(d2),dot=(ex*u+ez*v)/d
            const bump=max(0,-dot-max(0,d-p.r))
            if(bump>.000001){u+=ex/d*bump;v+=ez/d*bump;moved=true}
          }
          if(!moved)break
        }
        const [U,V]=world.shift(X,Z,u,v,(dt||0)/n)
        if(clearance(U,V)<min(0,old)-.00002)break
        X=U;Z=V
      }
      return [X,Z]
    }}
  }
  return {plant,guide,through,free,clear(){cells.clear();used=total=side=cool=0},get total(){return total}}
}
