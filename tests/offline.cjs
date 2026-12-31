// Verify the actual downloads without serving files or injecting scene code.
// Node 22+, Chrome. 'node tests/offline.cjs --crc' omits the WebGPU runs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {crc32}=require('node:zlib'),{createHash}=require('node:crypto'),{pathToFileURL}=require('node:url')
const {chromium}=require('../engine/node_modules/playwright-core')
const root=path.resolve(__dirname,'../Test'),out=path.join(root,'unpacked')
const data=path.resolve(__dirname,'../dist/Data'),files=fs.readdirSync(data).filter(n=>/^[a-z-]+\.js$/.test(n)).sort()
const log=(...args)=>console.log(new Date().toLocaleTimeString('en-US'),...args)
const sha=x=>createHash('sha256').update(x).digest('hex')
const shared=new Map()
const lab='Rio-Verde-Forest-Lab',game='Rio-Verde-Game',both='Rio-Verde'
assert.equal(files.length,33)
const freshDir=p=>{
  if(fs.existsSync(p))assert(fs.lstatSync(p).isDirectory(),p)
  else fs.mkdirSync(p)
}
freshDir(out)
function check(name){
  const file=name===game?'Play.html':'Forest-Lab.html',base=path.join(out,name)
  const entries=name===both?['Scene.js','Forest-Lab.html','Play.html']:[file]
  const wanted=new Set([...entries.map(f=>name+'/'+f),...files.map(f=>name+'/Data/'+f)])
  const total=wanted.size
  freshDir(base);freshDir(path.join(base,'Data'))
  const b=fs.readFileSync(path.join(root,name+'.zip'))
  const u16=i=>b.readUInt16LE(i),u32=i=>b.readUInt32LE(i)
  const end=b.length-22
  assert.equal(u32(end),0x06054b50)
  assert.equal(u32(end+4),0)
  assert.equal(u16(end+8),wanted.size);assert.equal(u16(end+10),wanted.size)
  const start=u32(end+16);assert.equal(start+u32(end+12),end)
  let at=start,last=0
  while(at<end){
    assert.equal(u32(at),0x02014b50)
    const bytes=u32(at+24),crc=u32(at+16),offset=u32(at+42),len=u16(at+28)
    const filename=b.toString('utf8',at+46,at+46+len)
    assert(wanted.delete(filename),'Unexpected or duplicate entry '+filename)
    assert.equal(u16(at+10),0);assert.equal(u32(at+20),bytes)
    assert.equal(offset,last);assert.equal(u32(offset),0x04034b50)
    assert.equal(u32(offset+14),crc);assert.equal(u32(offset+18),bytes);assert.equal(u32(offset+22),bytes)
    assert.equal(u16(offset+26),len);assert.equal(b.toString('utf8',offset+30,offset+30+len),filename)
    const first=offset+30+len+u16(offset+28)
    last=first+bytes;assert(last<=start)
    const payload=b.subarray(first,last)
    assert.equal(crc32(payload),crc,'CRC '+filename)
    const dest=path.join(out,filename)
    if(fs.existsSync(dest)){
      assert(fs.lstatSync(dest).isFile())
      if(!fs.readFileSync(dest).equals(payload))fs.writeFileSync(dest,payload)
    }else fs.writeFileSync(dest,payload)
    if(filename.includes('/Data/')){
      const key=path.basename(filename)
      const digest=sha(payload)
      if(name===game){
        const stock=sha(fs.readFileSync(path.join(data,key)))
        assert.equal(stock===digest,key!=='kapok.js','Unexpected model revision '+key)
        shared.set(key,digest)
      }else assert.equal(digest,shared.get(key),key)
      if(key==='kapok.js'){
        const k=JSON.parse(payload.toString('utf8',17,bytes-1))
        assert.equal(k.mesh.length,4271540)
        assert.equal(sha(k.mesh),'92d5f4d2960f18d6d2eb6b930f05bfbd61b6b3eb96b92784eb045a089f6d2e1e')
        assert(k.leaf&&k.bark)
      }
    }else if(name===both){
      // Compare external script after escaping HTML end tags like the inline version.
      const key=path.basename(filename)
      const digest=key==='Scene.js'?sha(payload.toString('utf8').replaceAll('</script','<\\/script')):sha(payload)
      assert.equal(digest,shared.get(key),'Combined export differs for '+key)
    }else{
      const html=payload.toString('utf8')
      const mark='window.RIO_LAB='+(name===lab)+';window.rioFormen='
      const i=html.indexOf(mark);assert(i>0)
      const forms=JSON.parse(html.slice(i+mark.length,html.indexOf(';window.rioWindClips=',i)))
      assert.deepEqual(Object.keys(forms),['kapok'])
      assert.equal(forms.kapok.h,15.918590545654297)
      assert.equal(forms.kapok.count,91905)
      assert.deepEqual(forms.kapok.levels.map(l=>l[0]),[119964,73392,42180,27573,18615])
      const windTag=';window.rioWindClips=',windStart=html.indexOf(windTag,i)+windTag.length
      const clips=JSON.parse(html.slice(windStart,html.indexOf(';',windStart)))
      assert.deepEqual(Object.keys(clips),['kapok'])
      assert.equal(clips.kapok.length,4)
      const rig=clips.kapok[0].rig
      assert(rig.joints.length>1)
      assert(clips.kapok.every(clip=>clip.rig.id===rig.id&&clip.daten.length>0&&clip.format==='RioVerde.Wind/2'))
      const digest=sha(html.slice(0,i)).concat(sha(html.slice(i+mark.length)))
      if(name===game)shared.set('html',digest);else assert.equal(digest,shared.get('html'))
      const from=html.indexOf('window.rioFormen=',i)
      const run='\nRioStart()',to=html.lastIndexOf(run)+run.length
      assert(from>i&&to>from)
      const js=sha(html.slice(from,to))
      if(name===game)shared.set('Scene.js',js);else assert.equal(js,shared.get('Scene.js'))
      shared.set(file,sha(html.slice(0,from)+'</script><script src="Scene.js">'+html.slice(to)))
    }
    at+=46+len+u16(at+30)+u16(at+32)
  }
  assert.equal(at,end);assert.equal(last,start);assert.equal(wanted.size,0)
  log(name,total,'entries verified, CRC valid, Kapok variant 1, remaining data unchanged',name===both?'· shared scene and both entry points verified':'')
  return path.join(base,file)
}
async function play(file,isLab){
  const label=isLab?'labor':'spiel',errors=[],loaded=new Set()
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu-watchdog','--force-high-performance-gpu','--mute-audio']})
  let p
  try{
    p=await browser.newPage({offline:true,viewport:{width:1440,height:810}})
    const fail=e=>{errors.push(String(e).slice(0,320));log(label,'Error',errors.at(-1))}
    p.on('request',r=>{
      if(/^https?:/.test(r.url()))fail(r.url())
      if(r.url().includes('/Data/'))loaded.add(r.url().split('/').pop())
    })
    p.on('pageerror',fail);p.on('requestfailed',r=>fail(r.url()))
    p.on('console',m=>{if(m.type()==='error'||/Invalid Texture|validation error|device lost/i.test(m.text()))fail(m.text())})
    p.on('crash',()=>fail('Tab crashed'))
    await p.goto(pathToFileURL(file).href,{waitUntil:'domcontentloaded',timeout:110000})
    await p.waitForFunction(l=>window.fehler||(l?!!window.RioLabor:document.body.dataset.phase==='menu'),isLab,{timeout:165000})
    assert.equal(await p.evaluate(()=>window.fehler),undefined)
    assert.deepEqual([...loaded].sort(),files)
    assert.deepEqual(await p.evaluate(()=>[navigator.onLine,location.protocol,window.RIO_LAB,!!window.RioLabor,window.rioFormen.kapok.count,window.rioWind()]),[false,'file:',isLab,isLab,91905,'aus'])
    if(isLab){
      await p.click('[data-do=fly]')
      await p.click('[data-do=wind]')
      const old=await p.evaluate(()=>RioLabor.camera)
      await p.keyboard.down('w');await p.keyboard.down('e')
      await p.waitForFunction(c=>RioLabor.camera.y>c.y+3&&RioLabor.camera.z<c.z-3,old)
      await p.keyboard.up('e');await p.keyboard.up('w')
      assert.equal(await p.evaluate(()=>RioLabor.mode),'fly')
      await p.click('[data-do=wind]')
    }else{
      await p.click('#frei')
      await p.waitForFunction(()=>document.body.dataset.phase==='flug')
      await p.keyboard.press('n');await p.keyboard.press('n')
      await p.waitForTimeout(1250)
      assert.equal(await p.evaluate(()=>document.body.dataset.phase),'flug')
      assert(Number(await p.locator('#tempo').textContent())>0)
    }
    await p.waitForTimeout(850)
    const result=await p.evaluate(()=>({wind:rioWind(),phase:document.body.dataset.phase,fehler:window.fehler,flug:window.RioLabor?.camera||document.querySelector('#tempo').textContent}))
    await p.screenshot({path:path.join(out,'offline-'+label+'.png')})
    log(label,result)
    assert.equal(result.wind,'sturm')
    assert.equal(result.fehler,undefined)
    assert.equal(result.phase,isLab?'labor':'flug')
    assert.deepEqual(errors,[])
  }catch(error){
    if(p)await p.screenshot({path:path.join(out,'fehler-'+label+'.png'),timeout:6000}).catch(()=>{})
    throw error
  }finally{await browser.close()}
}
;(async()=>{
  const a=check(game),single=check(lab)
  const b=fs.existsSync(path.join(root,both+'.zip'))?check(both):single
  const errors=[]
  if(!process.argv.includes('--crc')){
    for(const [file,isLab] of [[a,false],[b,true]]){
      if(process.argv.includes(isLab?'--spiel':'--labor'))continue
      try{await play(file,isLab)}
      catch(error){console.error(error.stack?.slice(0,1200));errors.push(file)}
    }
  }
  if(errors.length)throw Error('Offline-Test fehlgeschlagen: '+errors.join(', '))
  log('OK')
})().catch(e=>{console.error(e.stack?.slice(0,1500));process.exitCode=1})
