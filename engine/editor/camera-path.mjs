// Common lens calculation for the interactive workshop and all
// Films. The measured distance is horizontal, regardless of the height.
import {geruest} from '../generator/blueprint.mjs'
import {massstab,reichweite} from '../generator/scale.mjs'
const {abs,min,max,cos,sin,pow}=Math
const mix=(a,b,t)=>a+(b-a)*t
const sm=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
export function rahmen(punkte,w,d,h,seiten=1.5,rand=1.168){
 const {sin,cos,abs,min,max,atan2,tan,atan,PI}=Math,a=cos(w),b=sin(w)
 let oben=0,unten=0
 for(let i=0;i<punkte.length;i+=3){
  const z=d-a*punkte[i]-b*punkte[i+2],y=punkte[i+1]-h
  if(z<0||y>z*tan(oben))oben=max(oben,atan2(y,z))
  if(y<z*tan(unten))unten=atan2(y,z)
 }
 const mitte=.5*(oben+unten),s=sin(mitte),c=cos(mitte)
 let halb=.5*(oben-unten)
 for(let i=0;i<punkte.length;i+=3){
  const z=(d-a*punkte[i]-b*punkte[i+2])*c+(punkte[i+1]-h)*s
  const x=abs(punkte[i]*b-punkte[i+2]*a)
  if(x>z*seiten*tan(halb))halb=max(halb,atan2(x,z*seiten))
 }
 return {y:h+d*tan(mitte),fov:min(107,atan(tan(min(1.48,halb))*rand)*360/PI)}
}

// Obstacles to a horizontal journey. Averages will be the
// triangles actually drawn at eye level, including the
// free hanging roots in the by-wood. Also for an open GLB.
export function hindernisse(teile,H,M,[X,Y,Z]){
 const e=min(H*.235,M*1.56,1.56),orte=new Map()
 const einfuegen=(x,z)=>{
  x/=M;z/=M
  const d=Math.hypot(x,z)
  if(d<1.46||d>10.9)return
  const k=Math.round(x*16)+512*Math.round(z*16)
  if(!orte.has(k))orte.set(k,[x,z,d])
 }
 for(const t of teile)if(!t.l&&(['bark','bole'].includes(t.o.userData.surface)||M<.37&&t.o.userData.surface==='spray')){
  const blatt=t.o.userData.surface==='spray'
  const {attributes:{position:p},index}=t.o.geometry
  for(let i=0;i<index.count;i+=3){
   const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
   const A=p.getY(a)-Y-e,B=p.getY(b)-Y-e,C=p.getY(c)-Y-e
   if(min(A,B,C)>.24*M||max(A,B,C)<-.24*M)continue
   // At low plants, the sideways also belong to far
   // extending wedel into the path planning. Your complete, partly
   // transparent support surface is a safe upper barrier.
   if(blatt){
    const P=[a,b,c].map(i=>[p.getX(i)-X,p.getY(i)-Y-e,p.getZ(i)-Z])
    const [u,v,w]=P
    const n=max(1,Math.ceil(max(...P.map(([x,y,z],i)=>{
     const [a,b,c]=P[(i+1)%3]
     return Math.hypot(x-a,y-b,z-c)
    })) / (.144*M)))
    for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
     const g=k=>((n-i-j)*u[k]+i*v[k]+j*w[k])/n
     if(abs(g(1))<=.327*M)einfuegen(g(0),g(2))
    }
    continue
   }
   const ten=(j,k,u,v)=>{
    if(!u)einfuegen(p.getX(j)-X,p.getZ(j)-Z)
    else if(u*v<0){
     const f=u/(u-v)
     einfuegen(mix(p.getX(j),p.getX(k),f)-X,mix(p.getZ(j),p.getZ(k),f)-Z)
    }
   }
   for(const z of [-.24*M,0,.24*M]){
    ten(a,b,A+z,B+z);ten(b,c,B+z,C+z);ten(c,a,C+z,A+z)
   }
  }
 }
 return [...orte.values()]
}
// The object remains visible, the distance to the trunk still corresponds
// exactly the controller. For each view direction before the first close-up drive, the
// Determine the smallest smooth lateral movement through the free corridors.
export function korridor(orte,w){
 const schritt=.094,ziel=1.69,N=110,L=41,J=2*L+1,x=.037
 const tabelle=new Int8Array(N*J),ab=new Float64Array(N)
 const drehe=orte.map(([a,b,d])=>[a*cos(w)+b*sin(w),b*cos(w)-a*sin(w),d]).filter(([a,b])=>a>.48&&abs(b)<2.13)
 if(!drehe.length)return ()=>0
 let alt=new Float64Array(J),neu=new Float64Array(J)
 for(let i=0;i<N;i++){
  const d=ziel+i*schritt
  const feld=drehe.filter(([a,b,r])=>abs(d-r)<.68)
  for(let j=0;j<J;j++){
   const h=(j-L)*x,phi=h/d,v=d*sin(phi),u=d*cos(phi)
   let mindest=.68**2,wert=Infinity,k=-1
   for(const [a,b] of feld)mindest=min(mindest,(a-u)**2+(b-v)**2)
   const l=Math.sqrt(mindest)
   const preis=(h*h)*(1+.183/d)+62*max(0,.595-l)**2+15000*max(0,.293-l)**2
   for(let b=max(0,j-3);b<=min(j+3,J-1);b++){
    const p=alt[b]+((b-j)*x)**2*76
    if(p<wert){k=b;wert=p}
   }
   neu[j]=wert+preis;tabelle[i*J+j]=k
  }
  ;[alt,neu]=[neu,alt]
 }
 for(let i=N-1,j=L;i>=0;i--){
  ab[i]=(j-L)*x;j=tabelle[i*J+j]
 }
 // Symmetric smoothing. Maximum a few centimeters deviation from the
 // the corridor, so that the free strip is preserved.
 const serie=ab.slice()
 for(let n=0;n<12;n++){
  let b=serie[0]
  for(let i=1;i<N-1;i++){
   const s=(b+2*serie[i]+serie[i+1])*.25
   b=serie[i];serie[i]=min(ab[i]+.063,max(ab[i]-.063,s))
  }
 }
 return d=>{
  if(d>=ziel+(N-1)*schritt)return 0
  const t=max(0,(d-ziel)/schritt),i=min(N-2,Math.floor(t))
  return mix(serie[i],serie[i+1],t-i)/max(1.3,d)
 }
}

