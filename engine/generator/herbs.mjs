// Free sprites and flowers are organs in the same plan of surface construction as the
// Palmwedel. All dimensions before the common conversion into meters.
import {tau,up,plus,sk,sum,norm,ebene,bogen,kreuz,farbe,atlas,kl,s,mischen as mix} from './surfaces.mjs'
import {SPREITEN,grundbreite} from './herb-profiles.mjs'
import {blueten} from './flowers.mjs'
const {cos,sin,PI,abs,max,min,sqrt,pow,round,hypot,floor}=Math
const gold=PI*(3-sqrt(5))
export const stiel=[[1,3],[2,3],[3,3],[3,4],[4,5],[6,6],[9,7],[13,9]]
export const achse=[[2,4],[3,5],[5,6],[6,8],[9,10],[13,13],[17,17]]
const gross=[[4,2],[5,2],[6,2],[6,4],[8,4],[12,4],[14,6],[18,8],[22,10],[28,14]]
const klein=[[2,2],[3,2],[4,2],[5,2],[6,4],[8,4],[11,6],[16,8]]
const band=[[4,1],[5,1],[6,2],[8,2],[10,2],[14,2],[18,4],[22,4]]
const spross=[.312,.463,.139],oliv=[.29,.336,.124]
export function stab(o,name,fn,r,c,w,optionen={}){
 const {netz=stiel,ende=.648,elter,ort=1,...opt}=optionen
 return o.rohr(name,'bark',netz,w,fn,typeof r==='function'?r:t=>r*mix(1,ende,t),c,{artnr:5,elter,ort,...opt})
}
function wurzeln(o,P,L,R,elter,ort=0){
 const z=o.quellen.wurzeln,W=o.p.wurzeln,ph=z(0,tau)
 for(let i=0;i<W.zahl;i++){
  const w=ph+tau*(i+z(-.146,.146))/W.zahl,l=L*z(.71,1.22)*W.weite,f=z(-.31,.31)*W.schwung
  const u=ebene(w),v=ebene(w+PI/2),tief=max(.177,P[1]+.137)*z(1,1.5)
  const fn=t=>plus(plus(plus(P,u,l*t),v,l*f*t*sin(4*t)),up,-tief*(t*.662+.338)*t)
  stab(o,'Wurzelfaser',fn,R*W.dicke*z(.64,1.13),[.362,.247,.131],.331,{netz:[[2,3],[3,3],[4,4],[6,5],[9,6]],artnr:12,elter,ort,hinten:true,ende:0,optional:{wert:z(.21,.497)}})
 }
}
// Curved center rib with continuously turned cross section.
// At the base, the two side lobes can run back under the base.
function blatt(o,P,w,an,fall,L,gesund,elter,opt={}){
 const {p,f}=o,z=o.quellen.blaetter,b=p.blaetter
 const h=z(.817,1.107),d=z(-.243,.243)*b.flach,roll=z(-.233,.233),drall=z(-.488,.488)*(opt.drall??1)
 const ph=z(0,tau),g=L*f.b*b.breite*.5*z(.91,1.08)
 const r=t=>an-fall*(.339*t+.661*t*t)+.042*sin(5*t+ph)*t
 const a=t=>w+d*t,mitte=bogen(P,t=>ebene(a(t),r(t)),L)
 const form=t=>{
  const v=ebene(a(t),r(t)),quer=ebene(a(t)+PI/2),normal=kreuz(quer,v),winkel=roll+drall*t
  return [plus(sk(quer,cos(winkel)),normal,sin(winkel)),plus(sk(normal,cos(winkel)),quer,-sin(winkel)),v]
 }
 const hell=sk(farbe([.11,.239,.062],[.289,.46,.126],.5+.5*b.farbe),h)
 const alt=f.rost?[.595,.296,.113]:[.423,.373,.122]
 const c=opt.ton??farbe(farbe(hell,[.356,.545,.151],.49*max(0,gesund-1)*3),alt,kl((.78-gesund)*(f.rost?2.16:.822)))
 const schild=f.herz??0,rand=f.welle??.022,paar=!!f.fiedernZahl
 const lage=(t,u)=>{
  const [v,n,j]=form(t),x=2*u-1,q=abs(x),b=grundbreite(f,t)
  const schief=x*(1+((f.schief??0)+.036*sin(ph+2*t))*x)
  const w=g*b*schief*(1+.043*sin(7*t+ph+x)+.027*sin(17*t+ph))
  const p=plus(mitte(t),v,w)
  const bucht=schild*L*(f.pfeil?1.381:.962)*q**1.66*pow(max(0,sin(PI*min(1,t/.78))),.495)*(1-t)**3*2.844
  const k=g*b*((f.relief??.053)*q-.284*q**2.39+rand*sin(32*t+ph+1.91*x)*q*q)
  const ort=plus(plus(p,j,-bucht),n,k)
  // The bending stiffness causes a tip to fall down to the ground in
  // the horizontal run out. The stem remains at its origin.
  const polster=min(.658,P[1]-.023)
  if(polster>0&&ort[1]<polster+.013)ort[1]=.013+polster*Math.exp((ort[1]-.013)/polster-1)
  return ort
 }
 const ton=(t,x)=>sk(c,(.812+.241*t+.041*cos(4.6*x+ph)+.041*sin(3.35*t))*(1+.121*abs(x-.5)))
 const feld=opt.feld??(z()>.5?0:1)
 const st=opt.netz??(f.b<.118?band:g>.823&&!paar?gross:klein)
 const uv=(t,u)=>atlas(feld,!paar&&(t===0||t===1)?.5:u,t)
 return o.blatt('Spreite',st,(opt.wert??1)*(.879+sqrt(g*L))*2.67,lage,ton,{
  vorne:!paar,hinten:!paar,feld,koordinate:uv,ansatz:P,elter,ort:opt.ort??1,
  wind:(t,x)=>.282*t**1.3*(.518+.09*L)*(.84+.32*abs(x-.5)),optional:opt.optional
 })
}
function kranz(o,P,stock){
 const {p,f}=o,{blaetter:b,aeste:a,stamm:h}=p,z=o.quellen.aeste
 const n=a.triebe,ph=z(0,tau),lang=h.aufbau==='stiel',k=lang?2.75:.705
 for(let j=0;j<n;j++){
  const r=j/max(1,n-1),jung=r**1.57,w=ph+gold*j+z(-.14,.14),v=ebene(w),q=ebene(w+PI/2)
  const len=a.laenge*z(.854,1.088)*k*(f.pfeil?.693:1)*(lang?1.98+.798*r:.577+.357*r)
  const e=1.006+.538*r+z(-.067,.067),d=lang?.27*.81:.44,rc=.115*a.dicke
  const ach= bogen(P,t=>ebene(w,e-d*t),len)
  const st=stab(o,'Blattstiel',ach,rc*(lang?1.08:.81),(t,u)=>sk(spross,.72+.26*t+.075*sin(u*7)),.82+len*.111,{elter:stock,seite:q,netz:lang?stiel:[[1,3],[2,3],[2,5],[3,6],[5,7]]})
  const e0=lang?(f.pfeil?-.012+1.031*jung:-.235+.976*jung):.582+1.06*jung+(f.zahn?.161*(1-jung):0)
  const neigung=e0+(a.steil-1)*.706+z(-.118,.093)
  const fall=(lang?.535:f.fiedernZahl?1.463:1.027)*b.flach*(1-.59*jung)*z(.86,1.117)
  const L=b.groesse*(lang?4.71:7.39)*z(.862,1.13)*(1-.461*jung**4)
  blatt(o,ach(1),w,neigung,fall,L,.51+.69*r,st)
 }
}
function scheiden(o,P,stock){
 const {p}=o,{stamm:h,aeste:a,blaetter:b}=p,z=o.quellen.stamm,g=o.quellen.aeste
 const n=h.zahl,ph=z(0,tau)
 let spitze
 for(let i=0;i<n;i++){
  const az=ph+gold*i,r=ebene(az),u=ebene(az+PI/2),m=i===0?1:z(.586,.814)
  const h0=h.hoehe*h.stauchung*8.14*m,R=h.dicke*m*.394
  const k=(i?.282:.038)*h.spreizung*h.biegung
  const start=plus(P,r,i?R*2.39:0),fn=t=>plus(plus(start,up,t*h0),r,k*h0*t)
  const tige=stab(o,'Scheinstamm',fn,t=>R*(1.106-.539*t),(t,w)=>farbe([.363,.247,.113],[.425,.559,.183],.409+.439*t+.19*cos(5*w+3*t)),3.49,{netz:achse,seite:u,elter:i?undefined:stock,neigung:.295,rippen:(t,w)=>1+.046*cos(6*w+t*2)})
  const nw=max(4,round(a.triebe*m)),phi=az+g(0,PI)
  for(let j=0;j<nw;j++){
   const t=j/(nw-1),links=j%2===0
   const w=phi+j*(h.stellung==='zeile'?PI:gold)+g(-.159,.159)
   const ans=.546+.454*t,y=.423+1.043*t,z1=g(-.113,.113)
   const d=a.laenge*g(1.47,2.52)*m
   const lauf=bogen(fn(ans),x=>ebene(w,y+.209-.285*x),d)
   const ort=stab(o,'Blattstiel',lauf,.132*m*a.dicke,spross,.962,{seite:ebene(w+PI/2),elter:tige,ort:ans})
   blatt(o,lauf(1),w,y-.161+z1+(a.steil-1)*.49,(1.094-.711*t)*b.flach,b.groesse*m*g(5.47,6.99)*(1-.379*t**7),.562+.693*t,ort)
  }
  if(!i)spitze={P:fn(1),stock:tige}
 }
 return spitze
}
function strauch(o,P,stock){
 const {p,f}=o,{stamm:h,aeste:a,blaetter:b}=p,z=o.quellen.aeste,k=o.quellen.stamm
 const n=h.zahl,m=a.triebe,ph=k(0,tau),spitzen=[]
 for(let i=0;i<n;i++){
  const w=ph+i*gold+z(-.236,.236),v=ebene(w),u=ebene(w+PI/2)
  const H=h.hoehe*h.stauchung*8.15*(i?k(.674,.945):1),D=i?H*k(.377,.645)*h.spreizung:k(.27,.64)
  const fn=t=>plus(plus(plus(P,up,H*t),v,D*t+.171*h.biegung*sin(4*t)),u,.125*h.biegung*t*sin(5*t))
  const st=stab(o,'Spross',fn,.147*h.dicke,(t,w)=>farbe([.286,.218,.14],spross,.11+.89*t+.085*sin(9*w)),2.269,{seite:u,elter:stock,ende:.365,netz:achse})
  for(let j=0;j<m;j++){
   const t=.265+.708*(j/(m-1)),winkel=w+gold*j+z(-.215,.215),paar=h.stellung==='paar'?2:1,lang=a.laenge*z(1.23,1.79)*(1-.446*t)
   for(let v=0;v<paar;v++){
    const az=winkel+v*PI,an=z(.29,.799)+.479*(a.steil-1)
    const lauf=bogen(fn(t),x=>ebene(az,an+x*.163),lang)
    const arm=stab(o,'Seitentrieb',lauf,a.dicke*.056,spross,.411,{elter:st,ort:t,seite:ebene(az+PI/2)})
    const l=b.groesse*z(2.067,2.967)*(1.26-.352*t)*(f.doppelt?1.56:paar===2?1.49:1.027)
    blatt(o,lauf(1),az,an*.625,.967*b.flach,l,.635+.583*t,arm,{netz:klein})
   }
  }
  spitzen.push({P:fn(1),stock:st})
 }
 return spitzen
}
// The sticky drive and its contact points share the straight middle axis
// the host. The changing blades sit at real knots.
function bruch(q,ring,laenge,ph,ziel){
 // The last edge obtained at each stage is directly on the
 // Fracture area. The highest point follows the fiber on one side.
 q.ring=ring
 const fn=q.fn
 q.fn=(t,x,...reste)=>{
  const a=fn(t,x,...reste)
  if(t===ring||abs(t-ring)<1e-6){
   const b=tau*x+ph
   a.p=plus(a.p,ziel,laenge*(.42+.548*sin(b)+.154*sin(3*b+ph)+.133*cos(5*b)))
   // The GLB reader calculates this height from the final wood position.
   if(q.material==='bole')a.f=a.p[1]-.2*hypot(a.p[0],a.p[2])
   a.c=sk(a.c,1.14+.053*cos(4*b))
  }
  if(t===1)a.c=sk(a.c,1.38)
  return a
 }
 return q
}
function kletterer(o,P,stock){
 const {p}=o,{stamm:h,aeste:a,blaetter:b,lianen:l}=p,z=o.quellen.lianen,k=o.quellen.stamm
 const H=h.hoehe*h.stauchung*11.42,R=.645*h.dicke,neig=ebene(k(0,tau)),w=z(0,tau)
 const delta=k(.541,1.382)*h.biegung,u=ebene(w+PI/2)
 const m=t=>plus(plus(plus(P,up,H*t-.318*(1-s(t/.237))),neig,delta*t+.497*sin(6*t)),u,.376*sin(4.1*t)*t)
 const radius=t=>R*(1.053-.481*t+.846*(1-t)**8+.063*sin(12*t))
 const W=o.rohr('Trägerholz','bole',[[5,5],[6,7],[8,8],[10,10],[14,12],[18,16]],17.6,t=>m(t*1.055),t=>radius(t)*(1-s((t-.974)/.026)),[.644,.719,.59],{elter:stock,artnr:128,hinten:true,neigung:1.64,rippen:(t,x)=>1+.093*sin(5*x+t)+.051*cos(3*x+t*9)})
 bruch(W,.974,.562,w,up)
 for(let j=0;j<3;j++){
  const t=[.686,.824,.205][j],a=w+[2.535,3.911,3.141][j],v=ebene(a),L=k(1.437,2.31)
  const fn=x=>plus(plus(plus(m(t),v,L*x),up,L*x*(.375+.682*x)),u,.121*sin(4*x))
  stab(o,'Totast',fn,x=>radius(t)*.639*sqrt(1-x),[.248,.187,.134],1.054,{artnr:4,elter:W,ort:t/1.055,hinten:true,netz:[[2,3],[4,4],[5,6],[7,9]],optional:{wert:.703-t*.147}})
 }
 const eins=wind=>plus(m(wind),ebene(windung(wind)),radius(wind)*.976)
 const windung=t=>w+3.786*t+.278*sin(t*5)
 const fn=t=>eins(t*.941)
 const tr=stab(o,'Kletterachse',fn,.133*l.dicke,spross,11.771,{netz:[[8,4],[10,5],[13,6],[15,7],[19,8],[24,10]],seite:ebene(w),ende:.784})
 const n=a.triebe
 for(let j=0;j<n;j++){
  const t=.15+.835*j/(n-1),az=windung(t*.941)+(j%2?-1:1)*z(.573,1.125)
  const len=a.laenge*z(.88,1.947)*(1+.187*t),an=z(.135,.726)+.326*(a.steil-1)
  const x=bogen(fn(t),u=>ebene(az,an-.162*u),len)
  const q=stab(o,'Blattstiel',x,.067*a.dicke,spross,.806,{elter:tr,ort:t,seite:ebene(az+PI/2)})
  blatt(o,x(1),az,an-.623+.267*(1-t)**3,1.155*b.flach,b.groesse*z(3.256,3.993)*(.661+.532*t),.645+.493*t,q)
  if(j%Math.max(1,Math.round(2/Math.max(.1,l.menge)))===0&&l.menge>.1){
   const d=z(.63,.98),g=z(.123,.292),u=ebene(az+PI/2)
   const anker=t0=>{const h=t*.941*(1-d*.31*t0);return plus(plus(m(h),ebene(windung(.941*t)),radius(h)*(.976-.542*t0**3)),u,g*sin(PI*t0))}
   stab(o,'Haftwurzel',anker,.059*l.dicke,[.437,.321,.158],.276,{artnr:12,elter:tr,ort:t,netz:[[2,3],[3,4],[6,5],[9,6]],optional:{wert:.642},hinten:true,ende:0})
  }
 }
 return {P:fn(1),stock:tr}
}
function rasen(o,P,stock){
 const {p}=o,{stamm:h,aeste:a,blaetter:b}=p,z=o.quellen.stamm,k=o.quellen.aeste,ph=z(0,tau)
 for(let j=0;j<h.zahl;j++){
  const v=ebene(j*gold+ph),d=j?sqrt(j/h.zahl)*h.spreizung*2.35:0
  const p0=j?plus(plus(P,v,d),up,-.235):P,m=z(.625,1.129),n=a.triebe
  for(let i=0;i<n;i++){
   const w=ph+i*gold+j*.433+k(-.23,.23),r=i/n
   const e=.537+.991*r+(.35*a.steil-.35)
   blatt(o,p0,w,e,k(.457,1.153)*b.flach*(1-.661*r),b.groesse*m*k(4.611,8.514)*h.hoehe,.516+.606*r,j?null:stock,{drall:h.biegung*(o.f.parallel>10?5.83:3.244),netz:band})
  }
 }
}
function polster(o){
 const {p}=o,{stamm:h,aeste:a,blaetter:b}=p,z=o.quellen.stamm,v=o.quellen.aeste,ph=z(0,tau)
 for(let j=0;j<h.zahl;j++){
  const w=j*gold+ph,r=j?z(1.218,2.257):3.274
  const P=plus([0,-.224,0],ebene(w),j?h.spreizung*(2.5+.231*j):0)
  const H=r*z(.672,.867)*h.hoehe
  const fn=t=>plus(P,up,H*t)
  const rad=t=>r*sqrt(max(0,1-t*t))
  const ton=sk([.213,.333,.132],z(.84,1.196))
  // A polar map avoids a visible seam through the middle.
  const koordinate=(t,x)=>{const a=tau*x+w,l=.47*sqrt(max(0,1-t));return atlas(2,.5+l*cos(a),.5+l*sin(a))}
  const q=o.rohr('Mooskissen','spray',[[4,7],[6,9],[8,13],[11,17],[16,21]],4*r,fn,rad,(t,w)=>sk(ton,.702+.682*t+.152*cos(3*w+t*7)+.104*cos(14*w-t*31)),{artnr:0,koordinate,hinten:true,rippen:(t,x)=>1+.077*sin(x*5+t*4)+.05*cos(x*8-2*t)})
  for(let i=0;i<a.triebe;i++){
   const t=.241+.739*(i+.33)/a.triebe,u=gold*i+w,k=ebene(u),d=ebene(u+PI/2)
   const m=plus(fn(t),k,rad(t)*(.885+.057*t)),L=b.groesse*v(.397,.773)
   const lage=(s,x)=>plus(plus(plus(m,ebene(u,.455+.974*t),L*s),d,(2*x-1)*L*.936),k,-L*(2*x-1)**2*.356)
   o.blatt('Moostriebe',[[1,2],[2,2],[3,2],[4,2]],.164,lage,sk(ton,v(.952,1.444)),{feld:i%2,ansatz:m,elter:q,wind:.006})
  }
 }
}
function ranken(o,P,stock){
 const {p}=o,{stamm:h,blaetter:b,aeste:a,lianen:l}=p,z=o.quellen.lianen
 const w=z(0,tau),H=h.hoehe*10.8
 const fn=t=>plus(plus(plus(P,up,H*t),ebene(w),2.235*sin(4*t)*t),ebene(w+PI/2),1.032*sin(7*t)*t)
 const draht=stab(o,'Liane',fn,t=>.276*h.dicke*(1-.317*t),[.359,.254,.128],6.82,{netz:[[10,5],[13,6],[17,8],[22,9],[26,12],[32,14]],artnr:4,elter:stock,rippen:(t,x)=>.973+.157*cos(3*x+t*31)})
 for(let i=0;i<2;i++){
  const R=t=>plus(fn(t),ebene(w+PI*i+t*11.922),.292*h.dicke*(1-.312*t))
  stab(o,'Ranke',R,.084*l.dicke,oliv,2.104,{netz:[[17,3],[21,4],[32,5],[37,7]],artnr:4})
 }
 for(let i=0;i<a.triebe;i++){
  const t=.38+.61*i/(a.triebe-1),az=w+gold*i
  for(const cote of [-1,1]){
   const w=az+cote*.846,auf=z(.271,.812)
   const zweig=bogen(fn(t),x=>ebene(w,auf-.168*x),a.laenge*z(.626,1.461))
   const arm=stab(o,'Blattstiel',zweig,.075*a.dicke,spross,.574,{elter:draht,ort:t})
   blatt(o,zweig(1),w,auf*.933,.723*b.flach,b.groesse*z(3.221,4.018),.879,arm,{netz:klein})
  }
 }
 return {P:fn(1),stock:draht}
}
function besatz(o){
 const {p,f}=o,{stamm:h,lianen:l,blaetter:b,aeste:a}=p,z=o.quellen.lianen,g=o.quellen.stamm
 const w=g(0,tau),v=ebene(w),H=h.hoehe*10.88
 let knospe
 const ort=plus([0,H,0],v,-3.815),seite=ebene(w+PI/2)
 const ast=t=>plus(plus(plus(ort,up,t*1.26+.26*sin(t*6.2)),v,t*7.63),seite,.133*sin(5*t))
 const faser=[.207,.168,.104]
 const fuss=t=>plus(plus(plus(ort,up,-(1-t)*(H+.213)),v,.847*sin(4*t)*(1-t)),seite,.563*sin(PI*t))
 const traeger=stab(o,'Astgabel',fuss,t=>(.514+.413*(1-t)**6-.209*t)*h.dicke,faser,16.315,{netz:achse,artnr:4,rippen:(t,x)=>1+.123*cos(5*x+3*t)})
 for(const j of [1,-1]){
  const t=j===1?1:.741
  const zweig=stab(o,'Totast',r=>plus(plus(plus(fuss(t),up,(1.02+.694*r)*r),v,-1.47*r),seite,j*1.467*r),r=>.285*h.dicke*(1-.41*r)*(1-s((r-.926)/.074)),faser,4.211,{artnr:4,elter:traeger,ort:t,hinten:true,netz:[[2,3],[3,4],[4,5],[5,7],[7,9]]})
  bruch(zweig,.926,.309,w+j,up)
 }
 const st=stab(o,'Trägerast',ast,t=>.376*h.dicke*(1-.45*t)*(1-s((t-.969)/.031)),faser,14.322,{elter:traeger,hinten:true,netz:[[5,4],[7,5],[9,6],[14,9],[22,11]],artnr:4,seite:up,rippen:(t,x)=>1+.111*sin(7*x+t)})
 bruch(st,.969,.328,w+.87,v)
 for(let i=0;i<a.triebe;i++){
  const t=.13+.729*(i+z(-.109,.109))/(a.triebe-1),P=ast(t),az=w+(i%2?-1:1)*z(.54,2.56),L=min(z(.472,.929)*H*b.groesse,H-.352)
  const d=ebene(az),u=ebene(az+PI/2),m=z(.49,1.26),k=z(.161,.317)
  const fn=s=>plus(plus(plus(P,up,-s*L),d,m*sin(s*4)*(.941-.448*s)+k*sin(s*18)),u,k*sin(s*12))
  const faden=stab(o,'Hängetrieb',fn,.024*l.dicke,[.353,.447,.295],1.21,{netz:[[6,3],[10,3],[14,4],[19,4],[27,5]],seite:u,elter:st,ort:t,hinten:true,ende:0,hangend:true})
  if(i===Math.floor(a.triebe/2)){
   faden.ring=1/3;knospe={P:fn(1/3),stock:faden,ort:1/3}
  }
  const c=sk(f.filz?[.355,.459,.299]:[.407,.509,.443],z(.846,1.127))
  if(f.geteilteSpitzen){
   // Between the larger, individually bent leaves stand
   // The hairy side twigs in a tuft. They remain on the thread.
   for(const v of [u,d]){
    o.blatt('Seitenfäden',[[4,1],[6,1],[9,2],[13,2]],1.921,(s,x)=>plus(fn(s),v,(x-.5)*L*.252*(sin(PI*s)**.447)),sk(c,.791),{elter:faden,ansatz:P,wind:.034,feld:3})
   }
  }
  if(f.filz)for(let j=0;j<2;j++){
   const v=ebene(az+PI/2*j)
   o.blatt('Thallus',[[4,2],[6,2],[9,2],[13,2],[17,4]],1.597,(s,x)=>plus(fn(s),v,(x-.5)*L*.294),c,{elter:faden,ansatz:P,wind:.073,feld:j})
  }else for(let j=0;j<12;j++){
   const v=(j+.37)/12
   blatt(o,fn(v),az+gold*j,z(-.819,.117),z(.823,1.821),z(.743,1.689),.781,faden,{ort:v,ton:c,netz:[[2,1],[3,1],[5,1],[7,2],[9,2]],drall:2.9})
  }
 }
 return knospe
}
// The radial sprite shares a center with the stem.
// The water line around the whole edge remains the same as a floating leaf.
function wasser(o,P,stock){
 const {p,f}=o,{stamm:h,aeste:a,blaetter:b}=p,z=o.quellen.aeste,g=o.quellen.stamm
 const n=a.triebe,ph=g(0,tau),teller=!!f.rand,H=h.hoehe*(teller?1.476:6.164)
 const R=b.groesse*(teller?3.865:2.614)
 for(let i=0;i<n;i++){
  const klein=teller&&i>0,w=ph+tau*i/(teller?n-1:n)
  const r=R*(klein?z(.438,.685):z(.806,1)),v=ebene(w)
  const q=plus([0,H*(teller?1:z(.699,1.261)),0],v,teller?i?R*1.93:0:R*z(1.071,1.477))
  const st=stab(o,'Blattstiel',t=>sum(P,q,t),.114*a.dicke,spross,.72,{elter:stock,seite:ebene(w+PI/2)})
  const farbwert=sk(teller?[.298,.437,.131]:[.185,.345,.216],z(.81,1.12))
  const neigung=teller?0:z(-.116,.332)
  const wi=(t,x)=>w+tau*x
  const lage=(t,x)=>{
   const a=wi(t,x),riss=teller?max(0,cos(a-w))**318:0
   const z=teller?r*(.018*t+f.rand*1.77*s((t-.856)/.144)*(1-.812*riss)):r*(.253*t*t+.054*t*t*sin(7*a)+neigung*cos(a)*t)
   const d=r*(teller?t+.066*sin(t*PI)-.055*riss*t**8:t*(1+.052*sin(5*a+.515*t)))
   return plus(plus(q,ebene(a),d),up,z)
  }
  const ton=(t,x)=>farbe(sk(farbwert,.893+.205*t+.065*sin(6*wi(t,x))),[.449,.214,.114],teller?s((t-.911)/.089)*.619:0)
  const uv=(t,x)=>atlas(0,.5+.492*t*cos(tau*x),.5+.492*t*sin(tau*x))
  o.blatt('Schwimmblatt',[[4,12],[5,16],[7,19],[8,24],[11,28],[15,34],[19,40]],r*7.442,lage,ton,{vorne:true,elter:st,ansatz:q,wind:teller?.005:.033,koordinate:uv})
 }
 const ast=t=>plus(plus(P,up,H*t),ebene(ph+.74),t*(teller?.92*R:.454*R))
 const st=stab(o,'Blütenstiel',ast,.108,spross,.84,{elter:stock})
 return {P:ast(1),stock:st}
}
export function kraut(o){
 const {p}=o,h=p.stamm,form=h.aufbau,z=o.quellen.bewuchs
 o.f=SPREITEN[p.blaetter.form]
 if(!o.f)throw Error('Choose a blade shape')
 const P=[0,.193,0],stock=()=>stab(o,'Rhizom',t=>[0,-.238+.431*t,0],.255*h.dicke,[.297,.254,.136],.614,{artnr:12})
 let spitzen=[],s
 if(form==='polster')polster(o)
 else if(form==='hang')spitzen=[besatz(o)]
 else{
  s=stock()
  wurzeln(o,P,.919,.077,s,1)
  spitzen=[{P,stock:s}]
  if(form==='stock')spitzen=strauch(o,P,s)
  else if(form==='kletter')spitzen=[kletterer(o,P,s)]
  else if(form==='ranke')spitzen=[ranken(o,P,s)]
  else if(form==='scheide')spitzen=[scheiden(o,P,s)]
  else if(form==='teich'||form==='kelch')spitzen=[wasser(o,P,s)]
  else if(form==='horst')rasen(o,P,s)
  else kranz(o,P,s)
 }
 o.B.F.o.gabel=6.5*h.hoehe
 // Under the open sky, the small plants receive much more light
 // as in the shadow of a crown. The pigments are located in geometry, also
 // in a telephoto, and get drawing of the brightest petals.
 for(const j of o.jobs)if(j.material==='spray'){
  const alt=j.fn,blatt=['Spreite','Moostriebe','Schwimmblatt','Thallus'].includes(j.art)
  const farbe=blatt?(o.f.filz?.637:o.f.rund?.691:o.f.pfeil?.601:o.f.doppelt?.764:.732):.608
  j.fn=(...args)=>{const a=alt(...args),[r,g,b]=a.c
   a.c=blatt?[r*farbe*.935,g*farbe,b*farbe*1.184]:[r*farbe,g*farbe,b*farbe]
   return a}
 }
 blueten(o,spitzen)
 // Small color differences per shoot arise from a separate current.
 for(const j of o.jobs)if(j.art==='Spreite'||j.art==='Moostriebe'||j.art==='Thallus'||j.art==='Schwimmblatt'){
  const alt=j.fn,wert=z(-.137,.148)*p.bewuchs.moos
  j.fn=(...args)=>{const a=alt(...args);a.c=sk(a.c,1+wert);return a}
 }
}