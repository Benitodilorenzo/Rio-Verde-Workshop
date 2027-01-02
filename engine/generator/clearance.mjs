// Growth room before the formation of the canopy.
// Distance of two cone stumps with rounded ends.
// Touches in the middle of a segment between two bases.
const {min,max,cos,sin,sqrt,atan2,hypot,abs,PI}=Math
const kl=t=>min(1,max(0,t))
const ab=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
function paar(p,q,r,s,spiel){
 const x=p[0]-r[0],y=p[1]-r[1],z=p[2]-r[2]
 const R=p[3]+r[3]+spiel,a=q[3]-p[3],b=s[3]-r[3]
 const u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2]
 const U=r[0]-s[0],V=r[1]-s[1],W=r[2]-s[2]
 // Minimum of -X + i*dA - j*dB
 // Unit square. Take into account all edges and stationary position.
 const A=u*u+v*v+w*w-a*a,B=u*U+v*V+w*W-a*b,C=U*U+V*V+W*W-b*b
 const D=x*u+y*v+z*w-a*R,E=x*U+y*V+z*W-b*R,F=x*x+y*y+z*z-R*R
 const H=A*C-B*B
 let f=Infinity,i0=0,j0=0
 const pruefe=(i,j)=>{
  const g=F+i*(A*i+2*D)+j*(C*j+2*(E+B*i))
  if(g<f){f=g;i0=i;j0=j}
 }
 if(A>0){pruefe(kl(-D/A),0);pruefe(kl(-(D+B)/A),1)}
 if(C>0){pruefe(0,kl(-E/C));pruefe(1,kl(-(E+B)/C))}
 if(A<=0||C<=0){pruefe(0,0);pruefe(0,1);pruefe(1,0);pruefe(1,1)}
 if(H>1e-14){
  const i=(B*E-C*D)/H,j=(B*D-A*E)/H
  if(i>0&&i<1&&j>0&&j<1)pruefe(i,j)
 }
 if(f>=0)return 0
 const rr=R+a*i0+b*j0
 return rr-sqrt(max(0,rr*rr+f))
}
function linie(F,i,a){
 const {elter}=F.S[i],start=elter<0?2:1,schale=[]
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
 let b=0
 for(let j=start;j<a.length-1;j++){
  const p=a[j],q=a[j+1],m=F.mitte(p[1])
  const R=max(p[3],q[3]),k=ab(p,q)
  for(let i=0;i<3;i++){
   lo[i]=min(lo[i],p[i]-R,q[i]-R);hi[i]=max(hi[i],p[i]+R,q[i]+R)
  }
  // As long as the axle is in the trunk, a common fork is created.
  const n=F.mitte(q[1])
  const innen=p[1]<F.o.gabel+.28&&hypot(p[0]-m[1],p[2]-m[2])<m[3]+.82*R+.155
  const ende=q[1]<F.o.gabel+.28&&hypot(q[0]-n[1],q[2]-n[2])<n[3]+.82*q[3]+.155
  if(b+k>.20)schale.push({p,q,j,b,R,g:R+k,innen:innen&&ende,
   frei:hypot(p[0]-m[1],p[2]-m[2])-m[3]-p[3]>.14,
   aussen:F.abzweigung&&(p[1]>=F.o.gabel+.25||hypot(p[0]-m[1],p[2]-m[2])>=m[3]+.84*p[3]+.17),
   kern:hypot(p[0]-m[1],p[2]-m[2])<m[3]+.25&&p[1]<F.o.gabel+1.18})
  b+=k
 }
 return {i,a,elter,schale,lo,hi,streng:F.abzweigung}
}
function abstand(t,v,spiel){
 for(let i=0;i<3;i++)if(t.lo[i]>v.hi[i]+spiel||v.lo[i]>t.hi[i]+spiel)return {tief:0}
 const geschwister=t.elter===v.elter&&t.elter>=0,eltern=t.elter===v.i
 let tief=0,h,k
 for(const a of t.schale)for(const b of v.schale){
  const g=a.g+b.g+spiel,p=a.p,r=b.p
  if(abs(p[0]-r[0])>g||abs(p[1]-r[1])>g||abs(p[2]-r[2])>g)continue
  if(a.innen&&b.innen||a.kern&&b.kern)continue
  if(t.elter<0&&v.elter<0&&(a.innen||b.innen)){
   // Allow the fusion at the common astrag.
   // But the stem needs its own air.
   if(a.frei||b.frei||min(a.j,b.j)>=3&&max(a.j,b.j)>=6&&(a.aussen||b.aussen)){
    const d=p[3]+r[3]+spiel-ab(p,r)
    if(d>tief){tief=d;h=a.j;k=b.j}
   }
   continue
  }
  if(eltern&&a.b<max(1.02,3.05*(a.R+b.R))){
   if(!t.streng||ab(a.q,t.a[1])<max(1.01,2.95*(a.q[3]+min(b.q[3],b.p[3]))))continue
  }
  if(geschwister&&a.b<.77&&b.b<.77)continue
  const d=paar(p,a.q,r,b.q,spiel)
  if(d>tief){tief=d;h=a.j;k=b.j}
 }
 return {tief,h,k}
}
const liste=F=>F.S.map((s,i)=>s.ast?linie(F,i,s.a):null).filter(Boolean).sort((a,b)=>(a.elter>=0)-(b.elter>=0)||a.i-b.i)
export function astpaare(F,spiel=0){
 const t=liste(F),r=[]
 for(let i=0;i<t.length;i++)for(let j=0;j<i;j++){
  const p=t[i],q=t[j],a=abstand(p,q,spiel)
  if(a.tief>1e-6)r.push({p:p.i,q:q.i,von:p.elter,zu:q.elter,...a})
 }
 return r
}
// Change of direction around the approach of the side branch. Only small arches
// length, radii and the position in the ast collar remain.
function bogen(a,w,h){
 const p=a[1],m=a[Math.min(a.length-1,8)]
 const r=atan2(m[2]-p[2],m[0]-p[0]),c=cos(r),s=sin(r),x=cos(r+w),z=sin(r+w),u=cos(h),v=sin(h)
 return (q,j=2)=>{
  if(j<2)return q.slice(0,4)
  const X=q[0]-p[0],Y=q[1]-p[1],Z=q[2]-p[2]
  const l=X*c+Z*s,k=Z*c-X*s,L=l*u-Y*v
  return [p[0]+x*L-z*k,p[1]+u*Y+l*v,p[2]+z*L+x*k,q[3]]
 }
}
const schritte=[]
for(const a of [.042,.083,.136,.208,.303,.435,.584,.743,1.016,1.28])for(let i=0;i<12;i++){
 const w=a*cos(i*PI/6),h=a*sin(i*PI/6)*.78
 if(h>-.49&&h<.59)schritte.push([w,h])
}
// With several guide branches, the fork can already be used
// In this case, the whole branch
// with its side branches turn around the center of the stem. Already one degree
// The children's approaches are still in the ast-neck afterwards.
function ordne(B,F,enden){
 const frei=[]
 let anzahl=0
 for(const t of liste(F)){
  if(t.elter>=0)continue
  const druck=k=>frei.reduce((s,j)=>s+abstand(k,j,.037).tief**2,0)
  let rest=druck(t),wahl=0,neu=t
  if(rest>0){
   const m=F.mitte(t.a[2][1])
   const dreh=w=>p=>[m[1]+(p[0]-m[1])*cos(w)-(p[2]-m[2])*sin(w),p[1],m[2]+(p[2]-m[2])*cos(w)+(p[0]-m[1])*sin(w),p[3]]
   for(let j=1;j<=(F.abzweigung?51:28)&&rest>0;j++)for(const r of [-1,1]){
    const w=j*r*.014,z=linie(F,t.i,t.a.map(dreh(w))),wert=druck(z)
    if(wert<rest){neu=z;rest=wert;wahl=w}
   }
   if(wahl){
    const zweige=new Set([t.i]),f=dreh(wahl)
    for(let i=0;i<F.S.length;i++){
     const s=F.S[i]
     if(!s.ast||i!==t.i&&!zweige.has(s.elter))continue
     zweige.add(i)
     F.strang(s.art,s.a.map(f),s);F.S[i]={...s,...F.S.pop()}
     const e=enden.get(i)
     if(e){e.p=f(e.p).slice(0,3);e.w+=wahl}
    }
    for(const n of B.N)if(zweige.has(n.strang))n.p=f(n.p).slice(0,3)
    anzahl++
   }
  }
  frei.push(neu)
 }
 return anzahl
}
export function freiraum(B,F){
 const stamm=[],enden=new Map(B.enden.map(e=>[e.sid,e]))
 // Prop roots fix the main axes. Their lateral branches can still turn
 // at their collars without shifting the weight-bearing attachment.
 const supported=F.stuetzen?.length>0
 let bewegt=supported?0:ordne(B,F,enden)
 const axes=liste(F)
 // In a free crown, moving a lateral must carry all its secondary
 // shoots with it. Otherwise their collars detach from the main axis.
 const children=new Map()
 for(const axis of axes){
  if(!children.has(axis.elter))children.set(axis.elter,[])
  children.get(axis.elter).push(axis)
 }
 function moveChildren(parent,f,w,h){
  for(const child of children.get(parent)??[]){
   const s=F.S[child.i]
   F.strang(s.art,s.a.map(p=>f(p)),s)
   F.S[child.i]={...s,...F.S.pop()}
   const a=F.S[child.i].a
   Object.assign(child,linie(F,child.i,a))
   let j=1
   for(const node of B.N)if(node.strang===child.i)node.p=a[j++].slice(0,3)
   const tip=enden.get(child.i)
   if(tip){tip.p=f(tip.p).slice(0,3);tip.w+=w;tip.h+=h}
   moveChildren(child.i,f,w,h)
  }
 }
 const druck=(probe,spiel)=>{
  let sum=0
  for(const v of stamm){
   if(v.i===probe.i)continue
   const q=abstand(probe,v,spiel).tief
   sum+=q*q
  }
  return sum
 }
 const ordneSeite=(t,spiel)=>{
  if(t.elter<0)return t
  const s=F.S[t.i]
  let best=druck(t,spiel),wahl=null,neu=t
  if(best>0)for(const [w,h] of schritte){
   const f=bogen(t.a,w,h),a=t.a.map(f),e=a.at(-1),start=a[1]
   if(e[1]<start[1]-.31||e[1]>(B.kronendach?.y??Infinity)+1.32||hypot(e[0],e[2])<hypot(start[0],start[2])-.18)continue
   const geaendert=linie(F,t.i,a),z=druck(geaendert,spiel)
   if(z<best){wahl={f,w,h};neu=geaendert;best=z;if(z<1e-10)break}
  }
  if(wahl){
   const {f,w,h}=wahl
   // Normals and limits from the same procedure as in the first setup.
   F.strang(s.art,neu.a,s)
   F.S[t.i]={...s,...F.S.pop()}
   let j=1
   for(const k of B.N)if(k.strang===t.i)k.p=neu.a[j++].slice(0,3)
   const e=enden.get(t.i)
   if(e){e.p=f(e.p).slice(0,3);e.w+=w;e.h+=h}
   moveChildren(t.i,f,w,h)
   bewegt++
  }
  return Object.assign(t,neu)
 }
 let rest=false
 for(const t of axes){
  const neu=ordneSeite(t,.047)
  if(t.elter>=0&&druck(neu,.028)>0)rest=true
  stamm.push(neu)
 }
 // If the approach of a younger shoot sits right next to an older one,
 // Only the older one can resolve the collision by a gentle arc.
 if(rest)for(let k=0;k<2;k++){
  let zaehler=bewegt
  for(let i=0;i<stamm.length;i++)stamm[i]=ordneSeite(stamm[i],.031)
  if(zaehler===bewegt)break
 }
 if(F.abzweigung&&!supported)bewegt+=nachsetzen(B,F,enden)
 B.ausgewichen=bewegt
}

