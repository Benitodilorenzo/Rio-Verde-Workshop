// Water surface of the preview. The plant can be separated from it in any
// The level follows the foliage.
import * as T from 'three/webgpu'
import {cameraPosition,uv,positionGeometry,positionWorld,uniform,vec3,vec4,mix,normalize,dot,sin,cos,pow,max,abs} from 'three/tsl'
export function teich(sz,U,X,Y,Z){
 const m=new T.NodeMaterial(),v=uniform(0)
 const p=positionWorld.sub(vec3(X,Y,Z)),r=normalize(cameraPosition.sub(positionWorld))
 const a=p.x.mul(11.62).add(p.z.mul(6.6)).add(U.t.mul(.86)),k=p.x.mul(5.28).sub(p.z.mul(17.321)).add(U.t.mul(.63))
 const grob=sin(p.x.mul(2.84).add(sin(k.mul(.104)))).add(cos(p.z.mul(3.127).add(a.mul(.221))))
 const fein=sin(a.mul(1.746).add(sin(k))).add(cos(k.mul(2.17).add(cos(a))))
 const u=sin(a.add(grob)).mul(.034).add(fein.mul(.0128)),w=cos(k.add(grob)).mul(.041).add(grob.mul(.012))
 const N=normalize(vec3(u,1,w)),d=abs(dot(N,r)).clamp(0,1)
 const blick=N.mul(dot(N,r).mul(2)).sub(r)
 const glanz=pow(max(0,dot(blick,U.sun)).clamp(0,1),413).mul(1.65)
 const f=pow(d.oneMinus(),4.4).mul(.78).add(.057)
 const grund=mix(vec3(.008,.045,.039),vec3(.049,.098,.061),grob.mul(.194).add(.467))
 const himmel=mix(vec3(.495,.69,.767),vec3(.086,.308,.426),d)
 const licht=mix(grund,himmel,f).add(vec3(1,.93,.72).mul(glanz))
 m.colorNode=vec4(licht,mix(.905,.338,v).add(f.mul(.191)).clamp(0,.98))
 m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide;m.forceSinglePass=true
 const o=new T.Mesh(new T.PlaneGeometry(340,340),m)
 o.rotation.x=-Math.PI*.5;o.renderOrder=9;o.visible=false;sz.add(o)
 // Diving view. The amount of light increases with the immersion depth of the
 // Under the mirror, the sky appears dampened.
 const tint=new T.NodeMaterial(),tiefe=uniform(0),skalierung=uniform(1)
 const tauch= tiefe.sub(cameraPosition.y).mul(skalierung).clamp(0,1)
 const strahl=sin(uv().x.mul(22).add(uv().y.mul(4)).add(sin(uv().x.mul(13)))).mul(.032)
 const ton=mix(vec3(.006,.061,.049),vec3(.044,.231,.197),uv().y.add(strahl))
 tint.vertexNode=vec4(positionGeometry.xy,0,1)
 tint.colorNode=vec4(ton,tauch.mul(uv().y.mul(.34).add(.162)))
 tint.depthTest=false;tint.depthWrite=false;tint.transparent=true
 const filter=new T.Mesh(new T.PlaneGeometry(2,2),tint)
 filter.frustumCulled=false;filter.renderOrder=33;filter.visible=false;sz.add(filter)
 return (q,M,H)=>{
  const t=q.stamm.aufbau,unter=q.blaetter.form==='wasserband'
  v.value=unter?1:0
  o.visible=t==='teich'||t==='kelch'||unter
  const hoch=t==='teich'?M*(1.476*q.stamm.hoehe-.017):t==='kelch'?M*1.282:H*1.174
  o.position.set(X,Y+hoch,Z)
  tiefe.value=Y+hoch;skalierung.value=3.429/H;filter.visible=unter
  return o.visible?o.position.y:null
 }
}