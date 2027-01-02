// Refinement of branches that carry a leaf tuft. Ring positions
// follow the arc length. The refined triangle surface must be
// even when the two end rings of the
// Astes are twisted against each other. A cut therefore also adds
// each crossed diagonal one point. When sliding, all
// Points on their edge. A leaf base can never jump across to the branch.
const {min,max,sin,cos,hypot,floor,PI}=Math
const mix=(x,y,t)=>x+t*(y-x)
function grob(q){
 const h=q.e.length-1,seiten=q.st[4][1]
 const V=[],I=[]
 for(const j of [0,h])for(const [k,c] of seiten.entries()){
  V.push({j,w:k,nr:q.b+j*q.br+c})
 }
 for(let i=0;i<3;i++)I.push(i,i+4,i+1,i+1,i+4,i+5)
 // Until the last change, they are coat surfaces.
 // all corners of the last row at the same peak.
 return {V,I,zeilen:[0,h]}
}
function teile(Z,q,unten,ein){
 const V=unten.V.map(({j,w,nr},index)=>({j,w,nr,a:index,b:index,u:0}))
 const I=[],cache=new Map()
 const t=j=>Z.u[(q.b+j*q.br)*2+1]
 function schnitt(a,b,j){
  if(a>b){const k=a;a=b;b=k}
  if(V[a].j===j)return a
  if(V[b].j===j)return b
  const key=a+','+b+','+j
  if(cache.has(key))return cache.get(key)
  // The same ring meets in different JS-running times
  // few last bits the same edge. The division ratio before
  // jointly define the interpolation of 32-bit channels so that
  // also values remain exactly the same on a rounding limit.
  const norm=2**34
  const u=Math.round(norm*(t(j)-t(V[a].j))/(t(V[b].j)-t(V[a].j)))/norm
  const w=mix(V[a].w,V[b].w,u),i=V.length
  // Virtual corners do not occupy places in the ring of the raw model.
  V.push({j,w,nr:--Z.nrFlaeche,a,b,u});cache.set(key,i)
  return i
 }
 const H=unten.I
 for(let m=0;m<H.length;m+=3){
  let a=H[m],b=H[m+1],c=H[m+2]
  if(V[a].j===V[c].j)[a,b,c]=[c,a,b]
  else if(V[b].j===V[c].j)[a,b,c]=[b,c,a]
  // a,b are on the same ring. c is the opposite corner.
  const vor=V[c].j<V[a].j
  let p=c,r=c
  for(let k=0;k<=ein.length;k++){
   const j=k===ein.length?V[a].j:ein[vor?k:ein.length-1-k]
   if(k<ein.length&&(vor?(j<=V[c].j||j>=V[a].j):(j>=V[c].j||j<=V[a].j)))continue
   const x=schnitt(c,a,j),y=schnitt(c,b,j)
   I.push(p,x,y)
   if(p!==r)I.push(p,y,r)
   p=x;r=y
  }
 }
 return {V,I,zeilen:unten.zeilen.concat(ein).sort((a,b)=>a-b)}
}
export function stufen(Z){
 const T=Z.tragwerk
 if(!T?.length)return
 const konto=Array.from({length:5},(_,l)=>Z.summe(l,t=>t.traegend))
 Z.nrFlaeche=0
 for(const q of T){
  q.netz=[]
  q.netz[4]=grob(q)
 }
 for(let l=3;l>=0;l--){
  let rest=konto[l]
  const frei=[]
  function kandidat(q,a,b,kosten){
   if(b-a<2)return
   const p=i=>3*(q.b+i*q.br),t=i=>Z.u[2*(q.b+i*q.br)+1]
   let e=0,j
   for(let i=a+1;i<b;i++){
    const u=(t(i)-t(a))/(t(b)-t(a))
    let d=0
    for(let k=0;k<3;k++){
     const x=Z.z[p(i)+k]-mix(Z.z[p(a)+k],Z.z[p(b)+k],u)
     d+=x*x
    }
    // Compare chord error in physical units. Give long spans and
    // deflections near the final bud a share of the refinement pool.
    const span=(t(b)-t(a))*.8
    const wert=d*(b===q.e.length-1?1.32:1)+.0016*span**4*u*(1-u)
    if(wert>e){e=wert;j=i}
   }
   if(e&&j!=null)frei.push({a,b,j,q,kosten,g:e*(.012+q.dick)*(.6+min(1.7,t(b)-t(a)))/kosten})
  }
  for(const q of T){
   const {zeilen:Zs,I,V}=q.netz[l+1]
   rest-=I.length/3
   q.ein=[]
   const kosten=new Map()
   for(let i=0;i<I.length;i+=3){
    const j=min(V[I[i]].j,V[I[i+1]].j,V[I[i+2]].j)
    kosten.set(j,(kosten.get(j)??0)+2)
   }
   for(let i=1;i<Zs.length;i++)kandidat(q,Zs[i-1],Zs[i],kosten.get(Zs[i-1]))
  }
  // With each horizontal cut exactly two additional
  // Triangles per triangle hit. Never raise the previous account.
  while(frei.length&&rest>=6){
   let best=-1,n=-1
   for(const [i,t] of frei.entries())if(t.kosten<=rest&&t.g>best){n=i;best=t.g}
   if(n<0)break
   const {a,b,j,q,kosten}=frei.splice(n,1)[0]
   rest-=kosten;q.ein.push(j)
   kandidat(q,a,j,kosten);kandidat(q,j,b,kosten)
  }
  for(const q of T){
   const v=q.netz[l]=teile(Z,q,q.netz[l+1],q.ein.sort((a,b)=>a-b))
   q.st[l]=[v.zeilen,q.st[4][1]]
   delete q.ein
  }
  const ist=T.reduce((n,q)=>n+q.netz[l].I.length/3,0)
  if(ist>konto[l]||ist+rest!==konto[l])throw Error('Branch budget exceeded during refinement '+l+' '+ist+'/'+konto[l])
 }
 for(const q of T)if(q.spitz){
  const n=q.netz[4]
  n.V.length=5;n.I=[0,4,1,1,4,2,2,4,3]
  for(const t of q.netz[3].V){t.a=min(4,t.a);t.b=min(4,t.b)}
 }
}
// The three longitudinal edges of the refined drive are also available in
// next net. Therefore, place and side of the bud remain
// during complete ring removal on the wood surface.
function rand(Z,q,l,j,w){
 const o=3*(q.b+j*q.br),A=Z.fuesse[l],P=Z.formen[l]
 const beta=2*PI*w/3,d=2*PI/q.s
 const end=l===4&&j&&q.spitz
 const v=[]
 for(let c=0;c<3;c++){
  const x=P[o+c]-A[o+c],y=(P[o+3+c]-A[o+c]-cos(d)*x)/sin(d)
  v[c]=A[o+c]+(end?0:cos(beta)*x+sin(beta)*y)
 }
 return v
}
export function ansatz(Z,bezug,l,spitze){
 const {ast:q,t}=bezug,reihe=q.st[l][0]
 const s=i=>Z.u[2*(q.b+i*q.br)+1]
 let j=0
 while(j<reihe.length-2&&s(reihe[j+1])<t)j++
 const a=reihe[j],b=reihe[j+1],u=min(1,max(0,(t-s(a))/(s(b)-s(a)||1)))
 const ort=w=>{
  const p=rand(Z,q,l,a,w),r=rand(Z,q,l,b,w)
  return [mix(p[0],r[0],u),mix(p[1],r[1],u),mix(p[2],r[2],u)]
 }
 if(bezug.kante!=null)return ort(bezug.kante)
 let beste=Infinity,punkt
 for(let w=0;w<3;w++){
  const p=ort(w)
  const d=(p[0]-spitze[0])**2+(p[1]-spitze[1])**2+(p[2]-spitze[2])**2
  if(d<beste){beste=d;bezug.kante=w;punkt=p}
 }
 return punkt
}
export function besegele(Z,N,C){
 if(!Z.tragwerk?.[0]?.netz)return
 for(const q of Z.tragwerk)for(let l=4;l>=0;l--){
  const teil=q.netz[l],folg=q.netz[l+1]?.werte
  teil.werte=teil.V.map(({j,w,a,b,u})=>{
   const f=new Float32Array(29),i=q.b+j*q.br,o=3*i
   const e=w/3*q.s,k=min(q.s-1,floor(e))
   f.set(rand(Z,q,l,j,w))
   for(let c=0;c<3;c++){
    f[3+c]=mix(N[o+3*k+c],N[o+3*k+3+c],e-k)
    f[6+c]=C[o+c]
   }
   const norm=hypot(f[3],f[4],f[5])||1
   for(let k=3;k<6;k++)f[k]/=norm
   f[9]=mix(Z.u[2*i],Z.u[2*i+2*q.s],w/3)
   f[10]=Z.u[2*i+1]
   f[14]=f[1]
   const x=folg?folg[a]:f,y=folg?folg[b]:f
   const ziel=j=>folg?mix(x[j],y[j],u):x[j]
   for(let k=0;k<3;k++){
    f[15+k]=ziel(k)-f[k]
    f[19+k]=ziel(k+3)
    f[23+k]=ziel(k+6)
   }
   f[26]=ziel(1);f[27]=ziel(9);f[28]=ziel(10)
   return f
  })
 }
}
export function eintragen(s,nr,I,T,werte){
 const o=nr.length
 for(const i of s.I)I.push(o+i)
 for(let i=0;i<s.V.length;i++){
  werte[nr.length]=s.werte[i]
  nr.push(s.V[i].nr);T.push(null)
 }
}

