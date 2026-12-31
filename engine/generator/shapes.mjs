// Tree generator, shapes: describes a base of building blocks (grates, forks, strands, tubers, holes).
// Everything depends on a start number; the same number always returns the same tree.
const {cos,sin,PI,exp,hypot,atan2,sqrt,abs,min,max,floor}=Math,tau=2*PI
export const zufall=s=>{const z=()=>{z.s=s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};z.s=s;return z}
const mix=(a,b,t)=>a+(b-a)*t,sat=x=>x<0?0:x>1?1:x,sm=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)}
export class Fuss{
 constructor(seed,o={}){this.r=zufall(seed);this.seed=seed;this.o={h:.024,top:3.2,boden:-.16,verzug:.05,ziel:[30000,10000,3200,1200],...o};this.S=[];this.K=[];this.L=[];this.rippen=[];this.achse=[]}
 z(a,b){return a+(b-a)*this.r()}
 // Trim: Hemipiece top and bottom, slight bend
 stamm(R,{fuss=1.25,abfall=.9,neig=.0,bogen=.12,furche=.012}={}){this.R=R;this.furche=furche;const a=this.z(0,tau),b=this.z(0,tau);const G=this.o.gabel??0;for(let y=-.6;y<=(G||this.o.top)+1.01;y+=.4){const t=max(0,y),q=G?.42*sm(1.2,G,y)*sin((y-1.2)/G*4.2):0;this.achse.push([y,cos(a)*neig*t+bogen*cos(b)*sin(t*1.1)+q*cos(a+1.9),sin(a)*neig*t+bogen*sin(b)*sin(t*.9)+q*sin(a+1.9),R*(1+(fuss-1)*exp(-t/abfall))*(1-.035*t)])}}
 mitte(y){const A=this.achse;let i=0;while(i<A.length-2&&A[i+1][0]<y)i++;const t=sat((y-A[i][0])/(A[i+1][0]-A[i][0]));return A[i].map((v,k)=>mix(v,A[i+1][k],t))}
 rR(w,y){const R=this.mitte(y)[3];let g=0;for(const q of this.rippen){let d=w-q[0]-.12*sin(y*1.3+q[0]*3);d-=tau*Math.round(d/tau);g=max(g,q[1]*(1-sm(q[3]*.35,q[3],y))*exp(-d*d/(q[2]*q[2])))}return R+g}
 // easy distance to the previous shape, for creating further strands
 d(p,ohne=-1){const m=this.mitte(p[1]),dx=p[0]-m[1],dz=p[2]-m[2],l=hypot(dx,dz);let e=l-this.rR(atan2(dz,dx),p[1]);for(let s=0;s<this.S.length;s++){if(s===ohne)continue;const q=this.S[s];if(p[0]<q.lo[0]-.6||p[0]>q.hi[0]+.6||p[2]<q.lo[2]-.6||p[2]>q.hi[2]+.6)continue;const A=q.a;for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=d[0]**2+d[1]**2+d[2]**2||1e-9,t=sat(((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/n);e=min(e,hypot(p[0]-a[0]-d[0]*t,p[1]-a[1]-d[1]*t,p[2]-a[2]-d[2]*t)-mix(a[3],b[3],t));if(q.art){const m2=d[0]**2+d[2]**2,u=m2>1e-8?sat(((p[0]-a[0])*d[0]+(p[2]-a[2])*d[2])/m2):0,y=a[1]+d[1]*u;if(p[1]<y)e=min(e,hypot(p[0]-a[0]-d[0]*u,p[2]-a[2]-d[2]*u)-mix(a[3],b[3],u)*(q.art>1?1.25:.65))}}}return e}
 oben(x,z,h0=2.6){let y=h0;for(let i=0;i<60;i++){const e=this.d([x,y,z]);if(e<.004||y<=0)break;y-=max(.012,e*.9)}return max(0,y)}
 aussen(w,y){const m=this.mitte(y);let l=4.5;for(let i=0;i<80;i++){const e=this.d([m[1]+cos(w)*l,y,m[2]+sin(w)*l]);if(e<.004)break;l-=max(.01,e*.85);if(l<.05)break}return[m[1]+cos(w)*l,y,m[2]+sin(w)*l,l]}
 strang(art,a,{k=.08,furche=.012,wulst=.12}={}){if(a.length<2)return -1;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];const c=a.map((p,i)=>{for(let j=0;j<3;j++){lo[j]=min(lo[j],p[j]);hi[j]=max(hi[j],p[j])}const q=a[min(a.length-1,i+1)],o=a[max(0,i-1)],t=[q[0]-o[0],q[1]-o[1],q[2]-o[2]],n=hypot(...t)||1,st=abs(t[1])/n,m=this.mitte(p[1]),w=atan2(p[2]-m[2],p[0]-m[1]),s=sm(.55,.9,st);return[...p,cos(w)*s,1-s+.001,sin(w)*s]});this.S.push({art,a:c,k,furche,wulst,lo,hi});return this.S.length-1}
 // Board root: Grat runs high on the trunk, falls down in an arc and winds further as a root
 grat({w,h,weit=.8,lang=4,dick=.14,schwung=.5,gabel=2,k=.14,furche=.012,wulst=.16,von=null,wand=1,knick=.0,bauch=.92,ruhig=1}){
  const r=()=>this.r(),P=[],ph=r()*tau,p2=r()*tau,f1=this.z(1.0,1.9),f2=this.z(2.4,4.2);let x,z,dir=w,l=0,h0=h;const ds=.085
  if(von){[x,,z]=von.p;h0=von.p[1];dir=von.dir;P.push([...von.vor],[...von.p,von.r])}
  else{const auf=h*this.z(.55,.95)*(wand>1?1.25:1);for(let i=0;i<7;i++){const u=i/7,y=h+auf*(1-u)**1.3,m=this.mitte(y),R=this.rR(w,y);const l0=R-dick*(.95-.35*u);P.push([m[1]+cos(w)*l0,y,m[2]+sin(w)*l0,dick*(.42+.5*u)])}const m=this.mitte(h);x=m[1]+cos(w)*(this.rR(w,h)-dick*.5);z=m[2]+sin(w)*(this.rR(w,h)-dick*.5)}
  const abzweig=[];const ziel=w;const n=Math.round(lang/ds);
  for(let i=0;i<=n;i++){const u=i/n;l=i*ds;const dk=(von?von.r:dick)*(1-.80*u**1.15)*(1+.10*sin(l*5+ph));const abf=exp(-((l/weit)**bauch));const buckel=ruhig*dk*sin(l*f2*1.7+ph)*sm(.2,.6,u);let y=(h0-dk*.3)*abf+dk*(.32+.5*sin(l*2.1+p2)*sm(.3,.7,u))+buckel*.4;if(u>.74)y-=((u-.74)/.26)**1.5*(dick*.55+.05);P.push([x,y,z,max(.012,dk)])
   const wo=min(1,l/1.1);dir=ziel+(von?von.dreh*sm(0,.9,l):0)+schwung*wo*(sin(l*f1+ph)-sin(ph))*.62+schwung*.38*wo*sin(l*f2+p2)+knick*sm(.5,.9,u)
   if(gabel>0&&i>4&&u<.8&&abzweig.length<gabel&&r()<.085+.05*(l>weit?1:0))abzweig.push({i:P.length-1,dir,s:r()<.5?-1:1})
   x+=cos(dir)*ds;z+=sin(dir)*ds}
  const id=this.strang(wand,P,{k,furche,wulst})
  let s0=0;for(const q of abzweig){const p=P[q.i],v=P[max(0,q.i-3)],s=s0?-s0:q.s;s0=s;const rest=lang*(1-q.i/P.length);this.grat({w:q.dir,h:p[1],weit:weit*this.z(.45,.75),lang:max(.5,rest*this.z(.55,1.05)),schwung:schwung*1.15,gabel:gabel-1,k:min(k,.09),furche,wulst,wand,bauch,ruhig,von:{p:p.slice(0,3),vor:v,r:p[3]*this.z(.62,.86),dir:q.dir,dreh:s*this.z(.45,1.05)}})}
  return P}
 // Root crawling over everything that's already there
 kriecher({x,z,w,anfang,lang=2.5,dick=.035,schwung=.9,k=.035,furche=.006,wulst=.3,tief=.35}){const P=[],ph=this.z(0,tau),f=this.z(1.6,3.6),ds=.07,n=Math.round(lang/ds);let dir=w;for(let i=0;i<=n;i++){const u=i/n;P.push([x,this.bodenhalt?0:this.oben(x,z),z,dick*(1-.72*u)]);dir=w+schwung*(sin(i*ds*f+ph)-sin(ph))*.7+.35*sin(i*ds*f*2.7+ph*2);x+=cos(dir)*ds;z+=sin(dir)*ds}
  if(this.bodenhalt&&anfang){
   // The search from above
   // has often hit a foreign root among stilts.
   const hoch=max(.006,anfang[1]),d0=max(this.o.h*1.52,min(anfang[3]*.71,dick*1.77))
   const lauf=min(.806,.22+.79*hoch/lang)
   for(let i=0;i<=n;i++){
    const u=i/n,unten=sm(lauf*.47,lauf,u),r=d0*(1-.28*u-.40*sm(.74,1,u))
    P[i][3]=r
    P[i][1]=hoch*(1-sm(0,lauf,u))+r*unten*(.23-.43*tief+.086*sin(8*u+ph))-.118*sm(.64,1,u)
    if(i>0)P[i][1]=min(P[i][1],P[i-1][1]+.0008)
   }
   if(anfang[3]<this.o.h*1.29||anfang[1]<.032)return -1
   const id=this.strang(0,P,{k:max(.033,k),furche:furche*.52,wulst:min(.116,wulst)})
   this.S[id].geerdet=true
   return id
  }
  // tensioned like a rope: hollows are bridged, bobbins touched
  const g=P.map(p=>p[1]);for(let j=0;j<14;j++)for(let i=1;i<n;i++)P[i][1]=max(g[i],(P[i-1][1]+P[i+1][1])/2-.004)
  P.forEach((p,i)=>{p[1]+=p[3]*(1-2*tief)-(i>n-4?(i-n+4)*.02:0)});const id=this.strang(0,P,{k,furche,wulst});this.S[id].geerdet=true;return id}
 // Braided: thin roots spring from existing and crawl over the neighbors
 geflecht(n,{dick=[.014,.04],lang=[1,3],k=.02}={}){const G=this.S.length;for(let i=0;i<n;i++){const s=this.S[floor(this.r()*this.S.length)],m=s.a.length,p=s.a[min(m-2,floor(m*this.z(.35,.85)))],q=s.a[min(m-1,s.a.indexOf(p)+1)];if(p[1]>.9)continue;const w=atan2(q[2]-p[2],q[0]-p[0])+(this.r()<.5?-1:1)*this.z(.35,1.3);this.kriecher({x:p[0],z:p[2],w,anfang:p,lang:this.z(...lang),dick:min(p[3]*.8,this.z(...dick)),schwung:this.z(.4,1.4),tief:this.z(.2,.5),k,wulst:this.z(.2,.5)})}}
 // Air root running down the trunk, clinging to it and reaching down into the ground
 kletterer({w,von=3.4,bis=0,dick=.05,dreh=.5,welle=.12,k=.05,furche=.008,wulst=.3,tief=.25,auslauf=1.2,huelle=0}){const P=[],ph=this.z(0,tau),f=this.z(1.4,3),n=Math.round((von-bis)/.09);const roh=[];for(let i=0;i<=n;i++){const u=i/n,y=mix(von,bis,u);const a=w+dreh*u+welle*(sin(y*f+ph)+.5*sin(y*f*2.3+ph*3));const q=this.aussen(a,max(.02,y));
   if(this.bodenhalt){
    // An airline follows its own axis and bends to the ground
    // A freestanding column does not change its radius.
    const rad=this.rR(a,y),weite=min(dick*.58,max(0,q[3]-rad))
    q[3]=rad+weite*.42
   }
   roh.push([a,max(q[3],huelle?huelle*(1+.35*exp(-y/.5)):0),y])}
  if(this.bodenhalt){dick=max(1.51*this.o.h,dick);wulst=min(.165,wulst)}
  const l=roh.map(q=>q[1]);for(let j=0;j<10;j++)for(let i=1;i<n;i++)l[i]=min(roh[i][1]+dick*.9,max(roh[i][1],(l[i-1]+l[i+1])/2-.002))
  roh.forEach(([a,,y],i)=>{const u=i/n,m=this.mitte(y),dk=dick*(.7+.45*u)*(1+.12*sin(y*7+ph)),q=l[i]+dk*(this.bodenhalt?mix(-1.46,1-2*tief,sm(0,.128,u)):1-2*tief);P.push([m[1]+cos(a)*q,y,m[2]+sin(a)*q,dk])})
  if(bis<=.1&&auslauf>0){let[x,,z,dk]=P.at(-1),dir=roh.at(-1)[0];const m=Math.round(auslauf/.08),p2=this.z(0,tau)
   if(this.bodenhalt)for(let i=0;i<=n;i++){
    let p=P[i],t=1-sat(p[1]/min(.76,auslauf*.653)),v=auslauf*.245*t**2.25
    p[0]+=v*cos(dir);p[2]+=v*sin(dir);p[1]+=.107*t**3
   }
   if(this.bodenhalt){x=P[n][0];z=P[n][2]}
   for(let i=1;i<=m;i++){const u=i/m;dir+=.10*sin(i*.33+p2);x+=cos(dir)*.08;z+=sin(dir)*.08;if(this.bodenhalt){
     const y=.094*(1-sm(-.1,.42,u))+.013-.112*sm(.46,1,u)
     P.push([x,y,z,dk*(1-.27*u-.42*sm(.65,1,u))])
    }else P.push([x,this.oben(x,z,.9)+dk*(.25-.9*u*u),z,dk*(1-.8*u)])}}
  const id=this.strang(0,P,{k,furche,wulst});this.S[id].luftwurzel=true;return id}
 // Maserknolle: piles of different sized bumps
 knollen({w,y,gross=.22,zahl=6,streu=1,runzel=.16,flach=.75,k=null}){const c=this.aussen(w,y);for(let i=0;i<zahl;i++){const s=i?gross*(.22+.55*this.r()**1.6):gross*.8,a=this.z(0,tau),e=i?gross*streu*(.45+.75*this.r()):0;const ww=w+cos(a)*e/max(.3,c[3]),yy=y+sin(a)*e*1.15,q=this.aussen(ww,max(.05,yy));const ein=s*this.z(.15,.45);this.K.push([q[0]-cos(ww)*ein,q[1],q[2]-sin(ww)*ein,this.z(.85,1.2),this.z(.75,1.15),this.z(.85,1.2),s*flach+.02,k??max(.03,s*.55),runzel])}}
 // Asthole: Wreaks like a collar, in it a dark hole
 astloch({w,y,gross=.13,tief=.22,schraeg=.15}){const q=this.aussen(w,y),d=[cos(w),schraeg,sin(w)],n=7;for(let i=0;i<n;i++){const a=i/n*tau,u=gross*1.12;const o=[-sin(w)*cos(a)*u,sin(a)*u*1.2,cos(w)*cos(a)*u];const s=gross*this.z(.5,.72);this.K.push([q[0]+o[0]-cos(w)*.02,q[1]+o[1],q[2]+o[2]-sin(w)*.02,1,1.05,1,s,gross*.55,.10])}this.L.push([q[0]+d[0]*gross*.9,q[1]+d[1]*gross,q[2]+d[2]*gross*.9,...d,gross*.72,tief+gross,.05])}
 // Stilt root: dissolves at a sharp angle from the stem, grows in an arc outward and holds vertical foot
 stelze({w,h,weit=.8,dick=.05,k=.13,teilen=.5,furche=.007}){const P=[],r=()=>this.r(),bi=this.z(1.35,1.85),hi=this.z(1.02,1.32),ph=r()*tau,n=22,sw=this.z(-.35,.35),m=this.mitte(h),R=this.rR(w,h);for(let i=0;i<4;i++){const u=i/4;P.push([m[1]+cos(w)*R*(.55+.3*u),h+(.30-.30*u)*(.6+h*.2),m[2]+sin(w)*R*(.55+.3*u),dick*(1.5-.2*u)])}for(let i=0;i<=n;i++){const u=i/n,q=R*.92+weit*(1-(1-u)**bi),y=h*(1-u**hi)-.16*sm(.92,1,u),a=w+sw*u+.07*sin(u*7+ph)*u;P.push([m[1]*(1-u)+cos(a)*q,y,m[2]*(1-u)+sin(a)*q,dick*(1.28-.38*sm(0,.35,u)+.05*sin(u*19+ph)+.35*sm(.85,1,u))])}if(this.bodenhalt)for(let i=0;i<P.length;i++){
    const p=P[i],m=this.o.h*1.953
    p[3]=max(p[3],m*(1.015+.044*sin(i*.398+ph)+.23*sm(.823,1,i/(n+4))))
   }
   this.S[this.strang(0,P,{k,furche,wulst:this.bodenhalt?.126:.22})].stelze=1;if(r()<teilen){const j=4+floor(n*this.z(.35,.6)),p=P[j],e=P.at(-1),s=r()<.5?-1:1,a=atan2(e[2]-p[2],e[0]-p[0])+s*this.z(.5,1),L=p[1]*this.z(.35,.7),Q=[P[j-2].slice(),P[j-1].slice()];for(let i=0;i<=10;i++){const u=i/10;Q.push([p[0]+cos(a)*L*(1-(1-u)**1.6),p[1]*(1-u**1.4)-.12*sm(.9,1,u),p[2]+sin(a)*L*(1-(1-u)**1.6),p[3]*(.82-.15*u)])}if(this.bodenhalt)for(let i=2;i<Q.length;i++){
     const p=Q[i],m=this.o.h*1.648
     p[3]=max(p[3],m*(1+.033*sin(i*.867+ph)+.16*sm(.8,1,i/12)))
    }
    this.S[this.strang(0,Q,{k:k*.5,furche,wulst:this.bodenhalt?.102:.22})].stelze=2}}
 durchlass(p,dir,gross){this.L.push([p[0],gross*.45,p[2],-sin(dir),.02,cos(dir),gross,gross*2.4,.07])}
 text(){const o=this.o,f=v=>v.map(x=>+x.toFixed(4)).join(' ');return[...(this.ende?[`ende ${this.ende} .35`]:[]),`netz ${o.h} ${o.top} ${o.boden} ${o.verzug} ${o.ziel.join(' ')} ${this.seed%997}`,`stamm ${this.achse.length} ${this.furche}`,...(this.mantelachse??this.achse).map(f),...this.rippen.map(r=>'rippe '+f(r)),...this.S.flatMap(s=>[...(this.astschutz&&s.ast?['baumast']:[]),...(s.halten?['halten']:[]),...(s.pfeiler||this.astschutz&&s.stelze?['pfeiler']:[]),`strang ${s.art} ${s.k} ${s.furche} ${s.wulst} ${s.a.length}`,...s.a.map(f)]),...this.K.map(k=>'knolle '+f(k)),...this.L.map(k=>'loch '+f(k))].join('\n')+'\n'}
}
// Disparately distributed directions: no two gaps equal in size
export const richtungen=(F,n,ungleich=.55)=>{const g=Array.from({length:n},()=>1+ungleich*(F.r()*2-1)),s=g.reduce((a,b)=>a+b);let a=F.z(0,tau);return g.map(v=>(a+=v/s*tau))}
export const arten={
 // Large leafy fig: wide, curved root walls, twisted strands on the trunk, tubers, braid over it
 grossfeige(seed,o){const F=new Fuss(seed,{ziel:[44000,14000,5000,2000],...o}),R=.72;F.stamm(R,{fuss:1.18,bogen:.10,furche:.013});const W=richtungen(F,7,.6);
  W.forEach((w,i)=>{F.rippen.push([w,R*F.z(.20,.42),F.z(.24,.36),F.z(5,9)]);if(F.r()<.6)F.rippen.push([w+F.z(.25,.5),R*F.z(.08,.2),F.z(.10,.18),F.z(3,8)])})
  W.forEach((w,i)=>{const gr=F.r();const P=F.grat({w,h:mix(.55,1.85,gr**1.2),weit:mix(.55,1.05,F.r()),lang:mix(2.8,5.4,F.r()),dick:mix(.10,.18,gr),schwung:F.z(.35,.85),gabel:gr>.35?3:2,k:.13,furche:.010,wulst:.22});if(F.r()<.5){const j=min(P.length-2,9+floor(F.z(4,14))),p=P[j],q=P[j+1];if(p[1]>.28&&p[1]<.8)F.durchlass(p,atan2(q[2]-p[2],q[0]-p[0]),F.z(.09,.15))}})
  // Strand bundles: several air roots run together, cross and blend
  for(let b=0;b<5;b++){const w=F.z(0,tau),n=2+floor(F.r()*5),d=F.z(-.7,.7),v=F.z(2.2,3.9);for(let i=0;i<n;i++)F.kletterer({w:w+(i-n/2)*F.z(.05,.13),von:min(3.7,v*F.z(.7,1.1)),dick:F.z(.026,.036)+.055*F.r()**2,dreh:d+F.z(-.45,.45),welle:F.z(.04,.16),k:F.z(.018,.05),tief:F.z(.12,.42),wulst:F.z(.2,.5),auslauf:F.z(.5,2.2)})}
  F.knollen({w:W[1]+.40,y:F.z(1.15,1.6),gross:.30,zahl:14,runzel:.2,k:.07});F.knollen({w:W[4]+.35,y:F.z(1.2,1.9),gross:.24,zahl:11,runzel:.2,k:.06});F.knollen({w:W[3]+.2,y:F.z(.6,1.0),gross:.17,zahl:8,k:.05});for(let i=0;i<9;i++)F.knollen({w:F.z(0,tau),y:F.z(.4,2.9),gross:F.z(.05,.11),zahl:1+floor(3*F.r()),runzel:.15});F.astloch({w:W[2]+.35,y:F.z(1.5,2.0),gross:.12});F.astloch({w:W[5]+.3,y:F.z(2.1,2.6),gross:.09})
  F.geflecht(34,{dick:[.018,.045],lang:[.9,3]})
  return F},
 // Frogs: The host has long since passed away, the root grid is hollow around a dark core
 wuergefeige(seed,o){const F=new Fuss(seed,{ziel:[38000,12000,5000,2000],...o});F.stamm(.26,{fuss:1.1,bogen:.08,furche:.02});const n=17,H=.62;for(let i=0;i<n;i++){const s=i%2?1:-1,g=F.r();F.kletterer({w:i/n*tau+F.z(-.15,.15),von:3.95,dick:mix(.045,.135,g*g),dreh:s*F.z(.15,1.5),welle:F.z(.05,.16),k:F.z(.05,.10),tief:F.z(.3,.6),wulst:F.z(.25,.5),auslauf:F.z(.9,2.8),huelle:H*F.z(.9,1.08),furche:.009})}
  for(let i=0;i<16;i++)F.kletterer({w:F.z(0,tau),von:F.z(1.3,3.8),dick:F.z(.028,.06),dreh:F.z(-1.6,1.6),welle:F.z(.05,.25),k:F.z(.025,.06),tief:F.z(.1,.4),wulst:.35,auslauf:F.z(.6,2)})
  for(let i=0;i<10;i++)F.knollen({w:F.z(0,tau),y:F.z(.4,2.9),gross:F.z(.07,.16),zahl:2+floor(5*F.r()),k:.06});F.geflecht(30,{dick:[.018,.05],lang:[1,3]});return F},
 // Umbrella tree: stands on stilts, the trunk barely reaches the ground
 stelzbaum(seed,o){const F=new Fuss(seed,{ziel:[14000,5000,1600,700],...o});F.stamm(.27,{fuss:.62,abfall:.8,bogen:.09,furche:.006});const n=13;for(let i=0;i<n;i++){const h=mix(.45,2.35,(i*.618+F.r()*.2)%1);F.stelze({w:i*2.4+F.z(-.4,.4),h,weit:h*F.z(.42,.68)+.12,dick:F.z(.034,.062)*(1+.12*h),k:.12,teilen:.55})}
  for(let i=0;i<5;i++)F.knollen({w:F.z(0,tau),y:F.z(1,3),gross:F.z(.04,.08),zahl:2,k:.05});return F},
 // Kapok: few high, thin boards, widely exhibited
 kapok(seed,o){const F=new Fuss(seed,o),R=.62;F.stamm(R,{fuss:1.12,bogen:.05,furche:.012});const W=richtungen(F,5,.5);for(const w of W)F.rippen.push([w,R*F.z(.12,.3),F.z(.2,.3),9]);for(const w of W)F.grat({w,h:F.z(1.7,2.7),weit:F.z(.95,1.35),lang:F.z(3.6,5.6),dick:F.z(.075,.105),schwung:F.z(.22,.6),gabel:3,k:.17,furche:.010,wulst:.16});F.knollen({w:W[0]+.5,y:1.6,gross:.18,zahl:7});F.astloch({w:W[2]+.5,y:2.3,gross:.11});F.geflecht(24,{dick:[.018,.05],lang:[1,3]});return F},
 // Moosgiese from the cloud forest: The trunk swings wide in few powerful roots, between smaller claws
 nebelriese(seed,o){const F=new Fuss(seed,o),R=.66;F.stamm(R,{fuss:1.78,abfall:.85,bogen:.16,neig:.07,furche:.022});const n=7,W=richtungen(F,n,.42),gr=W.map((_,i)=>[.95,.35,.75,.15,1,.5,.6][i]*F.z(.85,1.05));
  W.forEach((w,i)=>{F.rippen.push([w,R*mix(.20,.42,gr[i]),F.z(.24,.34),F.z(5,10)]);if(F.r()<.7)F.rippen.push([w+F.z(.3,.5),R*F.z(.06,.16),F.z(.10,.16),F.z(3,9)])})
  W.forEach((w,i)=>{const g=gr[i],P=F.grat({w,h:mix(1.0,2.3,g),weit:mix(.75,1.15,g),lang:mix(2.4,4.4,g),dick:mix(.13,.23,g),schwung:F.z(.5,.95),gabel:3,k:.34,furche:.020,wulst:.22,bauch:.86,wand:2,ruhig:.45});
   // Knorrs on the root ridge
   for(let q=0;q<1+2*g;q++){const p=P[10+floor(F.r()*(P.length*.55-10))],s=p[3]*F.z(.5,.8),a=F.z(0,tau);F.K.push([p[0]+cos(a)*p[3]*.6,p[1]+p[3]*F.z(-.6,.3),p[2]+sin(a)*p[3]*.6,F.z(.9,1.4),F.z(.8,1.1),F.z(.9,1.4),s,s*1.1,.16])}})
  // smaller claws fill the gaps and attach themselves to the large ones
  for(let i=0;i<n;i++){const w=W[i],v=i?W[i]-W[i-1]:W[0]+tau-W[n-1];F.grat({w:w-v*F.z(.38,.62),h:F.z(.5,1.2),weit:F.z(.45,.75),lang:F.z(1.3,2.6),dick:F.z(.07,.115),schwung:F.z(.8,1.5),gabel:2,k:.20,furche:.018,wulst:.35,wand:2})}
  for(let i=0;i<16;i++)F.knollen({w:F.z(0,tau),y:F.z(.6,3.2),gross:F.z(.08,.24),zahl:2+floor(F.r()*7),runzel:.25});F.astloch({w:W[4]+.4,y:1.9,gross:.14});F.astloch({w:W[1]+.4,y:2.6,gross:.10})
  // Climbing strands on the trunk, with it grown up, and a web over the roots
  for(let i=0;i<7;i++)F.kletterer({w:F.z(0,tau),von:F.z(3.2,6.2),dick:F.z(.028,.062),dreh:F.z(-1.5,1.5),welle:F.z(.06,.2),k:.03,tief:F.z(.1,.35),wulst:.35,auslauf:F.z(.8,2.4)})
  F.geflecht(30,{dick:[.018,.05],lang:[.9,2.8]});return F}
}
