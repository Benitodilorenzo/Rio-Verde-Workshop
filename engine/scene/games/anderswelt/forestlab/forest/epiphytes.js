// Epiphytes are attached to a triangle of the host. A few new profiles
// replace repeated star clusters; nothing here schedules a draw of its own.
import {budLeaf} from '../../src/arbor.js'
import {drift,times} from '../../src/mesh.js'
import {dice,hill,tau} from '../../src/terrain.ts'
import {growth,moisture} from './zones.js'
import {patchChart} from '../grove/epiphytes.js'
const {min,max,sin,cos,abs,hypot,floor,atan2,PI}=Math

// Folded strap with a pleat through the length and occasional bifurcation.
// A drone tip has less reach than an upright leaf of identical length.
function strap(g,p,a,L,W,rise,bend,hang,r,colour,split=false){
  const phase=tau*r(),sway=.38*(r()-.5),twist=r()*1.7-.85
  const n=split?6:8
  const at=(u,side)=>{
    const wave=sin(PI*u),y=L*(rise*u+bend*wave-hang*u*u)
    const w=W*(.018+(split?sin(PI*.777*u):wave)**.53*(.66+.48*u))*(1+.092*sin(u*19+phase))
    const turn=a+sway*u
    const l=L*u*(1-.232*u*u)
    const A=twist*(u-.14)+.196*sin(9*u+phase)
    const edge=w*(side*cos(A)+.28*sin(phase+u*5))
    const fold=w*(sin(A)*side+.33*abs(side))
    return drift(drift(p,turn,l,y),turn+PI*.5,edge,fold)
  }
  g.reduce(n,2,L,'blade')
  for(let i=0;i<=n;i++){
    const u=i/n
    for(let k=-1;k<=1;k++){
      const c=(k===0?1.074:k>0?.94:.842)*(.562+.48*sin(2.17*u)+.072*u)
      const idx=g.v(at(u,k),times(colour,c),(k+1)/2,u,u*L*.71)
      if(i<n&&k<1)g.grid(idx,3)
    }
  }
  if(split){
    // Each lobe starts at the last row of its parent, with identical
    // wind displacement there. Avoid a pointed leaf glued to a stalk.
    const tip=at(1,0),rib=at(1,-1),edge=at(1,1)
    for(const side of [-1,1]){
      const arm=L*(.364+.193*r()),turn=a+side*(.33+.36*r())+sway
      const drop=arm*(.56+.86*r())
      const lo=side<0?rib:tip,hi=side<0?tip:edge
      const base=lo.map((x,j)=>.5*(x+hi[j]))
      g.reduce(5,2,arm,'blade')
      for(let j=0;j<=5;j++){
        const u=j/5,arch=sin(u*PI),wide=(1-u*u)**.43
        const reach=drift(base,turn+side*.37*u,arm*u,arm*.112*arch-u*drop)
        const lift=.48*sin(3*u+phase)
        for(let k=-1;k<=1;k++){
          const q=reach.map((v,id)=>v+wide*k*(hi[id]-lo[id])*.5)
          q[1]+=arch*(.13*abs(k)+lift*k)*W
          const c=times(colour,(.946+.165*u)*(k===0?1.09:.94))
          const idx=g.v(q,c,(k+1)/2,u,L*.71+u*arm*.24)
          if(j<5&&k<1)g.grid(idx,3)
        }
      }
    }
  }
}
function antler(g,p,a,L,r){
  const tint=r()>.5?[.311,.548,.181]:[.237,.49,.204]
  // Rounded basal shields, then the arching, forked fertile fronds.
  for(let i=0;i<4;i++){
    const u=i/3,b=a+(u-.5)*1.71
    budLeaf(g,p,b,.273*L,.163*L,(.182+.14*r())*L,.04*L,.68-u,
      times(i===3?[.391,.286,.109]:[.229,.385,.121],.86+.25*r()),i+1,.05*L)
  }
  for(let i=0;i<6;i++){
    const u=i/5,span=L*(.56+.28*r())
    strap(g,p,a+1.071*sin(i*2.39),span,L*(.054+.042*r()),.88-.87*u,.257,.39+.32*r(),r,
      times(tint,1.127-.287*u+.139*r()),i>0&&i!==4)
  }
}
function cistern(g,p,a,L,r){
  // A wine-red wash stays low inside the cup, not on all the leaf tips.
  const tint=r()<.27?[.534,.163,.069]:[.366,.51,.099]
  for(let i=0;i<12;i++){
    const u=i/11,ang=a+1.24*sin(2.39*i+.21*r())
    const span=L*(.33+.39*u+.29*r())
    const c=i<3?tint:i>9?[.344,.307,.083]:[.205,.467,.093]
    strap(g,p,ang,span,L*(.04+.04*r()),1.82-1.88*u,.14+.12*r(),.31+.35*u,r,
      times(c,(1.28-.52*u)*(.81+.31*r())))
  }
}
function tresses(g,p,a,L,r){
  for(let i=0;i<7;i++){
    const u=i/6,span=L*(.25+.28*u+.17*r()),t=i>4
    strap(g,p,a+1.21*sin(i*2.39),span,L*(.039+.028*r()),.87-1.24*u,.28,.83+.27*r(),r,
      times(t?[.166,.404,.176]:[.284,.542,.179],1.18-.38*u))
  }
}
const petiole=[.19,.233,.062]
export function pendant(g,p,a,L,r,leaves=true){
  const n=max(5,min(15,Math.round(6*L))),u0=r()*tau
  const curve=t=>drift(drift(p,a,.074*sin(t*4.82+u0)*t,-L*t),
    a+PI/2,t*(.112*sin(3.84*t+u0)+.034*sin(t*13.7-u0)))
  const w=min(.018,.0064+.005*L),pts=[],width=[]
  for(let i=0;i<=n;i++){
    const t=i/n
    pts.push(curve(t));width.push(w*(1-.868*t))
  }
  g.branch(pts,width,leaves?petiole:[.225,.17,.081],n,4,.34)
  if(!leaves)return
  const tone=r()<.54?[.232,.482,.132]:[.202,.409,.198]
  for(let j=1;j<=n;j++){
    const t=j/n,len=min(.245,.159*L)*(.83+.32*r())*(1-.53*t)
    const dir=a+(j%2?1:-1)*(.87+.57*r())
    budLeaf(g,pts[j],dir,len,len*(.31+.16*r()),-len*(.34+.5*r()),.31*len,
      .72*(r()-.5),times(tone,.69+.26*t+.23*r()),u0+j,.32*t)
  }
}
function pendantBed(g,p,a,L,r){
  const q=drift(p,a,L*.49,L*.107)
  g.branch([drift(p,a,-.034),drift(p,a,L*.26,L*.13),q],[.04*L,.031*L,.018*L],petiole,5,4,.24)
  for(let i=0;i<6;i++){
    const size=L*(.19+.23*r())
    budLeaf(g,q,a+1.41*sin(i*2.4),size,size*.35,(r()-.58)*size,.31*size,r()-.5,
      times([.187,.462,.153],.7+.51*r()),i,.141)
  }
  pendant(g,q,a,L*(.92+.83*r()),r)
  for(let i=0;i<3;i++)pendant(g,q,a+1.9*i,L*(.41+.87*r()),r,false)
}
const beds={cistern,antler,tresses,pendant:pendantBed}
function sprout(g,p,a,L,r,key){
  const q=drift(p,a,.033*min(1,L*1.7),.018)
  g.tube(drift(p,a,-.026,-.018),q,.031*L,.043*L,[.173,.206,.068],5,.22)
  beds[key](g,q,a,L,r)
}

