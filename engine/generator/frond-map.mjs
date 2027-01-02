// Fieders and fans are in the same leaf atlas as branched shoots.
// The red channel contains the brightness. Green and blue carry the
// lateral inclination and kink along the individual sections.
import {zufall} from './shapes.mjs'
import {gewebe} from './tissue.mjs'
const {sin,cos,min,max,round,abs,hypot,floor,PI}=Math
const n=x=>round(min(255,max(0,x)))
const ton=(r,x=0,y=0)=>'rgb('+n(r)+','+n(128+118*x)+','+n(128+118*y)+')'
const mix=(x,y,t)=>x+t*(y-x)
export const WEDEL={
  kamm:{name:'Even narrow leaflets',fiedern:65,breite:.836,bogen:.091,fall:.28,b:1.04,lagen:1,durchlass:.135,streu:.15},
  vorhang:{name:'Parallel drooping leaflets',fiedern:68,breite:.857,bogen:.077,fall:.745,b:1.24,lagen:1,durchlass:.18,streu:.18},
  plume:{name:'Feathery arches',fiedern:43,breite:.46,bogen:.116,fall:.573,b:1.1,lagen:2,gruppe:4,durchlass:.21,streu:.22},
  buschig:{name:'Multi-row frond',fiedern:56,breite:.491,bogen:.085,fall:.466,b:1,lagen:2,gruppe:3,durchlass:.19,streu:.21},
  keil:{name:'Split wedge leaflets',fiedern:17,breite:.755,bogen:.163,fall:.223,b:1.195,lagen:2,riss:4,gruppe:2,durchlass:.153,streu:.224},
  bueschel:{name:'Clustered wedge leaflets',fiedern:15,breite:.87,bogen:.129,fall:.316,b:1.498,lagen:2,riss:6,gruppe:3,durchlass:.162,streu:.216},
  segmente:{name:'Divided fan with midrib',streulicht:.015,faecher:59,fall:.59,b:1,lagen:1,durchlass:.177,streu:.134},
  lanzpaar:{name:'Lance-shaped leaflets and terminal pair',streulicht:.091,fiedern:14,breite:.884,bogen:.148,endpaar:true,fall:.278,b:1.453,lagen:1,durchlass:.148,streu:.149}
}
function strich(p,punkte,d,f){
 p.strokeStyle=f;p.lineWidth=d;p.beginPath()
 punkte.forEach(([a,b],i)=>i?p.lineTo(a,b):p.moveTo(a,b))
 p.stroke()
}
function farbflaeche(p,punkte,f){
 p.fillStyle=f;p.beginPath()
 punkte.forEach(([a,b],i)=>i?p.lineTo(a,b):p.moveTo(a,b))
 p.closePath();p.fill()
}
// Longitudinal veins open on the middle rib and rejuvenate at the edge.
// Tilt and light follow the same curve. The local current must not
// Change the previously defined leaf position in the atlas.
function paralleladern(p,punkt,s,B,h,farbe,schlitz,stimmung){
 const r=zufall((Math.imul(Math.round(stimmung*1e6),1739413)^(s*10977))|0)
 const breit=B>.029&&!schlitz
 const n=min(17,max(2,round(244*B)))
 const zaehne=breit?24:14
 p.save();p.clip();p.globalCompositeOperation='source-atop'
 const faerbung=(f,k)=>farbe(h*f,s*k,.42)
 for(let j=1;j<=n;j++){
  const k=(j-.474+r()*.217)/(n+.31),stark=breit?j%4===2:j%3===0
  const an=.005+r()*.068+.022*(1-k),aus=schlitz?.98:.987-r()*.073
  const gleit=.024+(1-k)*.029,neig=.21+.38*r(),dick=stark?.00126:.00074
  const schwung=(r()-.53)*.165,kippe=r()*.387
  const bogen=(u,ab)=>{const a=an+(aus-an)*u,q=sin(a*PI)
   return punkt(a,s*(k*(1-.178*(1-k)*(1-a)**3+schwung*q*(1-k)+.008*sin(12*a+kippe))+ab*gleit*(.5+.5*q)))}
  const griff=ab=>Array.from({length:zaehne},(_,j)=>bogen(j/(zaehne-1),ab))
  p.globalAlpha=stark?.645:.37
  strich(p,griff(-.49),dick*1.63,faerbung(.78,neig+.296))
  p.globalAlpha=stark?.722:.408
  strich(p,griff(.29),dick,faerbung(1.195,neig-.228))
 }
 // Fine light hem and locally something darker, dead tissue.
 if(breit||schlitz){
  const k=schlitz?.737:.94
  p.globalAlpha=.81
  strich(p,Array.from({length:27},(_,i)=>punkt(.047+k*i/26,s*.98)),.00161,faerbung(1.16,.52))
  if(r()<.40)for(let i=0;i<5;i++){
   const t=.42+r()*.555,a=.585+r()*.376,[u,v]=punkt(t,s*a)
   const R=.0011+r()*.0031
   p.fillStyle=faerbung(.702,.61)
   p.globalAlpha=.56;p.beginPath();p.ellipse(u,v,1.58*R,R,.23,0,2*PI);p.fill()
   p.fillStyle=faerbung(.577,.22)
   p.beginPath();p.ellipse(u,v,1.11*R,R*.62,.234,0,2*PI);p.fill()
  }
 }
 p.restore()
}
// All inclinations, including the darker back folds, are
// The tip ends in its own field.
function fieder(p,x,y,d,L,B,h,bieg,zug,einriss,z,seite,layout){
 const schraeg=z(-.294,.317),hang=z(-.373,.269)
 const zunge=einriss?round(z(.74,1.42)*einriss):1
 const schnitte=einriss?Array.from({length:zunge},()=>z(.621,.918)):[],a=z(.588,1.323)
 const achse=t=>[x+d*L*t,y+zug*t+bieg*sin(t*PI)*(.67+.33*t)]
 if(layout)layout.push({axis:achse,side:d,half:B,tint:h,split:einriss||0,jitter:a,terminal:false})
 const breite=t=>einriss?(.136+.864*Math.pow(t,.721))*(.942+.058*sin(21*t)):Math.pow(max(0,sin(PI*Math.pow(t,.748))),.738)*(1.054-.234*t)
 const punkt=(t,b)=>{
  const [u,v]=achse(t),er=b*breite(t)
  const well=.034*sin(19*t+b*3.13+a)+.02*sin(32*t+a*7.33)+.052*(t-.5)*b
  return [u-d*er*B*.159,v+B*er*(1+well)]
 }
 const rgb=(licht,k,t=0)=>ton(licht,d*(hang+.24*t),schraeg+.676*k*seite)
 const spiegel=einriss?.71:.55
 const start=achse(0),ende=achse(1)
 for(const s of [-1,1]){
  const g=p?.createLinearGradient(...start,...ende)
  g?.addColorStop(0,rgb(.729*h+10*s,s*.51))
  g?.addColorStop(.33,rgb(.958*h+13*s,s*.37,.4))
  g?.addColorStop(.79,rgb(1.051*h+16*s,s*spiegel,.7))
  g?.addColorStop(1,rgb(.955*h+14*s,s*.71,.86))
  const kanten=B>.028?26:15
  const P=Array.from({length:kanten+1},(_,j)=>punkt(j/kanten,s))
  if(einriss){
   for(let j=0;j<zunge;j++){
    const a=1-j/zunge,b=1-(j+1)/zunge
    P.push(punkt(z(.906,1),s*(a-.047)))
    P.push(punkt(z(.899,1),s*(b+.022)))
    P.push(punkt(schnitte[j],s*b))
   }
  }
  for(let i=14;i>=0;i--)P.push(achse(i/14))
  if(!p)continue
  farbflaeche(p,P,g)
  if(B>.009)paralleladern(p,punkt,s,B,h,rgb,einriss,a) }
 if(p)strich(p,Array.from({length:14},(_,j)=>achse(.948*j/13)),min(.0027,max(.00077,B*.047*a)),rgb(h*1.216,.012,.2))
}
function plume(p,F,z,k,layout){
 const N=F.fiedern+round(z(-.095,.095)*F.fiedern),D=.832/N,lage=F.lagen>1&&k===1
 const roll=z(-.12,.12)
 for(let s of [-1,1]){
  let phase=0,stimmung=1,takt=1,winkel=0
  for(let j=0;j<N;j++){
   if(!F.gruppe||j%F.gruppe===0){
    phase=z(-.26,.26);stimmung=z(.84,1.09);takt=z(.894,1.12);winkel=z(-.029,.026)
   }
   const v=min(.993,max(.002,(j+.48+phase+.211*s+(lage?.42:0)+z(-.096,.096))/N))
   const y=.013+v*(F.endpaar?.765:.823)
   const L=.479*(.426+.574*Math.pow(max(0,sin(PI*(.052+.947*v**1.19))),.514))*stimmung*z(.865,1.096)
   const b=F.breite*D*.596*z(.792,1.19)
   const h=z(124,172)*takt*(lage?.941:1.04)
   const zug=F.bogen*(.43+.75*v)+.069*v**3+winkel+.014*s+z(-.013,.018)
   const biege=z(-.032,.029)+roll*s*.17
   fieder(p,.5,y,s,min(.485,L),b,h,biege,min(zug,.982-y),F.riss,z,s,layout)
  }
  // A final pair lies close to the spear slightly inclined from the axis.
  fieder(p,.5,F.endpaar?.754:.801,s,F.endpaar?z(.116,.194):z(.025,.092),max(.007,D*(F.endpaar?.358:.51)),z(148,185),.014,F.endpaar?.231:.193,0,z,s,layout)
  if(layout)layout.at(-1).terminal=true
 }
 if(!p)return
 farbflaeche(p,[[.487,0],[.513,0],[.502,.786],[.5,.996],[.498,.77]],ton(137,-.21,.06))
 farbflaeche(p,[[.495,0],[.502,0],[.5,.992]],ton(182,.23,.06))
}
function hand(p,F,z,k,layout){
 const N=F.faecher+round(z(-5,5)),schritt=.982/N
 for(let j=0;j<N;j++){
  const u=.009+schritt*j,v=1-abs(2*u-1),basis=z(.262,.625)+v*.118
  const hoehe=z(.878,.99)-.058*(1-v)+.014*sin(u*16+k),breite=z(.632,.998),falte=z(-.11,.16)
  const hell=z(121,169)+12*v,knick=z(.61,.86),e=z(.084,.316)
  const x=t=>u+schritt*(.5+falte*t+.054*sin(t*8+k)+.113*sin(u*34+k)*t**3)+.008*(sin(t*3+k)-sin(k))
  const mitte=t=>[x(t),t*hoehe]
  if(layout)layout.push({fan:true,axis:mitte,half:schritt*.5,join:basis,width:breite,tint:hell,jitter:knick})
  if(!p)continue
  for(const s of [-1,1]){
   const rand=t=>[x(t)+schritt*s*.5*(t<basis?1.073:breite*(1-.947*((t-basis)/(1-basis))**6)),t*hoehe]
   const f=p.createLinearGradient(0,.01,0,hoehe)
   f.addColorStop(0,ton(hell*.59+9*s,-s*.284,-.15))
   f.addColorStop(.33,ton(hell+17*s,-s*.43,.01))
   f.addColorStop(.72,ton(hell*1.037+17*s,-s*.91,.19))
   f.addColorStop(1,ton(hell*.85-15*s,-s*.31,e))
   const a=Array.from({length:25},(_,i)=>rand(i/24)),b=Array.from({length:25},(_,i)=>mitte(1-i/24))
   farbflaeche(p,[...a,...b],f)
   // Shine on the fold, two matt nerves between tip and valley.
   p.save();p.clip();p.globalAlpha=.60
   for(const v of [.42,.814,.967]){
    const R=Array.from({length:18},(_,i)=>{
     const t=.015+.958*i/17,[x,y]=rand(t),[u]=mitte(t)
     return [mix(u,x,v),y]
    })
    strich(p,R,v>.85?.00161:.00086,ton(hell*(v<.6?1.18:.801),-s*(v>.85?.225:.632),.193))
   }
   p.restore()
  }
  strich(p,Array.from({length:17},(_,i)=>mitte((.597+.356*knick)*i/16)),.00172,ton(hell*1.184,.11,-.095))
 }
}
function traube(p,z){
 // Berries belonging to the same stalk are placed from rear to front
 // Each ball carries its own inclination in the fruit skin.
 const kugeln=[]
 for(let j=0;j<21;j++){
  const a=(j-10)/10,start=[.5,z(.066,.279)],d=z(.56,.71)-.20*a*a
  const x=t=>.5+.442*a*sin(t*1.85)+.038*sin(j+t*8)*t
  const y=t=>start[1]+d*t
  const P=Array.from({length:19},(_,i)=>[x(i/18),y(i/18)])
  strich(p,P,z(.003,.011),ton(63))
  for(let i=2;i<=18;i++){
   const u=i/18,v=z(.009,.027)
   kugeln.push([x(u)+z(-v*.5,v*.5),y(u),v,z(108,186),z(0,1)])
  }
 }
 strich(p,[[.5,0],[.5,.32]],.03,ton(82))
 for(const [x,y,r,h] of kugeln.sort((a,b)=>a[4]-b[4])){
  const f=p.createRadialGradient(x-.26*r,y-.26*r,r*.053,x,y,r)
  f.addColorStop(0,ton(h*1.27,-.32,.37))
  f.addColorStop(.3,ton(h,-.075,.079))
  f.addColorStop(1,ton(h*.793,.29,-.48))
  p.fillStyle=f;p.beginPath();p.arc(x,y,r,0,2*PI);p.fill()
 }
}
function frondStream(saat,k){
 const r=zufall((saat^Math.imul(186271,k+1))|0)
 return (a,b)=>a+r()*(b-a)
}
// Replay the atlas drawing sequence without a canvas. In particular all
// split-tip draws run here too, keeping the following attachment points exact.
export function frondLayout(F,saat){
 return [0,1,2].map(k=>{
  const layout=[]
  ;(F.faecher?hand:plume)(null,F,frondStream(saat,k),k,layout)
  return layout
 })
}
export function paintPinna(p,split,seed){
 fieder(p,0,0,1,1,.08,149,0,0,split,frondStream(seed,0),1)
}
export function fiederbild(p,H,F,saat){
 for(let k=0;k<4;k++){
  const z=frondStream(saat,k)
  p.save();p.translate(k%2*H,floor(k/2)*H)
  p.clearRect(0,0,H,H)
  p.beginPath();p.rect(0,0,H,H);p.clip()
  p.translate(.01*H,.99*H);p.scale(.98*H,-.98*H)
  p.lineCap='round';p.lineJoin='round'
  if(k===3)traube(p,z)
  else if(F.faecher)hand(p,F,z,k)
  else plume(p,F,z,k)
  p.restore()
  if(k<3)gewebe(p,k%2*H,floor(k/2)*H,H,saat+92387*k,F.endpaar?1.021:F.faecher?1.09:.735)
 }
}

