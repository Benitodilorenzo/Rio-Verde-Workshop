import assert from 'node:assert/strict'
import {integrateSceneBlend} from '../build/scene-blend.mjs'

// Run the actual builder insertions against a recording render pass. No
// HTML export, graphics adapter or second copy of the scene is needed.
const patches=new Map()
integrateSceneBlend((k,v)=>patches.set(k,v),()=>'')
function chunk(prefix){
 const [key,code]=[...patches].find(([k])=>k.startsWith(prefix))
 return code.replace(key,'')
}
const helpers=chunk('let Sa =').split('const rioHasHybrid')[0]
const stage=new Function('xt','Pt','Or',`
 ${helpers}
 const mt=xt.a
 let Ci=0
 ${chunk('Hs.push(xt)')}
 return {Pt,Ci}
`)
const render=new Function('Ct','Re','Zi',`
 ${helpers}
 const Ti=Zi?{width:100,height:50}:{width:200,height:100}
 const ui={x:0,y:0,z:0},windKanal={aktiv:0}
 const Le={elements:[.1,0,0,0, 0,.1,0,0, 0,0,.1,0, 0,0,0,1]}
 const st=v=>v,Cs=st,Ts=st
 const Ei={},jt={},Vn={},BR={},Yr={},Ns={},rioHasHybrid=true
 const ys='normal',rioSprays='spray',rioMerge='blend',rioTag='tag'
 let allocated=0,rioScratch
 const rioCreateScratch=()=>{allocated++;return {main:'eye',mirror:'reflection'}}
 ${chunk('qJ(pt, Si, jt)')}
 return allocated
`)

const a={rad:.3,h:1,leafMin:.25,levels:[[90,0],[60,90]],
 canopy:{wood:[30,24]},rioGroup:[27,168]}
const batch={start:5,a,l:1,anz:6,data:new Float32Array(72),rioFade:4}
// Two holds share the same batch, one moving crown is outside this view,
// two overlap, and one can be drawn in the same pass as the back crown.
for(const [i,x,z,k] of [[0,0,0,0],[1,0,0,0],[2,-5,2,.25],[3,30,0,.5],[4,5,4,.9],[5,-5,8,.75]]){
 batch.data.set([x,3,z,1,1,0,.75,-3,k,0,-11,1],i*12)
}
const source=new Float32Array(15*12)
source.set(batch.data,batch.start*12)
assert.deepEqual(stage(batch,11,source),{Pt:15,Ci:36})
assert.equal(batch.rioStart,11)
for(let i=0;i<4;i++){
 const expected=source.slice((7+i)*12,(8+i)*12)
 expected[8]=0
 expected[10]=-3
 assert.deepEqual(source.slice((11+i)*12,(12+i)*12),expected)
}
assert.throws(()=>stage(batch,11,source.subarray(0,14*12)),/buffer full/)

for(const mirror of [false,true]){
 const passes=[]
 const encoder={
  beginRenderPass(){
   const draws=[]
   passes.push(draws)
   let pipeline,view,clip
   return {
    setPipeline(p){pipeline=p},
    setBindGroup(n,g){if(n===3)view=g},
    setVertexBuffer(){},setIndexBuffer(){},setViewport(){},end(){},
    setScissorRect(...bounds){clip=bounds},
    drawIndexed(n,count,start,_,index){draws.push([pipeline,n,count,start,index,view])},
    draw(n,count,start,index){draws.push([pipeline,n,index,clip])}
   }
  }
 }
 assert.equal(render({batches:[{...batch,rioFade:false}]},encoder,mirror),0)
 assert.equal(passes.length,0)
 assert.equal(render({batches:[batch]},encoder,mirror),1)
 assert.equal(passes.length,7)
 assert.deepEqual(passes[0],[['normal',36,2,114,5,undefined]])
 const view=mirror?'reflection':'eye'
 for(const [pass,indices] of [[1,[10,9]],[4,[7]]]){
  assert.deepEqual(passes[pass],indices.map(i=>['spray',36,1,114,i,view]))
  assert.deepEqual(passes[pass+1],indices.map(i=>['spray',27,1,168,i+4,view]))
  assert.deepEqual(passes[pass+2].map(d=>d.slice(0,3)),
    ['blend','tag'].flatMap(p=>indices.map(i=>[p,3,i])))
  for(const [,,,[x,y,w,h]] of passes[pass+2]){
   assert.ok(x>=0&&y>=0&&w>0&&h>0)
   assert.ok(x+w<=(mirror?100:200)&&y+h<=(mirror?50:100))
   assert.ok(mirror?y>=25:y+h<=50)
  }
 }
}
const shader=chunk('@fragment fn treeColor')
assert.match(shader,/x\*wa\+y\*wb,coverage/)
assert.match(shader,/i\.blend\.x/)
assert.doesNotMatch(shader,/dither|noise/i)
assert.match(shader,/rioClip\(o\)/)

