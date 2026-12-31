// Coordinates are in island metres. +v runs out onto the porch. Walkable
// tops, support posts, furnishings, roofs and visual geometry use this frame.
type Height = (x:number,z:number)=>number
function plot(key:string,name:string,x:number,z:number,width:number,depth:number,angle:number,
  door:number,steps:number,deckLift:number,over:number,rise:number,hip:number,lampU:number){
  const a=angle*Math.PI/180, c=Math.cos(a), s=Math.sin(a)
  const wash=key.endsWith('wash'), home=key==='kitchen'||key==='workshop'
  const w=width/2,d=depth/2,sw=wash?.59:home?1.09:key==='bright'?.8:.95
  const run=wash?.31:.352, top=wash?2.16:home?2.66:2.41
  return {key,name,x,z,c,s,w,d,door,sw,steps,run,deckLift,over,rise,hip,top,home,wash,
    y:0,step:0,lampU,lampV:d-.34,lampY:wash?.88:1.26,
    slingU:Math.max(1.31,w-1.08),
    landing:d+steps*run,room:home?d-2.37:wash?d-1.10:d-1.18}
}
export const plots=[
  plot('bright','Bright Step',286.75,315.248,4.12,5.72,-81,.985,3,.61,.48,2.19,1.66,-1.92),
  plot('patch','Patched Roof',298.5,313,6,5,-12,0,3,.66,.79,2.44,1.04,2.48),
  plot('bowl','Rain Bowl',307,322,6,5,155,0,3,.62,.84,1.94,2.48,-2.53),
  plot('guest-wash','Wash porch',289.67,321.06,2.4,2.7,-157,0,2,.19,.395,1.06,.27,-.88),
  plot('kitchen','Upper house',302,351,7.6,6.4,175,-.42,5,.87,.78,2.87,2.68,3.21),
  plot('workshop','Ridge house',315.06,341.94,5.6,6.4,90,1.62,4,.71,.49,2.27,.85,-2.31),
  plot('ridge-wash','Ridge washroom',313,351,2.4,2.7,60,0,2,.19,.50,.96,.43,.88)
]
export type Plot=typeof plots[number]
export function point(p:Plot,u:number,v:number){
  return [p.x+p.c*u-p.s*v,p.z+p.s*u+p.c*v] as [number,number]
}
export function local(p:Plot,x:number,z:number){
  return [(x-p.x)*p.c+(z-p.z)*p.s,(z-p.z)*p.c-(x-p.x)*p.s] as [number,number]
}
export const yard={block:[305.78,342.47],cart:[302.72,343.66],timber:[305.2,341.6]}
const foot=(i:number)=>point(plots[i],plots[i].door,plots[i].landing+.03)
export const walks=[
  [[285,305.16],[285.7,307],[286,309],[287.1,310.5],[287.66,312.22],[288.7,312.60],[290.05,312.95],[291.8,313.8],[293.6,314.5],[295.7,316.7],[298.1,317.6],[301.7,317.2],[304.1,317.9],foot(2)],
  [[291.8,313.8],[291.42,314.42],[291.15,314.80],foot(0)],
  [[298.1,317.6],foot(1)],
  [[291.42,314.42],[291.25,315.47],[290.82,316.28],[290.78,317.23],[290.72,318.22],foot(3)],
  [[295.7,316.7],[296.3,319.35],[295.5,322.3],[296.1,325.1],[297.7,327.79]],
  [[302,328.286],[302.4,330.7],[303,332.5],[303.8,334.7],[305.8,337.1],[306.5,339.7],[307.35,343.75],[309.2,343.53],foot(5)],
  [[307.35,343.75],[306.6,345.65],[304.64,345.8],[303.2,345.54],[302,345.39],foot(4)],
  [[307.35,343.75],[308.7,344.6],[309.05,346.4],[309.05,348.6],[309.4,350.75],[310.5,352.35],foot(6)],
  [[282,324],[279.1,324.15],[276.6,323.2],[273.4,323.88],[271,324.8],[268,327.5],[266,328],[263,326.8],[261.6,325.7],[259.3,326.4],[257,329.1]]
]
const segments=walks.flatMap(line=>line.slice(1).map(([x,z],i)=>{
 const [a,b]=line[i],dx=x-a,dz=z-b
 return {a,b,dx,dz,k:1/(dx*dx+dz*dz)}
}))
export const inDistrict=(x:number,z:number)=>x>=251&&x<324&&z>=299&&z<360
export function worn(x:number,z:number){
  if(!inDistrict(x,z))return 20
  let d=40
  for(const {a,b,dx,dz,k} of segments){
    const u=x-a,v=z-b
    if(Math.abs(u)>8||Math.abs(v)>8)continue
    const t=Math.max(0,Math.min(1,(u*dx+v*dz)*k))
    d=Math.min(d,(u-dx*t)**2+(v-dz*t)**2)
  }
  // Trafficked work areas have soft, irregular edges.
  return Math.min(Math.sqrt(d),Math.hypot((x-305.9)*.89,z-344.78)-1.93,
   Math.hypot(x-306,z-340.97)-.86, Math.hypot(x-296.9,(z-317.25)*1.17)-.92)
}
export function plotDistance(p:Plot,u:number,v:number){
  return Math.min(Math.max(Math.abs(u)-p.w,Math.abs(v)-p.d),
    Math.max(Math.abs(u-p.door)-p.sw,v-p.landing,-v))
}
// The patch worker receives terrain samples but never runs prepareHomes.
// Placement therefore uses footprints, independent of walkable deck height.
export function underPorch(x:number,z:number,margin=.2){
  if(!inDistrict(x,z))return false
  for(const p of plots){
    if(Math.abs(x-p.x)>8||Math.abs(z-p.z)>8)continue
    const [u,v]=local(p,x,z)
    if(plotDistance(p,u,v)<margin)return true
  }
  return false
}
export function roomForPlant(x:number,z:number,h:number){
  if(!inDistrict(x,z))return true
  return worn(x,z)>=.71+Math.min(1.02,h*.43)&&!underPorch(x,z,.19+Math.min(1.64,h*.68))
}
export function prepareHomes(height:Height){
  for(const p of plots){
    let high=-Infinity
    for(let i=0;i<=12;i++)for(let j=0;j<=12;j++)
      high=Math.max(high,height(...point(p,p.w*(i/6-1),p.d*(j/6-1))))
    const grade=height(...foot(plots.indexOf(p)))
    p.y=Math.max(high+.18,grade+p.deckLift)
    // steps is the count of treads below the deck, plus the final riser.
    p.step=(p.y-grade)/(p.steps+1)
  }
}
export function boards(x:number,z:number){
  if(x<281||x>320||z<307||z>357)return 0
  for(const p of plots){
    if(!p.y||Math.abs(x-p.x)>6.5||Math.abs(z-p.z)>6.5)continue
    const [u,v]=local(p,x,z)
    if(Math.abs(u)<=p.w&&Math.abs(v)<=p.d)return p.y
    if(v>p.d&&v<=p.landing&&Math.abs(u-p.door)<=p.sw)
      return p.y-p.step*Math.ceil((v-p.d)/p.run)
  }
  return 0
}
export function roofLevel(p:Plot,u:number,v:number){
  const wide=p.w+p.over, deep=p.d+p.over
  const k=Math.max(Math.abs(v)/deep,(Math.abs(u)-wide+p.hip)/p.hip)
  return k>1?0:p.y+p.top+p.rise*(1-k)
}
export function coverAt(x:number,z:number){
  if(x<281||x>321||z<307||z>358)return 0
  for(const p of plots){
    if(!p.y||Math.abs(x-p.x)>7||Math.abs(z-p.z)>7)continue
    const y=roofLevel(p,...local(p,x,z))
    if(y)return y
  }
  return 0
}

