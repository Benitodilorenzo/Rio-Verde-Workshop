// Vegetation on the shaft also retains its size outside the vicinity.
// The resolution of a rosette drops over the leaf fold and then over the
// Number of their wedels. No change in type, approach or sequence of chance.
const {min,max,floor,hypot}=Math
const span=(q,z)=>[z??[0,q.zeilen-1],[0,2]]
function rosetten(B){
 const f=new Map(),gabel=B.F.o.gabel
 for(const g of [B.laub,B.blatt])for(const q of g.teile){
  if(g===B.laub?q.feld!==3||q.traeger:!!q.traeger)continue
  const p=g.z.slice(3*q.b,3*q.b+3),k=p.join('/')
  if(!f.has(k))f.set(k,{p,unten:p[1]<gabel*.85,teile:[]})
  const z=f.get(k)
  const e=3*(q.b+q.br*(q.zeilen-1)+1)
  const richtung=p.map((v,j)=>g.p[e+j]-v),laenge=hypot(...richtung)
  z.teile.push({q,laenge,richtung:richtung.map(x=>x/laenge)})
  q.aufsitzer=true;q.stamm=z.unten
 }
 for(const z of f.values()){
  // Always choose the silhouettes visible outside first.
  // largest still uncovered angles. Thus, the outline remains even on narrow
  // Get cards when the camera moves around the trunk.
  const a=z.teile.slice(),fertig=[]
  const radial=hypot(z.p[0],z.p[2])||1
  while(a.length){
   let beste=-1,w=-1
   for(const [j,{richtung:r,laenge:l}] of a.entries()){
    const nachAussen=(r[0]*z.p[0]+r[2]*z.p[2])/radial
    let d=1
    for(const {richtung:q} of fertig)d=min(d,1-(q[0]*r[0]+q[1]*r[1]+q[2]*r[2]))
    const y=l*(1+.24*nachAussen)*(.3+max(0,d))**.61
    if(y>w){w=y;beste=j}
   }
   fertig.push(a.splice(beste,1)[0])
  }
  fertig.forEach((v,j)=>{v.reihe=j;v.wert=(j===0?300:0)+(z.unten?70:0)+8*v.laenge-2*j})
  z.reihe=fertig
 }
 return Array.from(f.values())
}
// Mounted lianas first keep the points with the largest
// Deviation from the straight string. All coarse ring quantities are real
// Subsets of the finer ones. Thus, the cross-hang remains round to the distance.
function bogenringe(g,q,zahl,belegt=[]){
 const m=q.e.length-1,aus=[...new Set([0,m,...belegt])].sort((a,b)=>a-b),p=i=>g.z.slice((q.b+i*q.br)*3,(q.b+i*q.br)*3+3)
 const punkte=Array.from({length:m+1},(_,i)=>p(i))
 while(aus.length<min(zahl,m+1)){
  let best=-1,w=-1
  for(let j=1;j<aus.length;j++){
   const a=aus[j-1],b=aus[j],u=punkte[a],v=punkte[b]
   if(b-a<2)continue
   const x=v[0]-u[0],y=v[1]-u[1],z=v[2]-u[2],d=x*x+y*y+z*z
   for(let i=a+1;i<b;i++){
    const [X,Y,Z]=punkte[i],h=X-u[0],k=Y-u[1],l=Z-u[2]
    const t=max(0,min(1,(h*x+k*y+l*z)/max(1e-12,d)))
    const e=(h-x*t)**2+(k-y*t)**2+(l-z*t)**2
    const wert=e+.000062*d*(1-4*(t-.5)**2)
    if(wert>w){w=wert;best=i}
   }
  }
  if(best<0)break
  aus.push(best);aus.sort((a,b)=>a-b)
 }
 return aus
}
// At the edges of the crown, bends are more noticeable than inside.
// The most pronounced wrinkles first receive, with the rest of the grant
// Continue the arc of the drive. The connection to the branch remains priority.
function woelbung(B,frei,zusatz){
 const L=B.laub,Z=B.zweig
 const h=L.teile.filter(t=>t.haupt&&!t.sitzend&&t.zeilen>=3)
 const wichtig=t=>{
  const a=3*(t.b+(t.zeilen-1)*t.br+1),p=L.p
  const tiefe=hypot(p[a],p[a+2])+.73*p[a+1]
  return (tiefe+2)*(.09+Math.abs(p[a+1]-(p[a-2]+p[a+4])*.5))
 }
 const ord=h.map(t=>[wichtig(t),t]).sort((a,b)=>b[0]-a[0])
 for(let l=1;l<=3;l++){
  const reserve=Z.tragwerk.length*6+zusatz[l]+32
  let platz=floor(max(0,frei[l]-reserve)*[0,.21,.33,.22][l])
  for(const [,q] of ord){
   const vor=q.st[l-1],jetzt=q.st[l]
   if(!jetzt||!vor||vor[1].length!==3)continue
   const neu=l===1?vor[0]:jetzt[0]
   const kosten=4*(neu.length-1)-2*(jetzt[0].length-1)*(jetzt[1].length-1)
   if(kosten<=0||platz<kosten)continue
   q.st[l]=[neu,vor[1]]
   platz-=kosten;frei[l]-=kosten
  }
 }
}
// The carrying rope keeps the rings on each blade handle over the whole
// Distance. The intermediate rings are due to the strongest curvatures.
// The leaf preite is carried on with four triangles per leaf.
export function bogenplatz(B){
 const Z=B.zweig,Bl=B.blatt
 const kosten=[0,0,0,0,0]
 for(const q of Z.teile)if(q.schlinge){
  const laub=Bl.teile.filter(t=>t.traeger===q),s=laub.map(t=>t.ring)
  const n=14+min(9,floor(s.length*.611)),ringe=bogenringe(Z,q,n,s)
  const ende=bogenringe(Z,q,11+min(10,s.length),s)
  const grob=ende.filter(v=>ringe.includes(v))
  q.fest=[0,1,2,3,4].map(l=>new Set(l===4?grob:ringe))
  for(let l=0;l<=4;l++)kosten[l]+=6*(q.fest[l].size-1)+(l>1?4*laub.length:0)
  for(const t of laub)for(let l=2;l<=4;l++)t.st[l]=span(t,[0,3,6])
 }
 return kosten
}
export function halteAufsitzer(B,frei){
 const Z=B.zweig,L=B.laub,Bl=B.blatt
 const altesBudget=frei.slice(),R=rosetten(B)
 const platz=R.flatMap(r=>r.reihe).sort((a,b)=>b.wert-a.wert)
 // At the last stage, the end of the thin twig is only one
 // Tip. From the six mantle triangles become three, the base remains
 // The free-growing areas receive the stem green.
 for(const q of Z.tragwerk)q.spitz=true
 const bleibend=Z.tragwerk.length
 for(const {q} of platz){
  if(B.nischen)q.st[1]=q.st[0]
  q.st[1]??=span(q,[0,2,q.zeilen-1])
  q.st[2]=B.nischen?span(q,q.st[0][0]):span(q)
  q.st[3]=B.nischen?span(q,[0,2,q.zeilen-1]):span(q)
  q.st[4]=null
 }
 // In the close area, fine climbing drives remain their own body.
 // sit in the simplified net with a short handle directly in wood.
 const ranken=Bl.teile.filter(q=>q.traeger?.haftend)
 for(const q of ranken){
  q.amHolz=true
  if(q.zeilen===9){
   q.st[2]=span(q,[0,1,3,4,6,8]);q.st[3]=span(q,[0,3,4,6,8]);q.st[4]=span(q,[0,4,8])
  }else q.st[2]=q.st[3]=span(q,[0,3,6])
 }
 const diff=l=>B.budget.L[l]-B.budget.istHolz[l]-L.summe(l)-Bl.summe(l)-(l===4?2:0)
 for(let l=1;l<=3;l++){
  let rest=diff(l)-bleibend*6
  const kuerze=(q,s)=>{
   const w=q.st[l]
   if(!w)return
   rest+=2*(w[0].length-1)*(w[1].length-1)
   q.st.fill(null,l)
   if(s){q.st[l]=s;rest-=2*(s[0].length-1)*(s[1].length-1)}
  }
  if(rest<0)for(const q of L.teile)if(rest<0&&!q.haupt&&!q.aufsitzer)kuerze(q)
  if(rest<0)for(const q of ranken.slice().reverse())if(rest<0)kuerze(q)
  if(rest<0)for(const {q,reihe} of platz.slice().reverse())if(reihe>2&&rest<0)kuerze(q)
  if(rest<0)for(const {q,reihe} of platz.slice().reverse())if(reihe&&rest<0)kuerze(q)
  frei[l]=max(0,diff(l))
 }
 // Freely tensioned arches are still recognizable as a thin line.
 // Hangings and leaf stalks remain, they have solid rings.
 const boegen=Z.teile.filter(t=>t.schlinge)
 const zusatz=B.bogenkosten?.slice()??[0,0,0,0,0]
 if(B.bogenkosten)for(let l=2;l<=4;l++)zusatz[l]-=4*Bl.teile.filter(t=>t.traeger?.schlinge).length
 if(!B.bogenkosten)for(const q of boegen){
  const laub=Bl.teile.filter(t=>t.traeger===q),m=q.e.length-1
  const pflicht=[0,m]
  for(let j=1;j<=4;j++){
   let k=Math.round(j*m/5)
   for(let v=Math.ceil((j-.48)*m/5);v<=(j+.48)*m/5;v++)if(q.e[v]>q.e[k])k=v
   pflicht.push(k)
  }
  if(B.stabil)pflicht.splice(0,pflicht.length,...bogenringe(Z,q,14))
  const blatt=new Set([...pflicht,...laub.map(t=>t.ring)])
  const kosten=6*(blatt.size-1),z=4*laub.length
  q.fest=[]
  for(let l=0;l<=3;l++){
   const k=l===3?6*(pflicht.length-1):kosten
   if(frei[l]-6*bleibend-zusatz[l]<k+(l===2?z:0)+16)break
   q.fest[l]=l===3?new Set(pflicht):blatt
   if(l===2){for(const t of laub)t.st[l]=span(t,[0,3,6]);frei[l]-=z}
   zusatz[l]+=k
  }
 }
 // The stalks of the sticky leaves remain up to the second limit
 // between their rings. The extreme level keeps the leafpreite
 // directly on the bark, even if the tendril is lost in the dissolution.
 for(const q of new Set(ranken.map(v=>v.traeger))){
  const bl=ranken.filter(t=>t.traeger===q),m=q.e.length-1
  const ringe=new Set([0,m,...bl.map(v=>v.ring)])
  for(let j=8;j<m;j+=8)ringe.add(j)
  const kosten=6*(ringe.size-1)
  q.fest=[]
  for(let l=0;l<=3;l++){
   if(frei[l]-6*bleibend-zusatz[l]<kosten+12)break
   q.fest[l]=ringe;zusatz[l]+=kosten
  }
 }
 const kap=max(0,floor((diff(4)-bleibend*3)/2))
 for(const {q} of platz.filter(v=>v.q.st[3]).slice(0,kap))q.st[4]=span(q)
 frei[4]=max(0,diff(4))
 if(B.stabil){
  let platz=frei[4]-bleibend*3-2
  if(!B.bogenkosten)for(const q of boegen)if(q.fest[3]&&platz>=36){
   const ringe=bogenringe(Z,q,min(10,floor(platz/6)+1))
   q.fest[4]=new Set(ringe);platz-=6*(ringe.length-1)
  }
  woelbung(B,frei,zusatz)
 }
 B.aufloesung={alt:altesBudget,neu:frei.slice(),rosetten:R.length,amStamm:R.filter(r=>r.unten).length}
}


