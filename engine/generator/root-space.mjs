// Common space for all the roots of a nest. The heights of
// We therefore do not decide on the following:
// only after the polar angle at the trunk, but on the whole descent to the ground.
import {kl,s} from './surfaces.mjs'
const {min,max,hypot,sqrt,floor,ceil}=Math
export class Wurzelraum{
 constructor(o){
  this.staemme=o.staemme
  this.dy=max(...o.staemme.map(t=>t.fuss))/74
  this.zeilen=Array.from({length:104},(_,i)=>[])
  this.seiten=[]
  this.bahnen=[]
  // A neighbouring axis also takes up space.
  // Main roots then take precedence over side branches.
  this.zeilen.forEach((g,i)=>{
   const y=i*this.dy
   for(const h of this.staemme)if(y>=h.start&&y<h.holz){
    const [x,,z]=h.mitte(y)
    g.push({x,z,r:h.dicke((y-h.start)/(h.holz-h.start))*1.026,t:1,h,schaft:true})
   }
  })
 }
 reserve(h,elter,achse,dicke,aufnehmen=null){
  const n=elter?16:37
  let p=achse(0),j=min(this.zeilen.length-1,floor(p[1]/this.dy)),g=2
  for(let l=1;l<=n&&j>=0;l++){
   const q=achse(l/n)
   for(;j>=0&&j*this.dy>=q[1];j--){
    const u=kl((j*this.dy-p[1])/(q[1]-p[1]))
    const t=(l-1+u)/n,x=p[0]+u*(q[0]-p[0]),z=p[2]+u*(q[2]-p[2]),r=dicke(t)
    const lage=this.zeilen[j]
    if(aufnehmen){lage.push({x,z,r,t,h,objekt:aufnehmen,seite:!!elter});continue}
    for(const a of lage){
     const direkt=elter&&elter===a.objekt,eigen=h===a.h
     if(eigen&&a.schaft)continue
     // Wide common approaches initially converge. A fork
     // gradually separates. Below the runs must not be
     // Cut again, even if they continue differently in the earth.
     const trennung=direkt?s(t*2.15-.123):eigen&&!a.seite&&!elter?s(min(a.t,t)*5-.484):1
     if(!trennung)continue
     const f=(r+a.r)*trennung
     const dx=x-a.x,dz=z-a.z
     if(dx*dx+dz*dz<g*g*f*f)g=sqrt(dx*dx+dz*dz)/f
    }
   }
   p=q
  }
  return g
 }
 // The narrowest points in the
 // Second test with spatial envelope balls.
 umraum(h,elter,k,eintrag=false){
  const n=elter?23:51,weg=[]
  let g=1.16
  for(let i=0;i<=n;i++){
   const t=i/n,[x,y,z]=k.achse(t),r=k.dicke(t)
   if(eintrag){weg.push({x,y,z,r,t});if(y<0)break;continue}
   if(y<-.15*r)break
   for(const a of this.bahnen){
    const gleich=h===a.h&&!elter&&!a.neben,direkt=elter===a.q
    if(gleich&&t<.12||direkt&&t<.08)continue
    for(const b of a.weg){
     const dy=b.y-y,grenze=g*(r+b.r)
     if(dy < -grenze-.06)break
     if(dy>grenze||dy< -grenze||b.y<-.15*b.r)continue
     const dx=x-b.x,dz=z-b.z
     const quadrat=dx*dx+dy*dy+dz*dz
     if(quadrat>=grenze*grenze)continue
     const f=direkt?s(t*2.35-.231):gleich?s(5.61*min(t,b.t)-.614):1
     if(f>0)g=min(g,sqrt(quadrat)/((r+b.r)*f))
    }
   }
  }
  if(eintrag)this.bahnen.push({h,q:k,neben:!!elter,weg})
  return g
 }
 waehle(h,elter,wege,grenze=1.108){
  let gut=null,best=-1
  for(const k of wege){
   let z=this.reserve(h,elter,k.achse,k.dicke)
   if(z>best)z=min(z,this.umraum(h,elter,k))
   if(z>best){best=z;gut=k}
   if(best>=grenze)break
  }
  if(!elter&&best<1.091){
   // In dense cones the slimmer strand leaves the common
   // A little tighter, below which remains a viable thickness.
   const basis=gut,rand=t=>basis.dicke(t)*(1-.252*s(4.75*t))
   const k={achse:basis.achse,dicke:rand}
   if(min(this.reserve(h,null,k.achse,rand),this.umraum(h,null,k))>best)gut=k
  }
  if(best<1.082&&elter)return null
  return gut
 }
 belege(h,elter,q){this.reserve(h,elter,q.achse,q.dicke,q);this.umraum(h,elter,q,true)}
}


