// Waldlabor B15 · Rillenbaum and Bogenbaum. Keep the existing island's
// shared lamina material, mesh packing, physics and crown LODs.
// A climber follows the solved bark envelope. All lengths are metres.
// Petioles leave their own stem. Leaves turn toward the available light.
import {drift,mid,times} from '../src/mesh.js'
import {stream} from './botany.js'
import {budLeaf} from '../src/arbor.js'
import {hill,smooth,tau} from '../src/terrain.ts'
const {cos,sin,PI,min,max,hypot,atan2}=Math
const short=(g,path,w,c)=>g.branch(path,[w,w*.76,w*.39],c,4,4,.34)

// The two shoulders curl behind the sinus at the attachment. Across the
// blade the surface has a keel, two transverse folds and a rolled edge.
// In the atlas x tracks distance from the midrib, y runs down to the tip.
function heart(g,root,a,len,width,hang,roll,hue,phase){
 const side=a+PI/2,sweep=.27*cos(phase),curl=.16*sin(phase*1.31)
 const steps=len>.38?12:len>.21?9:6,across=len>.38?8:len>.17?6:4
 g.reduce(steps,across,len,'blade')
 for(let j=0;j<=steps;j++){
  const t=j/steps
  const spread=width*(.006+sin(PI*t**(.62+curl*.38))**(.79+curl)*(1.36-.89*t))
  const tilt=roll+.22*sin(t*4.2+phase)
  for(let k=0;k<=across;k++){
   const u=2*k/across-1,d=Math.abs(u),lobe=sin(d*PI*.9)*max(0,1-t*2.7)
   const f=t-.205*lobe+.029*d*d*sin(4*t+phase)*t
   const x=len*(f*(.36+curl)+.184*sin(PI*f*.9)+.023*sin(f*PI*2))
   const y=len*(.084*sin(PI*f)-hang*f-.036*sin(2*PI*f))
   const rib=spread*(.17*d-.31*d*d+.063*sin(t*26+phase+u*3)*d)
   const offset=spread*u*(1+.057*cos(phase+u*7+t*23)+.083*sin(u*2+phase))
   const p=drift(root,a+sweep*t,x+rib+offset*sin(tilt),y+rib*.52-offset*.48*sin(tilt))
   const q=drift(p,side+sweep*t,offset*cos(tilt))
   const light=(.65+.35*sin(t*2.7)+.21*t)*(.95-.16*d*d+.09*sin(u*4+phase))
   const id=g.v(q,times(hue,light),k/across,t,.064*t)
   if(j<steps&&k<across)g.grid(id,across+1)
  }
 }
}

function leaflet(g,p,a,L,w,fall,bank,tint){
 g.reduce(5,2,L,'blade')
 for(let j=0;j<=5;j++){
  const u=j/5,top=drift(p,a-.24*bank*u,L*u,L*(.128*sin(PI*u)-fall*u*u+.058*u))
  const W=w*(.018+sin(u**.73*PI)**.81)*(1.21-.48*u)
  for(let s=-1;s<=1;s++){
   const v=drift(top,a+PI/2,s*W,W*(s*bank-.36*Math.abs(s)))
   const q=g.v(v,times(tint,(.77+.34*u)*(s===0?1.19:.88+.16*s)),.5+.5*s,u,.09*u)
   if(j<5&&s<1)g.grid(q,3)
  }
 }
}

// Ferns grow from a socket in the fork. The centre is upright and the
// older fronds hang freely below it. Left and right pinnae alternate.
function fern(g,p,a,size,r){
 const tint=times([.112,.294,.048],.89+.44*r())
 for(let j=0;j<7;j++){
  const age=j/6,base=a+1.43*sin(j*2.4)+.24*(r()-.5)
  const length=size*(.39+.61*age)*(.84+.33*r()),lift=size*(.49-age*1.14)
  const tilt=.49*r()-.25,veg=times(tint,1.26-.45*age+.17*r())
  const path=t=>drift(p,base+tilt*t,length*t,lift*t+.35*length*sin(t*PI))
  const pts=Array.from({length:10},(_,i)=>path(i/9))
  g.branch(pts,[.007,.004,.0009],times(veg,1.37),9,3,.18)
  for(let k=0;k<11;k++)for(const side of [-1,1]){
   const t=.114+.078*k+(side<0?.03:0)
   const L=length*(.045+.171*sin(t*PI)**.72)*(.83+.25*r())
   const rad=base+tilt*t+side*(1.39-.79*t+.14*r())
   leaflet(g,path(t),rad,L,.158*L,.18+.31*age,side*(.35+.53*r()),times(veg,.76+.34*t))
  }
 }
}

