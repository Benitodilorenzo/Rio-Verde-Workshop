import * as T from 'three/webgpu'
import {polster} from '../generator/moss.mjs'
import {uniform,texture,vec2,vec3,positionWorld as P,abs,normalize,pow,dot,max,mix,smoothstep as s} from 'three/tsl'

// Two material cards for the bark type. All barks share a small
// Map for the microrelief of the vegetation, also at the re-shop.
function tafel(name){
 const d=new T.DataTexture(new Uint8Array(4),1,1,T.RGBAFormat,T.UnsignedByteType)
 d.name=name;d.wrapS=d.wrapT=T.RepeatWrapping
 d.generateMipmaps=true;d.minFilter=T.LinearMipmapLinearFilter;d.magFilter=T.LinearFilter;d.anisotropy=4
 return d
}
let blatt=null
function moosfeld(){
 if(blatt)return blatt
 blatt=tafel('Moospolster · Höhe, Blattspitzen und Gefälle')
 blatt.image={data:polster(),width:256,height:256}
 blatt.needsUpdate=true
 return blatt
}
export function rindenmaterial(){
 const pol=moosfeld()
 const farbe=tafel('Rinde · Albedo und Höhe'),relief=tafel('Rinde · Neigung, Enge und Rauheit')
 const mass=uniform(1),auftrag=uniform(1),struktur=uniform(1),horst=uniform(0)
 function lade({n,breite,farbe:A,relief:B}){
  for(const [t,d] of [[farbe,A],[relief,B]]){
   if(t.image.width!==n)t.dispose()
   t.image={data:d,width:n,height:n};t.needsUpdate=true
  }
  mass.value=1/breite
 }
 function stelle(p){
  horst.value=p.stamm.trieb==='rohr'&&p.stamm.zahl>1?1:0
  auftrag.value=Math.min(1.3,Math.max(0,p.bewuchs.moos));struktur.value=p.stamm.relief??1}
 // Weighting from the stored surface normals. No texture coordinate
 // Moves with a pulled edge. All lengths are in meters.
 function schicht({N,fuss,achse=null,rough,noisy,speckle,tint,patina,feuchte,elevation,distanz}){
  const n4=pow(abs(N),vec3(4)),w=n4.div(max(n4.x.add(n4.y).add(n4.z),.001))
  const p=P.sub(fuss),wachsort=achse?p.add(vec3(0,achse.sub(p.y).mul(horst),0)):p
  const c=wachsort.mul(mass).add(rough.rgb.sub(.5).mul(.011))
  const u=vec2(c.x.add(noisy.mul(.009)),c.y),v=vec2(c.z.sub(noisy.mul(.012)),c.y)
  const b=vec2(c.x.mul(.8).add(c.z.mul(.6)),c.z.mul(.8).sub(c.x.mul(.6)))
  const sum=(x,y,z)=>x.mul(w.z).add(y.mul(w.x)).add(z.mul(w.y))
  const proj=(t,k)=>sum(texture(t,u.mul(k)),texture(t,v.mul(k)),texture(t,b.mul(k)))
  const a=proj(farbe,1),k=proj(farbe,4.75)
  const n0=texture(relief,u),n1=texture(relief,v),n2=texture(relief,b),m=sum(n0,n1,n2)
  const g=n0.rg.sub(.5),h=n1.rg.sub(.5),i=n2.rg.sub(.5)
  const grad=sum(vec3(g,0),vec3(0,h.y,h.x),vec3(i.x.mul(.8).sub(i.y.mul(.6)),0,i.y.mul(.8).add(i.x.mul(.6))))
  const f=s(5,19,distanz).oneMinus().mul(2.08).add(.5).mul(struktur)
  const micro=grad.sub(N.mul(dot(N,grad))).mul(f)
  const wolke=rough.g.mul(.38).add(speckle.g.mul(.35)).add(noisy.mul(.15))
  // Splash forms an irregular wet zone on the ground.
  // The same large mask determines shine, vegetation and distant color.
  const spur=a.r.mul(.56).add(k.r.mul(.44)).sub(.44)
  const nass=s(.064,1.22,elevation.add(spur.mul(1.13)).add(wolke.sub(.38).mul(1.68))).oneMinus()
  const sub=p.mul(1.342).add(rough.rgb.sub(.5).mul(.196))
  const p0=texture(pol,sub.xy),p1=texture(pol,sub.zy),p2=texture(pol,sub.xz)
  const flaum=sum(p0,p1,p2),kissen=flaum.r.sub(.455),triebe=flaum.g.sub(.412)
  const lager=patina.mul(.49).add(N.y.mul(.255)).add(wolke).add(nass.mul(.139)).add(spur.mul(.295)).sub(.121)
  const ort=lager.add(kissen.mul(.296)).add(triebe.mul(.126)).add(m.b.oneMinus().mul(.102))
  const moos=s(.396,.659,ort).mul(auftrag).clamp()
  const zart=s(.377,.759,flaum.g).mul(s(.29,.613,flaum.r))
  const ba=p0.ba.sub(.5),bb=p1.ba.sub(.5),bc=p2.ba.sub(.5)
  const rumpf=sum(vec3(ba,0),vec3(0,bb.y,bb.x),vec3(bc.x,0,bc.y))
  const faser=rumpf.sub(N.mul(dot(N,rumpf))).mul(moos).mul(.984)
  const schmutz=s(.023,.321,elevation.add(wolke.sub(.35).mul(.99)).add(spur.mul(.86))).oneMinus()
  const flechte=mix(vec3(.135,.213,.088),vec3(.295,.35,.122),zart.mul(.84))
   .mul(speckle.a.mul(.65).add(.662)).mul(kissen.mul(.51).add(triebe.mul(.593)).add(.979))
  const staub=vec3(.175,.137,.106).mul(wolke.add(.54)).mul(k.g.mul(.72).add(.64))
  const grund=a.rgb.mul(k.g.sub(.427).mul(.58).add(1)).mul(wolke.mul(.345).add(.882))
  const haut=mix(grund,flechte,moos).mul(tint).mul(vec3(.817,.905,1.32)).mul(nass.mul(-.17).add(1))
  const ton=mix(haut,staub,schmutz).mul(feuchte.mul(-.073).add(1))
  const normal=normalize(N.add(micro.mul(moos.mul(-.391).add(1))).add(faser))
  const rau=m.a.add(moos.mul(zart.mul(-.126).add(.151))).sub(feuchte.mul(nass.mul(.125).add(.117))).clamp(.31,.96)
  const ao=m.b.mul(a.a.mul(.17).add(.92)).mul(schmutz.mul(-.39).add(1)).mul(nass.mul(-.139).add(1)).mul(kissen.mul(.219).mul(moos).add(1))
  return {ton,normal,rau,ao}
 }
 return {farbe,relief,schicht,lade,stelle}
}
