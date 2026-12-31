// Without GPU. Tests the data transfer from generator to shader buffer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {packeNetze} from '../renderer/model.js'
import {ringe,aufnahmen} from '../renderer/impostor.js'
import {waldformat} from '../renderer/format.js'
import {stufen,windschutz,abtasten,kronenpunkte} from '../renderer/front.js'

import {wedelDaten} from '../renderer/frond.js'

for(const genau of [0,.45,1])for(const druck of [0,.35,1])
for(const tempo of [1,9,24,30])for(const palme of [true,false]){
 for(const px of [0,12,22,32,55,80,96,123,150,920]){
  let av=0,fv=0
  for(let i=0;i<=200;i++){
    const [a,f,k]=stufen(px,palme,tempo,42+i*.092,i/200,genau,druck)
    assert.ok(a>=av&&f>=fv&&k>=0&&k<=1&&a<=1&&f<=1)
    if(palme&&f>0)assert.equal(a,1)
    if(i===0)assert.equal(a+f,0)
    if(px===0&&i===200)assert.equal(f,1)
    av=a;fv=f
  }
 }
}
const schutz=windschutz([{x:0,z:0,h:18},{x:-6,z:-6,h:16},{x:0,z:6,h:2}])
assert.ok(schutz[128*256+129]>schutz[128*256+125])
const spur=new Float32Array(40).fill(16,20),ziel=new Float32Array(20)
abtasten(spur,-1/32,ziel,0)
assert.equal(ziel[0],8)
abtasten(spur,2/16,ziel,0)
assert.equal(ziel[0],0)
const testRig={joints:[[-1,0,0,0,0,0],[0,0,7,0,0,1],[1,-1,8,2,0,2]]}
const pal=new Float32Array(24)
pal.set([.5,7,0],12);pal.set([0,8,2],20)
kronenpunkte(testRig,10,false)(pal,ziel,0)
assert.equal(ziel[0],.5)
assert.equal(ziel[12],1)
assert.equal(ziel[4],ziel[0])

import {nahdistanz,nahform,amBaum} from '../renderer/detail.js'
import {gleitziele} from '../renderer/morph-targets.js'
import {kontur,konturPixel,beginn,laubKontur,laubGrenzen,waldGrenzen} from '../renderer/silhouette.js'
import {flussfenster,innen} from '../renderer/reflection.js'
import {maske} from '../renderer/mask.js'
import {himmelsfeld} from '../renderer/sky.js'
import {krone,pixel,ferngewicht} from '../renderer/crown.js'
import {VORLAGEN,vorlage} from '../generator/templates.mjs'
import {schreibe,lies} from '../generator/glb.mjs'
import {sichtweiten} from '../generator/scale.mjs'

const file=p=>readFileSync(new URL('../'+p,import.meta.url))
await WebAssembly.compile(file('editor/kernel.wasm'))
const html=file('PlantEditor.html').toString()
for(const id of ['waldcanvas','waldpfad','referenz','lodfarben','trennung','stufe','speichern','oeffnen'])
  assert.ok(html.includes('id="'+id+'"'),id)