function pendant(g,leaves,p,angle,limit,r){
 const phase=r()*tau,len=min(limit,.65+1.33*r())
 const steps=Math.ceil(len/.115)
 const path=[]
 for(let j=0;j<=steps;j++){
  const t=j/steps
  const v=drift(p,angle+.13*sin(8*t+phase),.15*t+.12*sin(t*PI),-t*len)
  path.push(v)
  if(j===0||r()<.21)continue
  const a=angle+(j%2?1:-1)*(.78+.46*r()),L=(.083+.103*r())*(1-.46*t)
  heart(leaves,v,a,L,L*.398,.71+.39*r(),.43*sin(phase+j),times([.145,.344,.061],.74+.42*r()),j+phase)
 }
 g.branch(path,[.0053,.0036,.00072],[.12,.18,.04],steps,4,.41)
}

// Dropping fibres emerge together but follow gravity separately. Choose
// the azimuth of the parent, not the unbent trunk axis, for each tuft.
function fibres(g,p,a,span,r){
 const n=3+Math.floor(5*r()),L=min(span-.22,1.03+.97*r())
 for(let i=0;i<n;i++){
  const len=L*(i===0?1:.24+.68*r()),driftAngle=a+(r()-.5)*1.8
  const spread=.065+.16*r(),phase=r()*tau,w=.004+.005*r()
  const color=times([.68,.489,.224],.56+.47*r())
  const path=[]
  for(let j=0;j<=15;j++){
   const t=j/15
   const x=spread*(1-(1-t)**8)
   const z=.031*sin(t*9+phase)+.014*cos(21*t+phase)
   path.push(drift(drift(p,driftAngle,x,-len*t),a+1.57,z*min(1,8*t)))
  }
  g.branch(path,[w,w*.64,w*.42,.00064],color,19,4,.34)
 }
}

// Juvenile leaves on a finer trailing stem. The tip is carried forward
// and allowed to spiral below an older rosette.
function streamer(g,leaves,p,a,r){
 const L=.92+1.12*r(),freq=3.6+3*r(),start=r()*tau
 const angle=a+.42*(r()-.5),w=.17+.23*r()
 const path=[],steps=Math.floor(L/.099)
 for(let j=0;j<=steps;j++){
  const t=j/steps,s=sin(t*1.57),u=angle+.67*sin(freq*t+start)
  const q=drift(drift(p,angle,w*s+.085*sin(t*PI),-t*L),angle+PI/2,s*.142*cos(t*freq+start))
  path.push(q)
  if(j===0||r()<.18)continue
  const side=j%2?1:-1,length=(.115+.123*r())*(1-.59*t)
  const tilt=u+side*(.91+.46*r()),h=length*(.23+.46*r())
  const hue=times([.154,.285,.063],(.63+.45*r())*(.87+.38*t))
  budLeaf(g,q,tilt,length,length*(.24+.095*r()),-h,.21*length,side*.37,hue,start+j,.067,6)
 }
 g.branch(path,[.0057,.0038,.0012],[.196,.204,.039],steps,4,.31)
}