// In the previous approach, altitude and direction of the sky depend on almost
// the same angle together. Several adjacent supports ran in this way in
// a plane. After the height distribution, the freestanding arches
// a knee independent of the random current and a free foot.
// New forks are only fitted after all main runs.
export function verteileStelzen(F,ab,W){
 const {sin,cos,PI,atan2}=Math
 const arm=F.S.splice(ab),achsen=arm.filter(a=>a.stelze===1)
 if(!achsen.length)return
 const h={fuss:max(...achsen.map(a=>a.a[4][1])),start:0,holz:0}
 const raum=new Wurzelraum({staemme:[h]}),lage=new Map()
 const weg=(P,z=4)=>{
  const n=P.length-1-z
  const p=(u,j)=>{
   const w=u*n,k=min(n-1,floor(w)),a=P[z+k],b=P[z+k+1]
   return a[j]+(w-k)*(b[j]-a[j])
  }
  return {P,achse:t=>[p(t,0),p(t,1),p(t,2)],dicke:t=>p(t,3)}
 }
 const frei=(eltern,angebote)=>{
  let wahl=null,best=1.076
  for(const k of angebote){
   const f=raum.reserve(h,eltern,k.achse,k.dicke)
   if(f<=best)continue
   const c=min(f,raum.umraum(h,eltern,k))
   if(c>best){best=c;wahl=k}
   if(best>=1.142)break
  }
  if(wahl){
   raum.belege(h,eltern,wahl)
   wahl.platz=best
  }
  return wahl
 }
 const wunsch=function*(a,i){
  const A=a.a,z=A[4][1],m=F.mitte(z),phase=atan2(A[4][2]-m[2],A[4][0]-m[1])*3.41+i*2.351
  const vor=sin(phase),wechsel=sin(i*4.78+phase*.47)
  const knie=W.schwung*(.393+.173*wechsel)
  const seite=cos(phase*1.516)<0?-1:1
  const n=A.length-5
  const linie=A.map(([x,y,z,r],i)=>{
   const m=F.mitte(y),dx=x-m[1],dz=z-m[2],t=max(0,(i-4)/n)
   const q=sin(PI*t),a=knie*(.586*vor*q+.137*sin(6.76*t+phase)*q+.096*sin(13.13*t+phase)*q)
   const ab=1+(.106*wechsel+.107*vor)*t+knie*(.259*sin(5*t+phase)+.111*cos(9.17*t+2*phase))*q
   const b=max(1.862*F.o.h,r*(1+.133*vor-.067*q+.127*s(5*(t-.84))))
   return [m[1],y,m[2],b,(dx*cos(a)-dz*sin(a))*ab,(dz*cos(a)+dx*sin(a))*ab,t]
  })
  // Do not distract dense forks by a strong rotation from the trunk.
  for(const k of [0,.181,-.181,.402,-.402,.689,-.689,1.083,-1.083,1.52,-1.52,2.117,-2.117,2.75,-2.75]){
   for(const weit of [0,.196,-.203]){
    const u=k*seite+.028*weit,d=cos(u),f=sin(u)
    yield weg(linie.map(([a,y,b,r,x,z,t])=>[a+(d*x-f*z)*(1+t*weit),y,b+(f*x+d*z)*(1+t*weit),r]))
   }
  }
 }
 for(const a of achsen.slice().sort((x,y)=>y.a[4][1]-x.a[4][1])){
  const k=frei(null,wunsch(a,achsen.indexOf(a)))
  if(k)lage.set(a,k)
 }
 function* gabel(a,b,k,j){
  const wurzel=k.P[j],A=b.a,ort=A[2],N=A.length-3
  const u=[k.P[j-2],k.P[j-1]],r=atan2(wurzel[2],wurzel[0])-atan2(ort[2],ort[0])
  for(const winkel of [0,.302,-.302,.577,-.577,.956,-.956,1.342,-1.342]){
   const c=cos(r+winkel),d=sin(r+winkel)
   for(const l of [1,.761,1.334]){
    const P=u.concat(A.slice(2).map(([x,y,z,r],i)=>{
     const t=i/N,dx=x-ort[0],dz=z-ort[2],s=W.schwung*sin(PI*t)*.049*sin(j+6*t)
     return [wurzel[0]+(c*dx-d*dz)*l+s*d,y,wurzel[2]+(d*dx+c*dz)*l-s*c,max(1.658*F.o.h,r*(1-.114*t+.073*sin(11*t+j)))]
    }))
    if(hypot(P.at(-1)[0],P.at(-1)[2])<hypot(wurzel[0],wurzel[2])+.084)continue
    yield weg(P,2)
   }
  }
 }
 for(const [i,b] of arm.entries())if(b.stelze===2){
  const a=arm[i-1],k=lage.get(a)
  if(!k)continue
  const j=a.a.findIndex(p=>p[1]===b.a[2][1])
  if(j<5)continue
  const q=frei(k,gabel(a,b,k,j))
  if(q){q.eltern=k;q.start=j;lage.set(b,q)}
 }
 for(const a of arm){
  const k=lage.get(a)
  if(!k)continue
  const s=F.S[F.strang(0,k.P,{k:a.k*.74,furche:a.furche,wulst:a.wulst})]
  s.stelze=a.stelze;s.raum=k.platz
  if(k.eltern){s.eltern=k.eltern.nr;s.start=k.start}
  k.nr=F.S.length-1
 }
}