// Signed boxes in house space. Heights above the deck also stop the
// third-person camera, without turning a low seat into an infinite column.
type Box=[number,number,number,number,number,number]
export function furniture(p:Plot):Box[]{
  const {w,d,room,door,sw}=p
  if(p.wash)return [[0,(room-d)/2,w,(room+d)/2,0,2.14],[.80,d-.55,.36,.33,0,.91]]
  if(p.home){
    const fixed:Box[]=[[0,(room-d)/2,w,(room+d)/2,0,p.top]]
    if(p.key==='kitchen')fixed.push([-2.32,room+.49,1.10,.44,0,1.10],[2.12,room+.47,1.04,.43,0,1.05],[2.24,d-.30,.97,.22,0,.44])
    else fixed.push([-1.38,room+.51,1.05,.44,0,1.27],[-2.15,d-.39,.44,.36,0,1.52])
    return fixed
  }
  const r:Box[]=[]
  for(const s of [-1,1])r.push([s*p.slingU,-.57,.52,d-1.08,.24,1.39])
  r.push([0,-d+.37,.51,.31,0,.52])
  if(p.key==='bright')r.push([-w+.421,d-.45,.21,.21,0,.48])
  if(p.key==='bowl')r.push([w-.62,d-.59,.29,.29,0,.20])
  if(p.key==='patch')r.push([-w+.85,d-.42,.62,.22,0,.46])
  return r
}
function barriers(p:Plot){
 const {w,d,door,sw,room,top,landing}=p
 const boxes=furniture(p)
 boxes.push([0,-d,w,.055,-.29,top])
 for(const sign of [-1,1]){
   boxes.push([sign*w,0,.057,d,-.29,top])
   const width=w-sign*door-sw
   if(width>.01)boxes.push([sign*(w-width/2),d,width/2,.055,-.3,1])
   boxes.push([door+sw*sign,(landing+d)/2,.041,(landing-d)/2,-1,.88])
   if(!p.home&&!p.wash)boxes.push([sign*(w+.72)*.5,room,(w-.72)*.5,.04,0,top-.12])
   for(const v of [-d+.085,room,d-.085])boxes.push([sign*(w-.088),v,.107,.107,-1.6,top])
 }
 boxes.push([p.lampU,p.lampV,.10,.10,0,p.lampY+.12])
 return boxes
}
const walls=plots.map(barriers)
// The play scene owns a single mobile cart. Static studies keep the parked
// footprint. Pathfinding must not leave an invisible second cart in the yard.
let mobileCart=false
export function mobileYard(on:boolean){mobileCart=on}
export function houseBlock(x:number,z:number,y?:number){
  if(x<281||x>321||z<307||z>358)return false
  const camera=y!==undefined
  if(z>338&&z<346){
    if((x-yard.block[0])**2+(z-yard.block[1])**2<.63**2||
       (x-yard.timber[0])**2+(z-yard.timber[1])**2<.89**2||
       !mobileCart&&Math.abs(x-yard.cart[0])<.77&&Math.abs(z-yard.cart[1])<1.38){
      if(!camera||y<4.4)return true
    }
  }
  for(let i=0;i<plots.length;i++){
    const p=plots[i]
    if(Math.abs(x-p.x)>7||Math.abs(z-p.z)>7)continue
    const [u,v]=local(p,x,z)
    if(camera){
      const cover=roofLevel(p,u,v)
      if(cover&&y>cover-.34&&y<cover+.35)return true
      if(Math.abs(u)<p.w&&Math.abs(v)<p.d&&y<p.y+.13)return true
    }
    const pad=camera?.11:.264
    for(const [a,b,r,s,bottom,top] of walls[i]){
      if(camera&&(y<p.y+bottom-.11||y>p.y+top+.10))continue
      const dx=Math.abs(u-a)-r,dz=Math.abs(v-b)-s
      if(dx<pad&&dz<pad&&Math.max(0,dx)**2+Math.max(0,dz)**2<pad*pad)return true
    }
  }
  return false
}
