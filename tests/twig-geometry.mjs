// node tests/twig-geometry.mjs [kapok kautschuk | --all] [--variant=0] [--jobs=4]
// This exercises the workshop's real CPU/WASM path, including budget allocation,
// bark attachment, world scale and the packed vertex deltas used by the GPU.
// Only wooden twigs are counted. Botanical sprays and vines are separate meshes.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {availableParallelism} from 'node:os'
import {pathToFileURL} from 'node:url'
import {Worker, workerData, parentPort} from 'node:worker_threads'
import {VORLAGEN,vorlage} from '../engine/generator/templates.mjs'
import {checkShoots} from './leaf-shoots.mjs'
import {checkNearWood} from './near-wood.mjs'
import {gestalt,kleid} from '../engine/generator/blueprint.mjs'
import {kern} from '../engine/generator/kernel-runner.mjs'
import {stetig} from '../engine/generator/production.mjs'
import {stamm,gewaechs,BREIT} from '../engine/generator/pack.mjs'
import {suchbaum} from '../engine/generator/distance.mjs'
import {Netz} from '../engine/generator/crown.mjs'
import {FORMEN} from '../engine/generator/foliage.mjs'

// Each worker computes one wood partition. No generated model or cache is
// written by this test. The mesh selection and reduction stay on the main thread.
if (workerData?.twigKernel) {
  parentPort.on('message',async ({e,i,n})=>{
    const data=(await kern(workerData.twigKernel,['e','t','teil',String(i),String(n)],{e}))('t')
    parentPort.postMessage(data,[data])
  })
}
async function woodPool(jobs){
  const wasm=await WebAssembly.compile(readFileSync(new URL('../engine/editor/kernel.wasm',import.meta.url)))
  const pool=[]
  function part(w,i,e){
    return new Promise((resolve,reject)=>{
      w.once('error',reject)
      w.once('message',data=>{w.off('error',reject);resolve(data)})
      w.postMessage({i,n:jobs,e})
    })
  }
  return {
    async build(e){
      while(pool.length<jobs)pool.push(new Worker(new URL(import.meta.url),{workerData:{twigKernel:wasm},execArgv:[]}))
      const inputs={e}
      const parts=await Promise.all(pool.map((w,i)=>part(w,i,e)))
      parts.forEach((v,i)=>{inputs['t.t'+i]=new Uint8Array(v)})
      const out=await kern(wasm,['e','t','fertig',String(jobs)],inputs)
      return {stufen:out('t.stufen'),haut:out('t.haut')}
    },
    close:()=>Promise.all(pool.map(w=>w.terminate()))
  }
}
const sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(x=>s*x)
const len=p=>Math.hypot(...p),dist=(a,b)=>len(sub(a,b))
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
const angle=(u,v)=>Math.acos(Math.max(-1,Math.min(1,dot(u,v)/(len(u)*len(v)))))*180/Math.PI
const round=x=>+x.toFixed(3)
const xyz=(a,i)=>[a[i],a[i+1],a[i+2]]
const pos=(a,i,t)=>xyz(a,i*BREIT).map((v,k)=>v+t*a[i*BREIT+15+k])
const coords=p=>p.map(round).join(',')

// Recover each ring's axis from the actual packed corners. Averaging every
// vertex would bias it towards UV seams, inserted diagonal cuts and the
// asymmetric three-of-five decimation. Use angular barycentric weights.
function weights(points){
  if(points.length===1)return [[points[0].i,1]]
  const best=w=>points.reduce((a,b)=>Math.abs(a.u-w)<Math.abs(b.u-w)?a:b)
  const [a,b,c]=[0,1/3,2/3].map(best)
  const area=(x,y)=>Math.sin(2*Math.PI*(y.u-x.u))
  const w=[area(b,c),area(c,a),area(a,b)],total=w[0]+w[1]+w[2]
  assert.ok(total>1e-5,'No angular support for a twig ring')
  return [a,b,c].map(({i},k)=>[i,w[k]/total])
}
function section(points){
  const support=weights(points)
  return positions=>{
    const center=[0,1,2].map(k=>support.reduce((s,[i,w])=>s+positions[i][k]*w,0))
    const r=Math.max(...points.map(({i})=>dist(center,positions[i])))
    assert.ok(Number.isFinite(r),'Non-finite twig geometry')
    return {center,r}
  }
}
function readLevel(Z,mesh,l,appended){
  let offset=0
  const result=new Map()
  for(const q of Z.teile){
    if(!q.st[l])continue
    const first=offset
    offset+=3*Netz.zahl(q,l)
    if(!q.knoten)continue
    const part=Z.stufe(l,o=>o===q),V=q.netz?.[l].V
    const base=mesh.I[first]-part.I[0]
    assert.equal(part.I.length,offset-first)
    for(let i=0;i<part.I.length;i++)assert.equal(mesh.I[first+i],base+part.I[i],'Incorrect packed twig range')
    const A=mesh.A.subarray(BREIT*base,BREIT*(base+part.nr.length))
    const rows=new Map(q.st[l][0].map(j=>[j,[]]))
    part.nr.forEach((nr,i)=>{
      const j=V?V[i].j:Math.floor((nr-q.b)/q.br)
      const u=V?V[i].w/3:((nr-q.b)%q.br)/q.s
      rows.get(j).push({i,u})
    })
    const sections=[...rows.values()].map(section)
    const points=t=>part.nr.map((_,i)=>pos(A,i,t))
    const sample=t=>{const p=points(t);return sections.map(f=>f(p))}
    result.set(q,{points,sample,packed:{A,I:part.I,m:'bark'}})
  }
  // grid.mjs appends spines, pods and aerial roots after the tube list.
  assert.equal(offset+3*appended,mesh?.I.length??0,'Unexpected bark topology')
  return result
}

