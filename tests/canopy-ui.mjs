import {chromium} from '../engine/node_modules/playwright-core/index.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
fs.mkdirSync('Test',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-webgpu','--force-high-performance-gpu','--disable-background-timer-throttling']})
const p=await browser.newPage({offline:true,viewport:{width:1540,height:950}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message,e.stack?.slice(0,320))})
p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,320))})
try{
 await p.goto(pathToFileURL(resolve(process.argv[2]??'dist/Modules/Plant.html')).href+'#nofall',{waitUntil:'domcontentloaded'})
 const ready=async()=>{
  await p.waitForFunction(()=>window.fertig&&!window.pruef?.gesperrt,null,{timeout:100000})
  console.log(await p.evaluate(()=>[document.querySelector('#stand').textContent,pruef.wald.fehler,pruef.canopies.current?.canopy.mode,pruef.wald.stand?.dreiecke]))
  assert(await p.evaluate(()=>pruef.wald.aktiv&&!!pruef.canopies.current))
 }
 await ready()
 await p.waitForTimeout(600)
 const checkTriangles=async()=>{
   const result=await p.evaluate(()=>{
     const badge=document.querySelector('#triangle-badge').getBoundingClientRect()
     const help=document.querySelector('#flight-help').getBoundingClientRect()
     const actual=document.querySelector('#triangle-count').textContent
     const expected=pruef.wald.stand.dreiecke.toLocaleString('en-US')
     return {actual,expected,visible:badge.width>0&&badge.height>0&&badge.left>=0&&badge.top>=0&&
       badge.right<=innerWidth&&badge.bottom<=innerHeight&&(!help.width||help.top>=badge.bottom||help.left>=badge.right)}
   })
   assert(result.visible)
   assert.equal(result.actual,result.expected)
 }
 await checkTriangles()
 if(process.argv.includes('--screenshots'))await p.screenshot({path:'Test/canopy-editor.png'})
 const click=async selector=>{await p.click(selector);await ready()}
 const current=()=>p.evaluate(()=>pruef.canopies.current.canopy)
 assert.equal((await current()).mode,'hybrid')
 assert.equal((await current()).clusterStart,2)
 assert.match(await p.textContent('#canopy-kind'),/0–1 leaves\s*\/\s*2–4 clusters/)
 assert.match(await p.textContent('#canopy-note'),/LOD 1 → 2/)
 const units=()=>p.locator('#canopy-grid [data-unit]').evaluateAll(inputs=>inputs.map(input=>input.dataset.unit))
 const hybridUnits=['leaves','leaves','clusters','clusters','clusters']
 assert.deepEqual(await units(),hybridUnits)
 assert.equal(await p.locator('#hybrid-experiment,#lighting-comparison,#transition-method,#game-lod,#linear-lod').count(),0)
 assert.equal(await p.locator('#jetzt,#lodfarben,#technik,#konturwahl,#legende,#windknochen').count(),0)
 assert.equal(await p.isVisible('#canopy-grid'),false)
 await p.click('#canopy-settings summary')
 assert.deepEqual((await current()).bands,[[0,7],[9,22],[24,39],[41,59],[63,93]])
 await p.fill('#canopy-start1','10')
 await p.fill('#canopy-morph1','14')
 await p.selectOption('#size-level','2')
 await p.locator('#size-range').evaluate(e=>{e.value='2.81';e.dispatchEvent(new Event('input'))})
 assert.equal(await p.inputValue('#canopy-size2'),'2.81')
 const counts=(await current()).counts
 await p.fill('#canopy-count1',String(counts[1]-10))
 await p.fill('#canopy-size4','1.15')
 await p.fill('#canopy-count4',String(counts[4]-4))
 await p.fill('#canopy-count3',String(counts[3]-2))
 await p.fill('#canopy-count2',String(counts[2]-1))
 await click('#canopy-apply')
 const now=await current()
 assert.equal(now.clusterStart,2)
 assert.equal(now.bands[2][0],26)
 assert.deepEqual(now.counts,[counts[0],counts[1]-10,counts[2]-1,counts[3]-2,counts[4]-4])
 assert.equal(now.sizes[2],2.81)
 assert.equal(now.sizes[4],1.15)
 await p.click('#canopy-split')
 await p.selectOption('#trunk-lod','2')
 await p.selectOption('#leaf-lod','0')
 await p.waitForFunction(()=>{const {controls,masse}=pruef.canopies.current;return pruef.wald.stand.dreiecke===(controls.wood[2]+masse.levels[0][0]-controls.wood[0])/3})
 await checkTriangles()
 await p.click('#canopy-split')
 await p.click('#canopy-fly')
 await checkTriangles()
 await p.setViewportSize({width:390,height:844})
 await checkTriangles()
 await p.setViewportSize({width:1540,height:950})
 const y=await p.evaluate(()=>pruef.kam.position.y)
 await p.keyboard.down('e');await p.waitForTimeout(650);await p.keyboard.up('e')
 assert((await p.evaluate(()=>pruef.kam.position.y))>y)
 await p.keyboard.press('Escape')
 const initial=[[0,7],[9,22],[24,39],[41,59],[63,93]]
 const separate={hybrid:now.bands,clusters:[[0,7],[11,22],[24,39],[41,59],[63,93]],individual:[[0,7],[8,25],[27,42],[44,62],[66,96]]}
 const choose=mode=>click('[data-foliage="'+mode+'"]')
 for(const mode of ['clusters','individual','hybrid']){
   await choose(mode)
   assert.equal((await current()).mode,mode)
   if(mode!=='hybrid'){
     assert.deepEqual((await current()).bands,initial)
     await p.fill('#canopy-hold1',mode==='clusters'?'4':'1')
     await p.fill('#canopy-morph1',mode==='clusters'?'11':'17')
   }
   assert.deepEqual((await current()).bands,separate[mode])
   assert.deepEqual(await p.evaluate(()=>pruef.canopies.current.controls.bands),separate[mode])
   assert.deepEqual(await units(),mode==='hybrid'?hybridUnits:Array(5).fill(mode==='clusters'?'clusters':'leaves'))
   for(const l of [1,2]){
     await p.evaluate(l=>{pruef.l=l;pruef.w=.5},l)
     await p.waitForFunction(l=>pruef.wald.stand.stufe===l&&pruef.wald.stand.gleiten===.5,l)
     const handoff=await p.evaluate(()=>{
       const h=pruef.canopies.current.controls.handoff
       return h?[h.from.l,h.to.l,h.k]:null
     })
     assert.deepEqual(handoff,mode==='hybrid'&&l===1?[1,2,.5]:null)
     await checkTriangles()
     if(handoff)assert(await p.evaluate(()=>{
       const {wood,from,to}=pruef.canopies.current.controls.handoff
       return pruef.wald.stand.dreiecke===(wood.range[0]+from.range[0]+to.range[0])/3
     }))
   }
   if(process.argv.includes('--screenshots'))await p.screenshot({path:'Test/canopy-'+mode+'.png'})
   await p.evaluate(()=>{pruef.l=null;pruef.w=null})
 }
 assert.deepEqual(await current(),now)
 await p.evaluate(()=>document.getElementById('kopieren').click())
 const saved=JSON.parse(await p.inputValue('#planfeld')).canopy
 assert.deepEqual(saved.bands,now.bands)
 assert.deepEqual(saved.lodByMode,{individual:separate.individual,clusters:separate.clusters})
 const bytes=await p.evaluate(async()=>{
  const b=await pruef.datei()
  await pruef.oeffne(b)
  return b.byteLength
 })
 assert.deepEqual(await current(),now)
 assert.deepEqual(await units(),hybridUnits)
 console.log('Round trip',bytes)
 for(const mode of ['individual','clusters','hybrid']){
   await choose(mode)
   assert.deepEqual((await current()).bands,separate[mode])
   assert.deepEqual(await p.evaluate(()=>pruef.canopies.current.controls.bands),separate[mode])
 }
 // Unversioned Hybrid files stored a blade count in row 2. Rebuild that
 // row from the editable source while preserving the other custom rows.
 await p.evaluate(async()=>{
  const m=pruef.canopies.current,original=m.canopy
  const old=structuredClone(original)
  delete old.clusterStart
  old.counts[2]=Math.floor(old.counts[1]*.6)
  old.sizes[2]=2.3
  let bytes
  try{m.canopy=old;bytes=await pruef.datei()}finally{m.canopy=original}
  await pruef.oeffne(bytes)
 })
 const migrated=structuredClone(now)
 migrated.counts[2]=counts[2]
 migrated.sizes[2]=1
 assert.deepEqual(await current(),migrated)
 assert.deepEqual(await units(),hybridUnits)
 await click('[data-foliage="individual"]')
 assert.deepEqual((await current()).bands,separate.individual)
 for(const d of [5,13,28,40,58,80,115,80,58,40,28,13,5]){
  await p.evaluate(d=>pruef.abstand(d),d)
  await p.waitForTimeout(170)
  console.log('distance',d,await p.textContent('#canopy-readout'))
 }
 assert.deepEqual(errors,[])
 assert(await p.evaluate(()=>pruef.wald.aktiv))
 await p.selectOption('#stufe','5')
 await p.waitForFunction(()=>pruef.wald.stand.stufe===5)
 await checkTriangles()
 assert.equal(await p.textContent('#triangle-count'),'2')
 console.log('PASS')
}finally{
 if(process.argv.includes('--screenshots'))await p.screenshot({path:'Test/canopy-last.png'}).catch(()=>{})
 await browser.close()
}
