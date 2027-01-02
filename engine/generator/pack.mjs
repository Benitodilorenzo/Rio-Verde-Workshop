// Packs the finished tree for the graphics card: a point list per step, in which each point already knows its glide destination.
// 29 numbers per point: location 0, normal 3, shade 6, bark coordinate 9, flexibility 11, moss 12, strand 13, height 14 
import {stufen,besegele} from './branch-surfaces.mjs'
import {suchbaum} from './distance.mjs'
import {organe} from './fruit.mjs'
import {skaliere} from './scale.mjs'
import {halteSchaft} from './shaft.mjs'
import {halteAufsitzer,halteRosetten,bogenplatz} from './epiphytes.mjs'
import {priorisiere,verankere,legeRosettenAn,freeTwigs} from './anchoring.mjs'
export const BREIT=29
const {sin,cos,min,max,hypot,floor,abs}=Math,kl=(x,a,b)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x)}
const W=[[2.245011,-2.8112315,.45990873,3.6559776],[-.6337090,-.30183603,-2.8279806,1.0031604],[-1.9899901,7.6428989,.51930921,3.2451283],[-.8157335,-1.9373344,-3.0599366,6.0053584],[2.2169488,-1.0973466,4.4056900,1.8382863],[.14798335,9.4295072,3.3251437,1.9718321]]
// half width of the shape picture in height y, same as in kernel.cpp and shader
export const weite=y=>1.5+2.65*Math.exp(-max(y,0)/.75)
const auf=(P,t,n,k,o)=>{const[a,b,c,x,y]=t;for(let j=0;j<k;j++)o[j]=P[k*a+j]*(1-x-y)+P[k*b+j]*x+P[k*c+j]*y;return o}
// Bark: Light and inclination moss come from the shape picture in the area of the form image, here only basic tone and spots are
function rinde(x,y,z,ny,ao,be,moos,o,st=1){const sat=v=>kl(v,0,1),k=(1-sm(5.9,6.4,y/st))*(1-sm(.90,.98,max(abs(x),abs(z))/weite(y/st)));let ra=0;W.forEach((w,i)=>ra+=sin(x*w[0]+y*w[1]+z*w[2]+w[3])/(1+i*.3));ra/=2.4;const hoch=sm(3.5,7.5,y),ho=sin(be*12.9)*.5+.5
 o[0]=kl(.25+.28*ny*(1-.4*hoch)*(1-k)+.24*ra+.14*(1-sm(0,1.6,y))+.08*hoch+.34*(moos-1),-.4,.95);const a=.50+.62*sat(ao)**1.1,h=a*(.66+.34*sm(-.1,1.4,y))*(1+.06*ra)*.90/(1+k*(a-1));o[1]=(.80+.03*ho)*h;o[2]=.80*h;o[3]=(.66-.03*ho)*h;o[4]=128+floor(ho*3.99);return o}
// Stretching of the shape picture in height, same as in kernel.cpp and in shader (FO_.streck)
export const streckung=plan=>max(1,plan.stamm.hoehe)
export function stamm(roh,moos=1,st=1){const D=new DataView(roh),aus=[];let o=0;for(let l=0;o<roh.byteLength;l++){const n=D.getInt32(o,true),ni=D.getInt32(o+4,true);o+=8;const R=new Float32Array(roh,o,18*n);o+=72*n;const Z=new Float32Array(roh,o,n);o+=4*n;const I=new Uint32Array(roh.slice(o,o+4*ni));o+=4*ni;
  const A=new Float32Array(BREIT*n),q=[],e=[];for(let i=0;i<n;i++){const r=18*i,a=BREIT*i;for(let j=0;j<6;j++)A[a+j]=R[r+j];rinde(R[r],R[r+1],R[r+2],R[r+4],R[r+8],R[r+9],moos,q,st);A[a+6]=q[1];A[a+7]=q[2];A[a+8]=q[3];A[a+9]=R[r+6]/2.25;A[a+10]=R[r+7]/2.12;A[a+11]=R[r+1]-.2*hypot(R[r],R[r+2]);A[a+12]=q[0];A[a+13]=q[4];A[a+14]=R[r+1];
   const x=R[r+10],y=R[r+11],z=R[r+12];rinde(x,y,z,R[r+14],Z[i],R[r+9],moos,e,st);A[a+15]=x-R[r];A[a+16]=y-R[r+1];A[a+17]=z-R[r+2];A[a+18]=e[0];A[a+19]=R[r+13];A[a+20]=R[r+14];A[a+21]=R[r+15];A[a+22]=y-.2*hypot(x,z);A[a+23]=e[1];A[a+24]=e[2];A[a+25]=e[3];A[a+26]=y;A[a+27]=R[r+16]/2.25;A[a+28]=R[r+17]/2.12}
  aus.push({m:'bole',l,n,t:ni/3,A,I})}
 if(aus.length===6){
  if(aus[1].t!==aus[2].t)throw Error('Could not resolve internal anchor.')
  aus.splice(1,1)
  aus.forEach((g,l)=>g.l=l)
 }
 return aus}