assert.ok(!/<script[^>]+src=/.test(html.split('window.HELFER')[0]))
const app=await import('../ForestRenderer.mjs')
for(const k of ['erzeuge','alsGLB','einzelmodell','ladeGLB','renderer','packeNetze'])assert.equal(typeof app[k],'function')
assert.deepEqual(app.waldformat,waldformat)
assert.deepEqual(app.ringe,ringe)
assert.equal(waldformat.ansichten,ringe.reduce((s,p)=>s+p[1],0))
assert.equal(waldformat.dreiecke,2)
assert.deepEqual(maske(),maske())
// The light selection is divided into model and camera. The step indicator is separate.
const wahl=html.match(/<div class="wahlbild"[^>]*>([\s\S]*?)<\/div>/)[1]
assert.deepEqual([...wahl.matchAll(/id="(\w+)"/g)].map(t=>t[1]),['waldpfad','referenz'])
assert.equal(himmelsfeld().length,256*256*2)
assert.equal(himmelsfeld(),himmelsfeld())
assert.ok(new Set(himmelsfeld()).size>240)
for(const id of Object.keys(VORLAGEN)){
 const p=vorlage(id,19),scale=sichtweiten(p).f
 assert.deepEqual(app.vorlage(id,19),p)
 let last=0
 for(let i=0;i<=4200;i++){
  const d=i/100,v=nahdistanz(d,scale)
  assert.ok(v>=last-1e-7&&v<=d+1e-6,id)
  last=v
 }
 assert.equal(last,42)
}
// A large crown must also remain in an unlimited single view 3D.
assert.equal(ferngewicht(1,0,Infinity,92),0)
assert.equal(ferngewicht(.8,.42,Infinity,65),.42)
assert.equal(ferngewicht(.8,1,Infinity,65),.8)
assert.equal(ferngewicht(1,0,200,156),1)
assert.ok(Math.abs(ferngewicht(1,0,200,142)-.5)<1e-10)
const netze=[]
for(let l=0;l<5;l++){
 const A=new Float32Array(4*29)
 const coords=[[-1,1,-1],[1,1,-1],[0,2,0],[0,1,1]]
 for(const [i,p] of coords.entries()){
  A.set(p,i*29);A[i*29+4]=A[i*29+20]=1
  A[i*29+7]=A[i*29+24]=.85
 }
 netze.push({l,m:'spray',n:4,t:4,A,I:new Uint32Array([0,2,1,0,3,2,0,1,3,1,2,3])})
}
const alt=structuredClone(netze)
const {mesh,masse}=packeNetze(gleitziele(netze))
assert.deepEqual(netze,alt)
assert.deepEqual(packeNetze(netze),app.packeNetze(netze))
assert.equal(mesh.byteLength,20*60+60*4)
assert.deepEqual(masse.levels,[[12,0],[12,12],[12,24],[12,36],[12,48]])
const a={...masse,index:0,id:'probe',bo:true,istBaum:true,breite:1,relief:1,moos:0,fern:1}
// The runtime shell does not alter any calculation cores or model buffer.
assert.ok(beginn>0&&beginn<1)
assert.ok(konturPixel({aufbau:'horst',h:.45})>0)
assert.ok(konturPixel({trieb:'rohr',h:12})>konturPixel({trieb:'rohr',h:2}))
assert.equal(konturPixel({h:22}),0)
const kopie=mesh.slice(),geo=kontur(a,mesh)
assert.deepEqual(mesh,kopie)
assert.deepEqual(geo,kontur(a,mesh))
const tree=new Uint32Array(geo.buffer)
assert.equal(tree[3],4)
assert.equal(tree[7]*4,geo.length)
const viele=netze.map(n=>({...n,I:new Uint32Array([...n.I,...n.I,...n.I])}))
const gepackt=packeNetze(viele),teil=kontur(gepackt.masse,gepackt.mesh)
const hi=new Uint32Array(teil.buffer)
assert.equal(hi[3],0)
// Runtime contour. The old buffer is completely preserved as a prefix.
// Test the second stage of the GPU tree, including the jump targets.
const gross=packeNetze(netze.map(n=>({...n,I:new Uint32Array(Array.from({length:14},()=>[...n.I]).flat())})))
const fest=kontur(gross.masse,gross.mesh)
const w=wedelDaten(fest),u=w.daten,off=fest.length
const kurz=wedelDaten(fest,true)
assert.equal(kurz.daten[7],2)
assert.equal(kurz.basis,32)
assert.deepEqual(kurz.gruppen,w.gruppen)
assert.equal(kurz.daten[14],u[off+6]-(off-8)/4)
assert.deepEqual(kurz.daten.subarray(16),u.subarray(off+8))
assert.equal(kurz.bytes,w.bytes)
assert.equal(kurz.mehr,w.mehr)
assert.deepEqual(waldGrenzen(720),[112,176,62,98])
for(const h of [240,480,1080,2160]){
 const [a,b,c,d]=waldGrenzen(h)
 assert.ok(c>0&&c<d&&d<a&&a<b&&a<waldGrenzen(h+720)[0])
}
assert.ok(laubGrenzen[1]>laubGrenzen[0]&&laubGrenzen[1]<=64)
const breit={bo:true,krone:{},istBaum:true}
assert.ok(laubKontur(breit,{}))
for(const feld of [{teil:[12]},{istBaum:false},{krone:null},{bo:false}])assert.ok(!laubKontur({...breit,...feld},{}))
assert.ok(!laubKontur(breit,null))
assert.deepEqual(u.subarray(0,off),new Uint32Array(fest.buffer,fest.byteOffset,off))
const [basis,nV,nK,nD,nF,nG,adr]=u.subarray(off,off+7)
assert.equal(nD,56)
assert.equal(nK,nF+nG)
assert.ok(nG>0&&nF>0)
assert.ok(basis+nV<=gross.masse.count)
assert.equal(w.bytes,16*(nV*3+nK*6))
assert.equal(w.einzelBytes,32*(nV+nK))
assert.equal(kurz.einzelBytes,w.einzelBytes)
assert.equal(w.mehr,u.byteLength-fest.byteLength)
assert.equal(u[off+10],nK)
assert.deepEqual(w.gruppen,[nV,nF,nG])
const z=off+8+4*(nK+nD)
for(let i=0;i<nK;i++){
 const [cell,lo,hi,typ]=u.subarray(z+4*i,z+4*i+4)
 assert.ok(cell<nK&&lo<hi&&adr*4+hi<=u.length)
 assert.equal(typ,Number(i>=nF))
 for(const a of u.subarray(adr*4+lo,adr*4+hi))assert.ok(typ?a>cell&&a<nK:a<nV)
}
let j=0,anz=0
while(j<hi.length){
 assert.ok(hi[j+7]*4<=hi.length&&hi[j+7]*4>j)
 assert.ok(teil[j]<=teil[j+4]&&teil[j+1]<=teil[j+5]&&teil[j+2]<=teil[j+6])
 const n=hi[j+3]
 if(n)assert.equal(hi[j+7]*4,j+8+n*12)
 anz+=n
 j+=8+n*12
}
assert.equal(anz,12)
assert.equal(j,hi.length)
const fenster=aufnahmen(a,mesh,256)
assert.ok(fenster.every(Number.isFinite))
assert.equal(fenster[10],8)
for(let i=0;i<144;i++){
 assert.ok(fenster[12+4*i+2]>0)
 assert.ok(fenster[12+4*i+3]<0)
}
const x={x:0,y:0,z:0,size:1,c:1,s:0,h:a.h}
const M=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
// View perpendicular to the strip, then completely past it.
const mat=[.01,0,0,0, 0,0,0,0, 0,.01,0,0, 0,0,0,1]
const sichtbar=flussfenster(mat,0,100,0,960,540)
assert.ok(sichtbar[2]<350&&sichtbar[2]>208&&sichtbar[3]===540)
assert.ok(innen(sichtbar,flussfenster(mat,0,100,0,960,540,.035)))
mat[12]=2
assert.equal(flussfenster(mat,-200,100,0,960,540),null)
const groesse=f=>pixel(krone(a,mesh),x,0,0,-60,60,M,f,0,1,1,0)
assert.ok(groesse(700)>0)
assert.equal(groesse(1400),groesse(700)*2)
assert.ok(amBaum(8,{x:1,y:1,z:0},x,nahform(a,mesh))<=2.61)
const glb=await schreibe({netze,angaben:{bauplan:vorlage('kapok'),wald:waldformat}})
const wieder=await lies(glb)
assert.deepEqual(wieder.angaben.wald,waldformat)
assert.deepEqual(packeNetze(wieder.netze).masse.levels,masse.levels)
console.log('Forest renderer, model buffer, projection, near range and GLB verified.')