export function bahn(Q,orte=null){
  const kurven=new Map()
  const M=massstab(Q)
  // Recognize free columns in front of the camera. The approach runs on a
  // short arc around the column and returns to the original
  // View axis back. The specified distance continues to apply on the arc.
  const achsen=Q.wurzeln.stuetzen?geruest(Q).F.S.filter(s=>s.pfeiler).map(s=>s.a):[]
  const frei=(a,d,y,rund=false)=>{
   if(orte&&!rund){
    if(d/M>=12)return [a,d]
    if(!kurven.has(a))kurven.set(a,korridor(orte,a))
    return [a+kurven.get(a)(d/M),d]
   }
   const da=[]
   for(const A of achsen){
    const j=A.findIndex(p=>p[1]<=y/M)
    if(j<=0)continue
    const [x,b,z,r]=A[j].map((e,k)=>M*mix(A[j-1][k],e,(A[j-1][1]-y/M)/(A[j-1][1]-A[j][1])))
    const q=Math.hypot(x,z),w=Math.atan2(z,x),t=Math.atan2(sin(a-w),cos(a-w))
    const weite=r+.59*M
    if(rund){
     const ziel=q+weite
     if(d<ziel&&d>q-2.28*weite)d+=max(0,ziel-d)*(1-sm(.01,2.7*weite/q,Math.abs(t)))
    }else if(Math.abs(t)<Math.asin(min(.94,weite/q))){
     const s=Math.atan2(weite,max(.15,q-.45*weite))
     const e=(t>=0?1:-1)*s-t
     da.push(e*(1-sm(weite*.53,weite*3.82,Math.abs(d-q))))
    }
   }
   for(const delta of da)a+=delta
   return [a,d]
  }

  return frei
}
// Absolute times, no summing up of pieces of way. The break in the
// Workshop and different frame rates do not change the position.
export function krauthoehe(Q,H,d){
 const M=massstab(Q),teller=Q.stamm.aufbau==='teich'
 const z=sm(0,1,(39-d/M)/(teller?22:26.5))
 return mix(teller?3.23*M:1.7*M,H+(teller?4.7:1.85)*M,z)
}
export function anfahrt(P,Q,H,seiten,frei,winkel,t,nah=2.12){
 const M=massstab(Q),faktor=reichweite(Q)
 let d,aug,hoch,fov
    const f0=nah*M
    d=76*faktor*pow(f0/(76*faktor),sm(.006,.985,t))
    if(Q.stamm.trieb==='staude'){
     // From the height of the outermost leaves from oblique top.
     // Stay above the plant, even over widths beyond the axis.
     const teller=Q.stamm.aufbau==='teich',hang=Q.stamm.aufbau==='hang'
     const ende=sm(0,1,(16-d/M)/13)
     aug=krauthoehe(Q,H,d)
     const k=rahmen(P,winkel,max(14*M,d),aug,seiten,1.231)
     const ziel=H*(teller?.46:hang?.691:Q.knubbel.menge?.821:.678)
     hoch=mix(k.y,ziel,ende)
     fov=mix(k.fov,teller?64:53,ende)
     return {winkel,d,aug,hoch,fov}
    }
    const e=min(H*.235,M*1.56,1.56),weise=sm(5.96*M,23.1*M,d)
    aug=e;hoch=mix(min(e,.106*H),H*.456,weise)
    ;[winkel,d]=frei(winkel,d,aug)
    const k=rahmen(P,winkel,max(14*M,d),aug,seiten,1.22)
    fov=mix(59,k.fov,sm(15*M,32*M,d))

 // At wide crowns do not cut the tips with the upper edge.
 const z=sm(10*M,23*M,d)
 hoch=mix(hoch,k.y,z)
 return {winkel,d,aug,hoch,fov}
}
