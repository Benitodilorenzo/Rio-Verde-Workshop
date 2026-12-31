// Extensions for different forms of growth. No selection by species names.
// All lengths refer to the coordinates of the core.
const {min,max,sin,cos,PI,floor,round,hypot,sqrt,exp}=Math,tau=2*PI
const mix=(a,b,t)=>a+(b-a)*t,kl=x=>min(1,max(0,x)),sm=x=>kl(x)**2*(3-2*kl(x))

// Radial board roots, which run high at the shaft. For each board is the
// Half distance to the left and right neighbour's root, the outer boundary.
// Subroots only branch in the shallow zone and sink into the soil.
export function platten(F,W,Q,R,dk){
 const n=Q.length,o=F.o.gabel,gewichte=Q.map((_,i)=>F.z(.37,1.03)*(i%3===0?1.18:1))
 const werte=Q.map((a,i)=>{
  const links=a-(Q[(i+n-1)%n]-(i?0:tau)),rechts=Q[(i+1)%n]+(i===n-1?tau:0)-a
  const g=gewichte[i],d=dk*F.z(.105,.156)*(.74+.34*g)
  const h=min(o*.55,(.84+2.72*g)*W.hoehe),l=(2.11+2.53*g)*W.weite
  F.rippen.push([a,R*F.z(.144,.262)*g,F.z(.17,.285),min(o-.3,h*F.z(1.46,1.92))])
  return {a,links,rechts,d,h,l}
 })
 F.bretter=[]
 for(const {a,links,rechts,d,h,l} of werte){
  const ph=F.z(0,tau),drall=F.z(-.84,.84),knick=F.z(1.4,2.4)
  const p=[],m0=F.mitte(h),r0=F.rR(a,h)-.38*d
  const pfeil=(t,w)=>a+min(rechts*.314,max(-links*.314,w*min(links,rechts)*.236*W.schwung))
  // Merged at the base and without horizontal step.
  for(let i=0;i<12;i++){
   const u=1-i/12,y=h+u*min(h*.69,1.9),m=F.mitte(y)
   const r=F.rR(a,y)-(.38+.65*u)*d
   p.push([m[1]+r*cos(a),y,m[2]+r*sin(a),d*(1-.64*u)])
  }
  const start=p.length,N=round(l/.075),steil=F.z(2.18,3.38)
  for(let i=0;i<=N;i++){
   const t=i/N,r=r0+t*l,w=pfeil(t,sm(t*1.6)*drall+.42*sin(t*knick*PI+ph)*sm(t*4)+.085*sin(17*t+ph)*sm(3*t))
   // Two superimposed, strictly increasing pictures of the running range.
   // Thus, the shoulder varies without turning the upper edge upwards.
   const u=t+.041*(sin(tau*t+ph)-sin(ph))+.011*(sin(tau*3*t-ph)+sin(ph))
   const y=(h-.18)*(1-u)**steil+.18*(1-t)**.81-.17*sm((t-.72)/.28)
   const rr=d*(1-.714*t)*(1+.083*sin(t*18+ph)+.057*sin(t*38)*sin(t*12+ph))
   const a0=sm(t*3),x=m0[1]*(1-a0)+r*cos(w),z=m0[2]*(1-a0)+r*sin(w)
   p.push([x,y,z,rr])
  }
  F.strang(1,p,{k:.211,furche:.011,wulst:.105})
  F.bretter.push(p.slice(start))
  for(const seite of [-1,1]){
   if(F.r()<.21)continue
   const j=start+floor(F.z(.45,.628)*N),q=p[j],v=p[j-1]
   const delta=Math.atan2(q[2],q[0])-a,b0=a+Math.atan2(sin(delta),cos(delta))
   const b1=a+seite*(seite>0?rechts:links)*F.z(.34,.392)
   const aus=F.z(.91,1.73)*W.weite,r=hypot(q[0],q[2])
   const A=[v,q],M=round(aus/.08)
   for(let i=1;i<=M;i++){
    const t=i/M,b=mix(b0,b1,sm(t*.92)),r1=r+t*aus
    A.push([r1*cos(b),q[1]*(1-t)**1.78-.145*t*t,r1*sin(b),q[3]*(.87-.61*t)])
   }
   F.strang(1,A,{k:.088,furche:.006,wulst:.094})
  }
 }
 // Low foothills in the wider spaces. Only the foremost
 // Third goes into ground contact, the end is completely underground.
 for(const {a,rechts,h,d} of werte){
  if(rechts<.86||F.r()<.29)continue
  const w=a+rechts*.5,ph=F.z(0,tau),H=F.z(.21,.56)*min(1,h/2),D=d*F.z(.61,.93)
  const r0=F.rR(w,H)-D*.93,l=F.z(1.25,2.52)*W.weite
  const m=F.mitte(H),P=[]
  for(let i=0;i<=26;i++){
   const t=i/26,r=r0+l*t,v=w+.045*rechts*sin(8*t+ph)*sin(PI*t)
   P.push([m[1]*(1-sm(t*2))+r*cos(v),H*(1-t)**2.41-.155*t**2.5,m[2]*(1-sm(t*2))+r*sin(v),D*(1-.659*t)*(1+.08*sin(17*t+ph))])
  }
  F.strang(1,P,{k:.15,furche:.008,wulst:.12})
 }
}

