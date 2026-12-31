// Waldlabor. Independent implementation of two-segment leaf profiles and
// foliage-weighted taper. See QUELLEN-WALD.md for design references.
// ID-based variation never advances the game's placement stream.
import {dice,tau} from '../src/terrain.ts'
import {drift,times} from '../src/mesh.js'
import {bladeRows} from '../src/fold.js'
const {cos,sin,PI,min,max,abs,atan2,hypot,sqrt}=Math
export const stream=(seed,salt=0)=>{
 let a=(seed^Math.imul(salt+17,0x9e3779b1))>>>0
 a=Math.imul(a^(a>>>16),0x7feb352d); a=Math.imul(a^(a>>>15),0x846ca68b)
 return dice((a^(a>>>16))>>>0)
}
// position of greatest breadth, basal & apical tangents, sinus, gutter,
// marginal wave, width and tip length. Different blueprints share one grid.
const traits={
 heart:[.315,.83,.26,.238,.32,.053,1,.117],
 arrow:[.247,.97,.16,.29,.51,.041,.86,.158],
 fan:[.423,.74,.38,.133,.16,.086,1.04,.086],
 paddle:[.505,.74,.61,0,.49,.091,1.11,.104],
 lance:[.39,.42,.26,0,.35,.048,.79,.144],
 elliptic:[.44,.52,.33,0,.29,.05,.97,.11],
 willow:[.365,.29,.12,0,.44,.038,.72,.169],
 ovate:[.374,.63,.36,0,.22,.036,1.09,.083]
}
export function habit(seed,style){
 const k=stream(seed,97)()
 return style===2?(k<.72?'paddle':'lance'):style===1?'fan':k<.28?'arrow':'heart'
}
const bez=(u,b,c)=>u*(3*(1-u)*((1-u)*b+u*c)+u*u)
export function widthAt(t,m,b,a){
 return t<m?bez(t/m,b,1):bez((1-t)/(1-m),a,1)
}
export function leafSurface(g,leaf,steps,panels,flex,coarse,ground){
 const {length:L,width,shade,angle,twist,curl,lift,arch,reach,joint,phase,detail:D,twig}=leaf
 const [widest,base,apex,sinus,gutter,wave,ratio,drip]=traits[D.form]
 const A=leaf.style===4?2:leaf.style===5?3:leaf.style
 const ox=(A%2)*.5,oy=(A>>1)*.5
 const rows=coarse?bladeRows(steps):null,stride=coarse?3:panels+1
 const W=width*ratio,heart=sinus>0
 const m=widest+.047*sin(phase),season=D.age, fresh=season<.19
 const tip=.58*D.tip+.57*drip
 const veinCount=D.form==='paddle'?17:9
 if(!coarse)g.reduce(steps,panels,L,'lobes',panels)
 for(let i=0;i<=steps;i++){
  if(coarse&&!rows.includes(i))continue
  const lin=i/steps,t=twig?lin:lin-.042*sin(2*PI*lin),u=sin(t*PI),ang=angle+curl*t
  const z=drift(joint,ang,t*reach,t*lift+arch*u-L*tip*t**5)
  const pitch=atan2(lift+arch*PI*cos(PI*t)-5*L*tip*t**4,reach*hypot(1,curl*t))
  const az=ang+Math.atan(curl*t)
  const ca=cos(az),sa=sin(az),cp=cos(pitch),sp=sin(pitch)
  const roll=(twist*.69+D.roll)*(.51+.84*t)+.18*sin(phase+t*4.81)
  const cr=cos(roll),sr=sin(roll)
  const bladeWidth=W*(.006+widthAt(t,m,base,apex))*(1-.33*t**6)
  const old=season>.62&&phase>2.31
  const cut=old&&i===Math.round((.46+.263*cos(phase))*steps)
  for(let j=0;j<=panels;j+=coarse?panels/2:1){
   const v=j*2/panels-1,d=abs(v)
   const ear=sinus*min(1,t*9)*(1-t)**5*d**1.4
   const tear=(cut&&d>.98&&(v>0)===(phase>4))?.72:1
   const asym=1+.071*v*sin(phase+2.7*t)+.026*d**3*cos(18*t+phase+v)
   const span=v*(bladeWidth+ear*W*1.23)*asym*tear
   const rip=wave*sin(phase+t*17+2.4*v)+wave*.59*sin(t*31+phase*2-v)
   const ridge=sin(PI*(veinCount*t-.47*d))
   const fold=(gutter+.57*D.cup+.12*cos(t*5+phase)-.13*season)*d
     -(.29+.29*season)*d**2.9+(.055+.08*season)*d**6+(.027*ridge*d+rip*d**3)*u
   const camber=bladeWidth*(fold-.059*(1-d)**7)
   const cross=span*cr-camber*sr, up=span*sr+camber*cr
   const step=-L*ear*.816+bladeWidth*(.073*sin(15*t+phase+v)*d**3+.08*d*d*sin(phase))
   const along=cp*step-sp*up
   const pt=[z[0]+ca*along-sa*cross,z[1]+cp*up+sp*step,z[2]+sa*along+ca*cross]
   const tone=times(shade,(.625+.42*u+.28*t)*(1+.18*(1-d)**8-.134*d*d+.092*v+.044*ridge*d))
   tone[0]*=1+.114*cos(4*t+phase)+(fresh?.135:0)+d**6*(old?.62:.17)*season
   tone[1]*=1+.053*sin(5*t-phase)-.185*(old?d**6:0)
   tone[2]*=1-.19*season
   const lever=t?hypot(pt[0]-joint[0],pt[1]-joint[1],pt[2]-joint[2]):0
   let air=flex*((leaf.fixed?0:.068*(.795+L*.21))+min(.63,lever*.41))
   if(ground&&t>0){
    const floor=ground(pt[0],pt[2]),gap=pt[1]-floor
    if(gap<.15){
     const seat=(.024+.016*(1-d)+.017*u)*min(1,6*t)
     if(gap<seat+.027)pt[1]=floor+seat+.027*Math.exp((gap-seat-.027)/.027)
    }
    air=min(air,max(0,pt[1]-floor-.008)*.79)
   }
   const index=g.v(!i&&j*2===panels?joint:pt,tone,ox+.25+.246*v*tear,oy+.004+.493*t,air)
   if(i<steps&&j<panels)g.grid(index,stride)
  }
 }
}
// The two outgoing branches share sapwood by projected foliage area.
export function pipe(radius,length,other){
 return radius*Math.pow(length*length/(length*length+other*other),1/2.24)
}
export const collar=(R,r,t)=>r+(R-r)*Math.exp(-t*14)
