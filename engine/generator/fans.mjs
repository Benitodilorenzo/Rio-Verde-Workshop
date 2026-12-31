// Root walls with round shoulders and freely convoluted climbing roots.
// The guidelines run from top to bottom. Each main root has a
// radial sector. The short cross-links begin and end in wood.
const {min,max,sin,cos,hypot,floor,round,PI,exp,abs,sqrt}=Math,tau=2*PI
const kl=t=>max(0,min(1,t)),s=t=>kl(t)**2*(3-2*kl(t)),mix=(a,b,t)=>a+(b-a)*t
const xyz=(w,r,y,d,x=0,z=0)=>[x+r*cos(w),y,z+r*sin(w),d]
const ab=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const sample=(P,t)=>{
 const j=kl(t)*(P.length-1),k=min(P.length-2,floor(j))
 return P[k].map((x,i)=>mix(x,P[k+1][i],j-k))
}
function bogen(F,a,b,d,neigung,kraft=.64){
 const dist=ab(a,b),n=max(8,round(dist/.095)),ph=F.z(0,tau),punkte=[]
 const w=Math.atan2(a[2]+b[2],a[0]+b[0])
 for(let i=0;i<=n;i++){
  const t=i/n,y=mix(a[1],b[1],t),m=F.mitte(y)
  const welle=sin(PI*t)*(neigung+d*.18*sin(ph+12*t))
  const x=mix(a[0],b[0],t)+welle*cos(w),z=mix(a[2],b[2],t)+welle*sin(w)
  const theta=Math.atan2(z-m[2],x-m[1]),r=max(F.rR(theta,y)+d*.17,hypot(x-m[1],z-m[2]))
  punkte.push(xyz(theta,r,y,d*(.63+.37*abs(2*t-1)**1.4)*(1+.054*sin(t*11+ph)),m[1],m[2]))
 }
 F.strang(0,punkte,{k:d*kraft,furche:.003,wulst:.097})
}
export const FAeCHER={
 rund:{schaft:.952,kragen:.147,breite:.176,bogen:4.371,arm:.12,hoehe:.745,strecke:1.961,wand:1,geflecht:0},
 sanft:{schaft:.735,kragen:.148,breite:.112,bogen:3.379,arm:.17,hoehe:.85,strecke:2.074,wand:1,geflecht:0},
 saum:{schaft:.843,kragen:.18,breite:.141,bogen:4.611,arm:.288,hoehe:.756,strecke:3.269,wand:0,geflecht:0,ufer:true},
 tafeln:{schaft:1.04,kragen:.19,breite:.194,bogen:2.28,arm:.38,hoehe:2.07,strecke:3.72,wand:2,geflecht:0},
 netz:{schaft:.83,kragen:.21,breite:.184,bogen:2.86,arm:1.31,hoehe:1.55,strecke:2.84,wand:2,geflecht:.87},
 saeulen:{schaft:.952,kragen:.166,breite:.18,bogen:3.55,arm:.91,hoehe:1.78,strecke:2.51,wand:2,geflecht:.228},
 kehle:{schaft:1.06,kragen:.17,breite:.155,bogen:1.98,arm:.29,hoehe:1.76,strecke:2.73,wand:1,geflecht:0},
 flach:{schaft:1.12,kragen:.216,breite:.17,bogen:3.51,arm:.34,hoehe:1.01,strecke:3.16,wand:2,geflecht:0},
 flossen:{schaft:1.02,kragen:.163,breite:.094,bogen:1.59,arm:.27,hoehe:2.75,strecke:2.95,wand:1,geflecht:0}
}
export function faecher(F,W,Q,R,dk){
 const P=FAeCHER[W.art],n=Q.length,Y=F.o.gabel
 const G=Q.map((a,i)=>{
  const left=a-Q[(i+n-1)%n]+(i?0:tau),right=Q[(i+1)%n]-a+(i===n-1?tau:0)
  const g=F.z(.51,1.14)*(i%3===0?1.12:1)
  const d=min(P.breite*dk*F.z(.82,1.18)*(.69+.31*g),R*min(left,right)*.52)
  const h=min(Y*.51,P.hoehe*(.36+.64*g)*W.hoehe),l=P.strecke*W.weite*(.48+.52*g)*F.z(.86,1.11)
  const profil=F.z(.5,1.34)
  F.rippen.push([a,R*P.kragen*profil,F.z(.172,.254),min(Y-.32,h*F.z(1.7,2.52))])
  return {a,left,right,d,h,l,g}
 })
 F.bretter=[]
 F.wurzelarme=[]
 for(const [j,{a,left,right,d,h,l,g}] of G.entries()){
  const phase=F.z(0,tau),richtung=F.z(-.72,.72),o=F.mitte(h)
  const r0=F.rR(a,h)-d*.33,m=round(l/.076),H=[]
  const well=t=>min(.294*right,max(-.294*left,W.schwung*(min(left,right)*.195*(sin(7.9*t+phase)*.61+.28*sin(17*t-phase))+richtung*.206)*s(t*2.7)))
  const wuchs=P.bogen*F.z(.86,1.18)
  const spanne=F.z(.071,.17)*(P.ufer?.644:1)
  for(let i=0;i<14;i++){
   const t=1-i/14,y=h+t*min(1.46,h*.76),z=F.mitte(y)
   H.push(xyz(a,F.rR(a,y)-(.33+.83*t)*d,y,d*(1-.65*t),z[1],z[2]))
  }
  const f=H.length
  for(let i=0;i<=m;i++){
   const t=i/m,u=kl(t+.043*(sin(t*tau+phase)-sin(phase))+.013*(sin(12.56637*t)-t*sin(12.56637)))
   const r=r0+t*l,w=a+well(t),abfall=(1-u)**wuchs
   const y=(h-spanne)*abfall+spanne*(1-t)**.74-(d*.67+.086)*s((t-.665)/.335)-(P.ufer?.034*s(2.4*t):0)
   const z=d*(1-.705*t**1.06)*(1+.05*sin(17*t+phase)+.04*sin(8*t))
   const mitte=1-s(2.44*t)
   H.push(xyz(w,r,y,z,o[1]*mitte,o[2]*mitte))
  }
  F.bretter.push(H.slice(f))
  if(W.mantel&&P.arm>.6){
   // The bridge sits under the loosely curved root.
   // Sections do not get a board wall pulled through to the ground.
   const G=H.slice(f)
   F.strang(1,G.map(([x,y,z,r])=>[x,y,z,r*.739]),{k:d*.676,furche:.003,wulst:.093})
  }else F.strang(P.wand,H,{k:d*1.13,furche:.007,wulst:.113})
  // A lateral tendon starts where the shoulder is flattened.
  for(const dir of [-1,1]){
   if(F.r()<.35)continue
   const b=F.z(.346,.611),q=sample(F.bretter.at(-1),b)
   const tr=[sample(F.bretter.at(-1),b-.036),q],r=hypot(q[0],q[2])
   const o=a+well(b),ziel=a+dir*(dir<0?left:right)*F.z(.314,.417)
   const lang=l*F.z(.32,.68)
   for(let k=1;k<=18;k++){
    const t=k/18,w=mix(o,ziel,s(t))+.019*dir*sin(13*t)*sin(t*PI)
    tr.push(xyz(w,r+t*lang,q[1]*(1-t)**2-.148*t*t,q[3]*(.865-.58*t)))
   }
   F.strang(W.mantel?1:P.wand,tr,{k:d*.63,furche:.006,wulst:.088})
  }
  if(P.arm>.6){
   const H0=min(Y*.979,Y*F.z(.71,.957)+d),H1=h*.46
   const v=F.z(-.47,.47)*W.schwung,drall=P.geflecht*.46,breite=F.z(.76,1.23)
   const gross=F.z(.38,.93),z=F.z(.011,.09),T=[]
   for(let i=0;i<=62;i++){
    const t=i/62,y=mix(H0,H1,t),m=F.mitte(y),ende=s((t-.8)/.2),anf=s(t*5)
    const w=a+(v+drall*sin(5*t+phase)+.057*sin(14*t-phase))*sin(PI*t)*min(.97,left,right)
    const D=d*breite*(.51+.51*t)*(1+.071*sin(t*20+phase)+.035*sin(t*46))
    const bruecke=gross*P.arm*R*sin(PI*t)**1.7*(.57+.43*cos(9*t+phase))
    const r=F.rR(w,y)-D*.7+anf*(D*1.27+z+bruecke)-ende*D*1.36
    T.push(xyz(w,r,y,D,m[1],m[2]))
   }
   if(W.mantel){
    const q=sample(F.bretter.at(-1),.124)
    for(let j=49;j<=62;j++){
     const u=s((j-49)/13)
     for(const k of [0,2])T[j][k]=mix(T[j][k],q[k],u)
     const t=(j-49)/13
     T[j][1]=mix(T[49][1],q[1],.71*t+.29*(1-(1-t)**2))
    }
   }
   F.strang(0,T,{k:d*.64,furche:.006,wulst:.096})
   F.wurzelarme.push(T)
   if(F.r()<.74){
    const a=sample(T,F.z(.09,.3)),b=sample(T,F.z(.739,.957))
    bogen(F,a,b,d*F.z(.38,.68),F.z(.04,.211))
   }
  }
 }
 // Connection of two supporting strands. A union of roots
 // The same plant is desired in a braid.
 if(F.wurzelarme.length)for(const [i,t] of F.wurzelarme.entries()){
  const v=F.wurzelarme[(i+1)%n]
  for(let j=0;j<2;j++)if(F.r()<P.geflecht*(1-.43*j)){
   const a=sample(t,F.z(.117,.29)+.23*j),b=sample(v,F.z(.54,.764)+.19*j)
   if(a[1]-b[1]<.59)continue
   bogen(F,a,b,min(a[3],b[3])*F.z(.46,.79),F.z(.094,.354))
  }
 }
}