// Microclimates pick clusters of one dominant species, with a height
// band within each stand. The remaining tufts keep the host's old rhythm.
export function colonyFor(x,z,seed,radius,form){
  // Preserve the dry panels on 045. On 060 the climbers sit lower
  // than the tall fronds already framing the opening.
  if(seed===37754585)return
  if(seed===46799504||seed===3401331)return {key:'antler',h:1.04,L:.71}
  const r=dice(seed+48034)
  if(radius<.303||growth(x,z)<.78||r()>(radius>.624?.93:.32))return
  const wet=moisture(x,z)
  const valley=sin(x*.174+z*.382)+.74*cos(z*.24-x*.157)
  const k=valley>.64?'antler':valley<-.61?'cistern':wet>.33||form==='river'?'tresses':'pendant'
  const high=k==='pendant'||k==='cistern'
  return {key:k,h:high?2.36+1.74*r():.79+1.41*r(),L:min(.98,.29+radius*.59)}
}
export function sideColony(g,bed,sample,rowAt,u,n,x,z,k,radius,seed){
  const r=dice(seed+29373+k*251),a=u+(.49-r())*.04*n
  const ht=bed.h+r()*.62-(seed===50498238?.53:0)
  const count=radius>.59&&k===0?3:1
  for(let j=0;j<count;j++){
    const v=a+(j===0?0:j===1?.036:-.025)*n+(seed===50498238?.163:0)*n
    const y=ht+(j===0?0:j===1?.52:-.39)
    const p=sample(rowAt(y,v),v),dir=atan2(p[2]-z,p[0]-x)
    const L=bed.L*(j===0?1:.64)*(.85+.39*r())
    if(p[1]-hill(p[0],p[2])<L*(bed.key==='pendant'?1.91:.84))continue
    sprout(g,p,dir,L,r,bed.key)
  }
}
export function palmColony(g,p,a,x,z,seed,scale){
  const r=dice(seed+3467)
  if(r()>.46||growth(x,z)<.76)return false
  const h=p[1]-hill(p[0],p[2])
  const type=h>2.65&&moisture(x,z)>.29?'pendant':sin(x*.217+z*.25)>.17?'tresses':'cistern'
  sprout(g,p,a,scale*1.26,r,type)
  return true
}

