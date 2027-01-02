import assert from 'node:assert/strict'
import {VORLAGEN,vorlage} from '../engine/generator/templates.mjs'
import {geruest} from '../engine/generator/blueprint.mjs'
import {astpaare,resolveOverlaps} from '../engine/generator/clearance.mjs'

// Check the actual scaffold shared by meshing, animations and new shoots.
// The buried rings of a wood union do not follow the exposed taper.
let trees=0, palms=0, axes=0, rings=0, stalks=0
// Free crowns with intersecting primary forks and supported crowns where
// a lateral touched its parent after tapering. Keep all five in the fast run.
const regressions={bretter:[3,7,10],wuergfeige:[6,10]}
const extended=process.argv.includes('--extended')
for(const [id,entry] of Object.entries(VORLAGEN)){
  for(const phase of ['',...Object.keys(entry.phasen??{})]){
    const variants=extended&&!vorlage(id).stamm.trieb?
      Array.from({length:13},(_,i)=>i):[0,1,2,...(regressions[id]??[])]
    for(const variant of variants){
      const plan=vorlage(id,variant,phase)
      if(plan.stamm.trieb==='staude')continue
      const {F,B}=geruest(plan)
      const label=[id,phase,variant].join(' ')
      const branches=F.S.filter(s=>s.ast)
      assert.ok(branches.length,label)
      if(plan.stamm.trieb==='rohr'){
        // Palm petioles have their own radius function, ending at zero
        // in compact crowns. They must never receive a woody collar.
        palms++
        for(const s of branches){
          assert.ok(s.stiel,label)
          assert.ok(s.a[0][3]>0,label)
          for(let i=1;i<s.a.length;i++)assert.ok(s.a[i][3]>=0 && s.a[i][3]<=s.a[i-1][3],label)
          stalks++
        }
        continue
      }

      trees++
      const groups=Map.groupBy(B.N,node=>node.strang)
      assert.equal(groups.size,branches.length,label)
      assert.deepEqual(astpaare(F),[],label+' colliding branches')
      for(const root of F.S.filter(s=>s.pfeiler)){
        const [x,y,z]=root.a[0]
        assert.ok(branches.some(s=>s.stuetze && s.a.some(q=>q[0]===x && q[1]===y && q[2]===z)),
          label+' detached prop root')
      }
      if(!variant||regressions[id]?.includes(variant)){
        const before=F.text()
        resolveOverlaps(B,F)
        assert.equal(F.text(),before,label+' moved a collision-free axis')
      }
      for(const [index,nodes] of groups){
        const axis=F.S[index]
        assert.ok(axis.ast,label)
        const path=axis.a.slice(-nodes.length)
        const where=label+' axis '+index
        if(axis.elter>=0){
          const seat=F.S[axis.elter].a.find(q=>q[0]===path[0][0]&&q[1]===path[0][1]&&q[2]===path[0][2])
          assert.ok(seat,where+' detached child')
          assert.ok(path[0][3]<=.79*seat[3],where+' oversized child')
        }
        axes++
        let last
        for(let i=0;i<path.length;i++){
          const q=path[i]
          assert.deepEqual(nodes[i].p,q.slice(0,3),where)
          assert.equal(nodes[i].r,q[3],where)
          assert.ok(q[3]>0 && Number.isFinite(q[3]),where)
          if(i)assert.ok(q[3]<last && q[3]>=.865*last,where+' reversed or pinched radius')
          last=q[3]
          rings++
        }
      }
    }
  }
}
console.log(`${trees} tree plans, ${axes} wood axes, ${rings} taper samples, ${palms} palm plans and ${stalks} petioles verified`)
