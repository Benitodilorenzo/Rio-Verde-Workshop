// A common support structure for all five nets. It uses exclusively
// existing astrohre and leaf grid. No additional triangles.
import {suchbaum} from './distance.mjs'
import {ansatz} from './branch-surfaces.mjs'
import {fairTwig} from './twig-curve.mjs'
import {stielsetzen} from './phyllotaxis.mjs'
import {Vector3,Box3,Triangle,Quaternion} from 'three'
const {abs,min,max,hypot,floor,sqrt}=Math
const pkt=(a,i)=>[a[3*i],a[3*i+1],a[3*i+2]]
const setz=(a,i,p)=>{a[3*i]=p[0];a[3*i+1]=p[1];a[3*i+2]=p[2]}
const plus=(p,d,s=1)=>[p[0]+s*d[0],p[1]+s*d[1],p[2]+s*d[2]]
const minus=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const dist2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
const einheit=v=>{const h=1/(hypot(...v)||1);return v.map(x=>h*x)}
const kl=t=>min(1,max(0,t))

// Long, well-distributed end branches remain as triangular tubes
// For each one, two rings and six surfaces suffice in the final stage.
export function priorisiere(B,ziel){
 const Z=B.zweig,N=B.N
 Z.gestuetzt=true
 Z.zielgenau=true
 const alle=Z.teile.filter(q=>q.knoten)
 const eigentuemer=new Map()
 for(const q of alle){
  const k=q.knoten
  q.elternKnoten=N[k[0]].e
  for(const i of k)eigentuemer.set(i,q)
  q.spitze=pkt(Z.z,q.b+(q.e.length-1)*q.br)
 }
 for(const q of alle)q.eltern=eigentuemer.get(q.elternKnoten)
 // The direct connections to the main branch are stable even at a long distance.
 const frei=alle.filter(q=>N[q.elternKnoten].fest)
 // Leaves on the bark remain complete in each net. Only after
 // Deletion of the actually necessary folds are given branch places.
 const rest=ziel.map((v,l)=>v-(B.bogenkosten?.[l]??0))
 for(const q of B.blatt.teile)if(q.traeger?.haftend&&q.zeilen===9){
  // Plan space for the leafspreite up to the long-distance image.
  rest[2]-=10;rest[3]-=8;rest[4]-=4
 }
 if(B.nischen){
  for(const g of [B.laub,B.blatt])for(const q of g.teile){
   if(q.traeger||g===B.laub&&q.feld!==3)continue
   const voll=q.st[0],n=voll[0].length-1
   const soll=[0,2*n*(voll[1].length-1),2*n,4,2]
   for(let l=1;l<5;l++){
    const s=q.st[l]
    rest[l]-=soll[l]-(s?2*(s[0].length-1)*(s[1].length-1):0)
   }
  }
  rest[4]=2*(rest[4]-2)
 }
 let zahl=min(frei.length,floor((min(...rest)-5)/6))
 for(const q of frei)q.raum=6
 // If the budget is tight, the remaining branches should first:
 // the gaps in the leaf roof. The short close distances are
 // uniquely calculated from the actual buds at the ends.
 const bedarf=B.laub.teile.filter(t=>t.haupt&&!t.sitzend).map(t=>pkt(B.laub.z,t.b))
 const abdeckung=new Float32Array(bedarf.length)
 const nutzen=new Map()
 if(zahl<frei.length&&zahl>0){
  for(const q of frei){
   const f=pkt(Z.z,q.b),w=minus(q.spitze,f),m=dot(w,w)||1
   const besuch=[]
   for(let j=0;j<bedarf.length;j++){
    const p=bedarf[j],t=kl(dot(minus(p,f),w)/m)
    const e=dist2(plus(f,w,t),p)
    if(e<4.64)besuch.push([j,1/(1+e*.955)])
   }
   nutzen.set(q,besuch)
  }
 }
 const erhalt=[]
 while(zahl-->0&&frei.length){
  let j=0,best=-1
  for(const [i,q] of frei.entries()){
   let n=0
   if(nutzen.size)for(const [k,g] of nutzen.get(q))n+=max(0,g-abdeckung[k])
   const wert=(.5+min(2.5,q.lang*.73))*(.25+sqrt(q.raum))*(q.halten?1.14:1)+.57*n
   if(wert>best){best=wert;j=i}
  }
  const q=frei.splice(j,1)[0]
  q.traegend=true;erhalt.push(q)
  if(nutzen.size)for(const [k,g] of nutzen.get(q))abdeckung[k]=max(abdeckung[k],g)
  for(const t of frei)t.raum=min(t.raum,dist2(q.spitze,t.spitze))
 }
 Z.tragwerk=erhalt
}