export function clothe(b,v,wrap){
 if(!wrap)return
 const {trails,hull}=wrap,g=b.get('lamina'),leaf=g
 const r=stream(v.seed,13025),aerial=stream(v.seed,27139),bent=v.habit==='bower'
 // World height, independent of the number and spacing of trunk rings.
 const band=h=>smooth(.21,1.08,h)*(1-smooth(2.48,4.52,h))
 for(const {pts,rr,role,phase,minor} of trails){
  // Leave the large winding roots exposed. Small, irregular shoots in
  // creases show the direction of growth without obscuring the braid.
  if(role>=16){
   if(role===18)continue
   let next=.7+.39*r()
   for(let k=1;k<pts.length;k++){
    const q=pts[k]
    if(q.y-v.y<next)continue
    next+=.47+.94*r()
    const c=hull.center(q.y),a=atan2(q.z-c.z,q.x-c.x)
    const p=drift(q.toArray(),a,rr[k]*.93)
    const size=.092+.109*r()
    for(let i=0;i<7;i++){
     const dir=a+1.18*sin(i*2.39+phase),t=i/6
     budLeaf(g,p,dir,size*(.4+.68*t),size*.171,(1.13-1.6*t)*size,.28*size,.4*cos(i+phase),
      times([.142,.263,.083],.78+.54*r()),i+phase,.065,5)
    }
   }
   continue
  }
  const colonist=role>=8,variant=role%3
  const family=colonist?[[.046,.173,.044],[.092,.218,.048],[.036,.15,.062]][variant]:[[.042,.198,.064],[.122,.278,.047],[.076,.233,.084]][variant]
  const origin=k=>{
   const q=pts[k],c=hull.center(q.y)
   const a=atan2(q.z-c.z,q.x-c.x)
   return {a,point:drift(q.toArray(),a,rr[k]*.77)}
  }
  let since=0,skip=.44+.26*r(),side=r()<.5?1:-1
  for(let k=1;k<pts.length;k++){
   const h=pts[k].y-v.y,density=band(h)
   since+=pts[k].distanceTo(pts[k-1])
   if(h<.24||since<skip)continue
   since=0
   skip=(.17+.12*r())*(colonist?.89:minor?.84:1.52)*(1.69-.98*density)
   if(r()<.086+.21*(1-density))continue
   const {point:p,a}=origin(k)
   side*=-1
   const old=.68+.51*r(),length=(colonist?(variant===1?.294:.435):minor?.315:.357)*(.47+.66*density)*old
   const dir=a+side*(.56+.61*r())
   const joint=drift(p,a,(.31+.25*r())*length,.25*length)
   const root=drift(joint,dir,(.32+.31*r())*length,.18*length)
   short(g,[p,joint,root],.018*length,[.176,.254,.056])
   const hue=times(family,(.66+.78*r())*(1.17-.24*old))
   const hang=(colonist?.65:.52)+.51*r(),bank=side*(.065+.61*r())
   heart(leaf,root,dir*.68+a*.32,length,length*((colonist&&variant===0?.296:.366)+.132*r()),hang,bank,hue,phase+k)
   if(density>.39&&r()<(colonist?.53:.27)){
    const L=.57*length
    heart(leaf,joint,a-.64*side,L,L*.344,.62+.42*r(),-.63*bank,times(hue,1.3),phase+k+.62)
   }
  }
  // Stagger the dense colonies vertically and around the stem. Some of
  // the thick woody strands remain visible between the colonies.
  if(colonist&&role!==8&&role!==9&&role!==11)continue
  const goal=(colonist?(role===8?1.82:2.31):[1.43,2.52,1.9,3.2,1.19,2.18,1.69,2.87][role])+(r()-.5)*.49
  let at=0
  for(let k=1;k<pts.length;k++)if(Math.abs(pts[k].y-v.y-goal)<Math.abs(pts[at].y-v.y-goal))at=k
  const {a,point:p}=origin(at),size=(bent?.78:.87)*(.82+.4*r())
  const pad=drift(p,a,size*.15,.054)
  short(g,[p,mid(p,pad,.47),pad],.048,[.135,.135,.041])
  if(role===0||role===2||role===5||role===6||role===8)fern(g,pad,a,size,r)
  else{
   for(let j=0;j<13;j++){
    const t=j/12,L=size*(.39+.44*t)*(.68+.3*r())
    const angle=a+1.35*sin(phase+j*2.39)
    budLeaf(g,pad,angle,L,L*(.076+.067*r()),size*(.62-t*1.08),.53*L,.55*cos(j+phase),
     times([.145,.307,.041],1.29-.77*t+r()*.26),phase+j,.09,9)
   }
  }
  if(goal>1.3){
   fibres(b.get('bark'),pad,a,pad[1]-v.y,aerial)
  }
  if(role%2===1){
   for(let j=0;j<(role===3?1:2);j++){
    const angle=a+(j?1:-1)*(.36+.51*r())
    const edge=drift(pad,angle,.24+.26*r(),.02)
    short(g,[pad,drift(mid(pad,edge,.52),a,.012,.104),edge],.007,[.156,.22,.042])
    if(!j&&goal>2.2){
     const tip=drift(edge,angle,.17+.18*aerial(),-.068)
     short(g,[edge,drift(mid(edge,tip,.45),angle,.041,.046),tip],.0063,[.196,.204,.039])
     streamer(g,leaf,tip,a,aerial)
    }
    pendant(g,leaf,edge,angle,goal-.45,r)
   }
  }
 }
}

