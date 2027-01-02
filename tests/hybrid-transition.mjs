import assert from 'node:assert/strict'
import {createPopulation} from '../engine/vegetation/population.js'
import {defaultBands,normalizedBands} from '../engine/botany/lod.mjs'

// Real instance selection, with a second box separated from the trunk.
// Changing the view, screen size or foliage must never change the metre rule.
const bands=defaultBands()
assert.deepEqual(bands,[[0,7],[9,22],[24,39],[41,59],[63,93]])
assert.throws(()=>normalizedBands([[0,7],[6,22],...bands.slice(2)]))
assert.throws(()=>normalizedBands([[0,7],[9,9],...bands.slice(2)]))
// Deliberately entering an old set of numbers still uses those exact metres.
const prior=[[2.6,7.2],[7.2,15],[15,25],[25,38],[42,60.4]]
assert.deepEqual(normalizedBands(prior),prior)
assert.deepEqual(normalizedBands(prior,true),bands)
const edited=[[1,4],[8,18],[19,31],[32,50],[55,79]]
let cases=0
for(const b of [bands,edited])for(const mode of ['hybrid','individual','clusters']){
 const x={x:7,y:3,z:-2,size:2,c:0,s:1,r:15,h:24}
 const a={index:0,bo:true,krone:{},group:[x],levels:[0,1,2,3,4].map(l=>[300,l*300]),
   nahform:[-1,0,-1,1,12,1, 3,5,-1,6,9,1]}
 const controls={bands:b,wood:[90,90,90,90,90],clusterStart:2}
 if(mode==='hybrid')controls.grouped=[210,690]
 const solo={controls}
 const select=createPopulation({arten:[a],solo,kapazitaet:4,upload(){}})
 const samples=[]
 for(let i=0;i<5;i++){
   const [start,end]=b[i],prev=b[i-1]?.[1]??0
   if(start>prev)samples.push([(prev+start)*.5,i,0])
   for(const k of [0,.01,.25,.5,.75,.99])samples.push([start+(end-start)*k,i,k])
   samples.push([end,i+1,0])
 }
 for(const [d,level,t] of samples.concat(samples.slice().reverse())){
   for(const p of [{x:7,y:15,z:10+d},{x:7,y:27+d,z:-2}]){
     const result=select({p,dir:{x:0,y:-1,z:0},F:.85,ratio:1.75,focus:2200,filter:{},rule:800,band:.2,cost:.1,nahplus:true,seite:1,ecken:6})
     assert.ok(Math.abs(controls.distance-d)<1e-5)
     assert.equal(solo.stufe,level)
     assert.ok(Math.abs((level===4?solo.fernanteil:solo.gleiten)-t)<1e-5)
     const pair=mode==='hybrid'&&level===1&&t>0
     assert.equal(!!controls.handoff,pair)
     if(pair)assert.ok(Math.abs(controls.handoff.k-t)<1e-5)
     assert.equal(result.total,(level<5?100:0)+(pair?70:0)+(level===5||level===4&&t>0?2:0))
     cases++
   }
 }
}
console.log('Passed',cases,'LOD samples across foliage types, holds, morphs, rotations and scales.')
