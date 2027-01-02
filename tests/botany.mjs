// Generate fresh trees in memory, or pass a directory of original clustered
// tree GLBs named after their template IDs. Subsequent arguments filter IDs.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {build} from '../engine/node_modules/esbuild/lib/main.js'
import {chromium} from '../engine/node_modules/playwright-core/index.mjs'
import {vorlage,VORLAGEN} from '../engine/generator/templates.mjs'
import {FORMEN} from '../engine/generator/foliage.mjs'
import {species} from '../engine/botany/shoots.mjs'

const trees=Object.keys(VORLAGEN).filter(id=>!vorlage(id).stamm.trieb)
for(const id of trees){
 const form=vorlage(id).blaetter.form
 assert.ok(species[form]||FORMEN[form]?.schild,id+' has no profile')
}
const folder=process.argv[2]&&process.argv[2]!=='-'?resolve(process.argv[2]):null
const ids=process.argv.length>3?process.argv.slice(3):trees
assert.ok(ids.every(id=>trees.includes(id)))
const worker=folder?null:await build({entryPoints:['engine/editor/worker.js'],bundle:true,write:false})
const bundle=await build({stdin:{contents:`
 export {vorlage} from './generator/templates.mjs'
 export {werkzeuge} from './generator/production.mjs'
 export {druckeLaub} from './generator/atlas.mjs'
 export {lies} from './generator/glb.mjs'
 export {windbindung} from './generator/wind-mesh.mjs'
 export {windskelett} from './generator/wind.mjs'
 export {buildCanopy,geometryControl,shootReference} from './botany/canopy.mjs'
 export {HYBRID_START} from './botany/levels.mjs'
 export {fittedSource} from './botany/cluster-fit.mjs'
 export {lightSheet} from './botany/leaf-light.mjs'
 export {solarOffsets} from './botany/solar.mjs'
 export {matchPigments} from './botany/pigments.mjs'
 export {broadleafClusters} from './renderer/clusters.js'
 export {parts,edgeStrip} from './botany/substrate.mjs'
 export {packeNetze} from './renderer/model.js'`,resolveDir:resolve('engine')},
 bundle:true,format:'iife',globalName:'rv',write:false})
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const failed=[]
try{
 const page=await browser.newPage()
 await page.route('http://workshop.test/**',route=>{
  const file=route.request().url().split('/').pop()
  if(file==='')return route.fulfill({body:'<!doctype html>',contentType:'text/html'})
  if(!folder||!ids.some(id=>id+'.glb'===file))return route.abort()
  return route.fulfill({body:readFileSync(resolve(folder,file)),contentType:'model/gltf-binary'})
 })
 await page.goto('http://workshop.test/')
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 if(!folder)await page.evaluate(async ({worker,kernel,atlas})=>{
  window.tools=rv.werkzeuge(worker,kernel)
  window.image=new Image()
  window.image.src='data:image/png;base64,'+atlas
  await window.image.decode()
 },{worker:worker.outputFiles[0].text,kernel:readFileSync('engine/editor/kernel.wasm','base64'),atlas:readFileSync('engine/editor/oval-leaves.png','base64')})
 for(const id of ids){
  try{
   if(folder)assert.ok(existsSync(resolve(folder,id+'.glb')),'Missing fixture for '+id)
   const results=await page.evaluate(async id=>{
    let base
    if(window.tools){
     const plan=rv.vorlage(id)
     const {netze}=await window.tools.berechne(plan)
     const canvas=document.createElement('canvas')
     canvas.width=canvas.height=1536
     rv.druckeLaub(canvas.getContext('2d'),768,plan,window.image)
     base={plan,id,netze,blatt:await createImageBitmap(canvas)}
    }else{
     const src=await rv.lies(await (await fetch('/'+id+'.glb')).arrayBuffer())
     const blatt=await createImageBitmap(new Blob([src.bild('blattbild')]))
     base={id,netze:src.netze,plan:src.angaben.bauplan,blatt}
    }
    const groups=rv.broadleafClusters(base)
    const desired=groups.defaults.map((n,l)=>Math.max(1,Math.floor(n*(.95-l*.12))))
    const scaled=rv.broadleafClusters(base,desired,[1,1.1,1.2,1.3,1.4])
    for(const g of scaled.netze.filter(n=>n.m==='spray')){
     const {cards,etc}=rv.parts(g)
     if(cards.length!==desired[g.l])throw Error('Incorrect reduced cluster count')
     if(['schild','radschild'].includes(base.plan.blaetter.form)){
      const stalks=etc.filter(rv.edgeStrip)
      if(stalks.length!==cards.length)throw Error('Orphaned petioles')
      for(const [i,c] of cards.entries()){
       const s=stalks[i]
       for(const d of [0,1,2])for(const t of [0,.5,1]){
        // The middle vertex merges with one corner at LOD 2 → 3.
        // Follow the middle *UV*, wherever it lies on the bottom edge.
        const value=(c,x,d)=>{const a=29*(c.base+x)+d;return d===9?(1-t)*c.A[a]+t*c.A[a+18]:c.A[a]+t*c.A[a+15]}
        const u=(value(c,0,9)+value(c,c.cols-1,9))*.5
        const k=c.cols===3&&value(c,1,9)<u?1:0
        const blend=(u-value(c,k,9))/(value(c,k+1,9)-value(c,k,9))
        const centre=value(c,k,d)*(1-blend)+value(c,k+1,d)*blend
        if(Math.abs(centre-.5*(value(s,0,d)+value(s,1,d)))>.0001)throw Error('Unattached petiole at LOD '+g.l)
       }
      }
     }
    }
    const rig=rv.windskelett(base.plan)
    const report=[]
    for(const hybrid of [true,false]){
     const fit=hybrid&&base.plan.stamm.haltung==='stabil'&&
       !['schild','radschild'].includes(base.plan.blaetter.form)
     const reference=fit?rv.shootReference(base):null
     const data=rv.buildCanopy(base,null,hybrid,reference)
     const last=hybrid?rv.HYBRID_START-1:4
     for(let l=last+1;l<=4;l++){
      const {g,keys}=data.meta[l]
      if(keys||data.count[l]!==groups.defaults[l]||data.scale[l]!==1||g.I!==base.netze.find(q=>q.m==='spray'&&q.l===l).I)throw Error('Incorrect grouped layer at LOD '+l)
     }
     if(id==='kapok'&&hybrid&&fit){
      const before=rv.buildCanopy(base,null,true,reference,false)
      for(const [l,{g:{A,I},offset}] of data.meta.entries()){
       const old=before.meta[l].g
       if(!A.every((v,i)=>v===old.A[i]))throw Error('Side comparison changed vertex attributes')
       for(let i=0;i<I.length;i+=3){
        const blade=l<=last&&I[i]>=offset
        if(I[i]!==old.I[i]||I[i+1]!==old.I[i+(blade?2:1)]||I[i+2]!==old.I[i+(blade?1:2)])throw Error('Unexpected face change at LOD '+l)
       }
      }
     }
     if(fit){
      const lean=rv.shootReference(base,true,true)
      const clusters=rv.matchPigments(rv.fittedSource(base,lean),lean)
      const retained=reference.defaults[last],extent=data.scale[last]
      const mixed=rv.matchPigments(rv.fittedSource(base,reference,retained,extent,false),reference,retained,extent)
      const one=[1,1,1,1,1],edited=rv.broadleafClusters(clusters,groups.defaults,one)
      const sorted=edited.netze.slice().sort((a,b)=>Number(a.m==='spray')-Number(b.m==='spray'))
      const offsets=rv.solarOffsets(clusters,edited,sorted,0,one)
      if(!offsets||offsets.length!==2+2*(offsets[1]-offsets[0]))throw Error('Missing solar coordinates')
      const lastVertices=edited.netze.filter(g=>g.l===4).reduce((s,g)=>s+g.n,0)
      if(offsets[1]+lastVertices!==edited.netze.reduce((s,g)=>s+g.n,0))throw Error('LOD 4 and impostor have different receivers')
      const sheet=rv.lightSheet(base.blatt,clusters,lean,true,true)
      const pixels=c=>c.getContext('2d').getImageData(0,0,1536,1536).data
      const a=pixels(lean.sheet.c),b=pixels(sheet)
      let changed=0
      for(let j=0;j<a.length;j+=4){
       if(a[j+3]!==b[j+3])throw Error('Lighting changed leaf coverage')
       if(a[j+1]!==b[j+1]||a[j+2]!==b[j+2])changed++
      }
      if(!changed)throw Error('No leaf slope changes')
      const spray=(source,l)=>source.netze.find(q=>q.m==='spray'&&q.l===l)
      for(let l=0;l<=4;l++){
       const g=spray(clusters,l),old=spray(base,l),cards=rv.parts(g).cards
       if(g.I!==old.I||g.A===old.A||!g.A.every(Number.isFinite))throw Error('Changed topology or source')
       const original=rv.parts(old).cards
       const next=l<4?rv.parts(spray(clusters,l+1)).cards:null
       if(l>last){
        const target=spray(mixed,l)
        if(target.I!==g.I||target.n!==g.n||target.A===old.A||!target.A.every(Number.isFinite))throw Error('Hybrid added geometry or missed fitted layer '+l)
        if(l===last+1&&rv.parts(target).cards.some(c=>target.A[c.base*29+13]!==128+123))throw Error('Missing wind target at first grouped level')
       }
       for(const [i,c] of cards.entries()){
        const a=29*c.base,b=a+29*(c.cols-1)
        if(original[i].base!==c.base)throw Error('Changed cluster order')
        for(let d=0;d<3;d++){
         if(Math.abs(g.A[a+d]+g.A[b+d]-old.A[a+d]-old.A[b+d])>.00001)throw Error('Detached cluster')
        }
        if(!next)continue
        const dest=next[i]
        for(let p=a;p<a+c.n*29;p+=29){
         let hit=false
         for(let q=dest.base*29;q<(dest.base+dest.n)*29;q+=29){
          if(Math.abs(g.A[p+27]-dest.A[q+9])>.00001||Math.abs(g.A[p+28]-dest.A[q+10])>.00001)continue
          hit=[0,1,2].every(d=>Math.abs(g.A[p+d]+g.A[p+15+d]-dest.A[q+d])<.00002)
          if(hit)break
         }
         if(!hit)throw Error('Missed cluster morph target at LOD '+l)
        }
       }
      }
     }
     const model=rv.packeNetze(data.netze)
     const change=rv.geometryControl(model,data)
     const raw=new Float32Array(model.mesh.buffer)
     const bindings=rv.windbindung(rig,model.masse,model.mesh)
     // Every leaf and twig in a shoot must inherit the same two joint
     // codes, including its morph target in the next detail level.
     for(const m of data.meta)if(m.keys&&m.offset){
      const groups=new Map()
      for(let i=m.first-m.offset;i<m.first-m.offset+m.g.n;i++){
       const j=i*60,tag=model.mesh[j+19]
       if(tag<124||tag>126)continue
       const id=model.mesh[j+58]+256*model.mesh[j+59]
       if(tag===124)groups.set(id,i)
       const f=groups.get(id)
       if(f===undefined||bindings[2*i]!==bindings[2*f]||bindings[2*i+1]!==bindings[2*f+1])throw Error('Incorrect wind linkage')
      }
      if(data.audit.minNodeGap&&groups.size!==data.audit.groups)throw Error('Missing shoot bindings')
     }
     const initial=data.scale.slice()
     for(const [l,{g,keys,first,offset}] of data.meta.entries())if(keys){
      for(let j=0;j<g.n;j++)if((model.mesh[(first-offset+j)*60+43]===129)!==(hybrid&&l===last))throw Error('Wrong shadow handoff layer '+l)
     }
     if(data.audit.minNodeGap){
      // Check the actual atlas texel at each painted petiole, not just
      // the presence of triangle geometry where the blade should begin.
      const {g:{A,n},offset}=data.meta[0]
      const ctx=data.blatt.getContext('2d',{willReadFrequently:true})
      const tiles=new Set()
      for(let j=offset;j<n;j++){
       const p=j*29
       const x=Math.floor(A[p+9]*3072/160)*160+65
       const y=Math.floor((1-A[p+10])*3072/128)*128+64
       if(tiles.has(3072*y+x))continue
       tiles.add(3072*y+x)
       const px=ctx.getImageData(x-1,y-1,2,2).data
       if(Math.min(px[3],px[7],px[11],px[15])<117)throw Error('Invisible petiole')
      }
     }
     for(const scales of [[5,5,5,5,5],initial]){
      change(scales)
      const anchors=[]
      for(let l=0;l<=last;l++){
       const {g:{A,n,I},first,offset,keys}=data.meta[l]
       if(A.length!==29*n||keys.length!==(n-offset)*12||I.some(i=>i>=n))throw Error('Invalid mesh '+l)
       if(data.audit.minNodeGap){
        // Check every fold and its flattening trajectory against the
        // upper-surface normal. Duplicate vertices collapse at exactly 1.
        for(let i=0;i<I.length;i+=3){
         if(I[i]<offset)continue
         const a=29*I[i],b=29*I[i+1],c=29*I[i+2]
         for(const t of [0,.5,.9]){
          const dx=k=>A[k]+t*A[k+15]
          const x=dx(b)-dx(a),y=dx(b+1)-dx(a+1),z=dx(b+2)-dx(a+2)
          const u=dx(c)-dx(a),v=dx(c+1)-dx(a+1),w=dx(c+2)-dx(a+2)
          const sign=(y*w-z*v)*A[a+3]+(z*u-x*w)*A[a+4]+(x*v-y*u)*A[a+5]
          if(!(sign>0))throw Error('Reversed blade triangle at LOD '+l+', morph '+t)
         }
        }
        let k=0
        for(let r=0;r<data.count[l];r++){
         let len=3
         if(!l)while(k+len<keys.length/12&&keys[12*k]===keys[12*(k+len)]&&keys[12*k+1]===keys[12*(k+len)+1]&&keys[12*k+2]===keys[12*(k+len)+2])len++
         if(![3,4,6].includes(len))throw Error('Unexpected blade vertex count')
         for(let j=0;j<3;j++){
          if(!l)anchors[r*3+j]=keys[12*k+j]
          const value=i=>raw[(first+k+i)*15+j]
          const mid=len===6?(value(4)+value(5))*.5:len===4?value(3):(value(1)+value(2))*.5
          const t=63/(len===6?77:154)
          if(Math.abs((1-t)*value(0)+t*mid-anchors[r*3+j])>1e-5)throw Error('Petiole slipped on its twig')
         }
         k+=len
        }
        if(12*k!==keys.length)throw Error('Unmeasured blades')
       }
       for(let j=offset,q=first*15;j<n;j++,q+=15){
        const k=j*29
        if(!Number.isFinite(A[k]+A[k+1]+A[k+2]+A[k+15]+A[k+16]+A[k+17]))throw Error('Nonfinite coordinate')
        for(let axis=0;axis<3;axis++)if(A[k+axis]!==raw[q+axis]||A[k+15+axis]!==raw[q+7+axis])throw Error('Export mismatch')
        for(const m of [9,10,27,28])if(!(A[k+m]>=0&&A[k+m]<=1))throw Error('Invalid UV')
       }
      }
     }
     if(data.audit.footError.some(v=>v>.002))throw Error('Detached shoot')
     if(data.totals[0]>300000||data.count.some((n,i,a)=>n<1||(i>0&&i!==last+1&&n>a[i-1])))throw Error('Invalid budget')
     report.push({totals:data.totals,counts:data.count,reseated:data.audit.reseated,tip:data.audit.tipHalf})
    }
    base.blatt.close()
    return report
   },id)
   assert.equal(results[0].counts[0],results[1].counts[0])
   console.log(id,JSON.stringify(results))
  }catch(error){failed.push(id);console.error(id,error.message)}
 }
}finally{await browser.close()}
assert.deepEqual(failed,[])
console.log(ids.length+' broadleaf trees checked across three modes and five LODs')
