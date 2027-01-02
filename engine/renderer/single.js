import {windskelett} from '../generator/wind.mjs'
import {gleitziele} from './morph-targets.js'
import {VORLAGEN} from '../generator/templates.mjs'
import {SPREITEN} from '../generator/herb-profiles.mjs'
import {stetig} from '../generator/production.mjs'
import {renderer} from './gpu.js'
import {packeNetze} from './model.js'
import {farben} from './detail.js'
import {ringe} from './impostor.js'
import {polster} from '../generator/moss.mjs'
import {sichtweiten,massstab} from '../generator/scale.mjs'
import bilder from 'waldtexturen:boden'
export {farben,ringe,packeNetze}
let moos
function buehne(y,solo){
 const p=[],i=[]
 // Fine, even meshes on the model and larger cells on the horizon.
 const achse=Array.from({length:97},(_,i)=>{
   const d=i-48
   return d*.5+Math.sign(d)*.132*Math.max(0,Math.abs(d)-32)**3
 })
 const n=achse.length
 for(const z of achse)for(const x of achse)p.push(x,y,z,0,1,0,2,y<0?0:1)
 for(let z=0;z<n-1;z++)for(let x=0;x<n-1;x++){
   const k=z*n+x
   i.push(k,k+n,k+1,k+1,k+n,k+n+1)
 }
 solo.boden=i.length
 const start=p.length/8
 // 1,73 m high measuring mark. Only on request in the main image and wire mesh.
 for(let j=0;j<=20;j++){
  const a=j*Math.PI/10,x=Math.sin(a),z=Math.cos(a),k=start+2*j
  for(const h of [0,1.73])p.push(1.9+.077*x,y+h,2.5+.077*z,x,0,z,h,11)
  if(j<20)i.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 return [new Float32Array(p),new Uint32Array(i)]
}

export function pflanzendaten(netze,plan,id='eigen'){
 const {mesh,masse}=packeNetze(stetig(plan)?netze:gleitziele(netze))
 return {id,plan,mesh,masse}
}

function wasserspiegel(plan,masse){
 const m=massstab(plan)
 if(plan.stamm.aufbau==='teich')return Math.min(m*(1.476*plan.stamm.hoehe-.017),masse.leafMin-.012)
 if(plan.stamm.aufbau==='kelch')return m*1.282
 if(plan.blaetter.form==='wasserband')return masse.h*1.174
 return null
}

// The detailed selection takes place for individual models and instances in gpu.js.
// All five network levels remain in memory.
// selected level plus, where appropriate, the dazzled telephoto.
export async function einzelmodell(canvas,modell,optionen={}){
 const {id,plan,mesh,masse,blatt,rinde}=modell
 if(!blatt?.width||blatt.width!==blatt.height)throw Error('Missing square leaf atlas')
 const breite=rinde?.breite??1,texel=rinde?.n??1024
 let bark=null
 if(rinde){
   bark=new Uint8Array(texel*texel*8)
   bark.set(rinde.farbe);bark.set(rinde.relief,texel*texel*4)
 }
 const gruen=plan.stamm.trieb==='staude'
 const pegel=wasserspiegel(plan,masse),y=-(pegel??0)
 const a={...masse,id,windRig:modell.rig??windskelett(plan),trieb:plan.stamm.trieb,aufbau:plan.stamm.aufbau,name:VORLAGEN[id]?.name,schwimmt:plan.stamm.aufbau==='teich',index:0,bo:true,istBaum:!gruen,filz:SPREITEN[plan.blaetter.form]?.filz,breite,texel,relief:plan.stamm.relief??1,
   moos:plan.bewuchs.moos??0,fern:sichtweiten(plan).f,w:blatt.width}
 const x={x:0,y,z:0,h:a.h,r:a.rad,k:0,size:1,c:1,s:0,farbe:1,erde:pegel==null?0:-999}
 a.group=[x]
 const solo={controls:optionen.controls??modell.controls??{},fest:null,wasser:pegel!==null,tauchend:plan.blaetter.form==='wasserband'}
 const g=await renderer(canvas,{
   solo,arten:[a],wald:a.group,sonne:optionen.sonne??[.556,.682,-.474],
   status:optionen.status,fehler:optionen.fehler,kompression:optionen.kompression,
   daten:name=>name==='boden'?{bilder,moos:moos??=polster()}:{mesh,bark,leaf:blatt,klassisch:!rinde},
   pflanze(){},netz:()=>buehne(y,solo),
   shaderNetz:'fn zelle(p:vec2f)->vec2f{return vec2f(0.);}',
   profil:()=>({w:2,h:2,data:new Float32Array(4).fill(y),verankern(){},hoehe:()=>y})
 })
 const konturen=an=>g.filter({nurAtlas:!an})
 konturen(optionen.konturen!==false)
 if(optionen.darstellung)g.darstellung(optionen.darstellung)
 let weg=false,zuvor
 const resize=(w,h)=>g.resize(Math.max(1,w|0),Math.max(1,h|0))
 resize(canvas.width,canvas.height)
 const wind=g.wind
 // The workshop can thus also reach the rear border of the Wedelnetz.
 g.meta.wedelbreite=g.meta.front.wedel.length?Math.max(2*a.rad,.57*a.h):0
 if(wind&&modell.windclip)wind.laden(modell.windclip)
 if(wind&&optionen.wind)wind.simulation(optionen.wind)
 return {meta:g.meta,wind,resize,konturen,darstellung:g.darstellung,done:g.done,probe:g.probe,
   dispose(){if(!weg){weg=true;g.dispose()}},
   draw(kamera,zeit=0,{fest=null,mix=0,mesh=0,farben=0,mass=false}={}){
    if(weg)throw Error('Model has been disposed')
    if(fest!=null&&(!Number.isInteger(fest)||fest<0||fest>5))throw Error('LOD must be between 0 and 5')
    solo.fest=fest;solo.mix=Math.max(0,Math.min(1,mix))
    g.ebene(0,farben)
    const cut=[kamera.cut,fest,mass].join('/')
    const loc={...kamera,y:kamera.y+y,cut,mass,exp:kamera.exp??1.32}
    if(loc.view&&y){
     const m=loc.view=Array.from(loc.view)
     for(let j=0;j<3;j++)m[12+j]-=y*m[4+j]
    }
    const r=g.draw(loc,zeit,Math.max(0,Math.min(1,mesh)),false)
    zuvor={stufe:solo.stufe,gleiten:solo.gleiten,fernanteil:solo.fernanteil,konturanteil:solo.kontur,wedelnetz:solo.wedel,wedelanteil:solo.wedelanteil,kronenanteil:solo.kronenanteil,skelettanteil:(1-solo.fernanteil)*solo.windvoll+solo.fernanteil*(solo.wedelanteil+solo.kronenanteil),dreiecke:r.tri,stufen:r.levels}
    return zuvor
   },
   get stand(){return zuvor}
 }
}
