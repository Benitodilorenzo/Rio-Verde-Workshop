// Support and air roots are separate pillars. A common outline
// it would double when mixing the long-distance images.
// projected edges describe a piece by piece linear return path to
// same column in the two shots. The net of the last wooden stage
// provides the cross-sections, the construction plan only the assignment to the guideline.
// The graphics memory does not need another image or new triangles.
import {Vector4} from 'three/webgpu'
import {uniform,uniformArray} from 'three/tsl'
import {geruest} from '../generator/blueprint.mjs'
const {cos,sin,PI,min,max,hypot,floor,ceil,abs}=Math
const K=7,N=32
const kl=t=>max(0,min(1,t))
function rang(a){
 const c=cos(a),s=sin(a)
 return {c,s}
}
function linie(l,y){
 const t=kl((l[0][1]-y)/(l[0][1]-l.at(-1)[1]))*(l.length-1)
 const i=min(floor(t),l.length-2)
 return l[i].slice(0,4).map((v,j)=>v+(l[i+1][j]-v)*(t-i))
}
// The support may only disappear from a source view at the locations,
// in which it does not cover another piece of wood at the same time.
// Check projections from the last geometry level.
// Support remains the largest free interval after removing branches and trunks.
const MASKEN=96
function dreiecksmaske(holz,L,X,Y,Z,w,u,oben,D,auge,M,anzahl,delta){
 const P=holz.attributes.position,I=holz.index.array
 const x=Float64Array.from({length:P.count},(_,i)=>P.getX(i)-X)
 const y=Float64Array.from({length:P.count},(_,i)=>P.getY(i)-Y)
 const z=Float64Array.from({length:P.count},(_,i)=>P.getZ(i)-Z)
 const ordnung=new Uint8Array(I.length/3)
 for(let i=0;i<I.length;i+=3){
  const a=I[i],b=I[i+1],c=I[i+2]
  const m=(W)=>(W[a]+W[b]+W[c])/3,h=m(y),mx=m(x),mz=m(z)
  if(h>oben)continue
  let k=0,wert=Infinity
  for(let j=0;j<L.length;j++){
   if(h>L[j][0][1]-.061*M)continue
   const [cx,,cz,d]=linie(L[j],h)
   // Around the carrying axis are often significantly thinner,
   // grown root. They claim the same in the wood net
   // Band. Before moving, her old projection must also be lifted.
   const nah=hypot(cx-mx,cz-mz)-d
   const raum=.236*M+.43*max(0,.82*M-h)
   if(nah<wert&&nah<raum){k=j+1;wert=nah}
  }
  ordnung[i/3]=k
 }
 const reihen=(oben-u)/(MASKEN-1)
 return Array.from({length:anzahl},(_,j)=>{
  const {s,c}=rang(delta*j),pu=new Float64Array(x.length),pv=new Float64Array(x.length)
  for(let i=0;i<x.length;i++){
   const k=D/(D-x[i]*c-z[i]*s)
   pu[i]=.5+(x[i]*s-z[i]*c)*k/(2*w)
   pv[i]=(auge+(y[i]-auge)*k-u)/reihen
  }
  const zeilen=Array.from({length:MASKEN},()=>Array.from({length:L.length+1},()=>[]))
  for(let i=0;i<I.length;i+=3){
   const a=I[i],b=I[i+1],c=I[i+2],rolle=ordnung[i/3]
   const von=max(0,ceil(min(pv[a],pv[b],pv[c]))),bis=min(MASKEN-1,floor(max(pv[a],pv[b],pv[c])))
   for(let h=von;h<=bis;h++){
    let l=Infinity,r=-Infinity
    for(let k=0;k<3;k++){
     const v=I[i+k],t=I[i+(k+1)%3]
     if(pv[v]===pv[t])continue
     const f=(h-pv[v])/(pv[t]-pv[v])
     if(f<0||f>1)continue
     const q=pu[v]+f*(pu[t]-pu[v]);l=min(l,q);r=max(r,q)
    }
    if(l<r)zeilen[h][rolle].push([l,r])
   }
  }
  return zeilen.map(row=>row.slice(1).map(teile=>{
   if(!teile.length)return [-1,-1]
   let l=1,r=0
   for(const [a,b]of teile){l=min(l,a);r=max(r,b)}
   let rest=[[l-.0034,r+.0034]]
   for(const [a,b]of row[0]){
    const f=[]
    for(const [x,y]of rest){
     if(a>y||b<x)f.push([x,y])
     else{if(a>x)f.push([x,a]);if(b<y)f.push([b,y])}
    }
    rest=f
   }
   rest.sort(([a,b],[x,y])=>y-x-b+a)
   const frei=rest[0]
   if(!frei||frei[1]-frei[0]<.004)return [-1,-1]
   return frei
  }))
 })
}
function profil(holz,plan,X,Y,Z,w,u,o,D,auge,anzahl=8){
 const delta=2*PI/anzahl
 if(plan.stamm.haltung!=='stabil'&&!plan.wurzeln.stuetzen)return
 const M=plan.stamm.massstab??1,{F}=geruest(plan)
 const L=F.S.filter(s=>s.pfeiler).map(s=>s.a.map(p=>p.slice(0,4).map(v=>v*M)))
 // Crown width and trunk position are independent of each other.
 // above the first deep-seated branches belongs to the middle of the board
 // The assignment only expires in the highest fork.
 const ansatz=F.o.gabel*M+.199*M
 const oben=max(ansatz+.31*M,...L.map(t=>t[0][1]))+.201*M
 const schritt=(oben-u)/(N-1)
 const zeilen=Array.from({length:N},(_,i)=>{
  const y=u+i*schritt,[,x,z,d]=F.mitte(y/M).map(v=>v*M)
  return [[x,y,z,d],...L.map(l=>linie(l,y))].map(([x,,z,r])=>({x,y,z,r,p:[]}))
 })
 const pos=holz.attributes.position,indices=holz.index.array
 for(let i=0;i<indices.length;i+=3)for(let k=0;k<3;k++){
  const a=indices[i+k],b=indices[i+(k+1)%3]
  const y=pos.getY(a)-Y,dy=pos.getY(b)-Y-y
  if(dy<=1e-8||y>oben||y+dy<u)continue
  const stop=min(N,ceil((y+dy-u)/schritt))
  for(let j=max(0,ceil((y-u)/schritt));j<stop;j++){
   const Q=zeilen[j],t=(Q[0].y-y)/dy
   const x=(1-t)*pos.getX(a)+t*pos.getX(b)-X,z=(1-t)*pos.getZ(a)+t*pos.getZ(b)-Z
   let index=0,d=1e6
   for(let h=0;h<Q.length;h++){
    const q=Q[h],l=hypot(q.x-x,q.z-z)-q.r
    if(l<d){index=h;d=l}
   }
   const schaft=Q[0],spiel=max(.116*M,schaft.r*.48,2.1*M-schaft.y*.72)
   if(d<(index===0?spiel:max(.298*M,1.264*M-Q[0].y)))Q[index].p.push(x,z)
  }
 }
 const abbild=(q,{c,s},d)=>{
  const tiefe=q.x*c+q.z*s,f=d/(d-tiefe),p=q.p
  let l=Infinity,r=-Infinity
  for(let i=0;i<p.length;i+=2){
   const b=(p[i]*s-p[i+1]*c)*d/(d-p[i]*c-p[i+1]*s)
   l=min(l,b);r=max(r,b)
  }
  if(l>r){const b=(q.x*s-q.z*c)*f;l=b-q.r*f;r=b+q.r*f}
  return {x:.5+(r+l)/(4*w),b:max(.0014,(r-l)/(4*w)),f}
 }
 const atlasspur=Array.from({length:anzahl},(_,j)=>{
  const a=rang(delta*j)
  return zeilen.map(row=>row.map(t=>abbild(t,a,D)))
 })
 const masken=L.length?dreiecksmaske(holz,L,X,Y,Z,w,u,oben,D,auge,M,anzahl,delta):Array.from({length:anzahl},()=>Array.from({length:MASKEN},()=>[]))
 return {anzahl,delta,zeilen,atlasspur,abbild,u,o,oben,auge,schritt,masken,M,enden:[ansatz,...L.map(t=>t[0][1])]}
}
export function saeulen(){
 const zeilen=Array.from({length:N*2*K},()=>new Vector4(-2,.001,0,0))
 const frei=Array.from({length:MASKEN*(K-1)},()=>new Vector4(-1,-1,-1,-1))
 const aeste=Array.from({length:K},()=>new Vector4(0,0,0,0))
 const grenzen=uniform(new Vector4(0,1,0,0)),feld=uniformArray(zeilen,'vec4')
 let P,letzter=null
 function messe(teile,plan,...args){
  const holz=teile.find(t=>t.o.userData.surface==='bole')
  P=holz&&plan.stamm.trieb!=='staude'?profil(holz.o.geometry,plan,...args):null
  letzter=null
  grenzen.value.set(0,1,0,0)
  if(!P)return
  const {oben,u,o,schritt,enden,M}=P
  for(let k=0;k<K;k++){
   const h=(enden[k]??oben)-u
   aeste[k].set((h-(k?.238:.494)*M)/(o-u),(h+.149*M)/(o-u),0,0)
  }
  for(const a of frei)a.set(-1,-1,-1,-1)
  grenzen.value.set((oben-u-.258*M)/(o-u),(oben-u)/(o-u),P.zeilen[0].length,(o-u)/schritt)
 }
 function stelle(rund,d,h){
  if(!P)return
  if(letzter&&abs(letzter.r-rund)<.00014&&abs(letzter.d-d)<.016&&abs(letzter.h-h)<.004)return
  const gewechselt=!letzter||floor(rund)!==floor(letzter.r)
  letzter={r:rund,d,h}
  const j=floor(rund),a0=P.atlasspur[j],a1=P.atlasspur[(j+1)%P.anzahl],winkel=rang(rund*P.delta)
  const {auge,u,o,schritt}=P
  if(gewechselt){
   const a=P.masken[j],b=P.masken[(j+1)%P.anzahl]
   for(let i=0;i<MASKEN;i++)for(let k=0;k<a[i].length;k++){
    frei[i*(K-1)+k].set(a[i][k][0],a[i][k][1],b[i][k][0],b[i][k][1])
   }
  }
  for(let i=0;i<N;i++){
   const y=u+i*schritt
   for(let k=0;k<P.zeilen[i].length;k++){
    const q=P.zeilen[i][k],z=P.abbild(q,winkel,max(19,d))
    const y3=h+(y-h)/z.f
    const a=kl((y3-u)/(schritt*(N-1)))*(N-1)
    const b=min(N-2,floor(a)),f=a-b
    const werte=A=>{
     const x=A[b][k],y=A[b+1][k],v=(auge-u+(y3-auge)*((1-f)*x.f+f*y.f))/(o-u)
     return [(1-f)*x.x+f*y.x,(1-f)*x.b+f*y.b,v]
    }
    const l=werte(a0),r=werte(a1)
    const z1=P.abbild(P.zeilen[b][k],winkel,max(19,d)),z2=P.abbild(P.zeilen[b+1][k],winkel,max(19,d))
    const t=(i*K+k)*2
    zeilen[t].set((1-f)*z1.x+f*z2.x,(1-f)*z1.b+f*z2.b,l[0],l[1])
    zeilen[t+1].set(r[0],r[1],l[2],r[2])
   }
  }
 }
 return {feld,fenster:uniformArray(frei,'vec4'),grenzen,messe,stelle,abzweig:uniformArray(aeste,'vec4')}
}

