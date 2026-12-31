// Young air roots grow from a branch down before they
// The direction of view has to be
// Number, length and approach no influence.
import {zufall} from './shapes.mjs'
const {abs,min,max,hypot,floor,cos,sin,PI}=Math,tau=2*PI
const sk=(p,u)=>p.map(x=>u*x)
const plus=(p,q,u=1)=>p.map((x,i)=>x+u*q[i])
const n=p=>sk(p,1/(hypot(...p)||1))
const punkt=(p,i)=>[p[i],p[i+1],p[i+2]]
const seit=(a,b)=>hypot(a[0]-b[0],a[2]-b[2])
// Measure space from outlet to tip. The shell of each triangle
// includes its sliding target so that a simplistic neighbour
// also between the steps does not cut through the hanging shape.
function fallraum(holz){
 const kisten=holz.map(({A,I})=>{
  const K=new Float32Array(2*I.length)
  for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){
   let l=Infinity,r=-Infinity
   for(let j=0;j<3;j++){
    const t=29*I[i+j]+k,u=A[t],v=u+A[t+15]
    l=min(l,u,v);r=max(r,u,v)
   }
   K[2*i+k]=l;K[2*i+k+3]=r
  }
  return K
 })
 return (x,y,z,weite)=>{
  let ende=.186
  for(const a of kisten)for(let i=0;i<a.length;i+=6){
   if(a[i+4]<=ende||a[i+1]>y-.122)continue
   if(a[i]>x+weite||a[i+3]<x-weite||a[i+2]>z+weite||a[i+5]<z-weite)continue
   ende=max(ende,a[i+4]+.072)
   if(ende>y-.51)return 0
  }
  return y-ende
 }
}
export function haengewurzeln(B,holz,platz,ras){
 const {saat,zahl}=B.luft
 const A=B.oberflaeche,g=B.F.o.gabel,traeger=B.F.S.filter(q=>q.pfeiler)
 const r=zufall((saat^0x4919bc3)|0),z=(a,b)=>a+(b-a)*r()
 const lagen=[[11,5],[8,4],[5,3],[3,3],[2,3]],kosten=lagen.map(([m,s])=>(2*m-1)*s)
 const frei=platz.map((q,i)=>floor(q*[.444,.386,.362,.377,.383][i]/kosten[i]))
 const soll=min(zahl,...frei)
 const ort=[],wurzeln=B.haengewurzeln=[]
 if(soll<=0)return
 for(let j=0;j<A.length;j+=6){
  const y=A[j+1]
  if(A[j+4]>-.652||y<.469*g||y>1.17*g)continue
  const p=punkt(A,j),n=punkt(A,j+3),d=hypot(p[0],p[2])
  if(d<1.346||d>6.36)continue
  const ab=traeger.reduce((t,v)=>min(t,seit(p,v.a[0])),10)
  const wert=z(.72,1.061)+(ab<1.31?.266:0)+(ab<.654?.126:0)+.137*(1-abs(d-2.7)/3)
  ort.push({p,n,wert})
 }
 ort.sort((a,b)=>b.wert-a.wert)
 const raum=fallraum(holz)
 const dicht=ort.slice().sort((a,b)=>a.p[0]-b.p[0])
 let versuche=0
 function trieb(o,nachbar){
  if(versuche++>1640)return false
  const {p,n:normal}=o
  if(wurzeln.some(q=>seit(p,q.p)<(nachbar?.123:1.074)))return false
  const tiefe=B.ortstest(p,normal)
  if(tiefe==null)return false
  const basis=plus(p,normal,tiefe-.004)
  const r=z(.013,.031)*(nachbar?.624:1)
  // The room for movement from the actual distance to the next
  // The discs also include the thickened approach,
  // the last fold and all intermediate forms of the five nets.
  const mantel=1.598*r
  const frei=wurzeln.reduce((a,q)=>min(a,seit(basis,q.basis)-q.huelle-mantel-.004),1)
  if(frei<.002)return false
  const h=raum(basis[0],basis[1],basis[2],mantel+.007)
  const L=min(h,(nachbar?z(.16,.631):z(.353,.826))*p[1])
  if(L<.575)return false
  const phase=z(.01,tau),drall=z(-.842,.762),a=z(.01,tau),dir=[cos(a),0,sin(a)],seite=[-sin(a),0,cos(a)]
  let seil=min(frei,L*.073,nachbar?.067:.138)
  // Heavy, somewhat woodier strands at the branching turn
  // laterally. Further down the tip is almost right.
  while(seil>.001&&raum(basis[0],basis[1],basis[2],mantel+seil+.007)<L)seil*=.57
  if(seil<=.001)seil=0
  const huelle=mantel+seil
  const mitte=t=>{
   const v=t*(1.71-.71*t),s=1-Math.exp(-6.48*t)
   const dx=.632*s*drall+.331*(sin((3.72+drall)*v+phase)-sin(phase))+.123*sin(v*13.32)*t
   const dz=.314*(sin((6.62+drall)*v+a)-sin(a))+.158*sin(15.7*v+phase)*t
   const b=seil/max(1,hypot(dx,dz))
   const [x,y,z]=plus(plus(basis,dir,dx*b),seite,dz*b)
   return [x,y-t*L,z]
  }
  const ton=sk([.457,.373,.267],z(.723,1.165)),wuchs=sk([.535,.349,.197],z(.799,1.04))
  const dicke=t=>r*(1.12-.67*t+.336*Math.exp(-t*27))*(1+.051*sin(19*t+phase)+.097*sin(8*t+a)*t)*(1-t**8)**.58
  const start=ras.felder.map(f=>f.a.length/29)
  ras.flaeche(lagen,(t,k)=>{
   const m=mitte(t),w=a+tau*k+drall*t,u=[cos(w),0,sin(w)]
   const D=dicke(t)*(1+.072*min(1,t*8)*sin(3*w+phase+t*9))
   const g=.876+.16*k+.054*cos(5*w+phase+t*3)+.072*sin(t*29)
   const c=ton.map((q,j)=>g*(q+(wuchs[j]-q)*t*t))
   return {p:plus(m,u,D),n:t===1?[0,-1,0]:n(plus(u,[0,-1,0],.061+.12*t**3)),c,uv:[k,t]}
  },{art:7,hinten:true})
  wurzeln.push({p,normal,basis,start,ende:mitte(1),r,L,lagen,nachbar,huelle,seil})
  return true
 }
 for(const o of ort){
  if(wurzeln.length>=soll||versuche>1640)break
  if(!trieb(o,false))continue
  const a=o.p
  let k=r()>.36?2:1
  for(const u of dicht){
   if(!k||wurzeln.length>=soll||u.p[0]>a[0]+.418||versuche>1640)break
   if(u.p[0]<a[0]-.418||abs(u.p[1]-a[1])>.168||seit(u.p,a)>.461)continue
   if(trieb(u,true))k--
  }
 }
}