// Local distance to the finished triangle, even after simplification in the core.
// The normal is oriented against the stored outside.
function oberflaeche({A,I,n}){
 const schritt=A.length/n,teile=[],p=new Vector3(),u=new Vector3(),v=new Vector3()
 const punkt=i=>new Vector3().fromArray(A,I[i]*schritt)
 for(let i=0;i<I.length;i+=3){
  const t=new Triangle(punkt(i),punkt(i+1),punkt(i+2))
  if(t.getArea()<1e-10)continue
  const n=t.getNormal(new Vector3())
  if(n.dot(v.fromArray(A,I[i]*schritt+3))<0)n.negate()
  teile.push({i,t,n,c:t.getMidpoint(new Vector3())})
 }
 function teileAuf(q){
  const box=new Box3()
  for(const {t} of q)box.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c)
  if(q.length<10)return {box,q}
  const d=box.getSize(v),k=d.x>d.y?(d.x>d.z?'x':'z'):(d.y>d.z?'y':'z')
  q.sort((a,b)=>a.c[k]-b.c[k])
  const h=floor(q.length/2)
  return {box,a:teileAuf(q.slice(0,h)),b:teileAuf(q.slice(h))}
 }
 const baum=teileAuf(teile)
 return (P,versatz=0,folge=null)=>{
  p.fromArray(P);let wert=1e6,treffer
  // On a common edge, two triangles are exactly the same.
  // Different rounded roots or scalar products may be used there
  // do not change the normal of the breakpoint or the next step.
  const toleranz=1e-12
  function suche(b){
   if(b.box.distanceToPoint(p)**2>wert+toleranz)return
   if(b.q){
    for(const f of b.q){
     f.t.closestPointToPoint(p,u)
     const d=p.distanceToSquared(u)
     if(d<wert-toleranz||abs(d-wert)<=toleranz&&f.i<(treffer?.i??Infinity)){wert=d;treffer=f}
    }
   }else if(b.a.box.distanceToPoint(p)<b.b.box.distanceToPoint(p)){suche(b.a);suche(b.b)}
   else {suche(b.b);suche(b.a)}
  }
  suche(baum)
  if(!treffer)return P
  treffer.t.closestPointToPoint(p,u)
  if(folge){
   // Apply the same barycentric weights to the sliding target.
   // So the next approach in a fork does not jump to the neighboring road.
   treffer.t.getBarycoord(u,v)
   const z=[0,0,0],g=v.toArray()
   for(let j=0;j<3;j++){
    const a=I[treffer.i+j]*schritt
    for(let k=0;k<3;k++)z[k]+=g[j]*(A[a+k]+A[a+15+k])
   }
   folge(z)
  }
  return u.addScaledVector(treffer.n,versatz).toArray()
 }
}
function naechsterPunkt(P,M,bezug=null){
 let x=null,wert=Infinity
 for(let j=1;j<M.length;j++){
  const a=M[j-1],d=minus(M[j],a),t=kl(dot(minus(P,a),d)/(dot(d,d)||1)),p=plus(a,d,t),s=dist2(p,P)
  if(s<wert){x=p;wert=s;if(bezug)bezug.t=M.strecke[j-1]+t*(M.strecke[j]-M.strecke[j-1])}
 }
 return x
}
function streckenpunkt(M,t){
 const s=M.strecke
 let j=0;while(j<M.length-2&&s[j+1]<t)j++
 return plus(M[j],minus(M[j+1],M[j]),kl((t-s[j])/(s[j+1]-s[j]||1)))
}
const fuenf=()=>[0,1,2,3,4]
// The foot of a permanent branch must be one even in the fifth stage
// the existing wood point. A first closer, but later completely
// distant branch would release the base in the middle of the overlay.
function festePunkte(holz){
 const schritt=holz[0].A.length/holz[0].n
 const key=(x,y,z)=>Math.round(x*1e4)+','+Math.round(y*1e4)+','+Math.round(z*1e4)
 let karten
 for(let l=4;l>=0;l--){
  const {A,I,n}=holz.find(t=>t.l===l),neu=new Map(),gesehen=new Uint8Array(n)
  for(const idx of I){
   if(gesehen[idx])continue
   gesehen[idx]=1
   const i=idx*schritt,p=[A[i],A[i+1],A[i+2]],k=key(...p)
   if(neu.has(k))continue
   const z=karten?karten.get(key(p[0]+A[i+15],p[1]+A[i+16],p[2]+A[i+17])):[]
   if(!z)continue
   neu.set(k,[{p,n:[A[i+3],A[i+4],A[i+5]]},...z])
  }
  karten=neu
 }
 // First check the points near the bud.
 // the first coordinate is a lower limit for costs.
 const a=Array.from(karten.values(),(k,i)=>({k,i,x:k[0].p[0]})).sort((u,v)=>u.x-v.x)
 return (p,r)=>{
  let w=Infinity,t,treffer=Infinity
  let l=0,h=a.length
  while(l<h){const m=(l+h)>>>1;if(a[m].x<p[0])l=m+1;else h=m}
  l--
  while(l>=0||h<a.length){
   const links=l>=0&&(h>=a.length||p[0]-a[l].x<a[h].x-p[0])
   const v=a[links?l--:h++]
   if((v.x-p[0])**2>w)break
   const k=v.k,d=dist2(p,k[0].p)
   if(d>w)continue
   const cost=d+.68*dist2(p,k[4].p)+.29*dist2(p,k[3].p)
   if(cost<w||cost===w&&v.i<treffer){w=cost;t=k;treffer=v.i}
  }
  return t?.map(q=>plus(q.p,q.n,-min(.014,r*.47)))
 }
}
// A long, simplified section can stand out over a indentation,
// selbst wenn beide Ringe aufliegen. Probiere einen benachbarten freien Ring
// as a support and draw the remaining millimetre gap to the surface.
// Rings on leaf stems, on the ground and on the subsequent stage remain.
function anschmiegen(linie,E,radius,haut,fixiert,vorher,z,blatt,frei){
 const R=E.map(radius)
 const spalt=(i,a=linie[i],b=linie[i+1],links=R[i],rechts=R[i+1])=>{
  const v=minus(b,a),N=max(4,Math.ceil(hypot(...v)/.008))
  let erg={d:-1}
  for(let k=1;k<N;k++){
   const t=k/N,p=plus(a,v,t)
   if(p[1]<.04)continue
   const h=haut(p),n=minus(haut(p,.001),h).map(v=>1000*v)
   const d=(dot(minus(p,h),n)<0?-1:1)*sqrt(dist2(p,h)),r=links*(1-t)+rechts*t
   if(d-r>erg.d)erg={d:d-r,h,n,t,r}
  }
  return erg
 }
 const luecken=linie.slice(1).map((_,i)=>spalt(i))
 if(luecken.every(q=>q.d<=.003))return
 for(let k=0;k<8;k++){
  const i=luecken.reduce((j,q,a)=>q.d>luecken[j].d?a:j,0),q=luecken[i]
  if(q.d<=.0025)break
  let w=q.d,wahl
  for(const [j,z] of [[i,i+1],[i+1,i]]){
   if(!j||j===E.length-1||fixiert.has(E[j]))continue
   for(const f of [.62,.86,1]){
    let p=plus(linie[j],minus(plus(q.h,q.n,R[j]*.44),linie[j]),f)
    p=haut(p,.39*R[j])
    const links=spalt(j-1,linie[j-1],p),rechts=spalt(j,p,linie[j+1])
    const d=max(links.d,rechts.d)+.005*sqrt(dist2(p,linie[j]))
    if(d<w){wahl={j,p,links,rechts};w=d}
   }
  }
  if(!wahl)break
  const {j,p,links,rechts}=wahl
  linie[j]=p;luecken[j-1]=links;luecken[j]=rechts
 }
 // If the lowest point is between two petal stems, it may be
 // keiner versetzt werden. Tausche in diesem Fall einen entbehrlichen Ring
 // from a straight passage against an received ring in the indentation.
 if(vorher)for(let k=0;k<7;k++){
  const neu=linie.slice(1).map((_,i)=>spalt(i))
  const i=neu.reduce((j,q,a)=>q.d>neu[j].d?a:j,0),q=neu[i]
  if(q.d<.0055)break
  let wert=q.d,wahl
  const frei=vorher.filter(v=>v>E[i]&&v<E[i+1])
  if(!frei.length)break
  for(const v of frei){
   const f=radius(v),p=haut(z(v),.39*f)
   const a=spalt(i,linie[i],p,R[i],f).d,b=spalt(i,p,linie[i+1],f,R[i+1]).d
   const kosten=max(a,b)+abs((v-E[i])/(E[i+1]-E[i])-q.t)*.00031
   if(kosten<wert){wert=kosten;wahl={v,p,f}}
  }
  if(!wahl)break
  let alt=null,best=.0036
  for(let j=1;j<E.length-1;j++){
   if(j===i||j===i+1||fixiert.has(E[j]))continue
   const l=linie[j-1],r=linie[j+1]
   if(sqrt(dist2(l,r))>.2)continue
   const v=spalt(j-1,l,r,R[j-1],R[j+1]).d+.07*sqrt(dist2(linie[j],plus(l,minus(r,l),.5)))+.000029*abs(j-i)
   if(v<best){best=v;alt=j}
  }
  if(alt==null)break
  for(const [a,w] of [[E,wahl.v],[linie,wahl.p],[R,wahl.f]]){
   a.splice(alt,1);a.splice(alt<i?i:i+1,0,w)
  }
 }
 // If there is already a leaf on both sides, the bow
 // supported within the occupied distance. Only points from the previous
 // The transition in both directions remains steady.
 if(vorher)for(let k=0;k<8;k++){
  const neu=linie.slice(1).map((_,i)=>({i,...spalt(i)})).filter(q=>q.d>.0023).sort((a,b)=>b.d-a.d)
  let wahl=null
  for(const {i,d,t,h,n} of neu){
   const innen=vorher.filter(v=>v>E[i]&&v<E[i+1])
   if(!innen.length)continue
   let wert=d-.0007
   for(const v of innen){
    const f=radius(v),ort=(v-E[i])/(E[i+1]-E[i])
    const A=linie[i],C=linie[i+1],u=plus(A,minus(C,A),ort),original=z(v)
    for(const p of [haut(original,.25*f),haut(u,.25*f),plus(h,n,.216*f)]){
     const x=spalt(i,A,p,R[i],f),y=spalt(i,p,C,f,R[i+1])
     const kosten=max(-.001,min(.1,max(x.d,y.d)))+.004*abs(t-ort)+.026*sqrt(dist2(original,p))
     if(kosten<wert){wert=kosten;wahl={i,v,p,f}}
    }
   }
   if(wahl)break
  }
  if(!wahl||!frei())break
  const {i,v,p,f}=wahl
  E.splice(i+1,0,v);linie.splice(i+1,0,p);R.splice(i+1,0,f)
 }
 // At the deepest wrinkles can be thought of drive from a root
 // reach for the next and then touch the ground again.
 // lead the foot to the ground from the last safe edition.
 // No connection of a leaf stem is moved.
 const ursprung=linie.map(p=>p.slice())
 let schnitt=0,wert=0
 for(let i=0;i<linie.length-1;i++){
  if(linie[i][1]>.255||i&&blatt.has(E[i]))break
  const q=spalt(i)
  if(q.d>.0037&&max(linie[i][1],linie[i+1][1])<.255){
   schnitt=i+1;wert=max(wert,q.d)
  }
 }
 if(schnitt){
  let beste=null
  const s=linie[schnitt]
  const n=einheit(minus(haut(s,.01),haut(s)))
  const w=Math.atan2(n[2],n[0])
  for(const winkel of [0,.467,-.467,1.119,-1.119,2.13,-2.13])for(const druck of [0,.322,-.52]){
   const W=s.slice(),L=[s]
   let kosten=0
   for(let j=schnitt-1;j>=0;j--){
    const t=E[j]/E[schnitt],y=-.026+(s[1]+.026)*t,h=s[1]-y
    const f=plus(s,[Math.cos(w+winkel),0,Math.sin(w+winkel)],h*druck)
    f[1]=y
    const b=haut(f,R[j]*.265)
    const p=plus(f,minus(b,f),min(1,.058/(sqrt(dist2(b,f))||1)))
    p[1]=!j?-.026:min(W[1]-.006,max(y-.014,min(y+.014,p[1])))
    const q=spalt(j,p,L[0])
    kosten=max(kosten,q.d)+.000133*sqrt(dist2(p,ursprung[j]))
    L.unshift(p)
    W[0]=p[0];W[1]=p[1];W[2]=p[2]
    if(kosten>=wert)break
   }
   if(kosten<wert&&L.length===schnitt+1){wert=kosten;beste=L}
   if(wert<.0004)break
  }
  // Steep steps or flat root ridges running over the ground
  // need different steps. For a torn down
  // Foot only back to the next actually lying track.
  // The projection on the bark may descend along the surface.
  // do not reverse the height and create a loop.
  const z0=Math.atan2(ursprung[0][2]-s[2],ursprung[0][0]-s[0])
  const pruefe=(x,quer,weg,versatz,krumm)=>{
   const rueck=[s],d=[Math.cos(x),0,Math.sin(x)],q=[-d[2],0,d[0]]
   let kosten=0,spitze=0,laenge=0
   for(let j=schnitt-1;j>=0;j--){
    const t=1-E[j]/E[schnitt],u=t*t,k=t*(1-t)*quer
    const basis=plus(plus(s,d,weg*(t+krumm*(u-t))),q,k)
    basis[1]=s[1]-(s[1]+.027)*t
    const f=haut(basis,versatz*R[j])
    const p=plus(basis,minus(f,basis),min(1,.125/(sqrt(dist2(f,basis))||1)))
    p[1]=j?min(rueck[0][1]-.001, max(basis[1]-.03,min(basis[1]+.03,p[1]))):-.027
    const z=spalt(j,p,rueck[0])
    spitze=max(spitze,z.d)
    laenge+=sqrt(dist2(p,rueck[0]))
    const dd=sqrt(dist2(p,ursprung[j]))
    kosten+=.00023*dd+.00035*max(0,dd-.129)
    // A tendril may lie in the crack, but not across the trunk.
    for(const u of [.25,.5,.75]){
     const h=plus(p,minus(rueck[0],p),u)
     if(h[1]>.024)kosten+=.216*max(0,sqrt(dist2(haut(h),h))-R[j]*1.3)
    }
    if(kosten+spitze>=wert)return
    rueck.unshift(p)
   }
   const v=spitze+kosten+.00076*laenge
   if(v<wert){wert=v;beste=rueck}
  }
  if(wert>.0017)for(const d of [0,.38,-.38,.83,-.83,1.31,-1.31,1.83,-1.83,2.52,-2.52,Math.PI]){
   for(const weit of [.121,.41,.83,1.46,2.1])for(const x of [w+d,z0+d]){
    pruefe(x,0,min(.326,(s[1]+.03)*weit),.069,0)
    if(wert<.0004)break
   }
   if(wert<.0007)break
  }
  if(wert>.003&&beste){
   const k=beste[0],g=Math.atan2(k[2]-s[2],k[0]-s[0]),r=hypot(k[0]-s[0],k[2]-s[2])
   for(const schritt of [-.187,0,.187])for(const t of [.019,-.046,.058])for(const f of [.8,1,1.21]){
    pruefe(g+schritt,t,min(.377,r*f),-.07,.42)
   }
  }
  if(beste)for(let j=0;j<schnitt;j++)linie[j]=beste[j]
 }
 const ausgang=linie.map(p=>p.slice())
 for(let k=0;k<3;k++){
  for(let i=0;i<linie.length-1;i++){
   const q=spalt(i)
   if(q.d<-.0002)continue
   for(const j of [i,i+1]){
    if(!j)continue
    const a=plus(linie[j],q.n,-(q.d+.00042)*(j===i?1-q.t:q.t)*1.46)
    const s=minus(a,ausgang[j]),r=hypot(...s)
    linie[j]=plus(ausgang[j],s,min(1,.86*R[j]/(r||1)))
   }
  }
 }
 // A straight connection can be too far above a branch hole.
 // If there is no other ring in between, the next free ring may
 // move sideways around the edge of the trough. Check both neighboring segments.
 // Leaf approaches remain unchanged, even with very small branches.
 const gruppe=linie.map(p=>p.slice())
 function biege(i,j,q){
  if(j<0||j>=linie.length||blatt.has(E[j]))return
  const p=linie[j],R0=R[j],a=linie[j-1],b=linie[j+1]
  const e=einheit(minus(b??p,a??p)),c=haut(p),n=einheit(minus(haut(p,.03),c))
  const v=einheit([n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]])
  const links=x=>a?spalt(j-1,a,x).d:-1,rechts=x=>b?spalt(j,x,b).d:-1
  const alt=max(links(p),rechts(p)),weg=min(.117,.017+2.55*alt)
  let beste=alt-.0003,wahl
  const probe=P=>{
   const w=sqrt(dist2(P,gruppe[j]))
   if(w>weg||!j&&P[1]>-.002)return
   if(a&&dist2(a,P)<R0*R0||b&&dist2(b,P)<R0*R0)return
   if(a&&b&&dot(minus(P,a),minus(b,P))<-.19*sqrt(dist2(P,a)*dist2(P,b)))return
   let wert=.013*w
   if(a&&b)wert+=.009*max(0,sqrt(dist2(a,P))+sqrt(dist2(b,P))-sqrt(dist2(a,b)))
   if(wert+max(-.001,i===j?rechts(P):links(P))>=beste)return
   wert+=max(-.001,links(P),rechts(P))
   if(wert<beste){beste=wert;wahl=P}
  }
  if(!j){
   for(const r of [.49,1,1.66,2.44,3.54])for(let k=0;k<14;k++){
    const u=k*2*Math.PI/14
    probe(plus(p,[Math.cos(u),0,Math.sin(u)],r*(.009+alt)))
   }
  }else{
   const lege=P=>{
    const f=haut(P),normal=einheit(minus(haut(P,.01),f))
    for(const z of [.194,-.29,-.61])probe(plus(f,normal,R0*z))
   }
   lege(q.h)
   if(a&&b)for(const t of [.5,.31,.71])lege(plus(a,minus(b,a),t))
   for(const r of [.51,1.13,1.92,2.88])for(let k=0;k<12;k++){
    const u=k*2*Math.PI/12
    const l=min(weg,r*(alt+.006))
    lege(plus(plus(p,v,l*Math.cos(u)),e,l*Math.sin(u)))
   }
  }
  if(wahl)linie[j]=wahl
 }
 for(let r=0;r<3;r++){
  const fehler=[]
  for(let i=0;i<linie.length-1;i++){const f=spalt(i);if(f.d>.0037)fehler.push({i,...f})}
  if(!fehler.length)break
  let weiter=false
  for(const q of fehler.sort((a,b)=>b.d-a.d)){
   const i=q.i
   for(const j of (q.t<.5?[i,i+1]:[i+1,i])){
    const l=spalt(i)
    if(l.d<=.0032)break
    const p=linie[j];biege(i,j,l);if(p!==linie[j])weiter=true
   }
  }
  if(!weiter)break
 }
}
// An adhesive root may lie on the edges of both nets and
// In between, however, hover over a concave furrow.
// Hold the sides of the concealed UV seam together on the moving wood.
// The visible rounding and the straps of the leaves remain untouched.
function anlegen(Z,holz){
 const ranken=Z.teile.filter(t=>t.haftend&&t.st[0])
 if(!ranken.length)return
 const neu=fuenf().map(()=>new Map())
 const stapel=fuenf().map(()=>[])
 for(let l=0;l<=4;l++)for(const q of ranken)if(q.st[l]){
  for(const j of q.st[l][0]){
   const i=q.b+j*q.br,p=pkt(Z.formen[l],i),mitte=pkt(Z.fuesse[l],i)
   const R=sqrt(dist2(mitte,p))
   neu[l].set(i,{p,p0:p.slice(),i,s:q.s,r:min(.072,.014+.89*R+l*.005)})
  }
 }
 for(let l=0;l<=4;l++)for(const q of ranken)if(q.st[l]){
  const R=q.st[l][0],D=q.st[l+1]?.[0],wo=[]
  let h=0
  for(const j of R){
   const i=q.b+j*q.br,a=neu[l].get(i)
   let b
   if(l===4)b=a
   else if(!D){
    const p=Z.ablage[l].get(i)
    b={p,p0:p.slice(),r:.123}
   }else{
    // The same choice as when packing the real target coordinates.
    while(h<D.length-2&&D[h+1]<=j)h++
    const k=j-D[h]<=D[h+1]-j?D[h]:D[h+1]
    b=neu[l+1].get(q.b+k*q.br)
   }
   wo.push([a,b])
  }
  for(let i=1;i<wo.length;i++)stapel[l].push([...wo[i-1],...wo[i]])
 }
 const setze=(p,n,d)=>{
  const v=plus(minus(p.p,p.p0),n,d),s=min(1,p.r/(hypot(...v)||1))
  for(let k=0;k<3;k++)p.p[k]=p.p0[k]+v[k]*s
  if(p.p0[1]<-.003)p.p[1]=min(-.003,p.p[1])
 }
 const andruck=(P,h,u,fein=false,nach=false)=>{
  const [a,b,c,d]=P
  const x=plus(a.p,minus(b.p,a.p),u),v=minus(plus(c.p,minus(d.p,c.p),u),x)
  const n=max(1,Math.ceil(hypot(...v)/(nach?.0048:fein?.00318:.008)))
  let spalt=nach?.00137:fein?.00104:.00062,ort=null,richtung,g
  for(let j=0;j<=n;j++){
   const k=j/n,p=plus(x,v,k)
   if(p[1]<.027)continue
   const f=h(p)
   if(f<=spalt)continue
   spalt=f;g=k;ort=p
   richtung=plus(minus(h.punkt(),p),h.normale(),nach?-.0011:-.00215)
  }
  if(!ort)return false
  // Distribution of motion according to the four bilinear weights.
  const A=[(1-g)*(1-u),(1-g)*u,g*(1-u),g*u]
  const norm=A.reduce((s,x)=>s+x*x,0)+2*(b===d?A[1]*A[3]:0)
  for(let i=0;i<4;i++)if(A[i]){
   if(fein&&!P[i].extra){P[i].r+=.009;P[i].extra=true}
   if(nach&&!P[i].tiefer){P[i].r+=.026;P[i].tiefer=true}
   setze(P[i],richtung,A[i]*(nach?.245:.993)/norm)
  }
  return true
 }
 const haut=stapel.map((s,l)=>s.length?suchbaum(holz.filter(t=>t.m==='bole'&&t.l===l)):null)
 for(let l=4;l>=0;l--)if(stapel[l].length){
  const h=haut[l]
  const zeiten=l===4?[0]:[.949,.833,.706,.586,.464,.326,.207,.095,0]
  for(const u of zeiten){
   h.schritt(u)
   for(const p of stapel[l])if(andruck(p,h,u)&&andruck(p,h,u))andruck(p,h,u)
  }
  // Check tight channels from the opposite side.
  // Falts on a remaining gap may reach slightly deeper.
  for(let i=stapel[l].length-1;i>=0;i--){
   const p=stapel[l][i]
   if(andruck(p,h,0,true))andruck(p,h,0,true)
  }
 }
 // The adjustment to the finer net changes the split end ring.
 // Check the seat again in both directions.
 // Furrows decide the penetration of the whole shaft.
 // Follow resolved segments and their immediate neighbours.
 for(const h of haut)if(h)h.innen=true
 for(let r=0;r<11;r++){
  let offen=false
  for(let a=0;a<5;a++){
   const l=r%2?4-a:a,h=haut[l]
   if(!h)continue
   const t=stapel[l].filter(x=>!r||x.some(p=>p.tiefer))
   if(!t.length)continue
   if(r%2)t.reverse()
   for(const u of l===4?[0]:r===0?[0,.354,.59,.809,.976]:[.998,.904,.772,.626,.489,.342,.185,0]){
    h.schritt(u)
    for(const P of t)if(andruck(P,h,u,false,true))offen=true
   }
  }
  if(!offen)break
 }
 for(let l=0;l<5;l++)for(const {i,s,p} of neu[l].values()){
  setz(Z.formen[l],i,p);setz(Z.formen[l],i+s,p)
 }
}
// A thin climbing drive dissolves when disintegrating individual triangles
// does not slip from the shaft and also does not slide along its edges.
// Find common ring position of all stages in the thickness of the shoot.
// the missing portion is orthogonally balanced to the bark.
function rankensitz(haeute,Z){
 const abstand=(f,p)=>{
  const a=f(p),n=einheit(minus(f(p,.01),a))
  return {a,n,d:dot(minus(p,a),n)}
 }
 const ausgleich=(f,p,r)=>{
  const {a,n,d}=abstand(f,p)
  if(dist2(a,p)>.014||Math.abs(d)<.62*sqrt(dist2(a,p)))return plus(a,n,.25*r)
  return plus(p,n,max(-.27*r,min(.564*r,d))-d)
 }
 const ort=(q,j)=>pkt(Z.z,q.b+j*q.br)
 const mass=(q,j)=>sqrt(dist2(ort(q,j),pkt(Z.p,q.b+j*q.br)))
 // The next surface can be placed in the columns of intergrown roots
 // suddenly be the opposite wall. For the next ring
 // first search in the tangential plane of the last point.
 const weiter=(q,j,p,r,mitte)=>{
  if(j<2||p[1]<.04)return mitte
  const letzte=ort(q,j-1),delta=minus(p,letzte),A=abfrage(q,j-1,letzte,mass(q,j-1),0)
  const ziel=plus(A,delta),schritt=max(.022,sqrt(dist2(p,letzte)))
  if(dist2(A,mitte)<(schritt*1.377)**2&&dist2(ziel,mitte)<(schritt*.764)**2)return mitte
  const davor=abfrage(q,j-2,ort(q,j-2),mass(q,j-2),0)
  const v=einheit(minus(A,davor)),wunsch=plus(plus(A,delta,.66),v,.34*schritt)
  const H=haeute[0]
  const {n}=abstand(H,A)
  const t=minus(minus(wunsch,A),n.map(x=>x*dot(minus(wunsch,A),n)))
  const richtung=einheit(hypot(...t)>.012?t:delta)
  const quer=einheit([richtung[1]*n[2]-richtung[2]*n[1],richtung[2]*n[0]-richtung[0]*n[2],richtung[0]*n[1]-richtung[1]*n[0]])
  let beste=mitte,wert=Infinity
  const pruefe=b=>{
   const d=sqrt(dist2(b,A)),vor=minus(b,A)
   let kosten=.149*dist2(b,p)+dist2(b,wunsch)+1.841*(d-schritt)**2+.487*dist2(b,plus(A,v,schritt))
   if(d<.58*schritt||d>1.46*schritt)kosten+=.018
   if(kosten>=wert)return
   for(const u of [.25,.5,.75]){
    const e=plus(A,vor,u),a=H(e)
    kosten+=26*max(0,sqrt(dist2(e,a))-r*.843)**2
   }
   if(kosten<wert){beste=b;wert=kosten}
  }
  pruefe(mitte)
  for(const winkel of [0,.342,-.342,.766,-.766,1.296,-1.296]){
   const b=plus(plus(A,richtung,schritt*Math.cos(winkel)),quer,schritt*Math.sin(winkel))
   pruefe(H(b,r*.396))
   if(wert<.00014)break
  }
  return beste
 }
 function abfrage(q,j,p,r,l){
  q.ansatz??=new Map()
  if(!q.ansatz.has(j)){
   let mitte=weiter(q,j,p,r,haeute[0](p,r*.421))
   // Simplified walls may only be positioned around a close range
   // significantly larger wrinkles are collected separately.
   for(let i=0;i<3;i++){
    const alt=mitte
    for(let k=4;k>=0;k--){
     const b=ausgleich(haeute[k],mitte,r),h=sqrt(dist2(mitte,b))
     mitte=plus(mitte,minus(b,mitte),min(1,r*.48/(h||1)))
    }
    if(dist2(alt,mitte)<1e-10)break
   }
   q.ansatz.set(j,haeute.map(f=>ausgleich(f,mitte,r)))
  }
  return q.ansatz.get(j)[l].slice()
 }
 return abfrage
}
// Both ends of the free hanging arches are stuck in a common
// Piece of wood. The net of the crown moves around this approach.
function aufhaengung(B,haut,P){
 if(!B.ortstest)return null
 const v=haut(P),n=einheit(minus(haut(P,.01),v)),u=einheit(abs(n[1])<.94?[n[2],0,-n[0]]:[0,-n[2],n[1]])
 const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]
 for(let j=0;j<68;j++){
  const t=2.39996323*j,r=.141*sqrt(j/67)
  const p=plus(plus(v,u,r*Math.cos(t)),w,r*Math.sin(t)),a=haut(p),m=einheit(minus(haut(p,.01),a))
  if(dot(n,m)<.58||dist2(a,P)>.039)continue
  const tiefe=B.ortstest(a,m)
  if(tiefe!=null)return plus(a,m,tiefe-.004)
 }
 return null
}
// A liane attached to the trunk shows her flat back to the
// The longitudinal seam is located in this contact zone.
// The trilateral cross-section is also based on the wood.
function ruecken(Z,q,E,linie,radius,l,haut){
 const kreuz=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
 const vorn=linie.map(p=>einheit(minus(haut(p),haut(p,.012))))
 const P=Z.formen[l],S=q.st[l][1],m=S.length-1
 let achse
 for(let j=0;j<E.length;j++){
  const t=E[j],b=linie[j],r=radius(t)
  const tang=einheit(minus(linie[min(linie.length-1,j+1)],linie[max(0,j-1)]))
  let n=vorn[j]
  // Only in the same quarter circle medium.
  // Faces of a fold otherwise allow the back to jump over.
  for(let k of [j-1,j+1])if(vorn[k]&&dot(vorn[k],vorn[j])>.38)n=plus(n,vorn[k],.38)
  n=einheit(n)
  let u=einheit(plus(n,tang,-dot(tang,n)))
  if(achse&&dot(achse,u)<.183){
   const vor=einheit(plus(achse,tang,-dot(tang,achse)))
   u=einheit(plus(vor,u,.712))
  }
  if(!hypot(...u))u=n
  const w=einheit(kreuz(tang,u))
  achse=u
  // When sliding corners are painted. The longitudinal seam is attached to
  // The last piece remains in the bark.
  let a=0
  for(let k=0;k<q.br;k++){
   while(a<m-1&&S[a+1]<=k)a++
   const f=(a+(k-S[a])/(S[a+1]-S[a]))/m
   const beta=2*Math.PI*f,c=Math.cos(beta),s=Math.sin(beta)
   const d=c>0?c*(1+.362*c):c
   const p=plus(plus(b,u,d*r),w,s*r*(m===3?1.063:1))
   setz(P,q.b+t*q.br+k,p)
  }
 }
}

