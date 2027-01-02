// Tree generator, whole tree: pedigree + branch scaffold (melted in the core) + branches + foliage + vegetation.
// Call: node tree.mjs <Art> <Startnumber> <Output without ending>
import {eintragen} from './branch-surfaces.mjs'
import {twigProfile} from './twig-curve.mjs'
import {Fuss,arten,zufall} from './shapes.mjs'
const {cos,sin,PI,exp,hypot,atan2,sqrt,cbrt,abs,min,max,floor,round,asin,ceil}=Math,tau=2*PI
const mix=(a,b,t)=>a+(b-a)*t,sat=x=>x<0?0:x>1?1:x,sm=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)}
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],no=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]}
const streu=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)}
// Distance levels: Each glides over its entire distance into the next. Distance to the trunk in meters
export const STUFEN=[[2.6,7.2],[7.2,15],[15,25],[25,38]]
const alle=n=>Array.from({length:n+1},(_,i)=>i)
// Collects similar parts (pipes, maps, belts). Each part is a grid of rows and columns;
// coarser steps leave rows and columns away, so the place on the rougher surface is always well known.
export class Netz{constructor(){this.teile=[];this.z=[];this.a=null;this.p=[];this.u=[];this.c=[]}
 v(p,u,v,c){this.p.push(...p);const a=this.a??p;this.z.push(a[0],a[1],a[2]);this.u.push(u,v);this.c.push(...c);return this.u.length/2-1}
 // Dreiecke eines Teils je Stufe
 static zahl(q,l){if(q.netz)return q.netz[l].I.length/3;const w=q.st[l];if(w&&q.spitz&&l===4)return 3;return w?2*(w[0].length-1)*(w[1].length-1):0}
 summe(l,f=()=>true){let n=0;for(const q of this.teile)if(f(q))n+=Netz.zahl(q,l);return n}
 rohr(P,R,s,c=[1,1,1],kachel=1,form=null){let up=[.3,1,.2],l=0;const b=this.u.length/2;P.forEach((p,i)=>{const t=no(sub(P[min(P.length-1,i+1)],P[max(0,i-1)]));up=no(add(up,t,-(up[0]*t[0]+up[1]*t[1]+up[2]*t[2])));const w=kr(t,up);if(i)l+=hypot(...sub(p,P[i-1]));this.a=p;for(let k=0;k<=s;k++){const a=k/s*tau,rr=R[i]*(form?.lappen?1+form.tief*cos(form.lappen*a+l*form.drall):1);this.v(add(add(p,up,cos(a)*rr),w,sin(a)*rr),k/s*max(.1,round(tau*R[0]/kachel*4)/4),l/kachel,c)}});this.a=null
  // Importance of each ring: how much would the lianas deviate without him
  const n=P.length,e=new Float64Array(n);e[0]=e[n-1]=1e9;const teil=(a,b,gr)=>{if(b-a<2)return;let m=-1,j=a;const A=[...P[a],R[a]],d=[...P[b],R[b]].map((v,k)=>v-A[k]),dd=d.reduce((s,v)=>s+v*v,0)||1e-9;for(let i=a+1;i<b;i++){const C=[...P[i],R[i]],t=sat(d.reduce((s,v,k)=>s+v*(C[k]-A[k]),0)/dd),w=hypot(...C.map((v,k)=>v-A[k]-d[k]*t));if(w>m){m=w;j=i}}e[j]=min(gr,m);teil(a,j,e[j]);teil(j,b,e[j])};teil(0,n-1,1e9);if(form?.auf)for(let i=1;i<n-1;i++){if(form.auf[i])e[i]*=1.6;e[i]*=1.8-1.35*sm(2.4,5,P[i][1])}
  this.teile.push({art:'rohr',b,br:s+1,s,e,dick:R.reduce((a,b)=>max(a,b),0),lang:l,liane:!!form,rang:streu(b+.37),st:[]})}
 // Distributes a budget to all pipes: keep thick and close rounding, thin first lose rings, then edges, then disappear
 budget(ziel){for(let l=0;l<ziel.length;l++){const wahl=(q,k)=>{if(q.spitz&&l===4)return [[0,q.e.length-1],q.st[3][1].length===4?q.st[3][1]:[0,round(q.s/3),round(2*q.s/3),q.s]];if(q.traegend&&l===ziel.length-1)return [[0,q.e.length-1],[0,round(q.s/3),round(2*q.s/3),q.s]];if(q.haftend&&l<2)k*=l?.278:.315;if(!q.liane)k*=q.halten?.55:2.8
    // Keep fine laterals in the near canopy before spending the last
    // triangles on already smooth tubes. The total budget stays fixed.
    const threshold=.0011*k*(.75+.5*q.rang)*(q.knoten&&l===0 ? .64 : 1)
    if(!q.traegend&&!q.fest?.[l]&&q.dick*2<threshold)return null
    const Z=[];q.e.forEach((e,i)=>{if(e>.0011*k||q.fest?.[l]?.has(i))Z.push(i)});const S=[alle(q.s)];if(q.s%2===0&&q.s>=6)S.push(alle(q.s/2).map(i=>2*i));S.push([0,round(q.s/3),round(2*q.s/3),q.s]);let w=S[0];for(const x of S)if(q.dick*(1-cos(PI/(x.length-1)))<(q.liane?.8:.55)*.0011*k)w=x;if(w.length-1>q.s)w=S[0];if(this.gestuetzt&&q.s===8&&w.length===4)w=[0,2,6,8];return[Z,w]}
   let a=.5,b=400;const zahl=k=>{let n=0;for(const q of this.teile){const w=wahl(q,k);if(w)n+=q.spitz&&l===4?3:2*(w[0].length-1)*(w[1].length-1)}return n};if(this.gestuetzt)while(zahl(b)>ziel[l]&&b<1e6)b*=2;for(let i=0;i<22;i++){const k=sqrt(a*b);if(zahl(k)>ziel[l])a=k;else b=k}
   for(const q of this.teile){let w=wahl(q,b);const v=q.st[l-1];if(l&&!v)w=null;if(l&&w){w[0]=w[0].filter(i=>v[0].includes(i));if(w[1].length>v[1].length)w[1]=v[1]}q.st[l]=w}}}
 // Finished point lists of one level with exact glide target on the next
 stufe(l,f=()=>true){const nr=[],I=[],T=[],werte=[],spans=[],par=this.u;for(const q of this.teile){const w=q.st[l];if(!w||!f(q))continue
   if(q.knoten||spans.at(-1)?.twig)spans.push({first:nr.length,index:I.length,twig:q.knoten?q:null})
   if(q.netz){eintragen(q.netz[l],nr,I,T,werte);continue}const[Z,S]=w,o=nr.length,n=q.st[l+1],m=S.length;for(const i of Z)for(const j of S){if(q.spitz&&l===4&&i&&j)continue;const p=q.b+i*q.br+j;nr.push(p);
    if(!n){T.push([p,p,p,0,0,l+1<5||q.fort?1:0]);continue}
    const[Zn,Sn]=n;let a=0;while(a<Zn.length-2&&Zn[a+1]<=i)a++;let b=0;while(b<Sn.length-2&&Sn[b+1]<=j)b++;const P=(x,y)=>q.b+x*q.br+y,v=(x,k)=>par[2*x+k],r0=P(Zn[a],S[0]),r1=P(Zn[a+1],S[0]),rr=P(i,S[0]),wv=q.art==='riemen'?(i-Zn[a])/(Zn[a+1]-Zn[a]):sat((v(rr,1)-v(r0,1))/((v(r1,1)-v(r0,1))||1e-9)),wu=(j-Sn[b])/(Sn[b+1]-Sn[b]);
    // A falling grid point also divides the
    // Wind phase, the UV and the normal of the preserved corner point.
    const festerPunkt=q.traegend,spitze=q.spitz&&l===3,twig=!!q.knoten&&!spitze
    if(this.eckziele){
     const y=i-Zn[a]<=Zn[a+1]-i?Zn[a]:Zn[a+1],x=j-Sn[b]<=Sn[b+1]-j?Sn[b]:Sn[b+1],q=P(y,spitze&&y===Zn.at(-1)?0:x)
     // Keep the relative distance to each end of a wooden span. Snapping
     // interior rings to the nearest end can kink the last few frames.
     if(twig&&S.length===Sn.length&&i>Zn[a]&&i<Zn[a+1]){
      T.push([P(Zn[a],x),P(Zn[a+1],x),P(Zn[a],x),wv,0,0]);continue
     }
     if(this.gestuetzt&&festerPunkt&&!this.zielgenau){T.push([P(Zn[a],x),P(Zn[a+1],spitze?0:x),P(Zn[a],x),wv,0,0]);continue}
     T.push([q,q,q,0,0,0]);continue
    }
    const A=P(Zn[a],Sn[b]),C=P(Zn[a],Sn[b+1]),F=P(Zn[a+1],Sn[b]),H=P(Zn[a+1],Sn[b+1]);if(wv+wu<=1)T.push([A,F,C,wv,wu,0]);else T.push([H,F,C,1-wu,1-wv,0])}
   for(let i=1;i<Z.length;i++)for(let k=1;k<m;k++){const a=o+(i-1)*m+k-1,c=a+1,d=o+i*m+k-1,e=d+1;if(q.spitz&&l===4)I.push(a,o+m,c);else I.push(a,d,c,c,d,e)}}
  // The shared tube builder winds inward. Wood must face out, just like
  // its supporting branch, including LOD rings with inserted vertices.
  for(const [k,s] of spans.entries())if(s.twig){
    const end=spans[k+1]?.index??I.length
    for(let i=s.index;i<end;i+=3){const j=I[i+1];I[i+1]=I[i+2];I[i+2]=j}
  }
  return{nr,I,T,werte,spans}}
 // Normals of full shape; assembled at the seam of a tube
 normalen(){const P=this.formen?.[0]??this.p,N=new Float32Array(P.length);for(const q of this.teile){const z=(q.art==='rohr'?q.e.length:q.zeilen),br=q.br;for(let i=1;i<z;i++)for(let k=1;k<br;k++){const a=q.b+(i-1)*br+k-1,c=a+1,d=q.b+i*br+k-1,e=d+1;for(const[x,y,w]of[[a,d,c],[c,d,e]]){const s=[0,1,2].map(j=>P[3*y+j]-P[3*x+j]),t=[0,1,2].map(j=>P[3*w+j]-P[3*x+j]),n=kr(s,t);for(const v of[x,y,w])for(let j=0;j<3;j++)N[3*v+j]+=n[j]}}if(q.art==='rohr')for(let i=0;i<z;i++){const a=3*(q.b+i*br),b=a+3*(br-1);for(let j=0;j<3;j++)N[a+j]=N[b+j]=N[a+j]+N[b+j]}}
  // At the top of a rosette, the two edges meet.
  // The double vertex belongs only to the surfaceless last triangle.
  // Its normal comes from the neighboring point of the same tip.
  if(this.eckziele)for(const q of this.teile)if(q.art==='riemen'){
   const ende=q.b+q.zeilen*q.br,anfang=ende-q.br
   for(let v=anfang;v<ende;v++){
    const i=3*v
    if(hypot(N[i],N[i+1],N[i+2])>1e-14)continue
    for(let k=1;k<=q.br;k++){
     const a=3*(v-k)
     if(a<3*q.b||hypot(N[a],N[a+1],N[a+2])<1e-14)continue
     for(let j=0;j<3;j++)N[i+j]=N[a+j]
     break
    }
   }
  }
  for(let i=0;i<N.length;i+=3){const l=hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}}
export class Baum{
 constructor(F,seed){this.F=F;this.r=zufall(seed*7+3);this.seed=seed;this.zweig=new Netz();this.laub=new Netz();this.blatt=new Netz();this.N=[];this.lappen=[]}
 z(a,b){return a+(b-a)*this.r()}
 knoten(p,eltern,rad=0){this.N.push({p,e:eltern,k:[],r:rad,fest:rad>0});if(eltern>=0)this.N[eltern].k.push(this.N.length-1);return this.N.length-1}
 // Knorry branch: grows a piece, bends down, continues to grow; there are side branches sitting at the creases
 ast({elter=-1,p,dir,auf,lang,dick,ende=.06,ebene=0,k=.14,vor=[],knorrig=1,ziel=.35,kragen=0}){const F=this.F,P=vor.map(v=>v.slice()),ds=.17,n=max(4,round(lang/ds));let w=dir,h=auf,q=p,bis=this.z(3,7),dw=0,dh=0;const ab=[];let kn=-1;const n0=this.N.length;
  for(let i=0;i<=n;i++){const u=i/n,rad=mix(dick,ende,u**(kragen?.95:.85))*(1+.07*sin(i*1.9+dir*5))*(1+kragen*exp(-i*ds/.32));P.push([...q,rad]);kn=this.knoten(q,kn,rad);if(i===0)this.N[kn].wurzel=true
   if(--bis<=0){bis=this.z(3,8);const s=this.r()<.5?-1:1;dw=s*this.z(.35,.95)*knorrig;dh=this.z(-.55,.5)*knorrig;if(i>2&&i<n-1)ab.push([i,kn,-s,w,h,rad])}
   w+=dw*.4;h+=dh*.4;dw*=.6;dh*=.6;h+=(ziel-h)*.10;w+=this.z(-.09,.09)*knorrig
   if(this.kronendach){
    const decke=this.kronendach.y-this.kronendach.kuppel*(q[0]**2+q[2]**2)
    const winkel=w-dir,sp=ebene===0?.60:.88
    w-=.14*winkel+.22*(winkel-min(sp,max(-sp,winkel)))
    h+=.13*(max(-.22,min(h,(decke-q[1])*.59))-h)
    h=max(-.15,min(1.48,h))
   }
   q=add(q,[cos(w)*cos(h),sin(h),sin(w)*cos(h)],ds)}
  const sid=F.strang(0,P,{k,furche:.012+.05*dick*.4,wulst:.30});F.S[sid].elter=elter;for(let i=n0;i<this.N.length;i++)this.N[i].strang=sid;
  // With loose crowns, stagger large side branches over the whole lead axis.
  // Small branches remain part of the finer rice.
  const zahl=this.kronendach?.seiten
  const seitlich=zahl&&ab.length>zahl?Array.from({length:zahl},(_,j)=>ab[min(ab.length-1,floor((j+.57)*ab.length/zahl))]):ab
  if(ebene<(this.kronendach?.tiefe??2))for(const [i,,s,w0,h0,rad] of seitlich){const u=i/n;if(ebene===1&&this.r()<.35)continue;this.ast({elter:sid,p:P[vor.length+i].slice(0,3),dir:w0+s*this.z(.6,1.15),auf:h0+this.z(-.15,.55),lang:lang*mix(.72,.42,u)*this.z(.75,1.15),dick:max(.05,rad*this.z(.55,.78)),ende:ebene?.036:.042,ebene:ebene+1,k:rad*.55,knorrig:knorrig*1.05,ziel:this.z(.1,.6),vor:[P[max(0,vor.length+i-1)]]})}
  this.enden??=[];this.enden.push({p:q,w,h,ebene,dick,sid});return P}
 // Partial crowns: light points in flat domes around each Astend; branches grow on it
 krone({breit=[1.0,1.7],flach=.62,dichte=1,schritt=.30,hoch=.35,wachs=40}){const L=[];for(const e of this.enden){const R=this.z(...breit)*(e.ebene===2?.78:e.ebene===1?.95:1.1),c=add(e.p,[cos(e.w)*R*.35,R*hoch,sin(e.w)*R*.35]);this.lappen.push({c,R,ry:R*flach});const n=round(34*dichte*R*R);for(let i=0;i<n;i++){const th=this.z(0,tau),y=-.35+1.35*this.r(),q=sqrt(max(0,1-y*y)),m=.55+.45*cbrt(this.r());L.push([c[0]+cos(th)*q*R*m,c[1]+y*R*flach*m,c[2]+sin(th)*q*R*m])}}
  const N=this.N,erste=N.length;let bekannt=0;const gesucht=new Map();for(let it=0;it<wachs&&L.length;it++){const Z=new Map();for(let i=L.length;i--;){const q=L[i]
    // Standing nodes do not move. As long as the next node
    // Only newly added shoots can lie closer.
    const alt=gesucht.get(q),frei=alt&&N[alt.w].k.length<4
    let m=frei?alt.m:1e9,w=frei?alt.w:-1
    for(let j=frei?bekannt:0;j<N.length;j++){
     const p=N[j].p,x=(p[0]-q[0])**2
     if(x>=m)continue
     const d=x+(p[1]-q[1])**2+(p[2]-q[2])**2
     if(d<m&&N[j].k.length<4){m=d;w=j;if(m<.17)break}
    }
    if(m<.17){L.splice(i,1);gesucht.delete(q);continue}
    if(w>=0)gesucht.set(q,{w,m})
    if(m>6)continue;const d=sqrt(m),z=Z.get(w)??[0,0,0];Z.set(w,add(z,sub(q,N[w].p),1/d))}
   bekannt=N.length
   if(!Z.size)break;for(const [w,z] of Z){const n=N[w],o=n.e>=0?N[n.e].p:null;let u=no(z);if(o)u=add(u,no(sub(n.p,o)),n.fest?.15:.5);u=no([u[0]+this.z(-.25,.25),u[1]+this.z(-.2,.24),u[2]+this.z(-.25,.25)]);this.knoten(add(n.p,u,schritt),w)}}
  for(let i=N.length;i-->0;){const n=N[i];if(n.fest)continue;let s=0;for(const k of n.k)s+=N[k].r**2;n.r=n.k.length?max(.009,sqrt(s)*1.01):.0075}
  this.erste=erste}
 zweige(){const N=this.N,kette=(von,start)=>{const K=[start],P=[N[von].p],R=[min(N[von].r*.85,N[start].r*1.35)];let i=start;for(;;){const n=N[i];P.push(n.p);R.push(n.r);K.push(i);if(!n.k.length)break;let b=n.k[0];for(const k of n.k)if(N[k].r>N[b].r)b=k;for(const k of n.k)if(k!==b)kette(i,k);i=b}
   const d=R[0];if(d<.0135)return
   const s=d>.05?6:d>.028?5:d>.018?4:3
   const {curve,r}=twigProfile(P,R)
   this.zweig.rohr(curve,r,s,[1,1,1],.8)
   this.zweig.teile.at(-1).knoten=K};
  for(let i=0;i<this.erste;i++)for(const k of N[i].k)if(!N[k].fest)kette(i,k)}
 // Leave branch: knotted area from 2x2 fields. Box 0..2 in leaf image, 3 = fernwedel, 4 = hanging moss
 karte(p,a,h,L,B,feld,c,{knick=.22,haengen=.18,roll=0,seg=2,drill=0,bis=3,schlicht=0,schild=false,fach=-1}={}){const g=this.laub,[u0,v0,uw,vh]=[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],fach<0?[.5,.5,.2,.5]:[.5+fach*.1,.5,.1,.5],[.7,.5,.14,.5],[.84,.5,.16,.5]][feld],b=g.u.length/2,d=[cos(a)*cos(h),sin(h),sin(a)*cos(h)];let s=no(kr([0,1,0],d));if(!isFinite(s[0])||hypot(...s)<.5)s=[1,0,0];const o=kr(d,s);g.a=p;
  for(let j=0;j<=seg;j++){const t=j/seg,m=add(add(p,d,L*t),[0,-1,0],L*haengen*t*t*(schild?(.648+.352*t):1)),w=roll+drill*t,s2=add([s[0]*cos(w),s[1]*cos(w),s[2]*cos(w)],o,sin(w));for(let k=0;k<=2;k++){const x=k-1,q=add(add(m,s2,x*B/2),[0,-1,0],abs(x)*B*knick*.8*(schild?(.029+.837*t+.237*sin(t*PI)):1));const h2=.82+.25*t;g.v(q,u0+uw*(.01+.98*k/2),1-(v0+vh*(1-.01-.98*t)),[c[0]*h2,c[1]*h2,c[2]*h2])}}
  g.a=null;const Z=alle(seg),m=feld>3?[0,2]:[0,1,2],e=[0,seg];g.teile.push({art:'karte',traeger:p.teil,b,br:3,zeilen:seg+1,haupt:bis>2,feld,st:[[Z,m],bis>0?[e,m]:null,bis>1?[e,feld<3&&!schlicht&&streu(b)<.35?m:[0,2]]:null,bis>2||bis>1&&streu(b+.7)<.4?[e,[0,2]]:null,bis>2?[e,[0,2]]:null]})}
 beblaettern({gross=[1.0,1.45],abstand=.40,ton=[1,1,1]}){const N=this.N,E=[];for(let i=this.erste;i<N.length;i++)if(!N[i].k.length||N[i].r<.011&&i%4===0)E.push(i);let S;for(;;abstand*=1.08){S=[];for(const i of E){const p=N[i].p;let frei=true
    for(const j of S){
     const q=N[j].p,x=q[0]-p[0]
     if(abs(x)>abstand)continue
     const y=q[1]-p[1],z=q[2]-p[2]
     if(abs(y)<=abstand&&abs(z)<=abstand&&hypot(x,y,z)<=abstand){frei=false;break}
    }
    if(frei)S.push(i)}if(S.length<=(this.maximum??800))break}let y0=1e9,y1=-1e9;for(const i of S){y0=min(y0,N[i].p[1]);y1=max(y1,N[i].p[1])}
  for(const i of S){const n=N[i],o=N[n.e].p,d=no(sub(n.p,o));let tief=0;for(const l of this.lappen)tief=max(tief,1-hypot((n.p[0]-l.c[0])/l.R,(n.p[1]-l.c[1])/l.ry,(n.p[2]-l.c[2])/l.R));const L=this.z(...gross)*(1+.15*tief),hell=(.72+.42*(n.p[1]-y0)/max(.1,y1-y0))*(1-.30*tief)*this.z(.86,1.14),warm=this.z(-.08,.1),c=[ton[0]*hell*(1+warm),ton[1]*hell,ton[2]*hell*(1-warm)];const a=atan2(d[2],d[0])+this.z(-.5,.5),h=.55*asin(d[1])+this.z(-.25,.3)-(this.blattform?.fall??0)*(.52+.28*max(0,d[1]));this.karte(add(n.p,d,-L*.22),a,h,L,L*this.z(.78,.98),floor(this.r()*3),c,{knick:this.z(.12,.34),haengen:this.z(.08,.3)+(this.blattform?.fall??0)*.334,roll:this.z(-.55,.55),bis:3});if(this.r()<.30)this.karte(n.p,a+this.z(1.6,4.5),this.z(-.2,.9)-(this.blattform?.fall??0)*.925,L*.8,L*.7,floor(this.r()*3),c,{knick:.25,roll:this.z(-.8,.8),bis:3,schlicht:1})}this.buescheln=S.length;const F=this.F;this.stuetzen=new Set();let ein=0;for(const i of S){const p=N[i].p;let z=0;for(const j of S){
    const q=N[j].p,x=q[0]-p[0]
    if(abs(x)<1.15&&hypot(x,q[1]-p[1],q[2]-p[2])<1.15&&++z>4)break
   }
   if(z>4)continue;ein++;for(let k=i;k>=0;k=N[k].e){this.stuetzen.add(k);if(N[k].strang!=null){for(let q=N[k].strang;q>=0;q=F.S[q].elter??-1)F.S[q].halten=1;break}}}this.einzeln=ein}
 // Farn: rosette made of overhanging weeds
 farn(p,a,gross,n=9,offen=1){for(let i=0;i<n;i++){const t=i/(n-1),w=a+(this.r()<.5?-1:1)*this.z(.1,1.5)*offen,L=gross*this.z(.65,1.15),hell=this.z(.8,1.2);this.karte(p,w,mix(1.15,-.35,t)+this.z(-.15,.15),L,L*.34,3,[.95*hell,1.05*hell,.8*hell],{knick:.10,haengen:mix(.35,.75,this.r()),seg:3,bis:i%2?1:gross>.6?2:1,roll:this.z(-.3,.3)})}}
 // Bromelia: funnels made of belt leaves
 bromelie(p,ach,gross){const g=this.blatt,ro=this.r();for(let i=0;i<13;i++){const t=i/12,a=i*2.4+ro*6,L=gross*mix(.75,1.1,t)*this.z(.85,1.15),st=mix(1.35,.25,t),b=g.u.length/2;g.a=p;for(let j=0;j<=3;j++){const u=j/3,m=add(add(p,[cos(a)*cos(st),sin(st),sin(a)*cos(st)],L*u),[0,-1,0],L*.55*u*u*mix(.3,1,t)),W=gross*.055*(1-u**2.2)*(u<.1?1.3:1),c=[mix(.13,.34,u*ro),mix(.24,.20,u*ro*.8),mix(.07,.05,u)].map(x=>x*mix(.6,1.25,u));for(const k of[-1,0,1])g.v(add(add(m,[-sin(a),0,cos(a)],k*W),[0,1,0],abs(k)*W*.55),this.budget?.5+.49*k:k,u,this.budget?[c[0]*(.51+.16*ro),c[1]*.83,c[2]*.94]:c)}g.a=null;g.teile.push({art:'riemen',b,br:3,zeilen:4,st:[[[0,1,2,3],[0,1,2]],i%2||i<4?[[0,2,3],[0,2]]:null,i%4===1?[[0,3],[0,2]]:null,null,null]})}}
 // Moss bears hang under the branches
 baerte(n,lang=[.25,.8]){const A=this.F.S.filter(s=>s.ast);for(let i=0;i<n;i++){const s=A[floor(this.r()*A.length)],q=s.a[floor(this.z(.12,1)*(s.a.length-1))];const q2=s.a[min(s.a.length-1,s.a.indexOf(q)+1)],a=atan2(q2[2]-q[2],q2[0]-q[0]),L=this.z(...lang);this.karte([q[0],q[1]-q[3]*.7,q[2]],a+this.z(-.5,.5),-PI/2+.01,L,this.z(.16,.34),4,[1,1,1].map(x=>x*this.z(.75,1.15)),{knick:0,haengen:0,roll:a+PI/2+this.z(-.6,.6),seg:1,bis:i%3?1:2})}}
 // Rope: hangs under its weight between two points (or free), retains a few kinks, lies on ground, trunk and roots
 seil(a,b,lang,{n=26,wirr=.35,fest=0}={}){const d=lang/n,P=[],K=[];const ph=this.r()*9,ph2=this.r()*9;for(let i=0;i<=n;i++){const u=i/n;P.push(b?[mix(a[0],b[0],u),mix(a[1],b[1],u)-.3*sin(PI*u),mix(a[2],b[2],u)]:[a[0]+.02*i*sin(ph),a[1]-d*i*.98,a[2]+.02*i*cos(ph)]);const e1=this.z(-.5,.5),e2=this.z(-.5,.5),h=0,m=.35;K.push([wirr*(sin(u*lang*2.1+ph)+m*sin(u*lang*3.9+ph2)+e1*h),0,wirr*(cos(u*lang*1.7+ph2)+m*sin(u*lang*3.4+ph)+e2*h)])}
  const V=P.map(p=>p.slice());for(let it=0;it<260;it++){for(let i=1;i<=n;i++){if(b&&i===n)continue;const p=P[i],v=V[i],o=p.slice();for(let j=0;j<3;j++)p[j]+=(p[j]-v[j])*.93+((j===1?-1:0)+K[i][j]*(1-it/400))*.0022;V[i]=o;if(p[1]<fest){p[1]=fest;V[i][0]=p[0];V[i][2]=p[2]}}
   for(let q=0;q<14;q++)for(let i=0;i<n;i++){const e=sub(P[i+1],P[i]),l=hypot(...e)||1e-6,f=(l-d)/l,A=i===0?0:1,B=b&&i===n-1?0:1,g=A+B||1;P[i]=add(P[i],e,f*A/g);P[i+1]=add(P[i+1],e,-f*B/g)}
   if(it>120&&it%20===0)for(let i=1;i<n;i++){const p=P[i];if(hypot(p[0],p[2])<2.6&&p[1]<6){const w=this.F.d(p)-.04;if(w<0){const m=this.F.mitte(p[1]),l=hypot(p[0]-m[1],p[2]-m[2])||1;p[0]-=(p[0]-m[1])/l*w;p[2]-=(p[2]-m[2])/l*w;V[i]=p.slice()}}}}
  return P}
 // smooth curve through the rope points, evenly divided
 glatt(P,ds){const Q=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)],m=8;for(let k=0;k<m;k++){const t=k/m;Q.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}}Q.push(P.at(-1));let L=0;const l=Q.map((q,i)=>i?L+=hypot(...sub(q,Q[i-1])):0),n=max(3,round(L/ds)),O=[];let j=0;for(let i=0;i<=n;i++){const z=L*i/n;while(j<Q.length-2&&l[j+1]<z)j++;const t=sat((z-l[j])/max(1e-6,l[j+1]-l[j]));O.push([0,1,2].map(k=>mix(Q[j][k],Q[j+1][k],t)))}return O}
 // Wood lianes: twisted, with thickenings and knots
 ranke(P,dick,{ds=.1,s=6,wind=.5,weite=1.1,ende=.7,c=[.82,.76,.62]}={}){dick*=this.ld??1;const Q=this.glatt(P,ds),n=Q.length-1,ph=this.r()*tau,f=tau/weite,R=[];let up=[.3,1,.2];const auf=new Uint8Array(n+1),O=Q.map((p,i)=>{const t=no(sub(Q[min(n,i+1)],Q[max(0,i-1)]));up=no(add(up,t,-(up[0]*t[0]+up[1]*t[1]+up[2]*t[2])));const hz=this.oberflaeche&&dick>.004?this.holz(p,.3):null,frei=hz?sm(dick*1.6,dick*4+.02,hz.d):1;const w=kr(t,up),a=ph+i*ds*f+.7*sin(i*ds*1.3+ph),A=dick*wind*1.5*sm(0,.12,i/n)*sm(0,.06,1-i/n)*frei;R.push(dick*mix(1,ende,i/n)*(.3+.7*sm(-.5,4,i))*(.35+.65*sm(-.5,5,n-i))*(1+.16*sin(i*ds*4.1+ph)+.10*sin(i*ds*9.7))*(sin(i*ds*2.3+ph*2)>.93?1.35:1));const o=add(add(p,up,cos(a)*A),w,sin(a)*A);if(!hz||hz.d>dick*2.2)return o;auf[i]=1;const e=(o[0]-hz.p[0])*hz.n[0]+(o[1]-hz.p[1])*hz.n[1]+(o[2]-hz.p[2])*hz.n[2];return add(o,hz.n,dick*.62-e)});this.zweig.rohr(O,R,dick>.034?8:dick>.0125?6:dick>.007?4:3,c.map(x=>x*(.82+.36*streu(dick*977+n))),.5,{auf,lappen:dick>.0105?2+floor(3*streu(dick*431+n)):0,tief:.10+.12*streu(dick*213),drall:2+4*streu(dick*77)});const tr=this.zweig.teile.at(-1);for(const q of O)q.teil=tr;return O}
 // Rope: two or three lianas twisting around each other
 zopf(P,k,dick,{gang=.62}={}){dick*=this.ld??1;const ZS=.09,Q=this.glatt(P,ZS),n=Q.length-1;for(let q=0;q<k;q++){let up=[.3,1,.2];const d=dick*this.z(.75,1.15),O=[],R=[],ph=q/k*tau;Q.forEach((p,i)=>{const t=no(sub(Q[min(n,i+1)],Q[max(0,i-1)]));up=no(add(up,t,-(up[0]*t[0]+up[1]*t[1]+up[2]*t[2])));const w=kr(t,up),l=i*ZS,a=ph+l*tau/gang+1.6*sin(l*.9)+.8*sin(l*2.3+q*2),A=dick*(1.1+2.6*max(0,sin(l*1.25+q*2.2+ph))**2)*(1+3*sm(.9,1,i/n)*(q+1)/k);O.push(add(add(p,up,cos(a)*A),w,sin(a)*A));R.push(d*(1+.14*sin(l*6+q)))});this.zweig.rohr(O,R,6,[.8,.74,.6],.5,{lappen:3,tief:.09,drall:5})}return Q}
 // Leaves on a liana
 beranken(O,{abstand=.55,gross=[.20,.42],ton=[.74,.86,.80],von=.05,bis=.9}={}){let l=0,z=this.z(.1,.6);for(let i=1;i<O.length;i++){l+=hypot(...sub(O[i],O[i-1]));const u=i/O.length;if(l<z||u<von||u>bis)continue;z=l+abstand*this.z(.4,1.7);const h=this.z(.75,1.2),L=this.z(...gross);this.karte(O[i],this.z(0,tau),this.z(-.7,.5),L,L*this.z(.8,1),floor(this.r()*3),ton.map(x=>x*h),{knick:.25,haengen:.35,roll:this.z(-.6,.6),seg:1,bis:2,schlicht:1})}}
 lianen(m=x=>x,f=x=>x){const A=this.F.S.filter(s=>s.ast),dickA=A.filter(s=>s.a[0][3]>.10),pkt=(S,u0,u1)=>{const s=S[floor(this.r()*S.length)],q=s.a[floor(this.z(u0,u1)*(s.a.length-1))];return[q[0],q[1]-q[3]*.6,q[2],q[3]]},frei=(S,u0,u1,y0,r0=0)=>{for(let i=0;i<60;i++){const p=pkt(S,u0,u1);if(p[1]>y0&&hypot(p[0],p[2])>r0)return p}return pkt(S,u0,u1)};
  // thick lianas: from the crown to the ground, the end lies there in arches
  for(let i=0;i<m(4);i++){const a=frei(dickA,.3,.95,4.5,1.9),dk=this.z(.026,.050),O=this.ranke(this.haenge(a.slice(0,3),a[1]*this.z(1.06,1.22),dk,{n:34,wirr:this.z(.35,.7),fest:.03}),dk,{s:6,wind:this.z(.6,1.5),weite:this.z(.8,1.7)});if(i%2===0)this.beranken(O,{abstand:.5,bis:.75})}
  // Loops: hanging arches from branch to branch
  for(let i=0;i<m(7);i++){let a,b,t=0;do{a=frei(A,.15,.95,4.4);b=frei(A,.15,.95,4.4);t++}while((hypot(...sub(a.slice(0,3),b.slice(0,3)))<1.6||hypot(...sub(a.slice(0,3),b.slice(0,3)))>4.6)&&t<80);const D=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),dk=this.z(.012,.028),O=this.ranke(this.bogen(a.slice(0,3),b.slice(0,3),this.z(1.2,1.9),dk,{wirr:this.z(.2,.5)}),dk,{s:5,wind:this.z(.4,1.4),weite:this.z(.5,1.2),ende:1,stufen:[[.36,3],[.16,3],null]});if(i%2)this.beranken(O,{abstand:.42});for(let k=0;k<3;k++)this.faden(O[floor(this.z(.2,.8)*O.length)],.7)}
  // slanted from the trunk into the crown
  for(let i=0;i<m(2);i++){const w=this.z(0,tau),y=this.z(.9,1.9),q=this.F.aussen(w,y),b=frei(dickA,.4,.9,4.5,1.8);const dk=this.z(.022,.036),K=this.kriech(q.slice(0,3),[this.z(-.6,.6),-1,this.z(-.6,.6)],this.z(1,3),dk,{ziel:()=>[0,-1,0]}).reverse(),s=K.at(-1)??q.slice(0,3),O=this.ranke([...K,...this.seil(s,b.slice(0,3),hypot(s[0]-b[0],s[1]-b[1],s[2]-b[2])*this.z(1.05,1.18),{wirr:.3}).slice(1),...this.ansatz(b.slice(0,3),dk).reverse()],dk,{s:6,wind:1,ende:.8});this.beranken(O,{abstand:.7,von:.3})}
  // Braids
  for(let i=0;i<m(2);i++){const a=frei(dickA,.25,.8,4.6,1.5);this.zopf(this.seil(a.slice(0,3),null,a[1]*this.z(.98,1.08),{n:30,wirr:.25,fest:.03}),i?2:3,this.z(.013,.021),{gang:this.z(.8,1.3)})}
  // Thin lianas and threads that hang freely
  for(let i=0;i<m(26);i++){const a=frei(A,.1,1,3.8),dk=this.z(.0045,.010),O=this.ranke(this.haenge(a.slice(0,3),min(a[1]-.3,this.z(.7,1.4)+3.4*this.r()**2),dk,{n:12,wirr:this.z(.4,1.3),fest:.02,anlehnen:.3}),dk,{ds:.27,s:3,wind:2,weite:.7,ende:.4,stufen:[[.28,3],null,null]});if(i%4===0)this.beranken(O,{abstand:.35,gross:[.14,.24]})}
  for(let i=0;i<f(95);i++){const a=i%3?pkt(A,.1,1):pkt(dickA,.05,1);this.faden(a,1)}}
 // Real surface of the finished fused trunk: largest half-knife around one spot
 haut(){if(this.H)return this.H;const R=this.oberflaeche,F=this.F,H=new Map();for(let i=0;i<R.length;i+=6){const x=R[i],y=R[i+1],z=R[i+2];if(y>F.o.gabel+.1||hypot(x,z)>3)continue;const m=F.mitte(y),w=atan2(z-m[2],x-m[1]),k=floor(w*14)+','+floor(y/.10);(H.get(k)??H.set(k,[]).get(k)).push([w,y,hypot(x-m[1],z-m[2])])}return this.H=H}
 // Next place on the real wood (stem, roots, branches): point, direction outwards, distance (inside negative)
 holz(p,weit=.7){if(!this.HG){const G=this.HG=new Map(),R=this.oberflaeche;for(let i=0;i<R.length;i+=6){const k=(floor(R[i]/.18)+512)*1048576+(floor(R[i+1]/.18)+512)*1024+floor(R[i+2]/.18)+512;const a=G.get(k);a?a.push(i):G.set(k,[i])}}
  const R=this.oberflaeche,X=floor(p[0]/.18)+512,Y=floor(p[1]/.18)+512,Z=floor(p[2]/.18)+512,B=[];let gr=1e9;for(let q=0;q<=ceil(weit/.18);q++){if(B.length>3&&(q-1)*.18>gr)break;for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)for(let k=-q;k<=q;k++){if(max(abs(i),abs(j),abs(k))!==q)continue;const c=this.HG.get((X+i)*1048576+(Y+j)*1024+Z+k);if(c)for(const o of c){const d=hypot(R[o]-p[0],R[o+1]-p[1],R[o+2]-p[2]);B.push([d,o]);if(d<gr)gr=d}}}
  if(gr>weit)return null;B.sort((a,b)=>a[0]-b[0]);let w=0,n=[0,0,0],c=0;const e=B[0][0]+.05;for(let i=0;i<min(6,B.length);i++){const[d,o]=B[i];if(d>e+.04)break;const g=1/(d*d+.0006);w+=g;const m=[R[o+3],R[o+4],R[o+5]];n=add(n,m,g);c+=g*((p[0]-R[o])*m[0]+(p[1]-R[o+1])*m[1]+(p[2]-R[o+2])*m[2])}n=no(n);const l=c/w;return{p:add(p,n,-l),n,d:l}}
 // Creeping tendril: follow the wood, pick up here and there in a flat bow and put on again
 kriech(p,dir,lang,dick,{ziel=null,irr=.55,heben=.35,ds=.09,zug=.12}={}){const P=[];let h=this.holz(p,1.2);if(!h)return P;let q=h.p,n=h.n,d=no(add(dir,n,-(dir[0]*n[0]+dir[1]*n[1]+dir[2]*n[2]))),bis=this.z(.5,1.3),luft=0,bogen=0,hoch=0,ph=this.z(0,9),f=this.z(1.5,3.2);const m=ceil(lang/ds);
  for(let i=0;i<=m;i++){const l=i*ds;if(!bogen&&l>bis&&this.r()<heben){bogen=round(this.z(4,9));luft=0;hoch=this.z(.03,.10)}const a=bogen?hoch*sin(PI*min(1,luft/bogen)):0;P.push(add(q,n,dick*.72+a));if(bogen&&++luft>bogen){bogen=0;bis=l+this.z(.4,1.4)}
   const s=kr(n,d);d=no(add(d,s,irr*ds*(cos(l*f+ph)*2.2+this.z(-1.6,1.6))));if(ziel)d=no(add(d,ziel(q),zug));const v=add(q,d,ds);h=this.holz(v,.5);if(!h||hypot(...sub(h.p,q))<ds*.25)break;q=h.p;if(q[1]<.0){P.push([q[0],.02,q[2]]);break}n=no(add(h.n,n,.8));d=no(add(d,n,-(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])))}
  // Gently smooth, but never in the wood
  for(let g=0;g<3;g++)for(let i=1;i<P.length-1;i++)for(let j=0;j<3;j++)P[i][j]=P[i][j]*.5+(P[i-1][j]+P[i+1][j])*.25;return P}
 // Beginning of a hanging liana: It does not come out of nowhere, but lies first a piece on the branch and winds around it
 ansatz(a,dick,lang=null){const h=this.holz(a,.6);if(!h)return[];const w=this.z(0,tau),l=lang??this.z(.5,1.5),t=add([cos(w),.35,sin(w)],h.n,.0);const P=this.kriech(a,t,l,dick,{irr:.9,heben:.12,ds:.08});return P.reverse()}
 // Bow between two branches; both ends lie one piece on
 bogen(a,b,schlaff,dick,o={}){const A=this.ansatz(a,dick,this.z(.4,1.1)),B=this.ansatz(b,dick,this.z(.4,1.1)).reverse(),s=A.at(-1)??a,e=B[0]??b;return[...A,...this.seil(s,e,hypot(...sub(s,e))*schlaff,o).slice(A.length?1:0),...B.slice(1)]}
 // Hanging liana: starts on the branch, hangs freely but often leans to the trunk or root and crawls there further to the ground
 haenge(a,lang,dick,{n=28,wirr=.4,fest=.02,anlehnen=.55}={}){const A=this.ansatz(a,dick),s=A.length?A.at(-1):a;if(this.r()<anlehnen&&s[1]>2.4){const w=atan2(s[2],s[0])+this.z(-.7,.7),y=min(s[1]-.8,this.z(.7,3.9)),q=this.F.aussen(w,y),h=this.holz(q.slice(0,3),.9);if(h){const b=add(h.p,h.n,dick*.7),D=hypot(...sub(s,b));if(D<6.5){const S=this.seil(s,b,D*this.z(1.04,1.16),{n:max(10,round(n*.6)),wirr:wirr*.7,fest}),K=this.kriech(b,[this.z(-.4,.4),-1,this.z(-.4,.4)],this.z(1.2,4.5),dick,{ziel:()=>[0,-1,0],zug:.10});return[...A,...S.slice(1),...K.slice(2)]}}}
  return[...A,...this.seil(s,null,lang,{n,wirr,fest}).slice(A.length?1:0)]}
 haftet(w,y,grund){const H=this.haut();w=atan2(sin(w),cos(w));let g=0;const a=floor(w*14),c=floor(y/.10);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const [u,v,l] of H.get(a+i+','+(c+j))??[])if(hypot((u-w)*l,v-y)<.075&&abs(l-grund)<.30)g=max(g,l);return g||grund+.05}
 // Additional lianas of the new version: stranglers around the trunk, bundles, wrinkles, tensioned ropes
 mehrlianen(m=x=>x,f=x=>x){const F=this.F,A=F.S.filter(s=>s.ast),dickA=A.filter(s=>s.a[0][3]>.10),pkt=(S,u0,u1,y0=0,r0=0)=>{for(let i=0;;i++){const s=S[floor(this.r()*S.length)],q=s.a[floor(this.z(u0,u1)*(s.a.length-1))];if(i>60||q[1]>y0&&hypot(q[0],q[2])>r0)return[q[0],q[1]-q[3]*.6,q[2]]}};
  // Whrger: come from the ground over the roots, climb up at the trunk, often to a branch, and let the end hang
  for(let i=0;i<m(7);i++){const w=this.z(0,tau),rr=this.z(.9,2.7),dreh=this.z(.15,1.3)*(this.r()<.5?-1:1),d=this.z(.014,.040),lang=this.z(5.5,11),R=F.mitte(1)[3]*1.25;
   const P=this.kriech([cos(w)*rr,.12,sin(w)*rr],[-cos(w),.25,-sin(w)],lang,d,{heben:.45,irr:.5,zug:.16,ziel:q=>{const l=hypot(q[0],q[2])||1;return l>R&&q[1]<1.6?[-q[0]/l,.35,-q[2]/l]:q[1]<this.F.o.gabel?no([-q[2]/l*dreh,1,q[0]/l*dreh]):[q[0]/l,.25,q[2]/l]}});if(P.length<8)continue;
   const e=P.at(-1),T=e[1]>1.2&&this.r()<.7?this.seil(e,null,min(e[1]-.4,this.z(.5,2.2)),{n:9,wirr:.7,fest:.02}).slice(1):[],O=this.ranke([...P,...T],d,{wind:.35,weite:1.3,ende:.45});this.beranken(O,{abstand:.6,gross:[.15,.32],von:.05})}
  // Bundle: several lianas come from the same branch and fall together
  for(let i=0;i<m(3);i++){const a=pkt(dickA,.3,.9,4.6,2);for(let k=0;k<4;k++){const p=[a[0]+this.z(-.12,.12),a[1],a[2]+this.z(-.12,.12)],dk=this.z(.008,.024),O=this.ranke(this.haenge(p,a[1]*(k?this.z(.45,1.02):1.1),dk,{n:28,wirr:this.z(.25,.6),fest:.02,anlehnen:k?.4:.8}),dk,{wind:this.z(.8,2),weite:this.z(.5,1.2),ende:.6});if(k===1)this.beranken(O,{abstand:.4,gross:[.14,.3],bis:.95})}}
  // Wide arches
  for(let i=0;i<m(4);i++){const a=pkt(A,.2,.95,4.4,1),b=pkt(A,.2,.95,4.4,1),D=hypot(...sub(a,b));if(D<1.2)continue;const dk=this.z(.010,.022),O=this.ranke(this.bogen(a,b,this.z(1.15,1.6),dk,{wirr:this.z(.2,.45)}),dk,{wind:this.z(.6,1.6),weite:this.z(.5,1.1),ende:1});for(let k=0;k<4;k++)this.faden(O[floor(this.z(.15,.85)*O.length)],.8)}
  // Kringel: thin tendrils that roll in at the end
  for(let i=0;i<m(14);i++){const a=pkt(A,.15,1,3.8),S=this.glatt(this.seil(a,null,this.z(.5,1.8),{n:10,wirr:this.z(.3,.9)}),.08),e=S.at(-1),ph=this.z(0,tau),g=this.z(.025,.055),t=this.z(1.5,3.5);for(let k=1;k<=t*9;k++){const u=k/(t*9),w=ph+k/9*tau,q=g*(1-.55*u);S.push([e[0]+(cos(w)*q-cos(ph)*g),e[1]-.10*u,e[2]+(sin(w)*q-sin(ph)*g)])}this.ranke(S,this.z(.0035,.0065),{ds:.05,wind:.2,ende:.5})}
  for(let i=0;i<f(30);i++)this.faden(pkt(i%2?A:dickA,.1,1),1)}
 faden(a,k=1){const w=this.z(0,tau),L=k*(this.z(.45,1.0)+1.1*this.r()**3);this.karte(a,w,-PI/2+.01,L,this.z(.22,.42),5,[1,1,1].map(x=>x*this.z(.8,1.25)),{knick:0,haengen:0,roll:w+this.z(-.6,.6),seg:1,bis:this.r()<.5?2:1})}
}
