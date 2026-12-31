import assert from 'node:assert/strict'
import {vorlage,VORLAGEN} from '../generator/templates.mjs'
import {windskelett,windphysik,windAufnahme,abspielen,pose,verpackeWind,leseWind} from '../generator/wind.mjs'
import {lies,schreibe} from '../generator/glb.mjs'
import validator from 'gltf-validator'
let arten=0,anz=0
for(const id of Object.keys(VORLAGEN)){
 const p=vorlage(id),rig=windskelett(p)
 if(p.stamm.trieb==='staude'){assert.equal(rig,null);continue}
 arten++
 assert(rig.staemme>0&&rig.zweige>0,id)
 const J=rig.joints
 assert(J.every((j,k)=>j.every(Number.isFinite)&&(!k||j[0]<k)),id)
 const w=windAufnahme(rig,{tempo:12,richtung:63,dauer:4,hz:12})
 assert(w.naht<1e-8)
 const x=new Float32Array(J.length*3)
 const a=pose(rig,abspielen(w,2.1,x))
 assert.deepEqual(pose(rig,abspielen(w,0,x)),pose(rig,abspielen(w,4,x)))
 for(let i=1;i<J.length;i++){
   const j=J[i],p=J[j[0]],l=Math.hypot(j[1]-p[1],j[2]-p[2],j[3]-p[3])
   const A=i*8+4,B=j[0]*8+4
   const neu=Math.hypot(a[A]-a[B],a[A+1]-a[B+1],a[A+2]-a[B+2])
   assert(Math.abs(l-neu)<.00001,id+' Gelenk '+i)
   if(!j[0])assert(Math.hypot(a[A]-j[1],a[A+1]-j[2],a[A+2]-j[3])<.00001)
   anz++
 }
}
const rig=windskelett(vorlage('acai')),alt=windskelett(vorlage('acai',1))
assert.notEqual(rig.id,alt.id)
const ruhig=windphysik(rig,{tempo:0});ruhig.periodisch();assert(ruhig.x.every(x=>x===0))
const opts={dauer:4,hz:12,tempo:8},a=windAufnahme(rig,opts)
// Measured above the approach so that the bending of the trunk does not count.
const fieder=windskelett(vorlage('huasai')),J=fieder.joints
const spitzen=J.map((r,j)=>r[5]===4&&J[j+1]?.[6]!==r[6]?j:0).filter(Boolean)
const wurzeln=spitzen.map(j=>J.findIndex(r=>r[6]===J[j][6]))
assert(windskelett(vorlage('buriti')).faecher)
for(const richtung of [0,90,180,270]){
 const sturm=windAufnahme(fieder,{tempo:24,boeen:.92,hz:48,richtung})
 const z=verpackeWind(fieder,sturm),neu=leseWind(fieder,z)
 assert.equal(z.format,'RioVerde.Wind/2')
 assert(sturm.naht<1e-8)
 assert.deepEqual(sturm.daten,neu.daten)
 const x=new Float32Array(J.length*3)
 const c=Math.cos(richtung*Math.PI/180),s=Math.sin(richtung*Math.PI/180)
 let lee=0
 for(let i=0;i<384;i++){
   const p=pose(fieder,abspielen(neu,i/48,x))
   const n=spitzen.filter((k,j)=>{
     const l=8*wurzeln[j]+4,r=8*k+4
     return (p[r]-p[l])*c+(p[r+2]-p[l+2])*s>0
   }).length
   lee=Math.max(lee,n)
 }
 assert(lee>=spitzen.length*.8,'Sturm '+richtung)
 assert.deepEqual(pose(fieder,abspielen(neu,0,x)),pose(fieder,abspielen(neu,8,x)))
}
const still=windAufnahme(fieder,{tempo:0,boeen:1,wedel:2})
assert(still.daten.every(q=>q===0))
const k=windAufnahme(fieder,{tempo:16,wedel:0,boeen:1})
for(let j=0;j<J.length;j++)if(J[j][5]===4)assert.equal(k.daten[3*j],0)
const kapok=windskelett(vorlage('kapok'))
const flau=windAufnahme(kapok,{...opts,zweig:0}),stark=windAufnahme(kapok,{...opts,zweig:1})
let h=0,u=0
for(let j=0;j<stark.daten.length;j++){
 const i=Math.floor(j/3)%kapok.joints.length
 if(kapok.joints[i][5]===5){h+=Math.abs(stark.daten[j]);u+=Math.abs(flau.daten[j])}
}
assert(h>u)
const altDatei={...verpackeWind(fieder,still),format:'RioVerde.Wind/1',codec:'i16le/131000',parameter:{tempo:0}}
assert.equal(leseWind(fieder,altDatei).w.blatt,0)
assert.deepEqual(a.daten,windAufnahme(rig,opts).daten)
const file=verpackeWind(rig,a)
assert.throws(()=>leseWind(alt,file))
assert.throws(()=>leseWind(rig,{...file,daten:'AA=='}))
assert.deepEqual(leseWind(rig,file).daten,a.daten)
const netze=Array.from({length:5},(_,l)=>{
 const A=new Float32Array(29*3)
 for(let i=0;i<3;i++){A.set([i===1?1:0,i===2?1:0,0,0,0,1,.5,.5,.5],29*i);A[29*i+21]=1}
 return {m:'bole',n:3,l,A,I:new Uint32Array([0,1,2])}
})
const glb=await schreibe({netze,angaben:{wind:file}})
const v=JSON.parse(new TextDecoder().decode(glb.subarray(20,20+new DataView(glb.buffer).getUint32(12,true))))
assert.equal(v.skins[0].joints.length,rig.joints.length)
assert.equal(v.animations[0].channels.length,rig.joints.filter(j=>j[5]).length)
assert(v.meshes.every(m=>m.primitives[0].attributes.WEIGHTS_0!==undefined))
const geprueft=await validator.validateBytes(glb,{maxIssues:4000})
assert.equal(geprueft.issues.numErrors,0,JSON.stringify(geprueft.issues.messages.filter(t=>t.severity===0).slice(0,3)))
assert.deepEqual((await lies(glb)).angaben.wind.daten,file.daten)
console.log(arten+' tree shapes, '+anz+' joints, loops, root anchoring, standard skin and GLB verified.')

