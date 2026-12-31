// Contact on the fused wood surface. All distances are meters.
import {zufall} from './shapes.mjs'
const {hypot,min,max,floor,round,sin,cos,PI}=Math,tau=2*PI
const plus=(p,n,d)=>[p[0]+n[0]*d,p[1]+n[1]*d,p[2]+n[2]*d]
const abstand=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const winkeldistanz=(a,b)=>Math.abs(Math.atan2(sin(a-b),cos(a-b)))
function naht(B,p,d=.012){
 const h=B.holz(p,.32)
 return h?plus(h.p,h.n,-d):null
}
// The fine surface also knows the outer flanks of free standing roots.
// Upward, moderately protected hollows in the lower part of the tree
// are suitable for rosettes. The height is limited in real meters.
// The selection uses only the seed of the vegetation.
// The funnel leans from the stem niche to the light.
// rear-facing Spreite is aligned with the supporting flank.
function trichter(B,p,n,L){
 const g=B.blatt,f=B.r(),phase=tau*f,seite=Math.atan2(n[2],n[0])
 const a=Math.min(.91,.18+.85*(1-n[1])),d=[sin(a)*cos(seite),cos(a),sin(a)*sin(seite)]
 const quer=[-sin(seite),0,cos(seite)],vorn=[cos(seite)*cos(a),-sin(a),sin(seite)*cos(a)]
 for(let j=0;j<13;j++){
  const t=j/12,w=phase+j*2.39996323
  const seit=plus(quer.map(v=>v*cos(w)),vorn,-sin(w))
  const aus=plus(vorn.map(v=>v*cos(w)),quer,sin(w))
  const l=L*(.678+.521*t)*B.z(.85,1.15),b=g.u.length/2
  g.a=p
  for(let m=0;m<4;m++){
   const h=m/3,breite=L*(.063+.012*sin(3*w))*(1-h**3.17)*(.774+.245*sin(PI*h))
   const winkel=(.184+1.061*t)*(.397+.739*h)
   const z=plus(plus(p,d,l*h*cos(winkel)),aus,l*h*sin(winkel))
   z[1]-=l*t*.36*h**3
   const spalt=(z[0]-p[0])*n[0]+(z[1]-p[1])*n[1]+(z[2]-p[2])*n[2]
   const ziel=plus(z,n,max(0,l*.198*h-spalt))
   const farbe=[.128+.076*(1-t)*f+.036*h,.216+.078*h-.049*(1-t)*f,.058+.035*h]
   for(let k=-1;k<=1;k++){
    const u=plus(plus(ziel,seit,k*breite),d,Math.abs(k)*breite*(.572-.32*h))
    g.v(u,.5+.49*k,h,farbe.map(v=>v*(.64+.573*h+.106*sin(7*w))))
   }
  }
  g.a=null
  g.teile.push({art:'riemen',b,br:3,zeilen:4,st:[[[0,1,2,3],[0,1,2]],null,null,null,null]})
 }
}
function nischen(B,F,V){
 const A=B.oberflaeche,M=B.massstab||1,G=F.o.gabel
 const y1=min(G*(V.nische==='fuss'?.37:.64),(V.nische==='fuss'?1.86:3.38)/M)
 const N=round(8.43*V.farne*min(1,G/5)*min(1,Math.sqrt(M)))
 const ort=[],s=sin(B.z(0,tau))
 // Support points on outer edges and open pockets, independent of
 // Center of the shaft. Several candidates from the same bag compete.
 const raum=new Map()
 for(let j=0;j<A.length;j+=6){
  const y=A[j+1]
  if(y<.285||y>y1)continue
  const p=[A[j],y,A[j+2]],n=[A[j+3],A[j+4],A[j+5]]
  if(n[1]<-.066||n[1]>.95)continue
  const r=hypot(p[0],p[2]),sicht=(p[0]*n[0]+p[2]*n[2])/max(.001,r)
  if(sicht<.309||r>2.58)continue
  const k=[p[0],y,p[2]].map(u=>floor(u/.166)).join(',')
  const wert=(.27+.38*sicht+.53*(1-Math.abs(n[1]-.46))+.083*sin(3*y+r*4+s))*B.z(.66,1.12)
  if(wert>(raum.get(k)?.wert??0))raum.set(k,{p,n,wert})
 }
 const felder=Array.from(raum.values()).sort((a,b)=>b.wert-a.wert)
 const achsen=[]
 const test=(p,n,d,r)=>{
  const o=plus(p,n,d),h=B.holz(o,r+.028)
  return !h||h.d>r
 }
 for(const {p,n} of felder){
  if(ort.length>=N)break
  const a=Math.atan2(n[2],n[0]),L=B.z(.249,.532)*min(1,.73+p[1]*.3)
  const brom=n[1]>.317&&B.r()<.236
  const radius=brom?L*.705:L
  if(p[1]<.87*radius)continue
  // Do not repeat the same well-lit root page.
  if(achsen.some(t=>abstand(t.p,p)<.36+.56*(t.r+radius)||winkeldistanz(t.a,a)<.51&&Math.abs(t.p[1]-p[1])<1.17))continue
  if(!test(p,[0,1,0],.22,.014)||!test(p,n,.138,.059))continue
  const oben=.178
  if(!test(p,[cos(a),oben,sin(a)],L*.66,L*.19))continue
  if(brom&&!test(p,[0,1,0],radius*.63,radius*.14))continue
  if([-1,1].some(v=>!test(p,[cos(a+v*.63),.13,sin(a+v*.63)],L*.51,.035)))continue
  const tiefe=B.ortstest?B.ortstest(p,n):-.009
  if(tiefe==null)continue
  const q=plus(p,n,tiefe)
  ort.push(q);achsen.push({a,p,r:radius,n,brom})
  if(brom)trichter(B,q,n,radius)
  else{
   // The older fiederwedel hang outside, young wedel rise
   // to light. The folding is completely preserved in the near area.
   const anzahl=B.r()<.48?5:7,typ=sin(21*p[1]+17*a+s)>.09?1:0
   for(let j=0;j<anzahl;j++){
    const u=j/(anzahl-1),w=a+((j%2?1:-1)*(.18+.64*u)+B.z(-.224,.214))
    const fall=B.z(.34,.55)+u*.071,hell=B.z(.74,1.08)
    B.karte(q,w,1.067-u*1.082+B.z(-.128,.128),L*B.z(.79,1.09),L*B.z(.208,.298)*(typ?1.27:.984),3,[.679*hell,.877*hell,.692*hell],{knick:.094,haengen:fall*(.736+.378*u),roll:B.z(-.36,.36),drill:.28*sin(7*w),seg:3,bis:2,fach:typ})
   }
  }
 }
 B.aufsaetze=ort;B.nischen=achsen
}
// The rosette sits a few millimeters in the surface.
// Astops grow larger plants than on the flanks of the stem.
export function aufsitzer(B,F,A,V){
 if(V.nische&&V.nische!=='frei')return nischen(B,F,V)
 const besetzt=[],zahl=round(22*V.farne)
 for(let i=0;i<zahl;i++){
  const s=A[i%min(A.length,12)];if(!s)break
  const p=s.a[floor(B.z(.23,.83)*s.a.length)],w=B.z(0,tau)
  const q=naht(B,[p[0]+cos(w)*p[3]*.43,p[1]+p[3],p[2]+sin(w)*p[3]*.43],.024)
  if(!q||besetzt.some(t=>abstand(t,q)<.42))continue
  besetzt.push(q)
  if(i%4===2)B.bromelie(q,0,B.z(.36,.59))
  else B.farn(q,w,B.z(.46,.93),7,1.52)
 }
 const n=round(9*V.farne),phase=B.z(0,tau)
 for(let i=0;i<n;i++){
  for(let k=0;k<8;k++){
   const w=phase+i*2.4+B.z(-.32,.32),y=(.092+.69*(i+B.z(.17,.79))/n)*F.o.gabel
   const h=B.holz(F.aussen(w,y).slice(0,3),.25)
   if(!h||h.n[1]<-.42||h.n[0]*cos(w)+h.n[2]*sin(w)<.63)continue
   const q=plus(h.p,h.n,-.014)
   if(besetzt.some(t=>abstand(t,q)<.53))continue
   besetzt.push(q)
   if(i%4===2)B.bromelie(q,0,B.z(.29,.47))
   else B.farn(q,w,B.z(.31,.63),i%2?7:9,.76)
   break
  }
 }
 B.aufsaetze=besetzt
}
// Climbing plants have single, pointed leaves on the leaf stem.
// The middle rib bends slightly, the edges bend across it.
// The approach is marked as a ring in the carrier and carried along with the reduction.
function ranklaub(B,O,frei=false,flora=null){
 const g=B.blatt
 // Side shoots of a tendril divide the leaf shape and the age tint.
 // Their own variation does not take another random number from the tree.
 const typ=flora?.typ??0,licht=flora?.licht??1,neigung=flora?.neigung??0
 let lauf=0,naechst=B.z(.16,.33),seite=B.r()<.5?-1:1
 for(let i=1;i<O.length-1;i++){
  const p=O[i],tr=p.teil,t=i/(O.length-1)
  lauf+=abstand(O[i-1],p)
  if(lauf<naechst||p[1]<.195||t<.06||t>.94)continue
  naechst=lauf+B.z(.166,.397)*(frei?1.32:(flora?.abstand??1)*(.974+.18*sin(12*t+(flora?.phase??0))))
  const hz=B.holz(p,.20),norm=hz?.n??[p[0],0,p[2]]
  if(!frei&&!hz)continue
  const w=Math.atan2(norm[2],norm[0]),L=B.z(.155,.285)*(1.13-.36*t)*(flora?.mass??1)
  seite*=-1
  const a=w+seite*B.z(.42,1.08),roll=B.z(-.54,.48),b=g.u.length/2
  const st=B.z(.045,.469)+neigung,fall=B.z(.49,1.04)*(flora?.fall??1),breite=B.z(.202,.305)*L*(flora?.breite??1)
  const d=[cos(a),0,sin(a)],seite3=[-sin(a)*cos(roll),sin(roll),cos(a)*cos(roll)]
  const q=flora?[0,.139,.236,.326,.493,.633,.773,.923,1]:[0,.18,.28,.48,.73,.92,1]
  const bl=!flora?[.042,.044,.86,1,.62,.18,.012]:typ===0?[.035,.037,.756,.966,1,.789,.506,.139,.014]:typ===1?[.042,.036,.331,.656,.922,1,.785,.353,.018]:[.052,.051,.825,1,.831,.649,.466,.197,.025]
  const farbe=[B.z(.029,.061),B.z(.102,.181),B.z(.024,.043)]
  if(flora)for(let k=0;k<3;k++)farbe[k]*=licht*flora.ton[k]*(1+(.106+.285*(k===0?1:0))*max(0,t-.65))
  const krumm=B.z(-.15,.15)
  g.a=p
  for(let j=0;j<q.length;j++){
   const u=q[j],m=plus(plus(p,d,L*u*(1-.18*u*u)),seite3,krumm*L*u*u)
   m[1]+=L*(st*u-fall*u*u+.058*sin(u*PI))
   for(let k=-1;k<=1;k++){
    // A narrow, arched leaf handle. The two boundaries
    // Run out of the ring and turn slightly to the sprite.
    // Thus, even when looking along the edge of the leaf a connection remains.
    const stiel=j<2,radius=stiel?max(.0027,min(.0048,L*.0176))*(j?.872:1):breite*bl[j]
    const r=plus(m,seite3,k*radius*(1+k*krumm))
    if(stiel){
     const n=[d[2]*sin(roll),cos(roll),-d[0]*sin(roll)]
     const dreh=j?(k?-.586:.586):k*.813*seite
     for(let c=0;c<3;c++)r[c]+=n[c]*dreh*radius
    }
    const kerbe=flora?(typ===0?.104:typ===2?.144:.012):.123
    const z=plus(r,d,j===2?-Math.abs(k)*L*kerbe:0)
    z[1]+=Math.abs(k)*breite*bl[j]*((flora?.falte??.32)-.55*u)
    const f=(.72+.38*u)*(j<2?1.14:1)*(k?.96:1.04)
    g.v(z,.5+.49*k,u,farbe.map(v=>v*f))
   }
  }
  g.a=null
  tr.e[i]=max(tr.e[i],.069)
  g.teile.push({art:'riemen',traeger:tr,ring:i,b,br:3,zeilen:q.length,st:[
   flora?[[0,1,2,3,4,5,6,7,8],[0,1,2]]:[[0,1,2,3,4,5,6],[0,1,2]],flora?[[0,1,2,3,4,6,8],[0,1,2]]:[[0,1,3,4,6],[0,2]],null,null,null]})
 }
}
// Adherent tendrils follow the tangent until the next contact point.
// High arches are only stretched between two branches with free space.
export function anliegend(B,F,G){
 const sektor=F.rippen.map(r=>r[0]).sort((a,b)=>a-b)
 const Z=round(G.menge*6),belegt=[]
 for(let i=0;i<Z;i++){
  const rand=zufall((G.saat^Math.imul(i+1,17431))|0),typ=floor(3*rand()),wellig=rand()*tau
  const flora={typ,phase:wellig,licht:.684+rand()*.484,neigung:typ===1?.046:-.293+.846*rand(),fall:.684+.425*rand(),
   breite:typ===0?1.123:typ===1?.859:1.215,mass:.716+.398*rand(),abstand:.766+.719*rand(),
   ton:typ===0?[.876,1.12,1.391]:typ===1?[.735,.911,1.21]:[1.074,.909,.922],falte:.164+.357*rand()}
  for(let k=0;k<8;k++){
   const j=floor(B.r()*sektor.length),a=sektor[j]??B.z(0,tau)
   const b=sektor[j+1]??(sektor[0]??a)+tau
   const w=a+(b-a)*B.z(.237,.763)
   if(belegt.some(v=>winkeldistanz(v,w)<.33))continue
   const dick=B.z(.0135,.0225),y=B.z(.28,.65)
   const p=F.aussen(w,y).slice(0,3),drall=B.z(-.537,.537)
   const unten=B.kriech(p,[0,-1,0],1.67,dick,{heben:0,irr:.33,ds:.067,zug:.41,ziel:()=>[0,-1,0]})
   if(unten.length<3||unten.at(-1)[1]>.075)continue
   const ziel=q=>{const r=max(.25,hypot(q[0],q[2])),windung=drall+.221*sin(2.84*q[1]+wellig)+.147*sin(4.3*q[1]+wellig*.5);return [-q[2]*windung/r,1,q[0]*windung/r]}
   const oben=B.kriech(p,ziel(p),F.o.gabel*B.z(.41,.84),dick,{heben:0,ds:.064,irr:.48,zug:.24,ziel})
   if(oben.length<18||oben.at(-1)[1]<1.4)continue
   const P=unten.reverse().concat(oben.slice(1));P[0][1]=-.028
   const O=B.ranke(P,dick,{wind:.1,ende:.32,ds:.042,c:[.74,.81,.56]})
   O[0].teil.haftend=true;belegt.push(w)
   ranklaub(B,O,false,flora)
   break
  }
 }
 const zweige=F.S.filter(s=>s.ast&&s.elter===-1)
 for(let i=0;i<round(G.menge*5);i++){
  if(zweige.length<2)break
  for(let k=0;k<14;k++){
   const j=floor(B.r()*zweige.length),eins=zweige[j],zwei=zweige[(j+1)%zweige.length]
   const punkt=s=>{const p=s.a[floor(B.z(.42,.79)*s.a.length)];return naht(B,[p[0],p[1]-p[3],p[2]],.012)}
   const a=punkt(eins),b=punkt(zwei);if(!a||!b)continue
   const d=abstand(a,b);if(d<1.38||d>4.72)continue
   const dick=B.z(.009,.021),P=B.bogen(a,b,B.z(1.15,1.42),dick,{wirr:.072,n:24})
   if(P.length<7||P.slice(3,-3).some(q=>hypot(q[0],q[2])<F.R*1.23))continue
   const O=B.ranke(P,dick,{ds:.092,wind:.29,ende:.96})
   O[0].teil.schlinge=true
   if(i%2===0)ranklaub(B,O,true)
   break
  }
 }
 if(G.faeden>0&&zweige.length)for(let i=0;i<round(G.faeden*33);i++){
  const s=zweige[floor(B.r()*zweige.length)],a=s.a[floor(B.z(.42,.95)*s.a.length)]
  const q=naht(B,[a[0],a[1]-a[3],a[2]])
  if(q)B.faden(q,.77)
 }
}
