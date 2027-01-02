const {chromium}=require('../engine/node_modules/playwright-core')
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const mode=process.argv[2]||'preview',target=path.resolve(process.argv[3]||'dist')
const log=(...t)=>console.log(new Date().toLocaleTimeString(),...t)
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu-watchdog','--force-high-performance-gpu','--mute-audio','--disable-background-timer-throttling']})
 try {
 const p=await b.newPage({viewport:{width:1540,height:910},offline:true,acceptDownloads:true})
 p.on('pageerror',err=>log('ERROR',err.message.slice(0,200),err.stack?.split('\n')[1]?.slice(0,140)))
 p.on('console',m=>{if(['warning','error'].includes(m.type()))log(m.type(),m.text().slice(0,164))})
 p.on('requestfailed',req=>log('req',req.url().slice(0,100),req.failure()))
 await p.goto(pathToFileURL(path.resolve(target,'Workshop.html')).href,{waitUntil:'domcontentloaded',timeout:85000})
 fs.mkdirSync('Test',{recursive:true})
 const f=p.locator('#baum').contentFrame()
 await p.waitForFunction(()=>selected&&!building,null,{timeout:113000})
 log('editor',await p.evaluate(()=>({selected,needs})))
 await p.waitForTimeout(500)
 await p.screenshot({path:'tests/start.png'})
 assert.equal(await p.locator('html').getAttribute('lang'),'en')
 assert.equal(await f.locator('html').getAttribute('lang'),'en')
 assert.equal(await f.locator('#vorlage option:not([disabled])').count(),62)
 await f.locator('#blueprint summary').click()
 await f.locator('#kopieren').click()
 const blueprint=JSON.parse(await f.locator('#planfeld').inputValue())
 assert(blueprint.roots && blueprint.trunk && blueprint.leaves)
 await f.locator('#inspector').evaluate(node=>node.scrollTop=0)
 log('English blueprint',Object.keys(blueprint))
 async function wait(){await p.waitForFunction(()=>!locked,null,{timeout:115000});let msg=await p.locator('#status').textContent();log('UI',msg)}
 if(['project','preview','collection'].includes(mode)){
   if(mode==='project'){
     await f.locator('#geschwister').click()
     await p.waitForFunction(()=>selected.nummer===1&&!building,null,{timeout:155000})
     log('Variant 1',await p.evaluate(()=>({selected,needs})))
   }
   await p.locator('#open').click()
   await p.screenshot({path:'tests/collection.png'})
   await p.locator('#set').click()
   await wait()
   log('Collection',await p.evaluate(()=>[...changed].map(([id,y])=>[id,y.meta.count,y.meta.w,y.meta.texel,y.wind?.length,y.data.mesh.length])))
   if(!await p.evaluate(()=>changed.size))throw Error('No model assigned')
   assert.equal(await p.evaluate(()=>changed.get('kapok').meta.canopy.mode),'hybrid')
   assert(await p.evaluate(()=>changed.get('kapok').meta.canopy.soft&&changed.get('kapok').meta.canopy.schedule.from.keys.length>0))
   if(mode==='collection')return
   if(mode==='project'){
     await p.locator('#open').click()
     const dl=p.waitForEvent('download',{timeout:25000})
     await p.locator('#save').click()
     await (await dl).saveAs('Test/Collection.json')
     await p.locator('#changes .del').click()
     await wait()
     assert.equal(await p.evaluate(()=>changed.size),0)
     await p.locator('#file').setInputFiles('Test/Collection.json')
     await p.waitForFunction(()=>!locked&&changed.size===1)
     assert.equal(await p.evaluate(()=>changed.get('kapok').meta.canopy.mode),'hybrid')
     log('Collection reloaded')
   }
 }
 if(mode==='project'||mode==='zip'){
   for(const a of ['zipBoth','zipPlay','zipLab']){
    await p.locator('#export').click()
    const get=p.waitForEvent('download',{timeout:125000})
    await p.locator('#'+a).click()
    const dl=await get
    await dl.saveAs('Test/'+dl.suggestedFilename())
    log('ZIP',dl.suggestedFilename(),fs.statSync('Test/'+dl.suggestedFilename()).size)
    await wait()
   }
 }
 if(mode!=='zip'){
   for (const id of ['play','lab']){
    await p.locator('#'+id).click()
    await wait()
    await p.waitForTimeout(1500)
    const w=await (await p.locator('#welt').elementHandle()).contentFrame()
    try{
     assert.equal(await w.locator('html').getAttribute('lang'),'en')
     await w.waitForFunction(id=>!!(id==='lab'?window.RioLabor:document.body.innerText.includes('Free flight'))||!!window.fehler,id,{timeout:155000})
     if(await w.evaluate(()=>window.fehler))throw Error(await w.evaluate(()=>window.fehler))
     await p.waitForTimeout(1600)
     log(id,await w.evaluate(()=>[document.body.innerText.slice(0,120),window.rioFormen?.kapok?.count,typeof window.rioWind,!!window.rioSicht]))
     await p.screenshot({path:'tests/'+id+'.png'})
     if(id==='play'){
       await w.locator('#frei').click()
       await w.waitForFunction(()=>document.body.dataset.phase==='flug')
       await p.waitForTimeout(1400)
       log('Free flight',await w.evaluate(()=>document.querySelector('#tempo').textContent))
       assert.equal(await w.evaluate(()=>window.fehler),undefined)
       await p.screenshot({path:'tests/flight.png'})
     }
    }catch(e){log('failure',await w.evaluate(()=>document.body.innerText.slice(0,300)));await p.screenshot({path:'tests/fail.png'});throw e}
   }
   await p.locator('#editor').click();await p.waitForTimeout(1000)
   log('back',await p.evaluate(()=>selected?.nummer))
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,500));process.exitCode=1})
