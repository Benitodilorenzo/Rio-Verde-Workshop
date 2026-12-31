// Hemispheric remote view. The zero row is at the level of the old
// Recording camera. There's exactly one fixed image base above the pole.
// The cells always belong only to the currently loaded object.
import * as T from 'three/webgpu'
import {tiefenfeld} from './dome-depth.mjs'
import {blockformat} from './dome-bc.mjs'
import {Fn,If,uniform,uv,vec2,vec3,vec4,mat4,float,texture,mix,min,max,abs,dot,normalize,sqrt,smoothstep,cameraPosition,positionView,cameraViewMatrix,cameraNear,cameraFar,viewZToPerspectiveDepth} from 'three/tsl'

const {PI,sin,cos,hypot,floor,max:groesser,min:kleiner,atan2}=Math
const TAU=2*PI,RAD=PI/180,NR=12,PX=192
import {ringe as RINGE} from '../renderer/impostor.js'
export {RINGE}
const glatt=x=>x*x*(3-2*x)
const s=x=>glatt(kleiner(1,groesser(0,x)))
const V=T.Vector3,V4=T.Vector4
const u3=()=>uniform(new V()),u4=()=>uniform(new V4())
function basis(a,h){
 const c=cos(a),t=sin(a),z=h>=PI/2?0:cos(h),y=sin(h)
 return {rechts:new V(t,0,-c),oben:new V(-c*y,z,-t*y),vorn:new V(c*z,y,t*z)}
}
export function projektionsringe(){
 let i=0
 return RINGE.map(([grad,n])=>{
  const h=grad*RAD
  return {h,bilder:Array.from({length:n},(_,j)=>({i:i++,...basis(TAU*j/n,h)}))}
 })
}
// No jump point at 360°. Each pair of a ring has its own
// The last ring does not receive azimuth interpolation.
export function nachbarn(ringe,a,h){
 const b=groesser(0,kleiner(PI/2,h))
 let i=0
 while(i<ringe.length-2&&b>ringe[i+1].h)i++
 const unten=ringe[i],oben=ringe[i+1],t=s((b-unten.h)/(oben.h-unten.h))
 const paar=({bilder:q},w)=>{
  const n=q.length,y=a/TAU*n,j=floor(y),k=(j%n+n)%n,r=n===1?0:s(y-j)
  return [[q[k],(1-r)*w],[q[(k+1)%n],r*w]]
 }
 return [...paar(unten,1-t),...paar(oben,t)]
}
function ziele(){
 // No MSAA on the entire Atlas. A temporary 2x2 filter solves
 // Fine texture edges including cover before the mip structure.
 return new T.RenderTarget(NR*PX,NR*PX,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:false,samples:0})
}
export function kuppel(){
 const raum=tiefenfeld()
 const ringe=projektionsringe(),alle=ringe.flatMap(v=>v.bilder)
 if(alle.length!==NR*NR)throw Error('The capture grid must be complete.')
 const farbe=ziele(),tiefe=ziele()
 const dosierung=uniform(0),abstand=uniform(0),mitte=u3(),blick=u3(),quer=u3(),hoch=u3(),rand=u4()
 const feld=Array.from({length:4},()=>({r:u4(),b:u4(),f:u4(),uv:u4(),zelle:uniform(new T.Vector2())}))
 let bc=null
 // With floating blades a few millimeters above
 // decide whether the transparent water surface covers the leaf.
 // The smallest measured leaf value only limits the depth,
 // if the entire leaf net is really above the water.
 const grenzeLaub=uniform(-1e6)
 let blattUnten=Infinity
 function wasser(pegel){
  grenzeLaub.value=pegel!=null&&Number.isFinite(blattUnten)&&blattUnten>pegel?blattUnten:-1e6
 }
 const werk={wasser,grenzeLaub,raum,initialisiere,dosierung,abstand,mitte,blick,quer,hoch,rand,feld,ringe,aufnehmen,stelle,probe,position,tiefenwert,
  anzahl:alle.length,pixel:PX,farbe:farbe.texture,richtung:tiefe.texture}
 async function initialisiere(r,sparen){
  werk.webgl=!r.backend.isWebGPUBackend
  if(sparen)bc=await blockformat(r,PX*NR)
  if(bc)[werk.farbe,werk.richtung,werk.zusatz]=bc.ziele
  werk.format=bc?'BC7 + 2 × BC5':'RGBA8'
  werk.bytes=raum.bytes+(bc?.bytes??Array.from({length:Math.floor(Math.log2(NR*PX))+1},(_,i)=>(NR*PX>>i)**2*8).reduce((a,b)=>a+b))
 }
 let hw,hh,zentrum,auge,kante,mass,grenzen,einheit
 // The projected limits are calculated for each camera from the actual
 // High palms and wide aquatic plants fill up so
 // both the image, even if their side ratios are extreme.
 function messen(teile,fuss,w,u,o,D,A,M){
  hw=w;hh=(o-u)*.5;zentrum=(o+u)*.5;auge=A;mass=M
  mitte.value.copy(fuss);mitte.value.y+=zentrum
  const p=new V(),c=mitte.value,punkte=[]
  let radius=0
  blattUnten=Infinity
  for(const {o:t} of teile){
   const q=t.geometry.attributes.position
   for(let j=0;j<q.count;j++){
    p.fromBufferAttribute(q,j).sub(c)
    if(t.userData.surface==='spray')blattUnten=kleiner(blattUnten,q.getY(j))
    radius=groesser(radius,p.lengthSq())
    punkte.push(p.x,p.y,p.z)
   }
  }
  kante=Math.sqrt(radius)*1.045
  einheit=2*kante
  for(const v of alle){
   const {rechts:r,oben:b,vorn:f}=v
   const l=D-(zentrum-A)*f.y,q=(zentrum-A)*b.y
   let x0=1e6,x1=-1e6,y0=1e6,y1=-1e6
   for(let j=0;j<punkte.length;j+=3){
    const x=punkte[j],y=punkte[j+1],z=punkte[j+2]
    const k=l/(l-x*f.x-y*f.y-z*f.z)
    const a=(x*r.x+z*r.z)*k,d=(x*b.x+y*b.y+z*b.z+q)*k-q
    x0=kleiner(x0,a);x1=groesser(x1,a);y0=kleiner(y0,d);y1=groesser(y1,d)
   }
   const polster=.013*M
   Object.assign(v,{l,q,x:(x0+x1)/2,y:(y0+y1)/2,w:(x1-x0)*.529+polster,h:(y1-y0)*.529+polster})
  }
  // Single-hulling cylinder per height section for the camera
  // inclined surface. The recording limits are never changed hard.
  grenzen=Array.from({length:40},()=>({r:0,y0:Infinity,y1:-Infinity}))
  for(let i=0;i<punkte.length;i+=3){
   const y=punkte[i+1],q=grenzen[groesser(0,kleiner(39,floor((y/hh+1)*20)))]
   q.r=groesser(q.r,hypot(punkte[i],punkte[i+2]));q.y0=kleiner(q.y0,y);q.y1=groesser(q.y1,y)
  }
  grenzen=grenzen.filter(v=>v.r>0)
 }
 function aufnehmen({r,F,U,gleit,teile,gruppe,szene,kam,material,fuss,w,u,o,D,A,M}){
  const t0=performance.now()
  messen(teile,fuss,w,u,o,D,A,M)
  raum.baue(teile)
  const alt=teile.map(({o})=>[o.material,o.visible,o.frustumCulled])
  const farbAlt=new T.Color(),alpha=r.getClearAlpha(),ac=r.autoClear,rt=r.getRenderTarget()
  r.getClearColor(farbAlt)
  const wind=U.wind.value,weg=U.walker.value.clone(),bereich=U.forestRange.value,t=gleit.value
  const dt=F.tiefe.value,art=F.modus.value,ursprung=F.fuss.value.clone(),vor=F.vorn.value.clone(),re=F.rechts.value.clone()
  const gl=r.backend.gl,limit=r.backend.device?.limits?.maxTextureDimension2D??(gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):4096)
  const ss=2,spalten=limit>=NR*PX*ss?NR:NR/2,hoehe=PX*ss,seite=spalten*hoehe
  // The same temporary target serves both passes.
  // to the next object only two RGBA8 textures remain occupied.
  const gross=new T.RenderTarget(seite,hoehe,{depthBuffer:true,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  const m=new T.NodeMaterial()
  m.fragmentNode=texture(gross.texture,uv()).level(0)
  m.blending=T.NoBlending;m.depthTest=false;m.depthWrite=false
  const filter=new T.QuadMesh(m)
  try{
   U.wind.value=0;gleit.value=0;U.forestRange.value=900
   for(const {o:t} of teile){t.material=material(t);t.visible=true;t.frustumCulled=false;szene.add(t)}
   F.tiefe.value=einheit;F.fuss.value.copy(mitte.value)
   r.setClearColor(0,0);r.autoClear=false
   kam.coordinateSystem=r.coordinateSystem;kam._reversedDepth=!!r.reversedDepthBuffer
   const d=PX*ss
   for(const [ziel,typ] of [[farbe,0],[tiefe,1]]){
    F.modus.value=typ
    // The double resolution exists only for one strip.
    // Mipchain is updated only after the last cell of the atlas.
    for(const v of alle){
     const {rechts:x,oben:y,vorn:z,l,q,w,h,i}=v
     kam.position.copy(mitte.value).addScaledVector(z,l).addScaledVector(y,-q)
     kam.up.copy(y);kam.lookAt(kam.position.clone().sub(z));kam.updateMatrixWorld()
     const nah=groesser(.01*M,l-kante*1.14),k=nah/l
     kam.projectionMatrix.makePerspective((v.x-w)*k,(v.x+w)*k,(v.y+q+h)*k,(v.y+q-h)*k,nah,l+kante*1.14,kam.coordinateSystem,kam.reversedDepth)
     kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert()
     F.vorn.value.copy(z);F.rechts.value.copy(x);F.oben.value.copy(y)
     U.walker.value.copy(kam.position)
     if(i%spalten===0){
      gross.viewport.set(0,0,seite,hoehe);gross.scissorTest=false
      r.setRenderTarget(gross);r.clear()
     }
     gross.viewport.set((i%spalten)*d,0,d,d)
     gross.scissor.copy(gross.viewport);gross.scissorTest=true
     r.render(szene,kam)
     if((i+1)%spalten===0){
      ziel.texture.mipmapsAutoUpdate=i===alle.length-1
      ziel.viewport.set(((i+1)%NR||NR)*PX-spalten*PX,floor(i/NR)*PX,spalten*PX,PX)
      r.setRenderTarget(ziel);filter.render(r)
     }
    }
    ziel.viewport.set(0,0,NR*PX,NR*PX)
   }
   if(bc){
    r.setRenderTarget(rt)
    bc.schreibe(farbe.texture,tiefe.texture)
    farbe.dispose();tiefe.dispose()
   }
  }finally{
   r.setRenderTarget(rt);r.setClearColor(farbAlt,alpha);r.autoClear=ac
   kam.up.set(0,1,0);F.modus.value=art;F.vorn.value.copy(vor);F.rechts.value.copy(re);F.oben.value.set(0,1,0);F.fuss.value.copy(ursprung);F.tiefe.value=dt
   U.wind.value=wind;gleit.value=t;U.forestRange.value=bereich;U.walker.value.copy(weg)
   teile.forEach(({o},i)=>{[o.material,o.visible,o.frustumCulled]=alt[i];gruppe.add(o)})
   gross.dispose();m.dispose()
  }
  werk.ms=performance.now()-t0
 }
 // View height related to the camera, distance from vertical
 // Axis to the center of the object. The ground path is exactly preserved.
 function stelle(kam,fuss,d,pixel,modern,netz){
  const x=kam.position.x-fuss.x,z=kam.position.z-fuss.z,y=kam.position.y-fuss.y
  const rad=hypot(x,z),a=atan2(z,x),h=atan2(groesser(0,y-auge),rad)
  abstand.value=d
  // The layout of the sub-surfaces and vertex shaders must be identical to the
  // Just before 6° a float32 rounds already to 1.
  const gewicht=s((h/RAD-.12)/5.88)
  const t=dosierung.value=werk.webgl?Math.fround(gewicht):gewicht
  werk.grad=h/RAD
  if(!t)return 0
  const nachbar=nachbarn(ringe,a,h)
  const {rechts,oben,vorn}=basis(a,h)
  const q=(zentrum-auge)*oben.y,l=groesser(kante*1.1,hypot(rad,y-auge)-(zentrum-auge)*vorn.y)
  let w=0,u=1e6,o=-1e6
  for(const g of grenzen){
   const f=l/(l-g.y1*vorn.y-g.r*oben.y)
   w=groesser(w,g.r*f)
   for(const y of [g.y0,g.y1])for(const x of [-g.r,g.r]){
    const b=(y*oben.y-x*vorn.y+q)*l/(l-y*vorn.y-x*oben.y)-q
    u=kleiner(u,b);o=groesser(o,b)
   }
  }
  const pad=.04*mass+kante*.036
  w+=pad;u-=pad;o+=pad
  const t2=modern?s((h/RAD-2)/6):1
  const W=hw+(w-hw)*t2,H=hh+((o-u)*.5-hh)*t2
  quer.value.copy(rechts).multiplyScalar(W)
  hoch.value.copy(oben).multiplyScalar(H)
  blick.value.copy(vorn)
  // The table of the old reference turned away from the eye is for each
  // Azimut free. In the narrow transition band she takes over the top supervision.
  const frei=(floor(a*4/PI+.5)+6)%4
  rand.value.set(.5*(o+u)*t2/H,einheit,frei,modern&&netz?1:0)
  let quad=0
  for(let i=0;i<4;i++){
   const [v,g]=nachbar[i],{r,b,f,uv,zelle}=feld[i]
   zelle.value.set(v.i%NR,floor(v.i/NR))
   r.value.set(v.rechts.x,v.rechts.y,v.rechts.z,.5/v.w)
   b.value.set(v.oben.x,v.oben.y,v.oben.z,-.5/v.h)
   f.value.set(v.vorn.x,v.vorn.y,v.vorn.z,v.l)
   uv.value.set(v.i%NR+.5-.5*v.x/v.w,floor(v.i/NR)+.5+.5*(v.y+v.q)/v.h,v.q,g)
   quad+=g*g
  }
  // Before mixing always stay within the same cell. Four
  // Filter levels are sufficient even with maximum zoom distance.
  werk.fussabdruck.value.set(kleiner(3,groesser(0,Math.log2(PX*pixel/(2*groesser(hw,hh)))-.16)),kleiner(1,1.52*(1-quad)),W/hw,H/hh)
  return t
 }
 werk.fussabdruck=u4()
 function position(uv){
  return mitte.add(quer.mul(uv.x.mul(2).sub(1))).add(hoch.mul(uv.y.mul(2).sub(1).add(rand.x)))
 }
 // The scanning beam is located in the world coordinate system.
 // a complete camera base and the side-shifted image section.
 // The first depth sample has a larger footprint than the colour sample,
 // so that holes between two leaf tips do not draw to the picture center.
 function probe(P){
  return Fn(()=>{
   const lokal=P.sub(mitte).toVar(),strahl=normalize(cameraPosition.sub(P)).toVar()
   const ort3=raum.suche(P,strahl)
   const farb=vec4(0).toVar(),normal=vec4(0).toVar(),weg=float(0).toVar()
   const mip=werk.fussabdruck.x,pad=float(4.05/PX)
   for(const {r,b,f,uv:q,zelle} of feld){
    If(q.w.greaterThan(.000001).and(ort3.y.greaterThan(0)),()=>{
     const z=dot(lokal,f.xyz),dz=dot(strahl,f.xyz).max(.30)
     const punkt=vec2(dot(lokal,r.xyz),dot(lokal,b.xyz).add(q.z))
     const schritt=vec2(dot(strahl,r.xyz),dot(strahl,b.xyz))
     const start=punkt.sub(schritt.mul(z.div(dz))).toVar()
     const faktor=schritt.div(dz).add(start.div(f.w))
     const skala=vec2(r.w,b.w)
     const basis=q.xy.add(start.mul(skala)).toVar()
     const minUV=zelle
     const grenze=k=>k.clamp(minUV.add(pad),minUV.add(float(1).sub(pad))).div(NR)
     const starttiefe=z.add(ort3.x.mul(dz))
     const proj=t=>basis.add(faktor.mul(skala).mul(t.mul(f.w).div(f.w.sub(t))))
     const uv0=grenze(proj(starttiefe))
     const alpha=texture(werk.farbe,uv0).level(1.82).a
     const tief=bc?texture(werk.zusatz,uv0).level(1.82).r.sub(.5).add(alpha.mul(.5)):texture(werk.richtung,uv0).level(1.82).b
     const liegt=tief.div(alpha.max(.0005)).sub(.5).mul(rand.y)
     const glaube=smoothstep(.024,.31,alpha).mul(smoothstep(.067,.302,abs(liegt.sub(starttiefe)).div(rand.y)).oneMinus())
     const vor=mix(starttiefe,liegt,glaube.mul(.9)).toVar()
     // Perspectiveally exact displacement of the intersection along
     // the current beam of sight to the stored surface.
     const ort=proj(vor).toVar()
     const pos=grenze(ort)
     const innen=abs(ort.sub(minUV).sub(.5))
     const w=q.w.mul(smoothstep(.464,.5,max(innen.x,innen.y)).oneMinus())
     const A=texture(werk.farbe,pos).level(mip).toVar()
     const data=texture(werk.richtung,pos).level(mip)
     const B=(bc?vec4(data.xy,texture(werk.zusatz,pos).level(mip).xy).sub(.5).add(A.a.mul(.5)):data).toVar()
     const deck=A.a.max(.002),n=B.xy.div(deck).mul(2).sub(1)
     const nz=sqrt(float(1).sub(dot(n,n)).max(.018))
     const N=normalize(r.xyz.mul(n.x).add(b.xyz.mul(n.y)).add(f.xyz.mul(nz)))
     const treffer=B.b.div(deck).sub(.5).mul(rand.y).sub(z).div(dz)
     // A concealed back side next to the edge of a front
     // Do not pull the front hit backwards.
     farb.addAssign(A.mul(w))
     normal.addAssign(vec4(N.mul(A.a),B.a).mul(w))
     weg.addAssign(mix(ort3.x,treffer,smoothstep(.052,.227,abs(ort3.x.sub(treffer)).div(rand.y)).oneMinus()).mul(w).mul(A.a))
    })
   }
   // A slanted look can be the dark bottom of the plate on
   // project a submerged stem. The first spatial
   // Hites will then remain under water, even with mixed Texels.
   const unter=grenzeLaub.sub(rand.y.mul(.013))
   const punkt=P.add(strahl.mul(ort3.x))
   const nass=grenzeLaub.greaterThan(-1e5).and(punkt.y.lessThan(unter))
   const lokal3=nass.select(punkt,P.add(strahl.mul(weg.div(farb.a.max(.002)))))
   return mat4(farb,normal,vec4(lokal3,1),vec4(0))
  })().toVar()
 }
 function tiefenwert(p,t,P,blatt){
  const z=mix(positionView.z,cameraViewMatrix.mul(vec4(p,1)).z,t)
  // Cut the same camera beam with the lower limit of leaves.
  // Only Z is limited. Image position, water level, leaf color and
  // The depth of the submerged stems remain unchanged.
  const h=cameraPosition.y.sub(grenzeLaub)
  const dy=cameraPosition.y.sub(P.y)
  const ebene=positionView.z.mul(h.div(dy.max(.0001)))
  const gilt=grenzeLaub.greaterThan(-1e5).and(h.greaterThan(0)).and(dy.greaterThan(0)).and(blatt.greaterThan(.19)).and(p.y.greaterThan(grenzeLaub.sub(rand.y.mul(.013))).or(t.lessThan(.98)))
  const roh=viewZToPerspectiveDepth(z,cameraNear,cameraFar)
  // At a close limit of a few millimetres, one step of the
  // Deep buffers in the distance already as large as the air gap itself.
  // Separate different rounded leaf and water values safely.
  const anschlag=viewZToPerspectiveDepth(ebene.min(-.001),cameraNear,cameraFar).sub(5/16777216)
  return gilt.select(min(roh,anschlag),roh).clamp()
 }
 return werk
}