function measure(){
  return {twigs:0,carriers:0,rings:0,turns:[],bends45:0,bends90:0,worst:0,carrierMax:0,mmRise:0,mmPinch:0,longest:0,mmDrift:0,mmBaseDrift:0}
}
function inspect(m,q,rows,label,original){
  m.twigs++
  if(q.traegend)m.carriers++
  m.rings+=rows.length
  m.mmBaseDrift=Math.max(m.mmBaseDrift,dist(rows[0].center,original[0].center)*1000)
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],c=rows[i+1]
    const u=sub(b.center,a.center)
    if(len(u)>m.longest){
      m.longest=len(u)
      m.longestAt=label+' at '+coords(a.center)
    }
    if(1000*(b.r-a.r)>m.mmRise){
      m.mmRise=1000*(b.r-a.r)
      if(m.mmRise>.01)m.riseAt=label+' at '+coords(b.center)
    }
    m.mmDrift=Math.max(m.mmDrift,1000*dist(b.center,original[i].center))
    if(!c)continue
    m.mmPinch=Math.max(m.mmPinch,1000*(Math.min(a.r,c.r)-b.r))
    const v=sub(c.center,b.center)
    if(Math.min(len(u),len(v))<1e-5)continue // a ring converging to the same point
    const turn=angle(u,v)
    m.turns.push(turn)
    if(turn>45)m.bends45++
    if(turn>90)m.bends90++
    if(q.traegend)m.carrierMax=Math.max(m.carrierMax,turn)
    if(turn>m.worst){
      m.worst=turn
      m.location=label+' at '+coords(b.center)
      m.adjacentMm=[len(u),len(v)].map(d=>round(1000*d))
    }
  }
}
function summarize({turns,...rest}){
  turns.sort((a,b)=>a-b)
  const out={...rest,bends:turns.length,p95:turns[Math.floor(.95*turns.length)]??0}
  for(const [k,v] of Object.entries(out))if(typeof v==='number')out[k]=round(v)
  return out
}
// Tip coordinates in metres identify these three measured examples even if
// the generator reorders tubes or changes their number of intermediate rings.
const examples={
  kapok:[[-4.26449,14.19804,-2.31240],[-8.31979,13.96867,-1.06453]],
  kautschuk:[[-7.40762,11.28050,-2.04145]]
}
function audit(id,variant,plan,G,netze){
  const Z=G.B.zweig
  const levels=Array.from({length:5},(_,l)=>readLevel(Z,netze.find(g=>g.m==='bark'&&g.l===l),l,G.B.kostenOrgane?.[l]??0))
  const twigs=Z.teile.filter(q=>q.knoten)
  assert.ok(twigs.length>0&&levels[0].size>0,id+' missing wooden twigs')
  const triangles=levels.map((_,l)=>netze.filter(g=>g.l===l).reduce((s,g)=>s+g.t,0))
  if(plan.stufen)for(let l=0;l<=4;l++){
    const limit=Math.round(plan.stufen[l]*plan.dreiecke/plan.stufen[0])
    assert.ok(triangles[l]+(l===4?2:0)<=limit,id+' LOD '+l+' budget exceeded')
  }
  const metrics={},samples=[],stages=[0,.25,.5,.75],fixtures=new Set()
  let maxGap=0,retiredRadius=0
  for(const q of twigs){
    const tip=mul(xyz(Z.z,3*(q.b+(q.e.length-1)*q.br)),plan.stamm.massstab??1)
    const token='tip '+coords(tip)
    const focus=!variant&&examples[id]?.find(p=>dist(p,tip)<.025)
    for(let l=0;l<=4;l++){
      const src=levels[l].get(q),dst=levels[l+1]?.get(q)
      if(q.traegend)assert.ok(src,id+' lost a canopy support '+token)
      if(!src){assert.ok(!dst,id+' twig reappears '+token);continue}
      const rows=src.sample(0)
      if(focus){
        if(l===0){
          assert.ok(!fixtures.has(focus),id+' ambiguous fixture '+token)
          fixtures.add(focus)
          assert.ok(rows.length>2,id+' lost the entire curve '+token)
        }
        const m=measure()
        inspect(m,q,rows,token,rows)
        samples.push({l,token,maxTurn:round(m.worst),radiiMm:rows.map(r=>round(r.r*1000))})
      }
      for(const t of l===4?[0]:stages){
        const m=metrics[l+t]??=measure()
        inspect(m,q,t?src.sample(t):rows,token,rows)
      }
      if(dst){
        // The target may be inside the next triangle, not at a vertex.
        const distance=suchbaum([dst.packed])
        for(const p of src.points(1))maxGap=Math.max(maxGap,Math.abs(distance(p)))
      }else if(l<4)for(const {r} of src.sample(1))retiredRadius=Math.max(retiredRadius,r)
    }
  }
  if(!variant&&examples[id])assert.equal(fixtures.size,examples[id].length,id+' lost a regression fixture')
  return {id,variant,triangles,maxGapMm:round(maxGap*1000),retiredRadiusMm:round(retiredRadius*1000),samples,
    metrics:Object.fromEntries(Object.entries(metrics).map(([k,v])=>[k,summarize(v)]))}
}