// Rotate along the seated curve. Simply translating the original rings
// would leave the cross section almost edge-on after a strong correction.
function seatTwig(Z,q,l,line){
 const rows=q.st[l][0],last=rows.length-1
 const ring=j=>q.b+j*q.br
 const original=j=>pkt(Z.z,ring(j))
 fairTwig(line,19+3*l)
 for(let i=0;i<rows.length;i++){
  const j=rows[i],center=original(j)
  const from=new Vector3(...minus(original(min(q.e.length-1,j+1)),original(max(0,j-1)))).normalize()
  const to=new Vector3(...minus(line[min(last,i+1)],line[max(0,i-1)])).normalize()
  const align=new Quaternion().setFromUnitVectors(from,to)
  for(let k=0;k<q.br;k++){
   const index=ring(j)+k
   const r=new Vector3(...minus(pkt(Z.p,index),center)).applyQuaternion(align)
   setz(Z.formen[l],index,plus(line[i],r.toArray()))
   setz(Z.fuesse[l],index,line[i])
  }
 }
}

// Free blueprints have no rigid support mapping. They still drop growth
// rings during reduction, so their retained rows require the same check.
export function freeTwigs(B){
 const Z=B.zweig
 if(!Z.teile.some(q=>q.knoten))return
 Z.formen=fuenf().map(()=>Float64Array.from(Z.p))
 Z.fuesse=fuenf().map(()=>Float64Array.from(Z.z))
 const owner=new Map()
 for(const q of Z.teile)if(q.knoten)for(const k of q.knoten)owner.set(k,q)
 for(const l of fuenf()){
  const lines=new Map()
  function seat(q){
   if(lines.has(q))return lines.get(q)
   const line=q.st[l][0].map(j=>pkt(Z.z,q.b+j*q.br))
   const parent=owner.get(B.N[q.knoten[0]].e)
   if(parent?.st[l])line[0]=naechsterPunkt(line[0],seat(parent))
   seatTwig(Z,q,l,line)
   lines.set(q,line)
   return line
  }
  for(const q of Z.teile)if(q.knoten&&q.st[l])seat(q)
 }
}
function geruest(B,l,H,anker,haut,sitz){
 const Z=B.zweig,P=Z.formen[l],A=Z.fuesse[l]
 const gemacht=new Map()
 const rohr=q=>{
  if(!q||!q.st[l])return null
  if(gemacht.has(q))return gemacht.get(q)
  const E=q.st[l][0],m=q.e.length-1
  const z=i=>pkt(Z.z,q.b+i*q.br),radius=i=>sqrt(dist2(z(i),pkt(Z.p,q.b+i*q.br)))
  const alt=E.map(z),ende=alt.length-1
  let fuss=alt[0],kopf=alt[ende]
  const weich=q.traegend?B.blattform?.biegsam:0
  if(q.knoten){
   let eltern=q.eltern
   while(eltern&&!eltern.st[l])eltern=eltern.eltern
   if(!l&&q.traegend)q.festerFuss=anker(fuss,radius(0))
   fuss=q.festerFuss?.[l]??(eltern?naechsterPunkt(fuss,rohr(eltern)):H(fuss,-min(.021,radius(0)*.64)))
  }else if(q.schlinge){
   if(!l)q.bogenhalt=[aufhaengung(B,haut,fuss),aufhaengung(B,haut,kopf)]
   fuss=q.bogenhalt[0]??haut(fuss,-.009);kopf=q.bogenhalt[1]??haut(kopf,-.009)
  }
  if(weich)kopf=plus(kopf,minus(fuss,kopf),weich*.096)
  const m0=minus(fuss,alt[0]),m1=minus(kopf,alt[ende]),linie=[]
  for(let t=0;t<E.length;t++){
   const j=E[t],a=alt[t],r=radius(j),u=j/m
   let b=plus(plus(a,m0,(1-u)**3),m1,u**3)
   if(weich&&t&&t<ende){
    // Low bending stiffness. Few rings follow the arch over
    // the tendon so that the load of hanging leaves can be seen.
    const C=minus(kopf,fuss),v=Z.u[2*(q.b+j*q.br)+1]/max(.001,q.lang)
    const bogen=plus(plus(fuss,C,v),[0,1,0],.446*v*(1-v)*hypot(...C))
    b=plus(b,minus(bogen,b),weich)
   }
   if(q.haftend){
    b=sitz(q,j,a,r,l)
    if(!j)b[1]=min(b[1],-.019)
   }
   linie.push(b)
  }
  if(q.haftend){
   const fest=new Set(q.st[l+1]?.[0]??[]),blatt=new Set()
   for(const t of B.blatt.teile)if(t.traeger===q&&t.st[l]){fest.add(t.ring);blatt.add(t.ring)}
   const unveraendert=E.slice()
   const kosten=2*(q.st[l][1].length-1)
   anschmiegen(linie,E,radius,haut,fest,q.st[l-1]?.[0],z,blatt,()=>{
    if(!B.ringplatz||B.ringplatz[l]<kosten)return false
    B.ringplatz[l]-=kosten;return true
   })
   E.forEach((v,j)=>{if(v!==unveraendert[j])alt[j]=z(v)})
  }
  if(q.knoten)seatTwig(Z,q,l,linie)
  else for(let t=0;t<E.length;t++){
   const j=E[t],b=linie[t],a=alt[t]
   for(let k=0;k<q.br;k++){
    const i=q.b+j*q.br+k
    setz(P,i,plus(pkt(Z.p,i),minus(b,a)));setz(A,i,b)
   }
  }
  if(B.stabil&&q.haftend)ruecken(Z,q,E,linie,radius,l,haut)
  if(q.spitz&&l===4)setz(P,q.b+E.at(-1)*q.br,linie.at(-1))
  linie.strecke=E.map(i=>Z.u[(q.b+i*q.br)*2+1])
  gemacht.set(q,linie)
  return linie
 }
 for(const q of Z.teile)rohr(q)
 return gemacht
}
// Fill gaps around strong Astenden first with existing shoots.
// Especially the open spaces under the crown need short lateral drives.
// Uses only those wooden points that are never lost when sliding.
function endtriebe(B,anker){
 const L=B.laub,bedarf=L.teile.filter(q=>q.haupt&&!q.sitzend)
 const besetzt=new Set(),bleiben=new Map()
 for(const q of bedarf)bleiben.set(q.tragzweig,1+(bleiben.get(q.tragzweig)??0))
 const baueAus=(s,j,seite,auf=0)=>{
  const p=s.a[j].slice(0,3),v=einheit(minus(p,s.a[max(0,j-3)]))
  const sitz=anker(p,B.stabil?0:.021)
  if(!sitz||dist2(sitz[0],p)>.237||dist2(sitz[4],p)>.97)return
  const frei=einheit([v[0]-v[2]*seite+.17*Math.sin(j),max(.043,v[1]*.54+.19)+auf,v[2]+v[0]*seite])
  const z=plus(sitz[0],frei,1.15),mitte=plus(sitz[0],frei,.71)
  // Where leaves already lie, the natural distribution remains.
  let anzahl=0
  for(const q of bedarf){
   const sp=pkt(L.p,q.b+(q.zeilen-1)*q.br+1)
   if(dist2(mitte,sp)<.44&&++anzahl>(auf?1:2))return
  }
  let w=auf?15.42:10.4,t
  for(const q of bedarf){
   if(besetzt.has(q)||bleiben.get(q.tragzweig)<(auf?3:4))continue
   const sp=pkt(L.p,q.b+(q.zeilen-1)*q.br+1),f=pkt(L.p,q.b+1),l=hypot(...minus(sp,f))
   const a=dist2(f,sitz[0])+.41*dist2(sp,z)+.55*(l-1.09)**2
   if(a<w){w=a;t=q}
  }
  if(!t)return
  const e=t.b+(t.zeilen-1)*t.br+1,alt=pkt(L.p,e),f=pkt(L.p,t.b+1)
  const laenge=min(1.48,max(1.08,sqrt(dist2(alt,f))*.87))
  const d=einheit(plus(frei,einheit(minus(alt,f)),.27)),kopf=plus(sitz[0],d,laenge)
  setz(L.p,e,kopf);setz(L.p,t.b+1,sitz[0])
  for(const i of [e-1,e+1])setz(L.p,i,plus(kopf,minus(pkt(L.p,i),alt)))
  for(const i of [t.b,t.b+2])setz(L.p,i,plus(sitz[0],minus(pkt(L.p,i),f)))
  if(auf)t.stellung=seite>0?1.137:-1.137
  besetzt.add(t);bleiben.set(t.tragzweig,bleiben.get(t.tragzweig)-1);t.tragzweig=null
  for(const l of fuenf())for(let j=0;j<t.br*t.zeilen;j++)setz(L.fuesse[l],t.b+j,sitz[l])
 }
 let k=0
 for(const s of B.F.S)if(s.ast&&s.a.length>4){
  const r=n=>Math.round((s.a.length-1)*n)
  const seite=k++%2?-1:1
  baueAus(s,r(.99),.58*seite)
  if(besetzt.size<bedarf.length*.095)baueAus(s,r(.83),-1.19*seite)
 }
 // A third, upward-facing final drive closes the gap,
 // if both lateral shoots are on the edge from one direction.
 // Always from existing tufts and with the same position per step.
 if(B.stabil&&!B.blattform?.biegsam){
  for(const s of B.F.S)if(s.ast&&s.a.length>7){
   if(besetzt.size>=bedarf.length*.174)break
   const j=s.a.length-1
   const seite=k++%2?-1:1
   baueAus(s,j,.264*seite,1.256)
  }
 }
}
// Avoids narrow, stretched shoots in large gaps in the branch frame.
// Determine exactly one end bud per drive for all stages.
// must remain accessible from the various starting points.
function knospe(g,q){
 const a=q.b,b=a+(q.zeilen-1)*q.br
 const s=pkt(g.p,a+1),e=pkt(g.p,b+1),v=minus(e,s),L=hypot(...v),u=einheit(v)
 const punkte=g.fuesse.map(p=>pkt(p,a)),f=punkte[0],w=minus(e,f),r=hypot(...w)/L
 let d=einheit(w)
 const seite=einheit(minus(d,u.map(x=>x*dot(d,u))))
 if(dot(d,u)<.55)d=einheit(plus(u,seite,1.51))
 const mass=r>1?1+.28*Math.tanh((r-1)/.28):1-.224*Math.tanh((1-r)/.224)
 let z=plus(f,d,mass*L)
 const projiziere=(p,A,B)=>{
  const ab=minus(z,p),h=hypot(...ab)
  if(h<L*A||h>L*B)z=plus(p,h<1e-8?u:einheit(ab),min(B*L,max(A*L,h)))
 }
 for(let j=0;j<4;j++)for(let l=4;l>=0;l--)projiziere(punkte[l],.75-.039*l,1.29+.046*l)
 return z
}
// The cross-section gradually turns along the shoot.
// Edge remains centered on the wood, even if its centre gap falls away.
function trieb(g,q,l,wurzel,spitze){
 const P=g.formen[l],a=q.b,n=q.zeilen-1,b=a+n*q.br
 const v=minus(spitze,wurzel),L=hypot(...v),d=einheit(v)
 const alt=minus(pkt(g.p,a+2),pkt(g.p,a)),B=hypot(...alt)
 const kreuz=(p,u)=>[p[1]*u[2]-p[2]*u[1],p[2]*u[0]-p[0]*u[2],p[0]*u[1]-p[1]*u[0]]
 const bezug=einheit(minus(spitze,pkt(g.fuesse[0],a)))
 const schmal=einheit(kreuz(kreuz(bezug,alt),bezug)),normal=kreuz(bezug,schmal)
 const k=minus(pkt(g.p,b+1),plus(pkt(g.p,b),minus(pkt(g.p,b+2),pkt(g.p,b)),.5))
 const knick=hypot(...k)
 // Existing location as phase value. No change in random sequence.
 const roll=.424*Math.sin(q.b*1.319),sichel=.077*Math.cos(q.b*.749)
 const gewoelbe=.043+.043*Math.sin(.335*q.b)
 const x0=einheit(kreuz(kreuz(d,schmal),d)),y0=kreuz(d,x0)
 const w=kl((l-1)/3)*.65
 for(let j=0;j<=n;j++){
  const t=j/n,bogen=4*t*(1-t),winkel=roll*t+(q.stellung??(.663*Math.sin(q.b*.1385+.85)))
  const m=plus(plus(plus(wurzel,v,t),schmal,bogen*sichel*L),[0,1,0],bogen*gewoelbe*L)
  const seite=plus(schmal,x0,w*t),auf=plus(normal,y0,w*t)
  const quer=einheit(plus(seite,auf,Math.tan(winkel)))
  for(let i=0;i<3;i++){
   const h=i-1,breite=B*.5*(.969-.123*t+.14*bogen),rand=knick*(.43*t+.41*bogen)
   const punkt=plus(plus(m,quer,h*breite),[0,-1,0],abs(h)*rand)
   setz(P,a+j*q.br+i,punkt)
  }
 }
}
// Turn the cross-section of a sheet card into the new axis.
// The first cross section runs right through the branch.
function karte(g,q,l,wurzel){
 const Q=g.formen[l],a=q.b,n=q.zeilen-1,b=q.b+n*q.br
 const s=pkt(g.p,a+1),e=pkt(g.p,b+1),v=minus(e,s),w=minus(e,wurzel)
 const v0=einheit(v),w0=einheit(w),cos=dot(v0,w0),vw=plus(v0,w0)
 const eig=minus(wurzel,s),dr=cos>-.8?min(1,sqrt(dot(eig,eig))*.86):0
 for(let j=0;j<=n;j++){
  const t=j/n,m=pkt(g.p,a+j*q.br+1)
  const achse=plus(m,eig,(1-t)**1.39)
  for(let k=0;k<3;k++){
   const i=a+j*q.br+k
   let x=minus(pkt(g.p,i),m)
   if(j===0&&k!==1)x=minus(pkt(g.p,a+2),pkt(g.p,a)).map(v=>v*(k===0?-.5:.5))
   if(dr)x=plus(x,vw,-dot(x,w0)*dr/(1+cos))
   // The middle texture value remains above the
   // Carrier, even if the rest of the card changes its orientation.
   if(j===0&&l>0)x=minus(pkt(g.formen[0],i),pkt(g.fuesse[0],i))
   setz(Q,i,plus(achse,x));setz(g.fuesse[l],i,wurzel)
  }
 }
}
function versetze(g,q,l,ziel){
 const d=minus(ziel,pkt(g.z,q.b))
 if(!l&&q.traeger)q.ausrichtung=d
 for(let i=q.b;i<q.b+q.zeilen*q.br;i++){
  const t=q.aufsitzer||q.traeger?floor((i-q.b)/q.br)/(q.zeilen-1):0
  // The bending of a leaf stalk ends at the Spreit.
  // This does not migrate with the local displacement of the bark.
  const nachlauf=q.traeger?1-min(1,2.1*t):1-t
  let w=plus(pkt(g.p,i),d,nachlauf)
  if(q.ausrichtung)w=plus(w,q.ausrichtung,1-nachlauf)
  if((q.aufsitzer||q.traeger)&&!t){
   // Also the lower edge of the outer funnel leaves runs through
   // the same foot when in the distance the center gap is removed.
   const quer=minus(pkt(g.p,q.b+2),pkt(g.p,q.b))
   w=plus(ziel,quer,(i-q.b-1)*.5)
  }
  setz(g.formen[l],i,w);setz(g.fuesse[l],i,ziel)
 }
}
// A shrinking triangular surface shall not be allowed to rosette along the trunk
// first search a small root bale around a
// joint edition. Miss the distance on all five finished nets
// independent of each other. Only when a deep furrow closes completely,
// The foot may move around the remaining difference.
function gemeinsameNischen(B,haut){
 const anker=new Map()
 const probe=(f,p)=>{
  const a=f(p),n=einheit(minus(f(p,.01),a))
  return {a,n,d:dot(minus(p,a),n)}
 }
 for(const [j,z] of B.nischen.entries()){
  const ursprung=B.aufsaetze[j],n=z.n
  const seit=einheit([n[2],0,-n[0]]),auf=[-n[0]*n[1],1-n[1]*n[1],-n[2]*n[1]]
  let beste=Infinity,lage
  for(let i=0;i<60;i++){
   const k=i*2.39996323,r=.092*sqrt(i/59)
   const p=plus(plus(ursprung,seit,r*Math.cos(k)),auf,r*Math.sin(k))
   const a=probe(haut[0],p)
   if(i&&dot(n,a.n)<.59)continue
   const ref=plus(a.a,a.n,-.011)
   const zug=haut.map(f=>probe(f,ref))
   let wert=.14*dist2(ref,ursprung)+.00013*(1-dot(a.n,n))
   const pl=zug.map(({d,a,n},l)=>{
    // One to two centimeters reach under the outer bark.
    const delta=min(.0065+l*.002,max(-.006,d+.011))-d-.011
    const ds=abs(delta)
    wert+=[10,9,6.6,3,1][l]*(ds*ds+.017*d*d)
    return plus(ref,n,delta)
   })
   if(wert<beste){beste=wert;lage=pl}
   if(!i&&beste<.000115&&pl.every(p=>dist2(p,pl[0])<.000016))break
  }
  anker.set(ursprung.join('/'),lage)
 }
 return anker
}
// After the budget distribution and before the common anchoring. A single
// smoothed ring set feeds all five steps. The tip, the base, the number
// the rings and their UV coordinates remain.
function bogenZweige(Z){
 if(Z.gebogen)return
 Z.gebogen=true
 for(const q of Z.teile){
  if(!q.knoten||q.e.length<3||!q.st[0])continue
  const n=q.e.length,ring=i=>q.b+i*q.br
  const basis=Array.from({length:n},(_,i)=>new Vector3().fromArray(Z.z,ring(i)*3))
  const rad=basis.map((v,i)=>new Vector3().fromArray(Z.p,ring(i)*3).distanceTo(v))
  const laenge=basis.slice(1).map((v,i)=>v.distanceTo(basis[i]))
  let kurve=basis
  // The bow lengths weight unevenly long segments. Very short pieces and
  // the natural momentum of an almost straight axis remain calm.
  for(let pass=0;pass<4;pass++){
   kurve=kurve.map((b,i)=>{
    if(!i||i===n-1)return b
    const a=kurve[i-1],c=kurve[i+1],u=laenge[i-1],v=laenge[i]
    if(min(u,v)<.0001)return b
    const ziel=a.clone().lerp(c,u/(u+v))
    const h=b.distanceTo(ziel)/min(u,v)
    const p=b.clone().lerp(ziel,min(.57,2.1*h))
    const versatz=p.sub(basis[i]).clampLength(0,.61*min(u,v)).add(basis[i])
    if(versatz.distanceTo(a)<max(rad[i-1]*1.3,u*.34)||versatz.distanceTo(c)<max(rad[i+1]*1.3,v*.34))return b
    return versatz
   })
  }
  // The near net uses only a part of the growth rings.
  // between these support points need a separate correction.
  // Exhausted rings follow the offset of their two neighbors.
  const anschluss=q.st[0][0]
  if(anschluss.length>2){
   const vor=anschluss.map(j=>kurve[j])
   const u=anschluss.map(j=>Z.u[(q.b+j*q.br)*2+1])
   let geruest=vor
   for(let pass=0;pass<4;pass++)geruest=geruest.map((b,i)=>{
    if(!i||i===vor.length-1)return b
    const a=geruest[i-1],c=geruest[i+1],teil=(u[i]-u[i-1])/(u[i+1]-u[i-1]||1)
    const ziel=a.clone().lerp(c,teil)
    const ab=min(b.distanceTo(a),b.distanceTo(c))
    if(ab<.025)return b
    const x=b.clone().lerp(ziel,min(.54,1.52*b.distanceTo(ziel)/ab))
    const deckel=1.38*min(vor[i].distanceTo(vor[i-1]),vor[i].distanceTo(vor[i+1]))
    x.sub(vor[i]).clampLength(0,deckel).add(vor[i])
    return min(x.distanceTo(a),x.distanceTo(c))>max(1.7*rad[anschluss[i]],.37*ab)?x:b
   })
   const d=geruest.map((v,i)=>v.clone().sub(vor[i]))
   for(let k=1;k<anschluss.length;k++){
    const a=anschluss[k-1],b=anschluss[k]
    for(let j=a+1;j<=b;j++){
     const v=(Z.u[(q.b+j*q.br)*2+1]-u[k-1])/(u[k]-u[k-1]||1)
     kurve[j]=kurve[j].clone().add(d[k-1].clone().lerp(d[k],v))
    }
   }
  }
  // With the tangent also turn the ring, otherwise it will be on steep
  // The leaf feet are then given the
  // new interface via the common approach calculation.
  const achse=(a,i)=>a[min(a.length-1,i+1)].clone().sub(a[max(0,i-1)]).normalize()
  const haupt=anschluss.map(j=>kurve[j])
  for(let i=0;i<n;i++){
   const k=anschluss.indexOf(i)
   const alt=achse(basis,i),neu=k<0?achse(kurve,i):achse(haupt,k)
   if(alt.lengthSq()<.5||neu.lengthSq()<.5)continue
   const drehung=new Quaternion().setFromUnitVectors(alt,neu)
   for(let j=0;j<q.br;j++){
    const o=(ring(i)+j)*3
    new Vector3().fromArray(Z.p,o).sub(basis[i]).applyQuaternion(drehung).add(kurve[i]).toArray(Z.p,o)
    kurve[i].toArray(Z.z,o)
   }
  }
 }
}
export function verankere(B,holz){
 const L=B.laub,Bl=B.blatt,Z=B.zweig
 if(B.zweiglinie==='bogen'&&B.stabil)bogenZweige(Z)
 for(const g of [L,Bl,Z]){
  g.formen=fuenf().map(()=>Float64Array.from(g.p))
  g.fuesse=fuenf().map(()=>Float64Array.from(g.z))
 }
 const halt=new Map(),naechste=new Map(),anker=festePunkte(holz)
 const haeute=fuenf().map(l=>oberflaeche(holz.find(t=>t.l===l)))
 const ring=rankensitz(haeute,Z)
 const nischen=B.nischen&&!B.ortstest?gemeinsameNischen(B,haeute):null
 for(const l of fuenf()){
  const flaeche=haeute[l],vorige=new Map(naechste)
  const H=(p,d=0)=>{
   const k=p.join(',')
   return flaeche(vorige.get(k)??p,d,x=>naechste.set(k,x))
  }
  const M=geruest(B,l,H,anker,flaeche,ring)
  // Even the thinnest yielding drive follows the bark up to the
  // last visible moment. Its central axis ends within the
  // Target network. The leaf approaches of the current stage remain unchanged.
  if(B.stabil&&l<4)for(const q of Z.teile)if(q.haftend&&q.st[l]&&!q.st[l+1]){
   Z.ablage??=fuenf().map(()=>new Map())
   const danach=haeute[l+1]
   for(const j of q.st[l][0]){
    const i=q.b+j*q.br,x=pkt(Z.fuesse[l],i)
    let ziel
    if(!j)ziel=x
    else{
     const r=sqrt(dist2(x,pkt(Z.formen[l],i)))
     const luecke=min(.038,.0118+1.153*r)
     ziel=danach(x,-luecke)
     const delta=sqrt(dist2(ziel,x))
     if(delta>.012){
      let folge
      flaeche(x,0,z=>folge=z)
      if(folge){
       const f=min(.46,delta*.582/max(.0001,sqrt(dist2(folge,x))))
       ziel=danach(plus(ziel,minus(folge,ziel),f),-luecke)
      }
     }
    }
    for(const k of q.st[l][1])Z.ablage[l].set(i+k,ziel)
   }
  }
  const cache=new Map()
  function sitz(g,q){
   const p=pkt(g.z,q.b),k=p.join('/')
   if(q.aufsitzer&&B.ortstest)return p
   if(q.amHolz&&q.traeger?.haftend){
    const t=q.traeger,i=t.b+q.ring*t.br
    const a=pkt(Z.z,i),s=ring(t,q.ring,a,sqrt(dist2(a,pkt(Z.p,i))),l)
    return flaeche(s,-.0065)
   }
   if(nischen?.has(k))return nischen.get(k)[l]
   if(!cache.has(k))cache.set(k,H(p,-.012))
   return cache.get(k)
  }
  for(const q of L.teile){
   if(!q.st[l])continue
   if(q.stiel){stielsetzen(L,q,l);continue}
   if(q.sitzend&&B.stabil&&q.haupt){
    if(!l)halt.set(q,anker(pkt(L.z,q.b),0))
    karte(L,q,l,halt.get(q)?.[l]??sitz(L,q));continue
   }
   if(!q.haupt||q.sitzend){
    if(q.traeger)continue
    karte(L,q,l,sitz(L,q));continue
   }
   const p=pkt(L.z,q.b)
   if(!l){
    // The same support is maintained throughout the journey.
    const spitze=pkt(L.p,q.b+(q.zeilen-1)*q.br+1)
    let beste=null,wert=Infinity
    for(const t of Z.tragwerk){
     const x=naechsterPunkt(p,M.get(t))
     const laenge=sqrt(dist2(spitze,x))
     const d=dist2(p,x)+max(0,.63-laenge)**2*2
     if(d<wert){wert=d;beste=t}
    }
    // A wooded side branch can carry a better bud than the
    // distant tip of a thin shoot. At further apart
    // the permanent wood site directly use the lying holders.
    let direkt
    if(wert>.19){
     const x=anker(p,B.stabil?0:.019)
     if(x&&dist2(x[0],p)+.29*dist2(x[4],p)+.033<wert){
      direkt=x;beste=null
     }
    }
    const bezug={ast:beste,direkt}
    if(beste)naechsterPunkt(p,M.get(beste),bezug)
    if(beste&&B.blattform?.biegsam)bezug.t=max(.811*beste.lang,bezug.t)
    // The filtered sheet texture is only shortly after the first UV line
    // covering. Lead the stem to the cross-section and open
    // Resetting pipe ends a little, even if there is only one triangle left.
    if(Z.gebogen&&beste){
      const ende=M.get(beste).strecke.at(-1)
      bezug.t=min(bezug.t,ende-min(.023,ende*.044))
    }
    halt.set(q,bezug)
    q.tragzweig=beste?.b??null
   }
   const tr=halt.get(q)
   const w=Z.gebogen&&tr.ast?streckenpunkt(M.get(tr.ast),tr.t):tr.ast?.netz?ansatz(Z,tr,l,l?null:pkt(L.p,q.b+(q.zeilen-1)*q.br+1)):
    tr.ast?streckenpunkt(M.get(tr.ast),tr.t):tr.direkt?.[l]??H(p,-.009)
   for(let j=0;j<q.zeilen*q.br;j++)setz(L.fuesse[l],q.b+j,w)
  }
  for(const q of Bl.teile){
   if(!q.st[l])continue
   const z=q.ring!=null&&(!q.amHolz||q.traeger.st[l]?.[0].includes(q.ring))?pkt(Z.fuesse[l],q.traeger.b+q.traeger.br*q.ring):sitz(Bl,q)
   versetze(Bl,q,l,z)
  }
 }
 if(B.stabil)anlegen(Z,holz)
 endtriebe(B,anker)
 for(const q of L.teile)if(q.haupt&&!q.sitzend){
  const ziel=knospe(L,q)
  for(const l of fuenf())trieb(L,q,l,pkt(L.fuesse[l],q.b),ziel)
 }
}


// A growth controller can also be activated in an older template.
// For these plans crown scaffolds and climbing drives remain unchanged.
export function legeRosettenAn(B,holz){
 const L=B.laub,Bl=B.blatt
 for(const g of [L,Bl]){
  g.formen=fuenf().map(()=>Float64Array.from(g.p))
  g.fuesse=fuenf().map(()=>Float64Array.from(g.z))
 }
 let punkte=new Map()
 for(const l of fuenf()){
  const ort=oberflaeche(holz.find(t=>t.l===l)),alt=punkte,jetzt=new Map()
  punkte=new Map()
  for(const g of [L,Bl])for(const q of g.teile)if(q.aufsitzer&&q.st[l]){
   const p=pkt(g.z,q.b),k=p.join('/')
   if(!jetzt.has(k))jetzt.set(k,ort(alt.get(k)??p,-.012,x=>punkte.set(k,x)))
   if(g===L)karte(g,q,l,jetzt.get(k));else versetze(g,q,l,jetzt.get(k))
  }
 }
}
