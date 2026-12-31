// Nestled open leaves and closed stem cross-sections.
// Each building block first reports its smallest contiguous form.
// We then distribute the free triangles over curvature and view area.
import {Raster} from './grid.mjs'
import {skaliere} from './scale.mjs'
import {zufall} from './shapes.mjs'
const {abs,min,max,cos,sin,PI,floor,hypot,sqrt,round,pow}=Math
export const tau=2*PI,up=[0,1,0],mischen=(a,b,t)=>a+(b-a)*t,kl=t=>max(0,min(1,t)),s=t=>kl(t)**2*(3-2*kl(t))
export const farbe=(a,b,t)=>a.map((v,i)=>mischen(v,b[i],kl(t)))
export const sk=(a,u)=>[a[0]*u,a[1]*u,a[2]*u]
export const plus=(a,b,u=1)=>[a[0]+b[0]*u,a[1]+b[1]*u,a[2]+b[2]*u]
export const sum=(a,b,t)=>plus(sk(a,1-t),b,t)
export const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export const norm=a=>sk(a,1/(hypot(...a)||1))
export const kreuz=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
export const ebene=(w,h=0)=>[cos(w)*cos(h),sin(h),sin(w)*cos(h)]
export const strom=k=>{const r=zufall(k|0);return (a=0,b=1)=>a+r()*(b-a)}
export const tangente=(fn,t,h=.002)=>norm(plus(fn(min(1,t+h)),fn(max(0,t-h)),-1))
// Long arc sections. Without interpolation of the direction of view
// A steep hanging leaf may also pass through the vertical.
export function bogen(P,richtung,L,g=96){
 const punkte=[P]
 for(let j=0;j<g;j++)punkte.push(plus(punkte[j],richtung((j+.5)/g),L/g))
 return t=>{const a=kl(t)*g,j=min(g-1,floor(a));return sum(punkte[j],punkte[j+1],a-j)}
}
// In the workshop there are three 1:1 fields in the left half of the Atlas.
// Number 3 shall be used only for specially drawn berries or ornamental flowers.
export const atlas=(i,x,y)=>[(.5*(i%2)+.005+.49*x)*.5,1-(.5*floor(i/2)+.495-.49*y)]
const kosten=(q,[y,x])=>(2*y-(q.vorne?1:0)-(q.hinten?1:0))*x
const fuelle=(jobs,limit,anfang,l)=>{
 let platz=limit
 for(const q of jobs){
  const n=anfang?0:q.auswahl
  q.auswahl=n
  platz-=kosten(q,q.stufen[n])
 }
 if(platz<0)throw Error('The base shape requires '+(-platz)+' weitere Dreiecke in Netz '+(l+1))
 // The ratio counts per component. A long, stretched leaf surface
 // can also meet their outline well with a few columns, a rolled
 // or folded leaf needs several of them.
 const auf=[]
 for(const q of jobs)for(let k=q.auswahl+1;k<q.stufen.length;k++){
  const neu=kosten(q,q.stufen[k]),alt=kosten(q,q.stufen[k-1]),preis=neu-alt
  const w=q.wert/(neu*.47+alt*.53+.9)
  auf.push({q,k,preis,w})
 }
 auf.sort((a,b)=>b.w-a.w)
 for(const {q,k,preis} of auf)if(q.auswahl===k-1&&preis<=platz){
  platz-=preis;q.auswahl=k
 }
 for(const q of jobs)q.st[l]=q.stufen[q.auswahl]
 return platz
}
export class Flaechen {
 constructor(p,B){
  this.p=p;this.B=B;this.jobs=[];this.staemme=[];this.punkte=[]
  this.quellen=Object.fromEntries(['stamm','wurzeln','knubbel','aeste','blaetter','lianen','bewuchs'].map(k=>[k,strom(p[k].saat)]))
 }
 feld(art,material,stufen,wert,fn,extras={}){
  const q={art,material,stufen,wert,fn,st:[],...extras}
  for(let i=1;i<stufen.length;i++)if(stufen[i-1].some((x,j)=>x>stufen[i][j]))throw Error('Non-nested grid '+art)
  this.jobs.push(q);return q
 }
 // The longitudinal direction remains continuous for shading.
 // Cross section and shoulder may change their profile with height.
 rohr(art,m,stufen,wert,achse,dicke,ton,opt={}){
  const {seite,neigung=0,phase=0,rippen,wind=0,artnr,patina,koordinate}=opt
  const bezug=seite??(abs(tangente(achse,.5)[0])<.77?[1,0,0]:[0,0,1])
  const cache=new Map()
  const quer=t=>{
   if(cache.has(t))return cache.get(t)
   const d=tangente(achse,t)
   let a=norm(kreuz(d,bezug))
   if(hypot(...a)<.99)a=norm(kreuz(d,up))
   const b=kreuz(d,a),mitte=achse(t),r=dicke(t)
   const z=.001,lo=max(0,t-z),hi=min(1,t+z),dr=(dicke(hi)-dicke(lo))/max(.0001,dist(achse(hi),achse(lo)))
   const q={mitte,d,a,b,r,dr};cache.set(t,q);return q
  }
  const punkt=(t,x)=>{
   const {mitte,d,a,b,r,dr}=quer(t),w=phase+tau*x+t*neigung
   const u=plus(sk(a,cos(w)),b,sin(w)),h=r*(rippen?rippen(t,w):1)
   const p=plus(mitte,u,h)
   const n=t===1&&opt.hinten?d:t===0&&opt.vorne?sk(d,-1):norm(plus(u,d,-dr))
   const c=typeof ton==='function'?ton(t,w,p):ton
   const f=m==='bole'?p[1]-.2*hypot(p[0],p[2]):typeof wind==='function'?wind(t,x):wind*t*t
   return {p,n,c,f,k:typeof patina==='function'?patina(t,w):patina??0,uv:koordinate?koordinate(t,x):[x,t]}
  }
  return this.feld(art,m,stufen,wert,punkt,{...opt,achse,dicke,artnr:artnr??(m==='bole'?128:3)})
 }
 blatt(art,stufen,wert,lage,ton,opt={}){
  const {feld=0,wind=.75,koordinate,normal}=opt
  const punkt=(t,x)=>{
   const p=lage(t,x),h=.00041
   // At the top, all transverse lines fall into a single point.
   // The cross product there is not numerically determined.
   // neighboring tangent carries the tip in all nets.
   const pol=(t===0&&opt.vorne||t===1&&opt.hinten)
   const v=pol?(t===0?.003:.997):t,u=pol?.5:x
   const n=normal?normal(t,x):norm(kreuz(plus(lage(v,min(1,u+h)),lage(v,max(0,u-h)),-1),plus(lage(min(1,v+h),u),lage(max(0,v-h),u),-1)))
   const c=typeof ton==='function'?ton(t,x,p):ton
   const uv=koordinate?koordinate(t,x):atlas(feld,x,t)
   const f=typeof wind==='function'?wind(t,x):wind*t
   return {p,n:hypot(...n)>.999?n:up,c,f,uv}
  }
  return this.feld(art,opt.material??'spray',stufen,wert,punkt,{...opt,lage,artnr:opt.artnr??0})
 }
 baue(){
  const raster={},L=this.B.budget.L
  const u=n=>this.jobs.reduce((z,q)=>z+kosten(q,q.stufen[0]),0)-n
  // Jewelry is part of the whole plant or not at all
  // no single drive falls away only at a step limit.
  if(u(L[4]-2)>0){
   const zusatz=[...new Set(this.jobs.map(q=>q.optional).filter(Boolean))]
   zusatz.sort((a,b)=>a.wert-b.wert)
   for(const g of zusatz){
    this.jobs=this.jobs.filter(q=>q.optional!==g)
    if(u(L[4]-2)<=0)break
   }
  }
  this.frei=[]
  for(let l=4;l>=0;l--)this.frei[l]=fuelle(this.jobs,L[l]-(l===4?2:0),l===4,l)
  for(const q of this.jobs){
   const r=raster[q.material]??=new Raster()
   q.erster=r.felder.map(f=>f.a.length/29)
   q.nummer=r.felder.map(f=>f.i.length)
   // In the case of a branch or root discharge, the ring remains by its
   // Branching in each resolution a whole, common line.
   const fn=q.ring==null?q.fn:(t,x,l,j)=>{
    const y=q.st[l][0],k=max(1,min(y-1,round(q.ring*y)))
    if(y<2)throw Error('An anchored base requires at least two segments')
    return q.fn(j<=k?q.ring*(j/k):mischen(q.ring,1,(j-k)/(y-k)),x)
   }
   r.flaeche(q.st,fn,{art:q.artnr,fix:q.ring,vorne:q.vorne,hinten:q.hinten,umgekehrt:q.umgekehrt})
   q.letzter=r.felder.map(f=>f.a.length/29)
   q.ende=r.felder.map(f=>f.i.length)
  }
  const netze=[]
  for(const m of ['bole','bark','spray','lamina'])raster[m]?.eintragen(netze,m)
  skaliere(netze,this.B.massstab)
  this.B.buescheln=this.jobs.filter(q=>q.material==='spray').length
  return netze
 }
}