// Bound each actual LOD independently. A merging ring can turn further than
// either endpoint while its neighbouring segment shrinks to zero. Report those
// measured angles and both segment lengths separately from the native limits.
export function regressions(result){
  const {metrics,maxGapMm,retiredRadiusMm,id,variant}=result
  const issues=[]
  // A missing corner is not a successful rounding if the entire curved
  // portion was replaced by one straight chord.
  if(id==='kapok'&&!variant){
    const tip=coords(examples.kapok[1])
    const elbow=result.samples.find(s=>!s.l&&s.token==='tip '+tip)
    if(!elbow||elbow.radiiMm.length<5)issues.push('Missing curvature at outer Kapok twig')
  }
  const limits=[23,26,29,32,35]
  for(const [l,m] of Object.entries(metrics)){
    if(Number.isInteger(+l)&&m.worst>=limits[l])issues.push('LOD '+l+' turns '+m.worst+' degrees '+m.location)
    if(m.mmRise>.02)issues.push('LOD '+l+' grows by '+m.mmRise+' mm '+m.riseAt)
  }
  if(maxGapMm>.05)issues.push('Target misses the next twig by '+maxGapMm+' mm')
  if(retiredRadiusMm>.05)issues.push('Retired twig retains '+retiredRadiusMm+' mm of radius')
  return issues.map(s=>id+' '+variant+' '+s)
}

export async function run({ids,variant=0,jobs=Math.min(4,availableParallelism()),loadWood,onTree}={}){
  const pool=await woodPool(jobs)
  try{
    const results=[]
    for(const id of ids){
      const plan=vorlage(id,variant),G=gestalt(plan,{})
      const e=new TextEncoder().encode(G.text)
      const wood=(await loadWood?.(id,e))??await pool.build(e)
      const bark=stamm(wood.stufen,plan.bewuchs.moos,Math.max(1,plan.stamm.hoehe))
      const S=stetig(plan)?bark:null
      kleid(plan,G,new Float32Array(wood.haut),{},S)
      const netze=[...bark,...gewaechs(G.B,plan.dreiecke,S,bark)]
      const result=audit(id,variant,plan,G,netze)
      result.surface=checkNearWood(netze)
      await onTree?.({id,netze,plan,result})
      results.push(result)
    }
    return results
  }finally{await pool.close()}
}
export const woody=Object.keys(VORLAGEN).filter(id=>{
  const p=vorlage(id,0)
  return !p.stamm.trieb&&!FORMEN[p.blaetter.form]?.schild
})
if(!workerData?.twigKernel&&process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const args=process.argv.slice(2)
  const ids=args.includes('--all')?woody:args.filter(a=>!a.startsWith('--'))
  if(!ids.length)ids.push('kapok','kautschuk')
  const num=(key,fallback)=>Number(args.find(x=>x.startsWith(key+'='))?.split('=')[1]??fallback)
  const jobs=num('--jobs',Math.min(4,availableParallelism())),variant=num('--variant',0)
  assert.ok(Number.isSafeInteger(jobs)&&jobs>=1&&jobs<=32)
  assert.ok(Number.isSafeInteger(variant)&&variant>=0)
  for(const id of ids)assert.ok(woody.includes(id),'Not a woody twig template: '+id)
  const results=await run({ids,jobs,variant,onTree:({id,netze,plan,result})=>{
    result.shoots=checkShoots({id,netze,plan},id==='kapok'&&!variant)
    if(args.includes('--json'))console.log(JSON.stringify(result))
    else {
      const {id,metrics,triangles}=result
      const turns=triangles.map((_,l)=>metrics[l]?.worst??'-')
      const morph=Object.entries(metrics).filter(([l])=>+l%1).sort((a,b)=>b[1].worst-a[1].worst)[0]
      console.log(id+' '+variant+' | LOD 0-4 max degrees '+turns.join('/')+' | triangles '+triangles.join('/')+' | shoots '+result.shoots[0].shoots)
      if(morph?.[1].bends)console.log('  Morph '+morph[0]+': '+morph[1].worst+' degrees, adjacent mm '+morph[1].adjacentMm+' '+morph[1].location)
    }
  }})
  const issues=results.flatMap(regressions)
  assert.ok(!issues.length,issues.join('\n'))
}
