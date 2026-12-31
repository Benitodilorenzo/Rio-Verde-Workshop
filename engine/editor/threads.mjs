// Very thin cords are smaller in colour and normal atlas than a
// Texel. The middle line comes from the existing rings of the last
// All points remain in the same local coordinate system.
// does not need another layer or an entry in the tree file.
import {DataTexture,NearestFilter,Vector4} from 'three/webgpu'
import {Break,Fn,If,Loop,dot,float,int,max,min,mix,texture,uniform,uniformArray,vec2} from 'three/tsl'
const {abs,cos,sin,PI,floor,ceil,hypot}=Math
const K=24,N=32,MAX=255,SP=8
export function linien(teile,X,Y,Z,M){
 const ordnung=[]
 for(const {o:t} of teile){
  if(t.userData.surface!=='bark')continue
  const {position:p,uv, strand}=t.geometry.attributes
  if(!uv||!strand)continue
  let i=0
  while(i<p.count){
   const start=i,typ=strand.getX(i),r=[]
   // The U-seam counts once at the mean. V grows along the
   // Line, the next tube starts at zero again.
   do{
    const j=i,v=uv.getY(i)
    do i++
    while(i<p.count&&strand.getX(i)===typ&&uv.getY(i)===v&&uv.getX(i)>0)
    const n=Math.max(1,i-j-1)
    let x=0,y=0,z=0,a=0
    for(let b=0;b<n;b++){x+=p.getX(j+b)-X;y+=p.getY(j+b)-Y;z+=p.getZ(j+b)-Z}
    x/=n;y/=n;z/=n
    for(let b=0;b<n;b++)a+=hypot(p.getX(j+b)-X-x,p.getY(j+b)-Y-y,p.getZ(j+b)-Z-z)
    r.push([x,y,z,a/n])
   }while(i<p.count&&strand.getX(i)===typ&&uv.getY(i)>0)
   if(typ!==7&&(typ!==0||r.length<4||Math.min(r[0][1],r.at(-1)[1])-Math.min(...r.map(p=>p[1]))<.24*M))continue
   if(r.length<2||Math.max(...r.map(p=>p[3]))>.099*M)continue
   let groesse=0
   for(let j=1;j<r.length;j++){
    const [x,y,z,a]=r[j-1],[u,v,w,b]=r[j]
    groesse+=(a+b)*hypot(x-u,y-v,z-w)
   }
   ordnung.push({typ,r,groesse,netz:t.geometry,start,ende:i})
  }
 }
 ordnung.sort((a,b)=>b.groesse-a.groesse)
 const liste=[]
 for(const {r,netz,start,ende} of ordnung){
  if(liste.length+r.length-1>MAX)continue
  for(let j=1;j<r.length;j++)liste.push([r[j-1],r[j]])
  if(!liste.bereiche)Object.defineProperty(liste,'bereiche',{value:new Map()})
  let aus=liste.bereiche.get(netz)
  if(!aus)liste.bereiche.set(netz,aus=new Uint8Array(netz.attributes.position.count))
  aus.fill(1,start,ende)
 }
 return liste
}
// A rough grid per sector of view. For covering each segment
// The two sector boundaries and the intermediate angles will also be examined.
// In the shader always comes the actual, continuous angle to the train.
export function raster(liste,w,u,o,D,auge,M){
 const z=Array.from({length:K*K*N},()=>[])
 let menge=0
 for(let j=0;j<N;j++){
  const winkel=Array.from({length:5},(_,k)=>{
   const a=(j+k/4)*2*PI/N
   return [cos(a),sin(a)]
  })
  let l=0
  for(const paar of liste){
   l++
   let links=K,rechts=0,unten=K,oben=0
   for(const [x,y,b,r] of paar)for(const [c,s] of winkel){
    const t=D/(D-x*c-b*s),a=(x*s-b*c)*t,g=auge+(y-auge)*t,e=.133*M+r*t
    links=Math.min(links,floor((.5+(a-e)/(2*w))*K))
    rechts=Math.max(rechts,floor((.5+(a+e)/(2*w))*K))
    unten=Math.min(unten,floor((g-e-u)/(o-u)*K))
    oben=Math.max(oben,floor((g+e-u)/(o-u)*K))
   }
   for(let y=Math.max(0,unten);y<=Math.min(K-1,oben);y++)for(let x=Math.max(0,links);x<=Math.min(K-1,rechts);x++){
    const f=z[(floor(j/SP)*K+y)*K*SP+(j%SP)*K+x]
    menge=Math.max(menge,f.push(l))
   }
  }
 }
 const schritt=Math.max(1,ceil(menge/4))
 const daten=new Uint8Array(z.length*4*schritt)
 for(let i=0;i<z.length;i++)daten.set(z[i],i*4*schritt)
 return {daten,schritt,menge}
}
export function faeden(){
 const achse=Array.from({length:MAX*2},()=>new Vector4())
 const enden=uniformArray(achse,'vec4')
 const rasterbild=new DataTexture(new Uint8Array(4),1,1)
 rasterbild.minFilter=rasterbild.magFilter=NearestFilter
 rasterbild.generateMipmaps=false
 rasterbild.needsUpdate=true
 const schwelle=uniform(.16)
 const rand=uniform(new Vector4(0,0,0,0)),blick=uniform(new Vector4(0,0,0,1))
 let n=1,liste=[]
 function messe(teile,p,X,Y,Z,w,u,o,D,auge,anzahl){
  n=anzahl
  const M=p.stamm.massstab??1
  liste=p.stamm.haltung==='stabil'&&!p.stamm.trieb?linien(teile,X,Y,Z,M):[]
  rand.value.set(2*w,o-u,u,0)
  if(!liste.length)return false
  for(let j=0;j<liste.length;j++)for(let k=0;k<2;k++)achse[2*j+k].fromArray(liste[j][k])
  const {daten,schritt}=raster(liste,w,u,o,D,auge,M)
  const width=K*SP*schritt,height=K*N/SP
  if(rasterbild.image.width!==width)rasterbild.dispose()
  rasterbild.image={data:daten,width,height}
  rasterbild.needsUpdate=true
  rand.value.w=schritt
  return true
 }
 function stelle(rund,pixel,gpu){
  const j=floor(rund*N/n)%N
  schwelle.value=gpu?.157:.424
  blick.value.set((j%SP)*K,floor(j/SP)*K,Math.max(.0005,pixel),1/(K*SP*Math.max(1,rand.value.w)))
 }
 function probe(uv,v,D,auge,offen){
  return Fn(()=>{
   const flaeche=float(0).toVar()
   If(rand.w.greaterThan(0).and(offen.lessThanEqual(.42)),()=>{
    const k=uv.mul(K).clamp(0,K-.001).floor().add(blick.xy)
    const ort=vec2(uv.x.sub(.5).mul(rand.x),uv.y.mul(rand.y).add(rand.z)).toVar()
    const rechts=vec2(v.y,v.x.negate())
    const werfe=p=>{
     const tiefe=D.div(D.sub(dot(v,p.xz)))
     return vec2(dot(rechts,p.xz).mul(tiefe),auge.add(p.y.sub(auge).mul(tiefe))).toVar()
    }
    Loop({start:int(0),end:rand.w.toInt(),type:'int'},({i})=>{
     const xy=vec2(k.x.mul(rand.w).add(float(i)).add(.5).mul(blick.w),k.y.add(.5).div(K*N/SP))
     const ids=texture(rasterbild,xy).level(0).mul(255).add(.5).floor().toVar()
     If(ids.x.lessThan(1),()=>{Break()})
     Loop({start:int(0),end:int(4),type:'int',name:'j'},({j})=>{
      const id=ids.element(j).toInt()
      If(id.lessThan(1),()=>{Break()})
      const a=enden.element(id.sub(1).mul(2)).toVar()
      const b=enden.element(id.sub(1).mul(2).add(1)).toVar()
      const A=werfe(a),B=werfe(b),e=B.sub(A),h=ort.sub(A)
      const t=dot(h,e).div(max(dot(e,e),.0000001)).clamp().toVar()
      const radius=mix(a.w,b.w,t).mul(.778).toVar()
      const dist=h.sub(e.mul(t)).length()
      const deckung=min(radius.mul(2).div(blick.z),radius.sub(dist).div(blick.z).add(.5)).clamp()
      // In WebGL multisampling, the first covered partial pixel falls
      // only raise the area below this threshold,
      // without moving the position or width of the line.
      const weich=max(deckung,schwelle.mul(deckung.mul(12).clamp()))
      flaeche.assign(max(flaeche,weich))
     })
     If(ids.w.lessThan(1),()=>{Break()})
    })
   })
   return flaeche
  })().toVar()
 }
 // When recording, the atlas shall not be used for a second interrupted
 // Copy of the thin lines included. The procedure concerns only
 // the recording and its hole mask. The index order remains.
 function ohneLinien(){
  const zurueck=[]
  for(const [g,aus] of liste.bereiche??[]){
   const I=g.index.array
   for(let j=0;j<I.length;j+=3)if(aus[I[j]]&&aus[I[j+1]]&&aus[I[j+2]]){
    zurueck.push([g.index,j,I[j+1],I[j+2]])
    I[j+1]=I[j+2]=I[j]
   }
   g.index.needsUpdate=true
  }
  return ()=>{
   for(const [index,j,a,b] of zurueck){index.array[j+1]=a;index.array[j+2]=b}
   for(const [g] of liste.bereiche??[])g.index.needsUpdate=true
  }
 }
 return {messe,stelle,probe,rand,ohneLinien,get liste(){return liste}}
}

