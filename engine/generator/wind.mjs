// Rest scaffolding in meters. Same axles and parents as when building the wood shape.
// The reconstruction uses its own form, never the current of chance.
import {gestalt} from './blueprint.mjs'
import {WEDEL} from './frond-map.mjs'
const {floor,cos,sin,PI,hypot,sqrt,max,min,exp,round}=Math
const TAU=2*PI,clip=(x,l,h)=>max(l,min(h,x)),dist=(p,q)=>hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
const fixed=x=>Math.round(x*1e6)/1e6
const sign=text=>{let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0')}
export function windskelett(plan){
 if(!plan?.stamm||plan.stamm.trieb==='staude')return null
 const {B,F}=gestalt(plan,{}),s=B.massstab||1
 const a=B.flaechen,stamm=[],segmente=new Map()
 const joints=[[0,0,0,0,0,0,0]]
 // [Elter, x, y, z, Radius, Organ (0 starr, 1 Holz, 2 Ast, 3 Schaft, 4 Wedel), Strang]
 let zweige=0,st = 0
 function punkt(parent,p,r,art,zweig){
  joints.push([parent,...p.slice(0,3).map(v=>fixed(v*s)),fixed(max(.0004,r*s)),art,zweig])
  return joints.length-1
 }
 function achse(fn,art,anz){
   const line=[],nr=++st
   for(let j=0;j<=anz;j++){
     const p=fn(j/anz)
     line.push(punkt(line.at(-1)??0,p,p[3],j?art:0,nr))
   }
   stamm.push(...line)
 }
 if(a){
  for(const h of a.staemme)achse(u=>{
   const y=max(0,h.start>0?h.fuss:0)*(1-u)+u*h.H
   return [...h.mitte(y).slice(0,3),max(.87*h.r,h.dicke(clip((y-h.start)/(h.holz-h.start),0,1)))]
  },3,10)
 }else achse(u=>{const [y,x,z,r]=F.mitte(u*F.ende);return [x,y,z,r]},1,10)
 if(!stamm.length)return null
 for(const [sid,v] of F.S.entries()){
  if(!v.ast||!v.a?.length)continue
  let path=v.a.map(q=>q.slice(0,4))
  const blatt=v.stiel&&a?.jobs.find(q=>q.elter===v.stiel&&q.blatt)
  if(blatt){
    const R=path.at(-1)[3]
    for(let i=1;i<=16;i++)path.push([...blatt.fn(i/16,.5).p,R*(1-.79*i/16)])
  }
  const p=path[0],eltern=segmente.get(v.elter)??stamm
  let parent=0,best=Infinity
  for(const k of eltern){
   const q=joints[k],d=hypot(p[0]*s-q[1],p[1]*s-q[2],p[2]*s-q[3])
   if(d<best){best=d;parent=k}
  }
  const L=[0]
  for(let i=1;i<path.length;i++)L[i]=L[i-1]+dist(path[i],path[i-1])
  const len=L.at(-1)
  if(len<.001)continue
  const n=clip(Math.ceil(len/(blatt ? .89 : 1.26)),blatt?5:3,blatt?8:7)
  const nr=st+(++zweige),line=[punkt(parent,p,p[3],0,nr)]
  let i=1
  for(let j=1;j<=n;j++){
    const l=j*len/n
    while(i+1<L.length&&L[i]<l)i++
    const u=(l-L[i-1])/max(.000001,L[i]-L[i-1])
    const q=path[i-1].map((x,d)=>x+(path[i][d]-x)*u)
    line.push(punkt(line.at(-1),q,q[3],blatt?4:2,nr))
  }
  segmente.set(sid,line)
 }
 let fein=0
 if(!a){
  const limit=joints.length
  // Guideline of fine wooden branches from the centers of their cross-sections.
  const Z=B.zweig
  for(const t of Z.teile){
   if(t.liane||t.art!=='rohr'||!(t.lang>.18)||t.e.length<2)continue
   const pt=i=>{
     const v=[0,0,0]
     for(let j=0;j<t.br;j++)for(let d=0;d<3;d++)v[d]+=Z.p[3*(t.b+i*t.br+j)+d]/t.br
     return v
   }
   const first=pt(0),last=pt(t.e.length-1)
   if(dist(first,last)<.09)continue
   let parent=0,best=Infinity
   for(let j=1;j<limit;j++){
     const [,x,y,z]=joints[j],q=(x-first[0]*s)**2+(y-first[1]*s)**2+(z-first[2]*s)**2
     if(q<best){best=q;parent=j}
   }
   const nr=st+zweige+(++fein),r=max(.009,t.dick)
   let k=punkt(parent,first,r,0,nr)
   if(t.e.length>2&&t.lang>.8)k=punkt(k,pt(floor((t.e.length-1)/2)),.74*r,5,nr)
   punkt(k,last,.42*r,5,nr)
  }
 }
 if(joints.length>4095)throw Error('Too many wind joints')
 return {v:1,joints,staemme:st,zweige,fein,...(WEDEL[plan.blaetter?.form]?.faecher?{faecher:true}:{}),id:sign(JSON.stringify(joints))}
}
export function windwerte(w={}){
 const zahl=(key,v,l,h)=>{let x=w[key]??v;if(!Number.isFinite(x))throw Error('Wind parameter '+key);return clip(x,l,h)}
 return {tempo:zahl('tempo',8,0,30),richtung:zahl('richtung',0,-360,360),boeen:zahl('boeen',.46,0,1),steife:zahl('steife',1,.25,3),blatt:zahl('blatt',1,0,2),zweig:zahl('zweig',1,0,2),wedel:zahl('wedel',1,0,2),dauer:round(zahl('dauer',8,4,24)),hz:round(zahl('hz',24,12,48))}
}
// Deriving the bending axes of the individual wedels from their resting shape.
// Headwind on the upper shoots bends it over the crown.
// Wedel will move out sideways. The side remains the same throughout the round.
function wedelVorbereiten(teile,J,w,theta){
 const gruppen=new Map()
 for(let i=1;i<teile.length;i++)if(teile[i].art===4){
   const nr=J[i][6]
   if(!gruppen.has(nr))gruppen.set(nr,[])
   gruppen.get(nr).push(teile[i])
 }
 for(const [nr,linie] of gruppen){
   const a=J[linie[0].p],b=linie.at(-1),x=b.x-a[1],z=b.z-a[3],y=b.y-a[2]
   const az=Math.atan2(z,x),steig=Math.atan2(y,hypot(x,z))
   const quer=sin(az-theta),dot=cos(az-theta),s=sin(nr*14.633)
   const oben=dot<-.53&&steig>-.06
   // Remaining spread and the inclination of leaf tips remain.
   const ziel=theta+.37*quer+.095*s
   const winkel=ziel-az+(oben?PI:0)
   const dreh=Math.atan2(sin(winkel),cos(winkel))
   const neig=.41*steig-.13+.075*s
   const frei=clip(1.13-6*linie[0].R,.79,1.08)
   const last=linie.map(t=>t.l).reduce((a,b)=>a+b,0)
   const h=clip((a[2]+.3*y)/max(.4,b.H),0,1)
   const strahl={ax:-sin(az),az:cos(az),dreh,oben,neig,quer,s,lag:linie[0].lag,
     ph:linie[0].phase+s*.63,nr,profil:.63+.37*sqrt(h),frei,
     hz:round(w.dauer*(2.08+.43*s)),flat:round(w.dauer*(3.45+.84*sin(nr*6.831)))}
   let L=0
   for(const t of linie){
     L+=t.l
     t.f=L/last
     t.wedel=strahl
     t.pitch=Math.atan2(t.dy,hypot(t.dx,t.dz))
     t.freq=TAU*(1.55+2.42*t.f+.32*s)
     t.zeta=.55-.15*t.f
   }
 }
}
function schub(u,ph){
 return .68*sin(2*u)+.36*cos(3*u+ph*.28)+.24*sin(5*u+.61*ph)+.135*cos(11*u+ph)+.06*sin(19*u+ph*2)
}
// The direction of the target of each section shall be in the resting room of the shaft.
// Only the difference to parent rotation is stimulated as a torsion spring.
// Thus, the wind strength is not added again for each joint.
function wedelZiel(t,vor,w,u){
 const a=t.wedel,f=t.f
 if(vor.art!==4){
   const boe=w.boeen
   // The entire Wedel follows the longer lasting pressure.
   // Turbulence acts separately on tip of leaf and torsion.
   const lastgang=.68*sin(2*u)+.25*cos(3*u+a.ph*.28)+.12*sin(5*u+.61*a.ph)+.038*cos(9*u+a.ph)
   const v=w.tempo*a.profil*max(.22,1+boe*lastgang)
   const last=v*v*a.frei*w.wedel/sqrt(w.steife)
   a.druck=.15*last/(last+205)+.82*(1-exp(-((last/682)**1.32)))
   a.hub=last/(last+186)*(.16+.84*boe)
   a.beat=boe*.095*sin(3*u+a.ph)
 }
 const ausschlag=a.druck*(.25+.75*(1-(1-f)**2.4))
 const schlag=a.hub*f**1.45
 const knick=a.neig+.36*(.56-f)+a.beat
 const biege=(a.oben?PI-knick-t.pitch:knick-t.pitch)*ausschlag+
   schlag*(.19*sin(u*a.hz+a.ph-4.2*f)+.085*sin(u*a.flat+1.6*a.ph-6.1*f))
 const dreh=-(a.dreh*ausschlag+.11*schlag*sin(u*a.hz+a.s-3.1*f))
 const C=cos(biege*.5),S=sin(biege*.5),c=cos(dreh*.5),s=sin(dreh*.5)
 const x=t.qx=S*(a.ax*c+a.az*s),y=t.qy=s*C,z=t.qz=S*(a.az*c-a.ax*s),q=t.qw=c*C
 const X=vor.qx||0,Y=vor.qy||0,Z=vor.qz||0,Q=vor.qw??1
 const r=Q*x-X*q-Y*z+Z*y,h=Q*y+X*z-Y*q-Z*x,l=Q*z-X*y+Y*x-Z*q
 const norm=sqrt(r*r+h*h+l*l),cosinus=Q*q+X*x+Y*y+Z*z
 const k=norm>1e-10?min(1.18,2*Math.atan2(norm,cosinus))/norm:2
 // A small torsion wave runs along the middle rib.
 const twist=.098*schlag*sin(a.flat*u-5*f+a.ph)/t.l
 t.gx=k*r+twist*t.dx;t.gy=k*h+twist*t.dy;t.gz=k*l+twist*t.dz
}
// Damped torsion springs around the branches already hanging through in the resting state.
// The air resistance acts across the respective axis. The loads of children
// With their lever arms reach to the root. The connection remains firm.
export function windphysik(rig,optionen={}){
 const w=windwerte(optionen),J=rig.joints,n=J.length
 const H=max(...J.map(p=>p[2])),theta=PI*w.richtung/180
 const children=new Uint16Array(n)
 for(let i=1;i<n;i++)children[J[i][0]]++
 const teile=J.map(([p,x,y,z,r,art],i)=>{
   const a=J[p],dx=x-a[1],dy=y-a[2],dz=z-a[3],l=max(.00001,hypot(dx,dy,dz))
   const R=art?(a[4]+r)*.5:0
   const laub=art===5 ? .066*min(1.5,l+.48):art===4?l*(.065+.31*Math.sin(PI*min(1,r/max(.0001,a[4]))*.75))*clip(H/11,.12,1):
     art===2?(children[i] ? .21 : .84)*clip((r/.047)**.46,.46,1.65)*min(1.7,l+.46):0
   const mass=PI*R*R*l*(art>=3?510:650)+.48*laub
   // Bending stiffness EI/L of a round beam, Pa and meter.
   const E=[0,8.4e9,3.6e9,7.2e9,3.8e9,4.4e9][art]*w.steife
   const fein=art===5?1:art===2?clip((.065-R)/.048,0,1)**2:0
   const k=E*PI*.25*R**4/l/(1+fein*w.zweig*.74)
   return {p,art,fein,H,dx,dy,dz,l,mass,laub,k,R,x,y,z,tx:0,ty:0,tz:0,fx:0,fy:0,fz:0,
    inertia:0,phase:x*.33+z*.44+y*.14,lag:(x*cos(theta)+z*sin(theta))/max(2,w.tempo),profile:clip(y/H,0,1)**.42}
 })
 for(let i=1;i<n;i++){
   const h=teile[i]
   for(let j=i;j;j=teile[j].p){
     const u=teile[j],a=J[u.p]
     u.inertia+=h.mass*((h.x-.46*h.dx-a[1])**2+(h.y-.46*h.dy-a[2])**2+(h.z-.46*h.dz-a[3])**2+h.l*h.l/12)
   }
 }
 const dt=1/(w.hz*3),x=new Float64Array(3*n),v=new Float64Array(3*n)
 function damp(t,d){
   const o=t.freq,s=t.zeta*o,f=o*sqrt(1-t.zeta**2),k=exp(-s*d)
   const sn=k*sin(f*d)/f,c=k*cos(f*d)
   return [c+s*sn,sn,-o*o*sn,c-s*sn]
 }
 wedelVorbereiten(teile,J,w,theta)
 for(const t of teile)if(t.art){
   if(t.art!==4)t.freq=clip(sqrt(t.k/max(1e-8,t.inertia)),TAU*.21,TAU*5.2)
   if(t.art!==4)t.zeta=[0,.21,.27,.25,.32,.29][t.art]
   t.cap=([0,.021,.10,.019,1,.078][t.art]+.083*t.fein*min(1.34,w.zweig))*min(1,sqrt(t.l/.27))
   t.coef=damp(t,dt)
 }
 function step(time){
   const speed=w.tempo,omega=TAU/w.dauer,boe=w.boeen
   for(let i=1;i<n;i++){
     const t=teile[i],ph=t.phase,u=omega*(time-t.lag)
     if(t.wedel)wedelZiel(t,teile[t.p],w,omega*(time-t.wedel.lag))
     const pulse=schub(u,ph)
     const speed2=(speed*max(.06,1+boe*pulse)*t.profile)**2
     const fein=t.fein*w.zweig
     const flatter=fein*boe*(.14*sin(round(w.dauer*1.7)*u+ph)+.07*sin(round(w.dauer*2.7)*u-2*ph))
     const angle=theta+boe*(.23*sin(u+ph*.23)+.11*sin(7*u+ph))+flatter
     const X=cos(angle),Z=sin(angle),Y=boe*.19*sin(4*u-.5*ph)+flatter*.82
     const dot=(X*t.dx+Y*t.dy+Z*t.dz)/t.l
     // 1/2 rho v2 C_d A. Crown porosity and alignment reduce the sail surface.
     const q=.5*1.204*speed2,holz=2*t.R*t.l*1.03*sqrt(max(0,1-dot*dot)),laub=t.laub*.58*(1+.68*fein)/(1+.002*speed2)
     t.fx=q*((X-dot*t.dx/t.l)*holz+X*laub)
     t.fy=q*((Y-dot*t.dy/t.l)*holz+Y*laub)
     t.fz=q*((Z-dot*t.dz/t.l)*holz+Z*laub)
     t.tx=-.44*(t.dy*t.fz-t.dz*t.fy)
     t.ty=-.44*(t.dz*t.fx-t.dx*t.fz)
     t.tz=-.44*(t.dx*t.fy-t.dy*t.fx)
   }
   for(let i=n-1;i>0;i--){
     const t=teile[i],a=teile[t.p]
     const tx=t.tx+t.dy*t.fz-t.dz*t.fy,ty=t.ty+t.dz*t.fx-t.dx*t.fz,tz=t.tz+t.dx*t.fy-t.dy*t.fx
     if(t.p){
       a.fx+=t.fx;a.fy+=t.fy;a.fz+=t.fz;a.tx+=tx;a.ty+=ty;a.tz+=tz
     }
     if(!t.art)continue
     const axial=(tx*t.dx+ty*t.dy+tz*t.dz)*.82/(t.l*t.l)
     const X=tx-t.dx*axial,Y=ty-t.dy*axial,Z=tz-t.dz*axial
     const inv=1/sqrt(t.k*t.k+(X*X+Y*Y+Z*Z)/(t.cap*t.cap))
     const [a0,b0,c0,d0]=t.coef
     for(let k=0;k<3;k++){
       const j=3*i+k,goal=t.wedel?(k===0?t.gx:k===1?t.gy:t.gz):(k===0?X:k===1?Y:Z)*inv
       const delta=x[j]-goal,vel=v[j]
       x[j]=goal+a0*delta+b0*vel
       v[j]=c0*delta+d0*vel
     }
   }
   return x
 }
 // For the periodic load (I-M) x0 = x(T) solves the curved
 // Initial state including angular speed. No snap back.
 function periodisch(){
   x.fill(0);v.fill(0)
   for(let i=0;i<w.dauer*w.hz*3;i++)step(i*dt)
   for(let i=1;i<n;i++)if(teile[i].art){
     const [a,b,c,d]=damp(teile[i],w.dauer),det=(1-a)*(1-d)-b*c
     for(let j=3*i;j<3*i+3;j++){
       const px=x[j],pv=v[j]
       x[j]=((1-d)*px+b*pv)/det;v[j]=(c*px+(1-a)*pv)/det
     }
   }
 }
 return {step,x,v,dt,periodisch,w}
}

const QUANT=131000,WINKEL=64000
export function windAufnahme(rig,opts={}){
 const s=windphysik(rig,opts),{w,x}=s,frames=w.dauer*w.hz
 const daten=new Int16Array(frames*x.length)
 // Large wedel angles get another range. Tribes and branches use the finer resolution.
 const weit=rig.joints.some(j=>j[5]===4)
 const skala=weit?Float64Array.from(x,(_,j)=>rig.joints[Math.floor(j/3)][5]===4?20000:WINKEL):null
 s.periodisch()
 const initial=x.slice()
 let k=0
 for(let i=0;i<frames;i++){
   for(let j=0;j<x.length;j++){
     const v=round(x[j]*(skala?skala[j]:WINKEL))
     if(!Number.isFinite(v)||Math.abs(v)>32767)throw Error('Recording outside angular range')
     daten[k++]=v
   }
   for(let r=0;r<3;r++)s.step((3*i+r)*s.dt)
 }
 let naht=0
 for(let j=0;j<x.length;j++)naht=max(naht,Math.abs(initial[j]-x[j]))
 return {v:2,id:rig.id,w,daten,naht,skala}
}
export function abspielen(clip,t,out){
 const {w,daten}=clip,F=w.dauer*w.hz,N=out.length,f=(t%w.dauer+w.dauer)%w.dauer*w.hz,k=Math.floor(f)
 if(N*F!==daten.length)throw Error('Recording does not match the rig')
 const a=k%F*N,b=(k+1)%F*N,h=f-k
 // Periodic cubic interpolation gets the speed at
 // The first file version plays linearly unchanged.
 if(clip.v===1){
   for(let i=0;i<N;i++)out[i]=(daten[a+i]*(1-h)+daten[b+i]*h)/QUANT
 }else{
   const l=(k+F-1)%F*N,r=(k+2)%F*N
   const c0=-.5*h*(1-h)*(1-h),c1=1-2.5*h*h+1.5*h*h*h,c2=.5*h+2*h*h-1.5*h*h*h,c3=-.5*h*h*(1-h)
   for(let i=0;i<N;i++)out[i]=(daten[l+i]*c0+daten[a+i]*c1+daten[b+i]*c2+daten[r+i]*c3)/(clip.skala?clip.skala[i]:WINKEL)
 }
 return out
}
// Rigid rotation of each section around its foot. The pallet is also
// the common interface for live solvers, recording and graphics cards.
export function pose(rig,x,palette=new Float32Array(8*rig.joints.length)){
 const J=rig.joints
 palette[3]=1
 for(let i=1;i<J.length;i++){
   const [parent,px,py,pz]=J[i],p=parent*8,o=i*8
   const X=x[3*i],Y=x[3*i+1],Z=x[3*i+2],ang=sqrt(X*X+Y*Y+Z*Z)
   const sc=ang>1e-10?sin(ang*.5)/ang:.5,u=X*sc,v=Y*sc,w=Z*sc,r=cos(ang*.5)
   const a=palette[p],b=palette[p+1],c=palette[p+2],d=palette[p+3]
   const A=palette[o]=d*u+a*r+b*w-c*v,B=palette[o+1]=d*v-a*w+b*r+c*u
   const C=palette[o+2]=d*w+a*v-b*u+c*r,D=palette[o+3]=d*r-a*u-b*v-c*w
   const dx=px-J[parent][1],dy=py-J[parent][2],dz=pz-J[parent][3]
   const tx=2*(B*dz-C*dy),ty=2*(C*dx-A*dz),tz=2*(A*dy-B*dx)
   palette[o+4]=palette[p+4]+dx+D*tx+B*tz-C*ty
   palette[o+5]=palette[p+5]+dy+D*ty+C*tx-A*tz
   palette[o+6]=palette[p+6]+dz+D*tz+A*ty-B*tx
 }
 return palette
}
export function verpackeWind(rig,clip){
 if(!clip||clip.id!==rig.id)throw Error('Wind recording and rig do not match')
 const bytes=new Uint8Array(clip.daten.buffer,clip.daten.byteOffset,clip.daten.byteLength)
 let s=''
 for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
 return {format:'RioVerde.Wind/'+clip.v,rig,parameter:clip.w,codec:clip.v===1?'i16le/131000':clip.skala?'i16le/64000+20000':'i16le/64000',daten:btoa(s)}
}
export function leseWind(rig,file){
 const weit=file?.format==='RioVerde.Wind/2'&&file.codec==='i16le/64000+20000'
 const bekannt=weit||(file?.format==='RioVerde.Wind/1'&&file.codec==='i16le/131000')||(file?.format==='RioVerde.Wind/2'&&file.codec==='i16le/64000')
 if(!bekannt||file.rig?.id!==rig.id)throw Error('This wind recording belongs to another rig')
 const skala=weit?Float64Array.from({length:rig.joints.length*3},(_,j)=>rig.joints[Math.floor(j/3)][5]===4?20000:WINKEL):null
 const w=windwerte({blatt:0,...file.parameter}),n=w.hz*w.dauer*rig.joints.length*3
 if(typeof file.daten!=='string'||file.daten.length!==4*Math.ceil(2*n/3))throw Error('Invalid wind recording length')
 const b=atob(file.daten)
 if(b.length!==n*2)throw Error('Corrupt wind recording')
 return {v:file.format==='RioVerde.Wind/2'?2:1,w,skala,id:rig.id,daten:new Int16Array(Uint8Array.from(b,c=>c.charCodeAt(0)).buffer)}
}