// The same 112 × 128 × 112 sampling points as for the fused wood.
// The analytical normal is also available between two ringbenes.
// On narrow stems tight weights avoid the transfer of a
// Direction to the back. Outside applies your own net normals.
export function formbild(f){
 const n=112,m=128,z=n*m*n,N=new Uint8Array(z*4),d=new Float32Array(z).fill(5.1)
 new Uint32Array(N.buffer).fill(0xc87f7f7f)
 const st=max(1,f.p.stamm.hoehe)
 const reihen=Array.from({length:m},(_,j)=>{
  const y=-.30+(j+.5)*6.9/m
  return {y,schritt:n/(3+5.3*Math.exp(-max(0,y)/.75))}
 })
 for(const q of f.jobs)if(q.material==='bole'){
  const hoehe=Array.from({length:21},(_,j)=>q.achse(j/20))
  const L=hoehe.reduce((u,p,i)=>i?u+dist(p,hoehe[i-1]):u,0)
  const zeilen=min(820,max(16,Math.ceil(L/.024)))
  const kanten=min(168,max(11,Math.ceil(q.dicke(.31)*tau/.026)))
  for(let j=0;j<=zeilen;j++){
   const t=j/zeilen
   if(q.achse(t)[1]/st>6.98)continue
   const ra=q.dicke(t)
   for(let i=0;i<kanten;i++){
    const {p:[x,yy,b],n:a}=q.fn(t,i/kanten)
    const y=yy/st,g=(y+.30)*(m/6.9)-.5,j0=round(g)
    const licht=round(255*kl(.803+.076*a[1]-.105*(1-s(yy/.87))))
    for(let k=max(0,j0-2);k<=min(m-1,j0+2);k++){
     const {schritt}=reihen[k],x0=x*schritt+n*.5-.5,b0=b*schritt+n*.5-.5
     const u=round(x0),v=round(b0),r2=(k-g)**2
     for(let l=max(0,u-2);l<=min(n-1,u+2);l++)for(let h=max(0,v-2);h<=min(n-1,v+2);h++){
      const e=r2+(l-x0)**2+(h-b0)**2,index=(h*m+k)*n+l
      if(e>=d[index])continue
      d[index]=e
      const w=4*index,qual=s(ra*schritt*.64)
      for(let j=0;j<3;j++)N[w+j]=round(127+127*qual*a[j])
      N[w+3]=licht
     }
    }
   }
  }
 }
 return N.buffer
}
// Creates the same packed networks for workshop, export and testing.
export function ausfuehren(g){
 const f=g.B.flaechen,netze=f.baue(),form=formbild(f)
 const n=art=>f.jobs.filter(q=>q.art===art).length
 const zahl={schaefte:n('Schaft'),wedel:n('Blattstiel'),fruechte:n('Fruchtstiel'),lianen:f.jobs.filter(q=>q.hangend).length,bueschel:g.B.buescheln,aeste:g.F.S.filter(q=>q.ast).length}
 if(f.p.stamm.trieb==='staude'){zahl.spreiten=n('Spreite')+n('Schwimmblatt')+n('Moostriebe')+n('Thallus');zahl.felder=f.jobs.length}
 return {netze,form,zahl,saat:g.saatstand??{}}
}