// Vertical, meanwhile wooded air roots carry spreading branches.
// The trunk and the corresponding branches are already present.
// gets a fixed connection in a real lead and grows up to
// under the ground. In the densest area narrow lateral branches serve as
// accompanying, not yet mature air roots.
export function pfeiler(B,F,W){
 const anzahl=W.stuetzen??0
 if(!anzahl)return
 const g=F.o.gabel
 const aeste=F.S.filter(s=>s.ast&&s.elter===-1)
 const Fuesse=F.stuetzen=[]
 const gruppen=[]
 for(const s of aeste){
  const aus=s.a.flatMap((p,i)=>{
   if(i<7||i>s.a.length-7||p[3]<.131||p[1]>g+.79||hypot(p[0],p[2])<1.6)return []
   return [{p,s,i}]
  })
  if(aus.length)gruppen.push(aus)
 }
 const beleg=F.S.filter(s=>s.ast)
 for(let i=0;i<anzahl;i++){
  const kandidaten=[]
  for(const a of gruppen)for(const z of a){
   const {p,s,i:j}=z
   let d=hypot(p[0],p[2])
   for(const a of Fuesse)d=min(d,hypot(p[0]-a[0],p[2]-a[2]))
   if(d<1.21||gruppeBesetzt(s))continue
   if(beleg.some(t=>t!==s&&t.a.some(q=>q[1]<p[1]-.37&&hypot(q[0]-p[0],q[2]-p[2])<q[3]+.28)))continue
   kandidaten.push({p,s,wert:min(4,d)*F.z(.58,1.42)*sqrt(p[3])})
  }
  if(!kandidaten.length)break
  const {p,s:t}=kandidaten.sort((a,b)=>b.wert-a.wert)[0]
  const w=Math.atan2(p[2],p[0]),ph=F.z(0,tau),H=p[1],d=min(p[3]*.962,F.z(.151,.211)*W.dicke)
  const dx=F.z(.16,.68),seit=F.z(-.32,.32),bieg=F.z(.057,.186)
  const lang=round(H/.135),A=[]
  for(let j=0;j<=lang;j++){
   const u=j/lang,y=H*(1-u)-.38*u
   const x=dx*u+bieg*sin(u*PI)*sin(u*4.8+ph),z=seit*u+.084*sin(PI*u)*sin(u*8.435+ph)
   const R=d*(.87+.34*exp(-u*16)+.56*s((u-.83)/.18))*(1+.06*sin(21*u+ph))
   A.push([p[0]+x*cos(w)-z*sin(w),y,p[2]+x*sin(w)+z*cos(w),R])
  }
  const id=F.strang(0,A,{k:d*.83,furche:.0048,wulst:.06})
  F.S[id].halten=true;F.S[id].pfeiler=true
  Fuesse.push(A.at(-1))
  t.stuetze=true;t.halten=true
  for(const dir of [-1,0,1]){
   const j=round(lang*F.z(.804,.936)),q=A[j],a=w+dir*F.z(.98,1.9)
   const l=F.z(.71,1.42),T=[]
   for(let h=0;h<=18;h++){
    const u=h/18,r=u*l
    T.push(xyz(a+.15*sin(u*4+ph),r,q[1]*(1-u)**3.57-.19*u,d*(.86-.48*u),q[0],q[2]))
   }
   F.strang(1,T,{k:d*.81,furche:.004,wulst:.075})
  }
  if(W.buendel>0)for(let h=0;h<W.buendel;h++){
   const a=w+F.z(-1.5,1.5),T=[],wa=F.z(.088,.373)*d
   const D=F.z(.36,.526)*d
   // From the same branch bottom runs thick and young air roots
   // at first freely side by side. Close to the base they close
   // once or twice to the root. The outer root
   // has its own foot. The same seed value determines the alignment.
   const anfang=.074+.073*(.5+.5*cos(ph+3*a))
   const verschluss=.632+.149*sin(3*a+ph)
   const arm=h===0,seite=a>=w?1:-1
   const achse=arm?w+seite*(.902+.46*abs(sin(a*3+ph))):a-seite*.904
   const staerke=arm?max(.079,D*1.17):max(.068,D)
   for(let j=0;j<=lang;j++){
    const u=j/lang,P=A[j],v=s((u-anfang)/.213)*(1-s((u-verschluss+.144)/.183))
    const trieb=arm?(.198+.81*wa+.031*cos(9*u+ph))*v+.254*s((u-.703)/.297):.087*v
    const k=(d*.822+wa*(.49+.43*sin(u*13+h)))*sin(PI*u)**.543+trieb
    const winkel=achse+(.47-.373*v)*sin(8*u+ph)+.171*cos(6*u+ph)
    const r=staerke*(.977+.112*sin(17*u+ph)+.578*s((u-.82)/.153))
    T.push(xyz(winkel,k,P[1],r,P[0],P[2]))
   }
   const v=F.strang(0,T,{k:D*.716,furche:.003,wulst:.09})
   F.S[v].halten=true;F.S[v].begleiter=id
  }
 }
 function gruppeBesetzt(s){return !!s.stuetze}
}