// The main branches of an expansive crown occupy staggered heights and sectors.
// Two ascending branches provide the middle. Outside, the slope decreases.
export function schirm(B,F,A,yG,ad,a0){
 const n=A.zahl,oben=n>4?2:1,zahl=n-oben
 const schub=B.z(.87,1.08),auslage=B.z(-.32,.32)
 B.kronendach={tiefe:1,y:yG+3.46*A.steil*schub,kuppel:.012,drall:auslage}
 for(let i=0;i<n;i++){
  const innen=i>=zahl,stufe=innen?1:(.31+.60*((i*.61803+.32)%1)),tief=innen?.22+(i-zahl)*.30:1.04+(1-stufe)*1.58
  const w=a0+(innen?(i-zahl)*PI+1.23:i*tau/zahl)+B.z(-.195,.195)
  const y=yG-tief+B.z(-.16,.16),q=F.mitte(y),r=q[3]
  const d=min(r*.73,(innen?B.z(.235,.303):B.z(.24,.34))*ad*sqrt(6/max(5,n)))
  const e=(r-.74*d)*.83
  const s=[q[1]+cos(w)*e,y,q[2]+sin(w)*e]
  const v=[q[1]+cos(w)*e*.46,y-.94,q[2]+sin(w)*e*.46,d*.52]
  const v2=[q[1]+cos(w)*e*.72,y-.43,q[2]+sin(w)*e*.72,d*.91]
  const lang=(innen?B.z(4.55,5.25):B.z(5.5,6.56))*A.laenge*(1+auslage*.33*cos(w-a0))
  B.ast({p:s,dir:w,auf:(innen?B.z(1.21,1.45):B.z(.68,.984))*A.steil,
   lang,dick:d,ende:.056,k:.285,kragen:.41,knorrig:.87*A.knorrig,vor:[v,v2],
   ziel:(innen?.57:.125+stufe*.22)*A.steil})
 }
}

// Ceilings apply to all materials together. A separate distribution plan
// Leaves the geometry of existing building plans untouched.
export function verteilung(p){
 if(!p.stufen)return null
 const L=p.stufen.map(t=>round(t*p.dreiecke/p.stufen[0]))
 const bleibend=p.bewuchs.sicht==='bleibend'
 // The additional room for manoeuvre in stage three is reserved solely for the seats.
 const holz=p.stamm.haltung==='stabil'
  ?L.map((v,i)=>floor(i===0?v*.53:min(v*[0,.578,.592,.571,.493][i],L[0]*[0,.506,.422,.331,.252][i])))
  :L.map((v,i)=>floor((bleibend&&i===2?min(v,10500*p.dreiecke/p.stufen[0]):v)*[.53,.492,.567,.551,.471][i]))
 return {L,holz,bleibend}
}

// The leaf roof is maintained throughout. Additional space on the wood
// protects above all the long main branches. For connections of fine
// Branches and the low leaf funnel remain a separate portion free.
export function holzrahmen(B,verfuegbar){
 const L=B.budget.L,roh=B.budget.holz
 const ziel=L.map((v,l)=>{
  if(!l)return roh[l]
  const frei=v-B.laub.summe(l)-B.blatt.summe(l)
  const stark=B.zweig.teile.filter(t=>t.knoten&&B.N[B.N[t.knoten[0]].e]?.fest).length
  const p=l===4?min(.12*v,max(32,stark*3)):min(.15*v,max(56,stark*6))
  const rand=([0,72,48,36,23][l]*verfuegbar+.003*v)
  // With an open coat, a mesh of narrow roots replaces the
  // Shaft. Invest remaining places of the outer nets in this wood.
  const grenze=v*(B.F.mantelachse?[0,.675,.691,.698,.698]:[0,.6328,.63922,.60977,.5553])[l]
  return max(roh[l],min(roh[l-1]-1,floor(min(grenze,frei-p-rand))))
 })
 B.budget.holz=ziel
 return ziel
}

