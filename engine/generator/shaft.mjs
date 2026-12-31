// Gets the lateral extension of the trunk to under a fork.
// The target values come exclusively from the respective near geometry.
// All duplicates on UV seams move around the same small amount.
const {cos,sin,PI,min,max,hypot,abs,round,ceil}=Math
const n=64,richt=Array.from({length:n},(_,i)=>[cos(2*PI*i/n),sin(2*PI*i/n)])
const marke=(x,y,z)=>[round(1e5*x),round(1e5*y),round(1e5*z)].join('/')
// After packing, the target stands as a difference between two float32 values
// in the net. Close to a grid limit, the addition on the other
// Landing page. Find here always back to the original corner.
function folgeecke(T,x,y,z){
 const p=T.get(marke(x,y,z))
 if(p)return p
 const a=round(1e5*x),b=round(1e5*y),c=round(1e5*z)
 let e=null,best=.0000028**2
 for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(let k=c-1;k<=c+1;k++){
  const t=T.get(i+'/'+j+'/'+k)
  if(!t)continue
  const d=(t.x-x)**2+(t.y-y)**2+(t.z-z)**2
  if(d<best){best=d;e=t}
 }
 return e
}
function achsenpunkte(F){
 // Interpolated guidelines of the freestanding supports.
 const pf=F.S.filter(s=>s.pfeiler).map(s=>s.a)
 if(!pf.length)return null
 const mitte=(a,y)=>{
  const t=min(1,max(0,(a[0][1]-y)/(a[0][1]-a.at(-1)[1])))*(a.length-1)
  const i=min(a.length-2,Math.floor(t)),p=a[i],q=a[i+1],f=t-i
  return [y,...[0,2,3].map(j=>p[j]+f*(q[j]-p[j]))]
 }
 const boden=pf.map(a=>({a,mitte:y=>mitte(a,y)}))
 return boden
}
function gitter({A,I,n},F,y0,y1,zahl,extra){
 const {pf,arm}=extra||{}
 const mitte=arm?arm.mitte:y=>F.mitte(y)
 const zustaendig=(x,y,z)=>{
  if(!pf)return true
  const [,a,b,r]=mitte(y)
  const d=hypot(a-x,b-z)-r
  if(arm)return d<.185
  for(const u of pf){
   const [,c,e,t]=u.mitte(y)
   if(hypot(c-x,e-z)-t<d)return false
  }
  return true
 }
 const schritt=A.length/n,K=[],T=new Map()
 const weg=(y1-y0)/(zahl-1)
 const felder=Array.from({length:zahl},(_,m)=>{
  const y=y0+m*weg,[,x,z,r]=mitte(y)
  return {x,z,y,r,kanten:[]}
 })
 for(let i=0;i<A.length;i+=schritt){
  const x=A[i],y=A[i+1],z=A[i+2]
  const k=marke(x,y,z)
  let p=T.get(k)
  if(!p){
   const [,a,b,r]=mitte(y)
   const f=min(1,max(0,(y-y0+.31)/.36),max(0,(y1+.68-y)/.56))
   p={x,y,z,dx:0,dz:0,kontur:f*.087*min(1,r/.399),treffer:0,g:[],sx:0,sz:0}
   if(arm)p.kontur=f*min(.064,r*.453)
   if(hypot(a-x,b-z)>r*2.9+.3||!zustaendig(x,y,z))p.kontur=0
   T.set(k,p)
  }
  p.g.push(i);K.push(p)
 }
 for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){
  const a=K[I[i+k]],b=K[I[i+(k+1)%3]]
  if(b.y<=a.y||a.y>y1||b.y<y0)continue
  const stop=min(zahl,ceil((b.y-y0)/weg))
  for(let j=max(0,ceil((a.y-y0)/weg));j<stop;j++){
   const h=felder[j],v=(h.y-a.y)/(b.y-a.y),u=1-v
   if(pf&&!zustaendig(u*a.x+v*b.x,h.y,u*a.z+v*b.z))continue
   h.kanten.push({a,b,u,v,x:0,z:0})
  }
 }
 return {felder,T}
}
function kontur(h){
 const v=h.kanten
 if(!v.length)return []
 const werte=[]
 for(const k of v){
  k.x=k.u*(k.a.x+k.a.dx)+k.v*(k.b.x+k.b.dx)-h.x
  k.z=k.u*(k.a.z+k.a.dz)+k.v*(k.b.z+k.b.dz)-h.z
 }
 for(const [x,z] of richt){
  let r=-1e9,K
  for(const k of v){
   const d=k.x*x+k.z*z
   if(d>r){r=d;K=k}
  }
  werte.push({x,z,r,K})
 }
 return werte
}
function optimiere({felder,T},soll){
 const sammeln=(p,t,x,z,r)=>{
  if(t<.001||!p.kontur)return
  const k=t*(.07+abs(r)*19)
  p.sx+=k*r*x;p.sz+=k*r*z;p.treffer+=k
 }
 for(let it=0;it<10;it++){
  for(let i=0;i<felder.length;i++){
   const f=felder[i],c=kontur(f)
   if(!soll[i]?.length)continue
   for(let j=0;j<c.length;j++){
    const {x,z,r,K:{a,b,u,v}}=c[j],s=soll[i][j].r
    if(s<f.r*.48||s>f.r*2.55||r<f.r*.33)continue
    const d=max(-.066,min(.066,s-r))
    sammeln(a,u,x,z,d);sammeln(b,v,x,z,d)
   }
  }
  for(const p of T.values())if(p.treffer>0){
   const f=.84/(p.treffer+.44)
   p.dx=.975*p.dx+p.sx*f;p.dz=.975*p.dz+p.sz*f
   const k=min(1,p.kontur/(hypot(p.dx,p.dz)||1))
   p.dx*=k;p.dz*=k;p.treffer=p.sx=p.sz=0
  }
 }
}
export function halteSchaft(F,holz){
 const oben=F.o.gabel-min(2.26,.263*F.o.gabel),unten=min(1.59,oben*.36)
 if(!(oben>unten))return
 const pf=achsenpunkte(F)
 angleichen(F,holz,unten,oben,pf)
 if(pf)for(const arm of pf)angleichen(F,holz,.37,arm.a[0][1]-.31,pf,arm)
}
function angleichen(F,holz,unten,oben,pf,arm){
 if(oben<=unten)return
 const ring=t=>gitter(t,F,unten,oben,104,{pf,arm})
 const soll=ring(holz[0]).felder.map(k=>kontur(k).map(q=>({r:q.r})))
 // From the outside to the inside. The target point of a step is always exactly the
 // saved point of the next, even if the same corner occurs multiple times.
 for(let l=4;l>=1;l--){
  const H=holz[l],a=ring(H)
  optimiere(a,soll)
  const ziel=holz[l-1],Z=ziel.A
  for(let i=0;i<Z.length;i+=Z.length/ziel.n){
   const q=folgeecke(a.T,Z[i]+Z[i+15],Z[i+1]+Z[i+16],Z[i+2]+Z[i+17])
   if(!q||!q.dx&&!q.dz)continue
   Z[i+15]=Math.fround(q.x+q.dx)-Z[i];Z[i+17]=Math.fround(q.z+q.dz)-Z[i+2]
  }
  const A=H.A
  for(const p of a.T.values())if(p.dx||p.dz)for(const i of p.g){
   const x=A[i]+A[i+15],z=A[i+2]+A[i+17]
   A[i]=p.x+p.dx;A[i+2]=p.z+p.dz
   A[i+15]=l===4?0:x-A[i];A[i+17]=l===4?0:z-A[i+2]
   A[i+11]=A[i+1]-.2*hypot(A[i],A[i+2])
   if(l===4)A[i+22]=A[i+11]
  }
  for(let i=0;i<Z.length;i+=Z.length/ziel.n)Z[i+22]=Z[i+1]+Z[i+16]-.2*hypot(Z[i]+Z[i+15],Z[i+2]+Z[i+17])
 }
}