export function gewaechs(B,dreiecke=40000,holz=null,barkSource=holz){const aus=[],L=B.laub,Bl=B.blatt,Z=B.zweig,T=dreiecke/40000
 if(B.schaft&&holz&&B.gerichtet!==holz)halteSchaft(B.F,holz)
 // Lianes get what leaves trunk and leaves from the budget; outwards their share quickly becomes smaller
 const b0=max(1200,min(9500*T,dreiecke-19000*T-L.summe(0)-Bl.summe(0)));const verfuegbar=B.budget?B.budget.L.map((ziel,l)=>max(0,ziel-(holz?.find(t=>t.l===l)?.t??B.budget.holz[l])-L.summe(l)-Bl.summe(l))):[1,.60,.25,.115,.048].map(k=>Math.round(k*b0))
 if(B.stabil&&B.budget?.bleibend&&holz)B.bogenkosten=bogenplatz(B)
 const extras=B.organe&&B.budget&&holz?organe(B,verfuegbar,holz):null
 if(extras)for(let l=0;l<5;l++)verfuegbar[l]-=extras.kosten[l]
 if(B.budget&&holz)priorisiere(B,verfuegbar)
 if(!B.budget&&B.sicht==='bleibend'&&holz)halteRosetten(B,verfuegbar,holz)
 if(B.budget?.bleibend&&holz){
  B.budget.istHolz=B.budget.L.map((_,l)=>holz.find(t=>t.l===l).t+(extras?.kosten[l]??0))
  halteAufsitzer(B,verfuegbar)
 }
 // Small reserve, so that a curvature between two occupied
 // There is no need for any of the following:
 // Survey, the triangles are not created.
 const kletter=B.stabil?Z.teile.filter(t=>t.haftend):[]
 if(kletter.length&&B.budget?.bleibend){
  Z.budget(verfuegbar.map((v,l)=>max(0,v-kletter.length*[0,14,24,24,18][l])))
 }else Z.budget(verfuegbar)
 // Two triangles are added during the transition to the telephoto.
 if(B.budget&&!B.budget.bleibend&&Z.summe(4)>verfuegbar[4]-2){verfuegbar[4]=max(0,verfuegbar[4]-2);Z.budget(verfuegbar)}
 // Thin adhesive roots run out at the second limit.
 // If not, a metre-long tendon would stand from the hollows of the coarse bark.
 if(B.budget)for(const teil of Z.teile)if(teil.haftend&&teil.dick<=.04&&teil.st[2]?.[0].some((v,i,s)=>i&&v-s[i-1]>12))teil.st.fill(null,2)
 // Leaves and threads on a liana disappear with it, otherwise they float in the air
 for(const q of B.budget?[...L.teile,...Bl.teile]:L.teile)if(q.traeger)q.traeger.st.forEach((w,l)=>{if(!w||q.ring!=null&&!w[0].includes(q.ring)){if(!q.amHolz)q.st[l]=null}})
 if(kletter.length&&B.budget?.istHolz)B.ringplatz=B.budget.L.map((ziel,l)=>max(0,ziel-B.budget.istHolz[l]-L.summe(l)-Bl.summe(l)-Z.summe(l)-(l===4?2:0)))
 if(B.stabil&&B.budget?.bleibend&&holz)stufen(Z)
 if(B.budget&&holz)verankere(B,holz)
 else {
  freeTwigs(B)
  if(B.sicht==='bleibend'&&holz)legeRosettenAn(B,holz)
 }
 // One sample per branch at its insertion on the full-resolution parent.
 // Share it across the whole chain and every LOD, including refined rings.
 if(barkSource&&Z.teile.some(t=>t.knoten)){
   const surface=suchbaum(barkSource.filter(g=>g.m==='bole'&&g.l===0))
   const parent=new Map()
   for(const t of Z.teile)if(t.knoten)for(const k of t.knoten.slice(1))parent.set(k,t)
   function tint(t){
     if(t.tint)return t.tint
     const owner=parent.get(B.N[t.knoten[0]].e)
     if(owner)return t.tint=tint(owner)
     const x=t.b*3
     surface((Z.fuesse?.[0]??Z.z).slice(x,x+3))
     return t.tint=surface.bark()
   }
   for(const t of Z.teile)if(t.knoten)tint(t)
 }
 for(const[g,m]of[[Z,'bark'],[L,'spray'],[Bl,'lamina']]){if(B.budget||B.sicht==='bleibend')g.eckziele=true
  const U=g.u.slice(),v=U.length/2,N=g.normalen(),C=new Float32Array(3*v),F=new Float32Array(v);
  if(m==='bark')for(let i=0;i<v;i++){for(let j=0;j<3;j++)C[3*i+j]=kl(g.c[3*i+j],.6,1)*[.52,.52,.39][j]}
  else if(m==='lamina')for(let i=0;i<v;i++){for(let j=0;j<3;j++)C[3*i+j]=kl(g.c[3*i+j],0,1)**(1/2.2)*.9;F[i]=B.budget?.13*U[2*i+1]:.15}
  else{let s=0,si=0,ni=0;const h=i=>(g.c[3*i]+g.c[3*i+1]+g.c[3*i+2])/3,moos=i=>U[2*i]>.5&&U[2*i+1]<.5;for(let i=0;i<v;i++){s+=h(i);if(moos(i)){si+=h(i);ni++}}s/=v||1;si/=ni||1;for(let i=0;i<v;i++){const x=h(i);if(moos(i)){const f=kl(x/si,.6,1.4)**.7;C[3*i]=.27*f;C[3*i+1]=.33*f;C[3*i+2]=.15*f}else{const f=kl(x/s,.45,1.7)**.62/max(1e-6,x);C[3*i]=.205*f*g.c[3*i]*1.02;C[3*i+1]=.315*f*g.c[3*i+1];C[3*i+2]=.098*f*g.c[3*i+2]}if(B.budget&&!B.stabil){C[3*i]*=.88;C[3*i+1]*=.823;C[3*i+2]*=1.07}F[i]=1.05*(U[2*i+1]>=.5?(U[2*i+1]-.5)/.5:U[2*i+1]/.5);if(B.budget&&F[i]<.012)F[i]=0}for(let i=0;i<v;i++)U[2*i]*=.5}
  // Smaller seats carry darker, cooler foliage. The base
  // The ferns remain in the shade, the green opens to the top.
  // Only change leaves with a place of growth. The three crown fields and the
  // The original material of the fog giant remains independent.
  if(B.stabil&&m!=='bark')for(const q of g.teile){
   const farn=q.aufsitzer,krone=m==='spray'&&q.feld<3
   const art=B.blattform
   if(!farn&&!krone)continue
   const x=(q.b+17)*.003547+(B.F.seed%997)*.017
   const t=sin(x*42.61+cos(x*21.37)*7.28)*.5+.5
   const jung=krone&&art?.jugend&&(t>.998-art.jugend)
   const farbe=farn?(m==='spray'?[.49,.79,.814]:[.594,.856,.831]):jung?[1.507,.726,.591]:art?.eigenfarbe
   if(!farbe)continue
   for(let j=0;j<q.zeilen;j++){
    const u=j/(q.zeilen-1),licht=farn?(.756+.315*u)*(.931+.181*t):1
    for(let i=0;i<q.br;i++){
     const a=3*(q.b+j*q.br+i)
     for(let k=0;k<3;k++)C[a+k]*=farbe[k]*licht
    }
   }
  }
  if(m==='bark')besegele(Z,N,C)
  for(let l=0;l<5;l++){const s=g.stufe(l),n=s.nr.length,P=g.formen?.[l]??g.p,P1=g.formen?.[l+1]??P,Ziel=g.fuesse?.[l]??g.z;if(!n)continue;const A=new Float32Array(BREIT*n),q=[0,0,0];s.nr.forEach((p,i)=>{const a=BREIT*i,t=s.T[i];if(s.werte[i]){A.set(s.werte[i],a);return}for(let j=0;j<3;j++){A[a+j]=P[3*p+j];A[a+3+j]=N[3*p+j];A[a+6+j]=C[3*p+j]}A[a+9]=U[2*p];A[a+10]=U[2*p+1];A[a+11]=F[p];A[a+14]=P[3*p+1];
    if(t[5]){const ende=g.ablage?.[l].get(p);for(let j=0;j<3;j++)A[a+15+j]=(ende?ende[j]:Ziel[3*p+j])-P[3*p+j]}else{auf(P1,t,0,3,q);for(let j=0;j<3;j++)A[a+15+j]=q[j]-P[3*p+j]}
    auf(N,t,0,3,q);const w=hypot(...q)||1;for(let j=0;j<3;j++)A[a+19+j]=q[j]/w;auf(F,t,0,1,q);A[a+22]=g.eckziele&&t[5]?0:q[0];auf(C,t,0,3,q);for(let j=0;j<3;j++)A[a+23+j]=q[j];A[a+26]=A[a+14]+A[a+16];auf(U,t,0,2,q);A[a+27]=q[0];A[a+28]=q[1]})
   if(m==='bark')for(const [i,{first,twig}] of s.spans.entries()){
     if(!twig)continue
     const end=s.spans[i+1]?.first??n
     for(let v=first;v<end;v++){
       const a=v*BREIT
       A[a+13]=14
       // The original tube normals, including their next-level targets,
       // were accumulated before the wood winding was corrected.
       for(const j of [3,4,5,19,20,21])A[a+j]=-A[a+j]
       if(!twig.tint)continue
       for(let j=0;j<3;j++)A[a+6+j]=A[a+23+j]=twig.tint[j]
       A[a+12]=A[a+18]=twig.tint[3]
     }
   }
   aus.push({m,l,n,t:s.I.length/3,A,I:new Uint32Array(s.I)})}}
 if(extras){B.kostenOrgane=extras.kosten;extras.eintragen(aus)}
 if(B.massstab&&B.massstab!==1)skaliere([...(holz??[]),...aus],B.massstab)
 return aus}