// Test the exposed final radii, not the pre-taper estimates. On a free
// crown, only adjust a whole fork if rotation left a real intersection.
export function resolveOverlaps(B,F){
 for(let pass=0;pass<2 && astpaare(F).length;pass++){
  freiraum(B,F)
  if(!B.ausgewichen)break
 }
 if(!F.abzweigung&&!F.stuetzen?.length&&astpaare(F).length){
  B.ausgewichen+=nachsetzen(B,F,new Map(B.enden.map(e=>[e.sid,e])),0)
 }
}

// In a densely occupied fork, the older branch can also cause
// Then move a whole branch system a few centimeters on the shaft.
// Children, starting points, radii and all proportions remain together.
function nachsetzen(B,F,enden,clearance=.014){
 let zahl=0
 for(let runde=0;runde<5;runde++){
  const L=liste(F),paare=[]
  for(let i=1;i<L.length;i++)for(let j=0;j<i;j++){
   const k=abstand(L[i],L[j],clearance)
   if(k.tief>1e-6)paare.push([L[i],L[j],k.tief])
  }
  if(!paare.length)break
  const [a,b]=paare.sort((a,b)=>b[2]-a[2])[0]
  const byId=new Map(L.map(t=>[t.i,t]))
  const wurzel=t=>t.elter<0?t:wurzel(byId.get(t.elter))
  const A=wurzel(a),C=wurzel(b)
  if(A===C)break
  let bester=null
  for(const z of [A,C]){
   const teil=t=>wurzel(t)===z
   const kinder=L.filter(teil),andere=L.filter(t=>!teil(t))
   const m=F.mitte(z.a[3][1])
   const druck=v=>{
    let s=0
    for(const p of v)for(const t of andere){
     const u=p.elter<0&&t.elter>=0?abstand(t,p,clearance):abstand(p,t,clearance)
     s+=u.tief*u.tief
    }
    return s
   }
   const start=druck(kinder)
   if(!start)continue
   for(let j=1;j<=12;j++){
    const step=.021*j
    if(bester?.wert===0&&bester.kosten<step*.83)break
    for(let k=0;k<10;k++){
     const w=step*1.35*cos(k*PI/5),dy=step*sin(k*PI/5)
     if(z.a[3][1]+dy>F.o.gabel-.077)continue
     const f=p=>[m[1]+(p[0]-m[1])*cos(w)-(p[2]-m[2])*sin(w),p[1]+dy,m[2]+(p[0]-m[1])*sin(w)+(p[2]-m[2])*cos(w),p[3]]
     const probe=kinder.map(t=>linie(F,t.i,t.a.map(f)))
     const wert=druck(probe),kosten=step+.017*abs(w)
     if(wert<start&&(!bester||wert<bester.wert||wert===bester.wert&&kosten<bester.kosten))bester={wert,kosten,f,w,probe}
    }
   }
  }
  if(!bester)break
  const {f,w,probe}=bester
  for(const t of probe){
   const s=F.S[t.i]
   F.strang(s.art,t.a,s);F.S[t.i]={...s,...F.S.pop()}
   const e=enden.get(t.i)
   if(e){e.p=f(e.p).slice(0,3);e.w+=w}
   for(const n of B.N)if(n.strang===t.i)n.p=f(n.p).slice(0,3)
  }
  zahl++
 }
 return zahl
}

