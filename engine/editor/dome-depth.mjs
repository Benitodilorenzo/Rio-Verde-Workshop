// A rough distance field of the last power level gives per sight beam
// a start value. Thin parts lying far in front of the center of the image
// (Stelzrooten, leaf edges, shafts) misses a start depth of
// Zero. The exact position and cover are further from the pictures.
import {Data3DTexture,RedFormat,LinearFilter,Vector3} from 'three/webgpu'
import {Fn,If,Loop,Break,uniform,int,texture3D,vec2,vec3,float,min,max,sign,abs,length} from 'three/tsl'
const N=48,S=N*N
// Lower envelope of square spacing functions along a
// Grid line. In three directions the spatial distance is available.
function abstaende(q){
 const p=new Int32Array(N),t=new Float32Array(N+1),f=new Float32Array(N)
 for(const [x,y,z] of [[1,N,S],[N,S,1],[S,1,N]]){
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const k=i*y+j*z
   let b=0
   p[0]=0;t[0]=-Infinity;t[1]=Infinity
   for(let a=0;a<N;a++)f[a]=q[k+x*a]
   for(let a=1;a<N;a++){
    let grenze
    for(;;){
     const u=p[b]
     grenze=(f[a]-f[u]+a*a-u*u)/(2*(a-u))
     if(grenze>t[b])break
     b--
    }
    b++;p[b]=a;t[b]=grenze;t[b+1]=Infinity
   }
   b=0
   for(let a=0;a<N;a++){
    while(t[b+1]<a)b++
    q[k+x*a]=(a-p[b])**2+f[p[b]]
   }
  }
 }
}
export function tiefenfeld(){
 const werte=new Uint8Array(N*S),gitter=new Data3DTexture(werte,N,N,N)
 gitter.format=RedFormat;gitter.minFilter=gitter.magFilter=LinearFilter;gitter.unpackAlignment=1
 const mass=uniform(new Vector3()),zentrum=uniform(new Vector3()),schritte=uniform(22)
 function baue(teile){
  const lo=new Vector3(Infinity,Infinity,Infinity),hi=lo.clone().negate()
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  for(const {o} of teile){
   const f=o.geometry.attributes.position
   for(let j=0;j<f.count;j++){a.fromBufferAttribute(f,j);lo.min(a);hi.max(a)}
  }
  zentrum.value.addVectors(lo,hi).multiplyScalar(.5)
  const sk=mass.value.subVectors(hi,lo).max(a.setScalar(.001))
  sk.set((N-5)/sk.x,(N-5)/sk.y,(N-5)/sk.z)
  // The transparent edges of a leaf carrier are not a hit.
  // Small fiddle gaps remain partially occupied in the filtered preview.
  const bild=globalThis.LAUBTEX?.image,seiten=512
  let maske=null
  if(bild){
   const el=document.createElement('canvas');el.width=el.height=seiten
   const ctx=el.getContext('2d',{willReadFrequently:true})
   ctx.imageSmoothingQuality='high';ctx.drawImage(bild,0,0,seiten,seiten)
   maske=ctx.getImageData(0,0,seiten,seiten).data
  }
  const w=new Float32Array(werte.length).fill(1e6)
  function punkt(v,f,i){return v.fromBufferAttribute(f,i).sub(zentrum.value).multiply(sk).addScalar(N/2)}
  for(const {o} of teile){
   const f=o.geometry.attributes.position,e=o.geometry.index.array
   for(let i=0;i<e.length;i+=3){
    punkt(a,f,e[i]);punkt(b,f,e[i+1]);punkt(c,f,e[i+2])
    const n=Math.max(1,Math.ceil(1.6*Math.max(a.distanceTo(b),a.distanceTo(c),b.distanceTo(c))))
    b.sub(a).divideScalar(n);c.sub(a).divideScalar(n)
    const blatt=maske&&o.userData.surface==='spray',uv=o.geometry.attributes.uv
    const u0=blatt?uv.getX(e[i]):0,v0=blatt?uv.getY(e[i]):0
    const du=blatt?(uv.getX(e[i+1])-u0)/n:0,dv=blatt?(uv.getY(e[i+1])-v0)/n:0
    const eu=blatt?(uv.getX(e[i+2])-u0)/n:0,ev=blatt?(uv.getY(e[i+2])-v0)/n:0
    for(let j=0;j<=n;j++){
     let x=a.x+b.x*j,y=a.y+b.y*j,z=a.z+b.z*j
     for(let k=0;k<=n-j;k++){
      const u=Math.min(seiten-1,Math.max(0,Math.floor((u0+j*du+k*eu)*seiten)))
      const v=Math.min(seiten-1,Math.max(0,Math.floor((1-v0-j*dv-k*ev)*seiten)))
      if(!blatt||maske[4*(u+seiten*v)+3]>17)w[Math.floor(x)+N*Math.floor(y)+S*Math.floor(z)]=0
      x+=c.x;y+=c.y;z+=c.z
     }
    }
   }
  }
  abstaende(w)
  for(let i=0;i<w.length;i++)werte[i]=Math.min(255,Math.round(Math.sqrt(w[i])*8))
  gitter.needsUpdate=true
 }
 function suche(P,richtung){
  return Fn(()=>{
   const q=P.sub(zentrum).mul(mass),s=richtung.mul(mass)
   const l=length(s),d=s.div(l)
   const inv=sign(d.add(.0000001)).div(abs(d).max(.000001))
   const a=vec3(-N/2).sub(q).mul(inv),b=vec3(N/2).sub(q).mul(inv)
   const hi=max(a,b),lo=min(a,b)
   const t=min(hi.x,min(hi.y,hi.z)).toVar()
   const ende=max(lo.x,max(lo.y,lo.z))
   const wert=vec2(0).toVar()
   // Dynamic upper limit avoids complete unrolling of the
   // Texture accesses by WebGL driver. The first hit ends the search.
   Loop({start:int(0),end:schritte.toInt(),type:'int'},()=>{
    If(t.lessThan(ende),()=>{Break()})
    const uv=q.add(d.mul(t)).div(N).add(.5)
    const schritt=texture3D(gitter,uv).level(0).r.mul(255/8).toVar()
    If(schritt.lessThan(1.34),()=>{
     wert.assign(vec2(t.sub(.89).div(l),1))
     Break()
    })
    t.subAssign(schritt.sub(.45).max(.74))
   })
   return wert
  })().toVar()
 }
 return {baue,suche,bytes:werte.length}
}