// Evaluate the actual scene builder's staged draw list for two different
// phases of the same model, with the original instanced holds in between.
const fresh=new Function('mt','phases',`
 ${helpers}
 const Xe=1,_t=0,ct={sicht:1},row={data:new Float32Array(phases.length*12),anz:0}
 const dn=[null,row]
 let Ct=0
 const je=(level,tree,t,fade,code)=>{
   row.data.set([0,2,3,1,.6,.8,.93,.21,t,fade,code,1],row.anz++*12)
 }
 for(const Qi of phases){
   Ct+=mt.levels[Xe][0]/3
   ${patches.get('je(Xe, ct, Qi, 1 - (1 - _t) * ct.sicht, Xe);')}
 }
 return {row,Ct}
`)
const activeModel={...a,bo:true,rioHandoff:1,rioSoft:{
 from:{keys:[0,32768,65535],offset:[114,126,138,150]},
 to:{keys:[0,32768,65535],offset:[168,177,186,195]}
}}
const {row,Ct}=fresh(activeModel,[0,0,.2,.5,.9])
assert.ok(!row.rioFade)
assert.equal(Ct,2*20+23+22+21)
const packed=new Float32Array(10*12)
packed.set(row.data)
Object.assign(row,{a:activeModel,l:1,start:0})
assert.deepEqual(stage(row,5,packed),{Pt:8,Ci:Ct-5*20})
const expectedDraws=[
 [24,5,90,0], // Instanced wood
 [36,2,114,0], // Two holds
 [36,1,114,2],[9,1,168,5],
 [24,1,126,3],[18,1,168,6],
 [12,1,138,4],[27,1,168,7]
]
assert.deepEqual(row.rioDraws,expectedDraws)
for(let i=2;i<=4;i++){
 const incoming=packed.slice((i+3)*12,(i+4)*12)
 const original=packed.slice(i*12,(i+1)*12)
 assert.equal(original[10],-21)
 original[10]=-32
 assert.deepEqual(incoming,original)
}
const runDraws=new Function('pass','z','wire',`
 ${helpers}
 const zt=z,Q=pass
 if(wire){${[...patches].find(([key])=>key.startsWith('pass.draw(level'))[1]}}
 else{${[...patches].find(([key])=>key.startsWith('Q.drawIndexed(yt.levels'))[1]}}
`)
for(const wire of [true,false]){
 const draws=[]
 runDraws({
   draw(...args){assert.ok(wire);draws.push(args)},
   drawIndexed(n,count,start,base,inst){assert.ok(!wire);assert.equal(base,0);draws.push([n,count,start,inst])}
 },row,wire)
 assert.deepEqual(draws,expectedDraws)
}
assert.equal(render({batches:[row]},null,false),0)
assert.equal(render({batches:[row]},null,true),0)
assert.throws(()=>stage(row,5,packed.subarray(0,7*12)),/buffer full/)
console.log('Hybrid scene draws verified for shoot ranges, holds, wireframes, overlaps, culling and reflections')