export const b15=habit=>habit==='flute'||habit==='bower'
// Fix each rosette at a triangle of the actual rib before the common
// trunk bend. The leaf tips and trailing stems follow that bend together.
export function hangingGardens(b,sample,n,side,seed,cx,cz,form){
 const r=stream(seed,1713),bough=form==='bower'
 const leaf=b.get('lamina'),bark=b.get('bark'),start=r()*n
 for(let i=0;i<(bough?6:4);i++){
  const u=start+n*i*.382+side*.36*r()
  const row=8.05+i*.88+r()*.59
  const p=sample(row,u)
  const a=Math.atan2(p[2]-cz,p[0]-cx)
  const size=(.64+.44*r())*(bough?1.08:.87)
  const gold=r(),tint=[.117+.103*gold,.314+.085*gold,.059+.045*(1-gold)]
  for(let j=0;j<16;j++){
   const age=j/15,angle=a+1.46*sin(j*2.39+seed)+.26*r()
   const h=size*(.54-1.08*age)*(.76+.3*r())
   const len=size*(.19+.57*age+.19*r())
   budLeaf(leaf,p,angle,len,size*(.045+.03*r()),h,.39*len,
    .57*sin(j*2.4),times(tint,1.42-.61*age+.17*r()),j+gold,.122,6)
  }
  // The small leaves are rooted at the actual knots on each runner.
  for(let j=0;j<2+(i%2);j++){
   const angle=a+.71*(r()-.5),phase=tau*r()
   const L=min(p[1]-hill(cx,cz)-.71,(bough?2.45:1.75)*(.44+.74*r()))
   const steps=max(6,Math.ceil(L/.152)),points=[p],radii=[.014]
   for(let k=1;k<=steps;k++){
    const t=k/steps,reach=(.26+.066*j)*min(1,4*t)+.06*sin(8*t)
    const q=drift(p,angle+.18*sin(12*t+phase),reach,-L*t+.11*sin(t*PI))
    points.push(q);radii.push(.008-.006*t)
    if(j===0||k%2&&r()<.59)continue
    const len=(.093+.084*r())*(1-.49*t),s=k%2?-1:1
    budLeaf(leaf,q,angle+s*(.72+.57*r()),len,.42*len,-.88*len,
     .28*len,s*.43,times(tint,.75+.44*r()),phase+k,.065)
   }
   bark.branch(points,radii,[.51,.59,.32],steps,3,.43)
  }
 }
}

// Light returned from the opening in the canopy. Only the four new stems
// and their own newly built epiphytes receive this per-vertex modulation.
export function gladeFacing(b,v,start){
 const ux=76.7-v.x,uz=96.1-v.z,L=max(.1,hypot(ux,uz))
 for(const key of ['bark','bole','lamina']){
  const g=b.a[key]
  if(!g)continue
  for(let i=3*(start.sizes[key]||0);i<g.p.length;i+=3){
   const x=g.p[i]-v.x,z=g.p[i+2]-v.z,y=g.p[i+1]-v.y
   const c=(x*ux+z*uz)/max(.001,L*hypot(x,z))
   const t=(1-smooth(5.4,10,y))*smooth(-.2,.72,y)
   const light=t*(.26+smooth(-.8,.72,c)*(.83+.37*sin(2.6*x+2*z+1.6*y)))
   g.c[i]*=1+1.51*light;g.c[i+1]*=1+1.29*light;g.c[i+2]*=1+.912*light
  }
 }
}