// Free building plans without fixed individual budgets also use the same procedure.
// The outer two steps give off a part of the thinnest threads.
export function halteRosetten(B,frei,holz){
 const L=B.laub,Bl=B.blatt
 const kosten=l=>L.summe(l)+Bl.summe(l)
 // The starting point is the actual previous distribution including
 // the leaves whose support was present at the respective stage.
 const Z=B.zweig
 Z.budget(frei)
 const vorher=frei.map((_,l)=>kosten(l))
 for(let l=0;l<5;l++){
  if(!l)continue
  const ohneHalt=L.summe(l,q=>q.traeger&&!q.traeger.st[l])
  frei[l]=min(frei[l],Z.summe(l)-ohneHalt)
 }
 Z.gestuetzt=true
 const R=rosetten(B),a=R.flatMap(r=>r.reihe).sort((a,b)=>b.wert-a.wert)
 const raum=max(0,min(500,Math.round(11000-holz[2].t-vorher[2]-frei[2])))
 for(const {q} of a){
  if(B.nischen)q.st[1]=q.st[0]
  q.st[1]??=span(q,[0,2,q.zeilen-1])
  q.st[2]=B.nischen?span(q,[0,2,q.zeilen-1]):span(q)
  q.st[3]=span(q)
  q.st[4]=null
 }
 for(const l of [1,2,3]){
  let rest=frei[l]+vorher[l]+(l===2?raum:0)-kosten(l)
  if(l===3)for(const {q,reihe} of a)if(!q.stamm&&reihe>=4&&q.st[3]){q.st[3]=null;rest+=2}
  if(rest<110)for(const {q,reihe} of a.slice().reverse()){
   if(rest>=110)break
   if(!q.st[l]||reihe<3||q.stamm)continue
   rest+=2;q.st.fill(null,l)
  }
  frei[l]=max(0,rest)
 }
 const grenze=max(0,floor((frei[4]-102)/2))
 for(const {q} of a.filter(t=>t.q.st[3]).slice(0,grenze))q.st[4]=span(q)
 frei[4]=max(0,frei[4]+vorher[4]-kosten(4))
 B.aufloesung={rosetten:R.length,amStamm:R.filter(r=>r.unten).length}
}
