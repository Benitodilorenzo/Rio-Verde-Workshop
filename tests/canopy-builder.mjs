import assert from 'node:assert/strict'
import {integrateCanopy} from '../build/canopy.mjs'

// Exercise the snippets in the workshop builder without emitting a scene.
const patches=new Map()
integrateCanopy((needle,code)=>patches.set(needle,code),()=>'')
function snippet(prefix){
 const entry=[...patches].find(([needle])=>needle.startsWith(prefix))
 assert.ok(entry,prefix)
 return entry[1]
}
const helpers=snippet('async function oA').split('async function oA')[0]
const init=new Function('Q',helpers+
 snippet('async function iJ').split('{')[1])
const selection=new Function('mt','ct','Ni','vt','Q',helpers+`
 const bands=mt.rioBands
 ${snippet('let Qa = mt.fern')}
 ${snippet('let Xe = Ie <')}
 const Qi=${snippet('Xe === 4 ? 0 : gi(')}, [7.2,15,25,38][Xe], Ie);
 return [Xe,Qi,_t]
`)
const headers=new Function(helpers+';return rioUnderstoryHeaders')()
const batch=new Function('mt','Xe','Qi',`
 const dn=mt.levels.map(()=>({})),bands=mt.rioBands,ct={sicht:1},_t=0
 let code
 const je=(l,t,q,f,d)=>{code=d}
 ${snippet('je(Xe, ct, Qi,')}
 const draws=[],Q={drawIndexed:(n,count,start)=>draws.push([n,start])}
 const yt=mt,ei=Xe,Ut=1,Si=0,zt=dn[Xe]
 ${snippet('Q.drawIndexed(yt.levels')}
 return {code,draws}
`)
function model(clusterStart,grouped){
 return {
   id:'test',levels:[[90,0],[60,90],[45,150],[30,195],[15,225]],
   canopy:{mode:'hybrid',bands:[[0,7],[9,22],[24,39],[41,59],[63,93]],
     wood:[30,24,18,12,6],clusterStart,grouped}
 }
}
for(const [start,group] of [[2,[27,168]],[3,[18,207]]]){
 for(const marker of [start,undefined]){
   const m=model(marker,group)
   init(m)
   for(let l=0;l<=4;l++)for(const amount of [0,.5]){
     const handoff=l===start-1
     assert.deepEqual(batch(m,l,amount),{
       code:(handoff?-10:-1)-l,
       // The two foliage passes draw their crowns separately during a handoff.
       draws:handoff&&amount>0?[[m.canopy.wood[l],m.levels[l][1]]]:[m.levels[l]]
     })
   }
 }
}
for(const m of [model(2,[18,207]),model(3,[27,168]),model(undefined,[27,167]),model(1,[36,114])]){
 assert.throws(()=>init(m),/Invalid grouped leaf range/)
}
const soft=model(2,[27,168])
soft.canopy.soft=true
soft.canopy.schedule={
 from:{keys:[0,65535],offset:[114,141,150]},
 to:{keys:[0,65535],offset:[168,183,195]}
}
init(soft)
assert.equal(soft.rioSoft,soft.canopy.schedule)
for(const bad of [
 undefined,{}, {from:soft.rioSoft.from},
 {...soft.rioSoft,to:{keys:[0,65535],offset:[168,184,195]}},
 {...soft.rioSoft,to:{keys:[22,22],offset:[168,183,195]}},
 {...soft.rioSoft,from:{keys:[2],offset:[111,150]}},
 {...soft.rioSoft,from:{keys:[2],offset:[114,153]}}
]){
 assert.throws(()=>init({...soft,canopy:{...soft.canopy,schedule:bad}}),/Invalid shoot ranges/)
}
for(const mode of ['clusters','individual']){
 const m=model(undefined,undefined)
 m.canopy.mode=mode
 init(m)
 assert.deepEqual(batch(m,1,.5),{code:-2,draws:[m.levels[1]]})
}

// The gap is measured from the nearest occupied LOD 0 cell. The tree
// origin, the legacy scale, and a change in yaw must not shift a hold.
const boxes=new Float32Array([-1,0,-1,1,6,1, 2,7,-1,6,9,1])
const defaults=[[0,7],[9,22],[24,39],[41,59],[63,93]]
const custom=[[1,4],[8,16],[22,31],[37,48],[56,73]]
const legacy=[[2.6,7.2],[7.2,15],[15,25],[25,38],[42,60.4]]
const fern={trieb:'staude',index:0,fein:22}
init(fern)
assert.equal(fern.rioBands,undefined)
for(const mode of [undefined,'rohr','individual','hybrid','clusters']){
 for(const saved of mode==='rohr'||!mode?[undefined]:[legacy,custom]){
   const m=Object.assign(model(2,[27,168]),{nahform:boxes,rad:7,index:1,fein:44})
   if(saved)Object.assign(m.canopy,{mode,bands:saved,linear:saved!==legacy})
   else {delete m.canopy;m.trieb=mode}
   init(m)
   const profile=saved===custom?custom:defaults
   assert.deepEqual(m.rioBands,profile)
   if(!saved)assert.deepEqual(batch(m,1,.5),{code:1,draws:[m.levels[1]]})
   // The GPU small-tree selector reads the same final band and box data.
   const packed=headers(2,[fern,m],2)
   assert.deepEqual([...packed.slice(0,8)],[44,42,Math.fround(60.4),0,88,...profile[4],2])
   assert.equal(packed[8],2)
   assert.deepEqual([...packed.slice(12)].filter((_,i)=>i%4!==3),[...boxes])
   for(const size of [.4,1,1.9])for(const angle of [0,.83,Math.PI]){
     const ct={size,c:Math.cos(angle),s:Math.sin(angle),y:-3}
     const probe=(d,above)=>{
       const x=6*size+(above?0:d),y=9*size+(above?d:0)
       return selection(m,ct,-x*ct.c,-x*ct.s,{y:ct.y+y})
     }
     for(const above of [false,true])for(const [level,[lo,hi]] of profile.entries()){
       const prev=level?profile[level-1][1]:0
       for(const d of [prev,(prev+lo)/2,lo])
         assert.deepEqual(probe(d,above),[level,0,0])
       for(const t of [.1,.25,.5,.75,.9]){
         const [actual,morph,fade]=probe(lo+t*(hi-lo),above)
         assert.equal(actual,level)
         assert.ok(Math.abs((level===4?fade:morph)-t)<1e-6)
         assert.equal(level===4?morph:fade,0)
       }
       if(level===4)assert.deepEqual(probe(hi,above),[4,0,1])
     }
   }
 }
}
console.log('Builder verified for hybrid ranges, stock and custom trees, world-metre holds, morphs and GPU box data')
