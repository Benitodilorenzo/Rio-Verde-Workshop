// Fast surface check using the procedural crown axes, independent of the
// wood kernel. twig-geometry exercises the seated meshes from the kernel.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {vorlage,VORLAGEN} from '../engine/generator/templates.mjs'
import {gestalt} from '../engine/generator/blueprint.mjs'
import {gewaechs} from '../engine/generator/pack.mjs'
import {finishNearWood} from '../engine/generator/near-wood.mjs'

function targetArea({A,I}){
  const point=i=>[0,1,2].map(j=>A[i*29+j]+A[i*29+15+j])
  let total=0
  for(let i=0;i<I.length;i+=3){
    const p=point(I[i]),u=point(I[i+1]).map((v,j)=>v-p[j]),v=point(I[i+2]).map((v,j)=>v-p[j])
    total+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])*.5
  }
  return total
}

export function checkNearWood(meshes){
  const old=meshes.find(g=>g.m==='bark'&&g.l===0)
  const trunk=meshes.find(g=>g.m==='bole'&&g.l===0)
  const result=meshes.map(g=>({...g}))
  const {added,saved}=finishNearWood(result)
  const sides=result.find(g=>g.m==='bark'&&g.l===0)
  const bole=result.find(g=>g.m==='bole'&&g.l===0)
  assert.ok(saved<=(trunk?.t??0)*.015)
  assert.ok(added<=6500&&added>=saved)
  for(const [j,g] of result.entries()){
    if(g===sides||g===bole)continue
    assert.equal(g.A,meshes[j].A)
    assert.equal(g.I,meshes[j].I)
  }
  if(!old||!old.A.some((v,i)=>i%29===13&&v===14)){
    assert.equal(added,0)
    return {added,saved}
  }
  assert.ok(added>0)
  assert.equal(sides.t-old.t,added)
  for(const [a,b] of [[sides,old],[bole,trunk]])if(a){
    assert.equal(a.A.length,a.n*29)
    assert.equal(a.I.length,a.t*3)
    assert.ok(a.A.every(Number.isFinite)&&a.I.every(i=>i<a.n))
    const area=targetArea(b)
    assert.ok(Math.abs(targetArea(a)-area)<.00001*(1+area),'Morph target surface changed')
  }
  for(let i=0;i<old.n;i++){
    const a=29*i
    for(let k=0;k<29;k++)if(k<3||k>=6||old.A[a+13]!==14)
      assert.equal(sides.A[a+k],old.A[a+k])
  }
  for(let i=old.n;i<sides.n;i++){
    const a=29*i
    assert.equal(sides.A[a+13],14)
    assert.ok(Math.abs(Math.hypot(...sides.A.subarray(a+3,a+6))-1)<.00001)
    for(let k=0;k<3;k++)assert.equal(sides.A[a+6+k],sides.A[a+23+k])
  }
  return {added,saved}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  let count=0,rounded=0
  for(const id of Object.keys(VORLAGEN))for(const variant of [0,3]){
    const plan=vorlage(id,variant)
    if(plan.stamm.trieb)continue
    const {B}=gestalt(plan,{})
    const meshes=gewaechs(B,plan.dreiecke,null)
    const {added}=checkNearWood(meshes)
    if(added)rounded++
    count++
  }
  console.log(count+' broadleaf plans verified, '+rounded+' with round wooden twig sections')
}