// Longitudinal roots of an inverted root mantle. The thicker strands
// transfer the load of the lower branches. Thinner strands run obliquely
// over it, divide and grow together with a neighboring root.
// The curves are strictly monotonous in height and anchored at both ends.
export function mantel(F,W){
 const Z=F.wurzelarme
 if(!W.mantel||!Z?.length)return
 const n=Z.length,K=W.mantel,g=F.o.gabel
 const optional=(p,y)=>{const a=p[0][1],b=p.at(-1)[1];return sample(p,(a-y)/(a-b))}
 const stege=F.stege=[]
 const fuehre=(anf,ziel,r,versatz,drall,schmal=false)=>{
  const hoehe=anf[1]-ziel[1]
  if(hoehe<.63)return
  const pol=p=>{const [,x,z]=F.mitte(p[1]);return [Math.atan2(p[2]-z,p[0]-x),hypot(p[0]-x,p[2]-z)]}
  const [a,d0]=pol(anf),[b,d1]=pol(ziel),delta=Math.atan2(sin(b-a),cos(b-a))
  const phase=F.z(0,tau),k=F.z(.82,1.27),welle=F.z(.025,.079),bieg=F.z(.37,.84)
  const punkte=[],N=max(16,round(hoehe/.076))
  for(let i=0;i<=N;i++){
   const t=i/N,y=mix(anf[1],ziel[1],t),m=F.mitte(y)
   const f=sin(PI*t),rund=t**1.25,nah=s((t-.75)/.25)
   const w=a+delta*(t*.6+s(t)*.4)+f*(drall*sin(4.89*t+phase)+.031*sin(13*t+phase)+.016*sin(23*t+phase*.7))
   const D=r*(.83+t*.47+.097*sin(13*t+phase)+.045*sin(33*t+phase)+.45*nah)*(.84+.16*k)
   const radial=d0*(1-t)+min(d1,F.R*1.41)*t
   const bauch=mix(radial,d1,nah*.67+rund**4*.33)
   const e=bauch+f*(versatz+welle*sin(9*t+phase)+.066*cos(16*t+phase*.4)*bieg)
   const position=xyz(w,e,y,D,m[1],m[2])
   punkte.push(position)
  }
  F.strang(0,punkte,{k:r*(schmal?.66:.83),furche:schmal?.0019:.003,wulst:.106})
  stege.push(punkte)
  return punkte
 }
 for(let j=0;j<n;j++){
  const p=Z[j],v=F.bretter[j],richtung=F.r()<.5?1:-1
  const zu=F.bretter[(j+richtung+n)%n]
  const stark=p[floor(p.length*.62)][3]
  const ax=optional(p,F.z(.44,.8)*g)
  const spur=fuehre(ax,sample(v,F.z(.228,.5)),min(.14,stark*F.z(.464,.726)),F.z(.021,.181),F.z(-.187,.253))
  if(F.r()<K*.746){
   const q=optional(p,F.z(.39,.642)*g)
   const z=sample(zu,F.z(.053,.302))
   fuehre(q,z,min(.113,stark*F.z(.364,.587)),F.z(.076,.29),F.z(-.182,.126))
  }
  if(spur&&F.r()<K*.71){
   const q=sample(spur,F.z(.156,.642))
   const b=sample(v,F.z(.44,.667))
   fuehre(q,b,max(.037,min(.073,q[3]*.518)),F.z(.013,.18),F.z(-.169,.167),true)
  }
  // A second, low bow lies in front of the root shoulder.
  // at both ends in existing wood. In between there is a narrow
  // The lower end runs into the ground as a round side root.
  if(F.r()<K*.893){
   const u=F.z(.318,.556),T=sample(v,u),P=sample(p,F.z(.45,.787)),r=F.z(.048,.092)
   const R=fuehre(P,T,r,F.z(.196,.354),F.z(-.21,.154),true)
   const a=Math.atan2(T[2],T[0]),ph=F.z(0,tau),L=F.z(.83,1.76)
   const arm=(anfang,richtung,scale,dist)=>{
    const pfad=[],drall=richtung*F.z(.218,.4)
    for(let i=0;i<=30;i++){
     const t=i/30,A=a+drall*s(t*1.921)+.131*sin(t*8+ph),l=dist*t
     const H=anfang[1]*(1-t)**3.28+scale*.52*sin(t*PI)**2-.148*t*t
     const dick=scale*(1-.721*t+.064*sin(14*t+ph))
     pfad.push(xyz(A,l,H,dick,anfang[0],anfang[2]))
    }
    F.strang(0,pfad,{k:.54*scale,furche:.0025,wulst:.118});return pfad
   }
   const pfad=arm(T,richtung,r*1.142,L)
   if(R&&F.r()<=.669)arm(pfad[8],-richtung,.65*r,.81*L)
  }
 }
 // Thinner, partly attached sister roots follow the outside
 // one shoulder. Their lower forks form at the bottom
 // flat strands. A bridge over a valley remains fixed at both ends.
 const kabel=F.kabel=[]
 for(let j=0;j<n;j++){
  const p=Z[j],v=F.bretter[j],seite=F.r()<.5?1:-1
  const p0=sample(p,F.z(.17,.62)),B0=sample(v,.18),r0=F.z(.048,.078)
  const von=Math.atan2(p0[2],p0[0]),nach=Math.atan2(B0[2],B0[0])
  const da=Math.atan2(sin(nach-von),cos(nach-von)),an=hypot(p0[0],p0[2])
  const ph=F.z(0,tau),grosse=F.z(.296,.491),W=F.z(-.141,.135),winkel=F.z(.109,.246)
  const t0=F.z(.32,.54),ruecken=sample(v,t0),A=[]
  const aussen=hypot(ruecken[0],ruecken[2])
  const zu=F.z(.176,.341),h=F.z(.44,.67)
  const N=48
  for(let i=0;i<=N;i++){
   const t=i/N,Y=p0[1]-ruecken[1],y=p0[1]-Y*(.37*t+.63*(1-(1-t)**1.39)),q=sin(t*PI)
   const a=von+da*s(t)+seite*winkel*q+W*sin(t*9.826+ph)*q+.014*q*sin(23*t+ph)
   const r=mix(an,aussen,t**3)+q*(grosse+.063*sin(t*9+ph)+.041*sin(t*16+ph))
   const D=r0*(.76+.556*t+.091*sin(t*17+ph)+.041*sin(t*28))
   A.push(xyz(a,r,y,D))
  }
  // Below the back, the end sinks into the ground, position
  // is then divided at the first point of the lateral fork.
  A[N]=[...ruecken.slice(0,3),A[N][3]]
  const R=A.at(-1),e=F.z(.87,1.51),w=nach+seite*zu
  for(let i=1;i<=21;i++){
   const t=i/21,l=t*e,a=w+seite*.146*sin(t*6+ph)
   const y=R[1]*(1-t)**2.1-.115*t**2
   A.push(xyz(a,l,y,r0*(1.31-.82*t),R[0],R[2]))
  }
  F.strang(0,A,{k:r0*.494,furche:.0025,wulst:.118});kabel.push(A)
  if(F.r()<K*.756){
   const b=sample(A,F.z(.205,.378)),w0=Math.atan2(b[2],b[0]),D0=hypot(b[0],b[2]),da=Math.atan2(sin(nach-w0),cos(nach-w0))
   const d=F.z(.041,.062),X=[],k=F.z(.42,.64)
   const e=sample(v,k),t=F.z(.08,.277)
   for(let l=0;l<=41;l++){
    const u=l/41,q=sin(u*PI),Y=mix(b[1],e[1],1-(1-u)**1.36)
    const w=w0+da*s(u)-seite*q*t+.041*q*sin(13*u+ph)
    const r=mix(D0,hypot(e[0],e[2]),u**2.48)+q*(h*.228+.082*sin(12*u+ph))
    X.push(xyz(w,r,Y,d*(.86+.25*u+.074*sin(24*u+ph))))
   }
   X[41]=[e[0],e[1],e[2],d]
   F.strang(0,X,{k:d*.637,furche:.002,wulst:.103});kabel.push(X)
  }
 }
 // From the former host strain is only the convoluted upper approach
 // a negative radius of the space field closes wood in the
 // The root strands remain uncut.
 if(W.hoehlung&&n>=5){
  const maxr=max(0,...F.rippen.map(r=>r[1])),a=g*min(.475,.416*W.hoehlung)
  const b=min(g*.765,a+min(g*.22,1.29))
  F.mantelachse=F.achse.map(([y,x,z,r])=>[y,x,z,mix(-.087-maxr,r,s((y-a)/(b-a)))])
 }
}