// The nineteen original silhouettes stay. The grove (38644851) keeps its
// completed planting. Parameters here are height above soil and scale.
const colonies=new Map([
  [1317925,['cistern',2.45,.94]],   [2566133,['antler',1.8,1.1]],
  [4355843,['tresses',1.93,1.14]],   [6710000,['pendant',3.65,1.26]],
  [14263494,['tresses',2.36,1.04]], [15011501,['cistern',3.17,.84]],
  [16351489,['antler',1.67,.88]],   [22780678,['pendant',3.27,1.07]],
  [23423138,['tresses',1.58,.85]],  [29503563,['cistern',3.13,.97]],
  [30090955,['antler',2.08,.88]],   [35092965,['pendant',3.71,1.31]],
  [43022757,['cistern',1.64,.81]],  [43642272,['tresses',2.32,1]],
  [48433188,['antler',2.79,1.29]],  [91704,['tresses',1.8,1.02]],
  [487,['pendant',4.34,1.4]],       [883,['antler',2.16,.83]]
])
function seatAt(fine,col,height){
  let low=fine.at(0,col)[1]
  for(let i=1;i<=fine.last;i++){
    const high=fine.at(i,col)[1]
    if(low<=height&&high>height)return fine.anchor(i-1+(height-low)/(high-low),col,true)
    low=high
  }
}
export function elderGarden(d,v){
  const entry=colonies.get(v.seed)
  if(!entry)return
  const [key,h,L]=entry,r=dice(v.seed+301),fine=d.skin.fine
  const g=d.more.get('lamina')
  const sparse=v.seed===91704||v.seed===23423138||v.seed===43022757
  const groups=sparse?1:v.r>1.3?5:key==='tresses'?4:3
  const rotate=floor(r()*fine.n)
  for(let j=0;j<groups;j++){
    const x=rotate+floor((j+.29*r())*fine.n/groups)
    const height=v.y+h+(r()-.53)*1.41+(sparse?.44:0)
    // Find a convex flute near this shoulder, not the middle of a cleft.
    let top=-Infinity,col=x
    const width=max(4,floor(.052*fine.n))
    for(let i=x-width;i<=x+width;i+=2){
      const o=seatAt(fine,i,height)
      if(!o||o.missing)continue
      const dx=o.p[0]-v.x,dz=o.p[2]-v.z
      const score=hypot(dx,dz)+.33*(o.N[0]*dx+o.N[2]*dz)-.008*abs(x-i)
      if(score>top){top=score;col=i}
    }
    if(!Number.isFinite(top))continue
    for(let i=0;i<(sparse?2:3+(j%2));i++){
      const spread=i===0?0:i%2?1:-1
      const radius=L*(i===0?1:.51+.29*r())*(sparse?.85:1)
      const offset=spread*(.01+.013*r())*fine.n
      const at=seatAt(fine,col+Math.round(offset),height+(i===0?0:i===3?.94:spread*.478)*L)
      if(!at||at.missing)continue
      const {p,N}=at
      if(N[1]<-.47||N[0]*(p[0]-v.x)+N[2]*(p[2]-v.z)<.06||
         p[1]-hill(p[0],p[2])<radius*(key==='pendant'?1.94:.89))continue
      const clear=patchChart(d.skin,at,true)
      if(clear(p)<-.012)continue
      const begin=g.f.length
      sprout(g,p,atan2(N[2],N[0]),radius,r,key)
      // Stem penetrates the wood only at the collar. Raise any blade
      // caught in the neighbouring ridge into the air above its surface.
      for(let k=begin+12;k<g.f.length;k++){
        const s=k*3,dx=g.p[s]-p[0],dy=g.p[s+1]-p[1],dz=g.p[s+2]-p[2]
        if(dx*dx+dy*dy+dz*dz>.57)continue
        const rise=.007-clear([g.p[s],g.p[s+1],g.p[s+2]])
        if(rise>0)for(let f=0;f<3;f++)g.p[s+f]+=N[f]*rise
      }
      d.ties.push({key:'bole',ids:at.ids,weights:at.weights,foot:p})
    }
  }
}
