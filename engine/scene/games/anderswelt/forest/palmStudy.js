import {palmColony} from '../forestlab/forest/epiphytes.js'
// Adult palms in real metres. One centreline for stem, leaf bases, stilt roots and sockets.
import {palmPeriod} from '../adapters/materials/library.ts'
import {palmFan} from './palmCrownStudy.js'
export function growPalm(b,v){
 const form=palms[v.palmType]
 if(!form)throw RangeError('Unbekannter Palmentyp')
 if(b.palmAudit)b.palmAudit.roots=[]
 shaft(b,v,stream(v.seed,66119))
 roots(b,v,stream(v.seed,6482))
 palmFan(b,v,stream(v.seed,91477),palmAxis,form)
}
import {hill,tau} from '../src/terrain.ts'
import {drift,mid,times} from '../src/mesh.js'
import {stream} from './botany.js'
import {budLeaf} from '../src/arbor.js'
const {cos,sin,PI,min,max,floor,exp,hypot}=Math
const clamp=t=>max(0,min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export const palms={
  plume:{h:3.85,r:.244,lean:.142,reach:2.86,fronds:17},
  stilts:{h:6.5,r:.245,lean:.087,reach:3.37,fronds:14},
  arch:{h:10.6,r:.338,lean:.208,reach:4.28,fronds:18},
  // Tall, upright feather palm from the A silhouette. Use B13 bark,
  // sheaths and individual pinnae, including the distant mesh.
  palm:{h:10.4,r:.25,lean:.067,reach:3.85,fronds:19}
}
export function palmAxis(v,y){
 const t=clamp(y/v.h),form=palms[v.palmType]
 const a=tau*((v.seed%4093)/4093)
 const amount=v.h*form.lean*t*t*(2.33-1.33*t)
 return drift(drift([v.x,v.y+y,v.z],a,amount),a+1.57,v.h*.036*sin(PI*t)*t)
}
// Incomplete scars share their vertices with the trunk. Uneven spacing,
// lateral breaks and the fading green crownshaft avoid stacked black bands.
function shaft(b,v,rng){
 const {r,h,seed}=v,stilts=v.palmType==='stilts',arch=v.palmType==='arch'
 const g=b.get('palm'),sides=18,phase=rng()*tau
 const {turns,verticalM}=palmPeriod(arch,stilts)
 const tone=arch?[.81,.704,.548]:stilts?[.59,.66,.506]:[.784,.796,.577]
 const head=h*.23
 const rows=stilts?[[head*.683,0,0],[head*.755,0,0],[head*.935,0,0]]:[[-.34,0,0],[0,0,0]],mark=[]
 for(let y=(stilts?head:0)+.12;y<h-.56;){
   const interval=(arch?.537:stilts?.449:.303)*(.58+.92*rng())
   const strength=.48+.51*rng(),turn=tau*rng()
   rows.push([y,-.019,turn],[y+.019,.058*strength,turn])
   mark.push(rows.length-1);y+=interval
 }
 rows.push([h-.38,0,0],[h-.19,0,0],[h-.046,0,0],[h,0,0])
 const start=g.f.length
 g.palmAxis={seed,first:start,n:sides,rows:rows.length}
 const keep=[0,1,...mark.filter((m,j)=>j%4===2),rows.length-4,rows.length-2,rows.length-1]
 g.reduce(rows.length-1,sides,r,'ring',0,keep)
 for(let i=0;i<rows.length;i++){
  const [y,lip,turn]=rows[i],u=clamp(y/h),core=palmAxis(v,y),breeze=(y+.34)*2.1
  const root=exp(-max(0,y)*(stilts?2.16:3.8))
  const neck=smooth((u-.75)*5),band=.73+.16*cos(phase+2*y)+.06*sin(9*y)
  const taper=1-.28*u+.062*sin(u*7.3+phase)+.093*neck-(i===rows.length-1?.69:0)
  for(let j=0;j<=sides;j++){
   const a=-tau*j/sides
   const breakUp=smooth(.56+.36*cos(3*a+turn)+.48*cos(a+phase*.6))
   const ridge=lip*breakUp
   const edge=.016*cos(a*3+u*5)+.013*sin(a*7-u*3)+.008*cos(a*8+y*6)
   const flare=root*((stilts?.16:.37)+.19*cos(a*6+phase)+.083*sin(a*4+breeze))
   const R=r*(taper+flare+edge+ridge)*(stilts?(.024+.976*smooth((y/head-.68)*3.7)):1)
   const lift=(.024*sin(a*2+phase+y*1.28)+.01*sin(a*5+y*1.74)+.031*sin(a-y*1.9))*smooth((h-y)*3)
   const p=drift(core,a,R,lift),ground=v.studio?v.y:hill(p[0],p[2])
   if(!i&&!stilts)p[1]=min(p[1],ground-.12)
   const wet=smooth(.54+.54*sin(4*a+phase+y*1.2)+.32*sin(a*7-y*4.9))*exp(-max(0,y-(stilts?head:0))*.52)
   const pale=max(0,sin(a*6+y*2.7)+sin(a*4-y*6)-1.12)
   const factor=(.82+.181*band+.16*sin(a*4+u*13)+.18*pale+3.1*ridge)*(1-.53*root)*(stilts?.47+.53*smooth((y-head+.21)*2.3):1)
   const c=times([tone[0]-.24*wet-.31*neck,tone[1]+.063*wet+.08*neck,tone[2]-.26*wet-.35*neck],factor)
   const U=(seed%221)*.03 + j/sides*turns + .191*y + .039*sin(a*2+phase+y*2.7)
   const V=(seed%73)*.041 + (y+.32+lift*.77)/verticalM
   const fade=stilts?1-smooth((y/h-.19)*9):0
   const idx=g.v(p,c.map((value,k)=>value*(1-fade)+fade*[.26,.224,.117][k]),U,V,0)
   if(i<rows.length-1&&j<sides)g.grid(idx,sides+1)
  }
  g.seams.push([start+i*(sides+1),start+i*(sides+1)+sides])
 }
 // Local epiphytes root on a known vertex. Their basal rosette stays fixed.
 const gLeaf=b.get('lamina')
 for(let j=0;j<(arch?3:2);j++){
   const row=mark[min(mark.length-1,floor((.17+.45*rng())*mark.length))],col=floor(sides*rng())
   const idx=3*(start+row*(sides+1)+col),o=g.p.slice(idx,idx+3),a=-tau*col/sides
   const scale=(j===0?.34:.21)+.142*rng()
   const replace=import.meta.env?.AW_WALDLABOR&&j===0&&palmColony(gLeaf,o,a,v.x,v.z,seed,scale)
   for(let k=0;k<11;k++){
    const L=scale*(.54+.62*rng()),dir=a+1.37*sin(k*2.4)
    const wide=L*(.083+.066*rng()),tilt=rng()-.5
    if(!replace)budLeaf(gLeaf,o,dir,L,wide,L*(1.07-.205*k),L*.33,tilt,
      times([.185,.335,.059],1.28-.054*k),dir,.07)
   }
 }
}
function roots(b,v,rng){
 const g=b.get('palm'),stilt=v.palmType==='stilts'
 const n=19,az=tau*rng(),R=v.r
 const base=v.studio?()=>v.y:hill
 if(!stilt){
   // A compact adventitious root zone, with clustered fine strands at the collar.
   const arch=v.palmType==='arch'
   for(let j=0;j<16;j++){
     const a=az+(j+.53*rng())*tau/16, height=R*(arch?.46+.56*rng():.61+.82*rng())
     const colour=times([.374,.327,.224],.46+.47*rng())
     const len=R*(1.71+.48*rng()+(j%4===0?.73:0))
     for(let k=0;k<4;k++){
       const dir=a+.113*k,turn=(rng()-.5)*.49
       const width=R*(k?.039+.037*rng():.072+.035*rng())
       const level=height*(.73+.32*rng()),reach=len*(k?.78+.27*rng():1.09)
       const end=drift(palmAxis(v,0),dir+turn,reach)
       end[1]=base(end[0],end[2])-.116
       const spine=[drift(palmAxis(v,level),dir,.65*R)]
       for(const t of [.29,.52,.76]){
         const u=dir+turn*t+.091*sin(4*t+j)
         const p=drift(palmAxis(v,0),u,R*(.87+.34*sin(t*PI))*(1-t*t)+reach*t*t)
         const ground=base(p[0],p[2])
         p[1]=max(ground-.01,v.y+level*(1-t)**1.39)+width*.52*sin(9*t+j)
         spine.push(p)
       }
       spine.push(end)
       const first=g.f.length,steps=k?5:7,sides=k?3:5
       g.branch(spine,[1.06,1.02,.87,.61,.376].map(x=>x*width),times(colour,.71+.691*rng()),steps,sides,.49)
       for(let i=first;i<g.f.length;i++){
          const t=floor((i-first)/(sides+1))/steps
          g.uv[2*i]+=j*.239;g.uv[2*i+1]=g.uv[2*i+1]*.207+k*.155
          for(let l=0;l<3;l++)g.c[3*i+l]*=1-.71*t*t
       }
       b.palmAudit?.roots.push({start:spine[0],end,rad:.376*width,floor:base(end[0],end[2])})
     }
   }
   return
 }
 for(let j=0;j<n;j++){
   const major=j%3===0
   const a=az+(j+.42*rng())*tau/n
   const level=v.h*.23*(major?1.16+.31*rng():.885+.237*rng())
   const span=R*(major?3.43+1.18*rng():1.99+1.43*rng())
   const p=palmAxis(v,level),turn= .17*(rng()-.5),w=R*(major?.204+.073*rng():.119+.066*rng())
   const foot=drift(palmAxis(v,0),a+turn,span)
   foot[1]=base(foot[0],foot[2])-.112
   const spine=[],width=[],bias=.64+rng()*.52
   for(let i=0;i<=10;i++){
    const t=i/10,bow=sin(PI*t),r=R*.22*(1-t)+t*span
    const reach=r+span*(.13*sin(t*PI)+.061*sin(2*t*PI))*bias
    const q=drift(palmAxis(v,level*(1-t)),a+turn*smooth(t)+.036*sin(5.1*t+j)*bow,reach)
    q[1]=p[1]+(foot[1]-p[1])*t+level*(.045*sin(t*PI)+.035*sin(2*PI*t+j))*bow
    spine.push(q)
    width.push(w*(1.56-.462*smooth(t*3)-.38*t+.086*sin(12*t+j)))
   }
   const tone=times([.443,.347,.206],.69+.36*rng())
   const first=g.f.length,steps=major?12:9,sides=major?7:5
   g.branch(spine,width,tone,steps,sides,.72)
   for(let k=first;k<g.f.length;k++){
    const u=floor((k-first)/(sides+1))/steps,ang=((k-first)%(sides+1))*tau/sides
    const grey=.86+.19*cos(2*ang+u*5)+.07*sin(8*u+ang*5)+.21*exp(-7*u)
    const falloff=grey*(1-.64*smooth((u-.64)/.36))*(.43+.57*smooth(u*3.1))
    for(let s=0;s<3;s++)g.c[k*3+s]*=falloff
   }
   // Short spines on mature aerial supports. Do not copy horizontal stem scars onto a root.
   for(let k=first;k<g.f.length;k++)g.uv[2*k+1]*=.27
   for(let k=2;k<8;k+=major?1:2){
     const dir=a+2.4*k,from=spine[k],to=drift(from,dir,width[k]*1.4+.021,-.024)
     g.branch([from,to],[.013,.001],times(tone,.62),1,4,1)
   }
   if(j%2){
    // Younger supports grow in the shaded core, irregularly close to the axis.
    const tip=drift(palmAxis(v,0),a-.13,R*(.66+.746*rng()))
    tip[1]=base(tip[0],tip[2])-.13
    const top=drift(palmAxis(v,v.h*(.198+.048*rng())),a,R*.077)
    const center=drift(mid(top,tip,.45),a+.73,R*(.19+.31*rng()))
    g.branch([top,center,tip],[R*.236,R*.112,R*.075],times(tone,.53+.26*rng()),7,5,.95)
    b.palmAudit?.roots.push({start:top,end:tip,rad:R*.075,floor:base(tip[0],tip[2])})
   }
   b.palmAudit?.roots.push({start:spine[0],end:spine.at(-1),rad:width.at(-1),floor:base(spine.at(-1)[0],spine.at(-1)[2])})
 }
}
