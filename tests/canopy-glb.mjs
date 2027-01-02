import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {lies,schreibe} from '../engine/generator/glb.mjs'

const bytes=readFileSync(new URL('../runtime/kapok.glb',import.meta.url))
const base=await lies(bytes)
assert.equal(base.canopySource,undefined)
const original={netze:base.netze,blatt:base.bild('blattbild')}
const netze=base.netze.map(mesh=>{
  if(mesh.m!=='spray')return mesh
  const A=mesh.A.slice()
  A[0]+=.5
  return {...mesh,A}
}).sort((a,b)=>Number(a.m==='spray')-Number(b.m==='spray'))
const canopy={mode:'hybrid',sizes:[1,2,2.3,1,1]}
const options={netze,form:base.form,angaben:{...base.angaben,canopy},canopySource:original}
const first=await schreibe(options)
const loaded=await lies(first)
assert.deepEqual(loaded.angaben.canopy,canopy)
assert.deepEqual(loaded.form,base.form)
assert.deepEqual(loaded.canopySource.blatt,original.blatt)
for(const [i,mesh] of base.netze.entries()){
  const source=loaded.canopySource.netze[i]
  const publicMesh=loaded.netze.find(q=>q.m===mesh.m&&q.l===mesh.l)
  if(mesh.m==='spray'){
    assert.deepEqual(source,mesh)
    assert.notEqual(source.A[0],publicMesh.A[0])
  }else{
    assert.equal(source,publicMesh)
  }
}
const again=await lies(await schreibe({...options,angaben:loaded.angaben,canopySource:loaded.canopySource}))
assert.deepEqual(again.canopySource,loaded.canopySource)
const stripped=await lies(await schreibe({...options,angaben:loaded.angaben,canopySource:null}))
assert.equal(stripped.canopySource,undefined)

// Preserve the binary chunk while corrupting only the optional metadata.
// JSON length is measured in UTF-8 bytes. A wider number can consume
// more padding than the current fixture has available.
function invalid(edit){
  const size=new DataView(first.buffer,first.byteOffset).getUint32(12,true)
  const json=JSON.parse(new TextDecoder().decode(first.subarray(20,20+size)))
  edit(json.extras.anderswelt.canopySource)
  const bytes=new TextEncoder().encode(JSON.stringify(json))
  const padded=(bytes.length+3)&~3
  const data=new Uint8Array(first.length-size+padded)
  data.set(first.subarray(0,20))
  const header=new DataView(data.buffer)
  header.setUint32(8,data.length,true)
  header.setUint32(12,padded,true)
  data.set(bytes,20)
  data.fill(32,20+bytes.length,20+padded)
  data.set(first.subarray(20+size),20+padded)
  return data
}
for(const corrupt of [
  x=>x.sheets[0].n=3,
  x=>x.sheets[0].n=1e99,
  x=>x.sheets.pop(),
  x=>x.atlas=0
])await assert.rejects(async()=>lies(invalid(corrupt)),/editable canopy source/)
console.log('Canopy source, five original sprays, shared wood, metadata and malformed payloads verified')

// Optional real browser round trip using CanvasImageSource and both atlas layouts.
if(process.argv.includes('--browser')){
  const {build}=await import('../engine/node_modules/esbuild/lib/main.js')
  const {chromium}=await import('../engine/node_modules/playwright-core/index.mjs')
  const bundle=await build({stdin:{resolveDir:fileURLToPath(new URL('../engine',import.meta.url)),contents:`
    export {lies,schreibe} from './generator/glb.mjs'
    export {blattbilder} from './generator/atlas.mjs'
    export {buildCanopy} from './botany/canopy.mjs'`},
    bundle:true,format:'iife',globalName:'rv',write:false})
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})
  try{
    const page=await browser.newPage()
    await page.route('http://workshop.test/**',r=>r.fulfill(r.request().url().endsWith('.glb')?
      {body:bytes,contentType:'model/gltf-binary'}:{body:'<!doctype html>',contentType:'text/html'}))
    await page.goto('http://workshop.test/')
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    const result=await page.evaluate(async()=>{
      const bitmap=b=>createImageBitmap(new Blob([b],{type:'image/png'}))
      const raw=await rv.lies(await (await fetch('/model.glb')).arrayBuffer())
      const source={netze:raw.netze,blatt:await bitmap(raw.bild('blattbild')),plan:raw.angaben.bauplan,id:'kapok'}
      const hybrid=rv.buildCanopy(source,null,true)
      const {vor,blatt}=await rv.blattbilder(hybrid.blatt)
      const preview=await bitmap(vor)
      const canvas=document.createElement('canvas')
      canvas.width=preview.width
      canvas.height=preview.height
      const ctx=canvas.getContext('2d')
      ctx.drawImage(preview,0,0)
      const right=ctx.getImageData(512,0,512,512).data.some((v,i)=>i%4===3&&v>127)
      const legacy=await bitmap((await rv.blattbilder(source.blatt,{halfWidth:true})).vor)
      const file=await rv.schreibe({netze:hybrid.netze,form:raw.form,bilder:{vorschau:vor,blattbild:blatt},
        angaben:{...raw.angaben,canopy:{mode:'hybrid'}},canopySource:source})
      // Check the actual public glTF draw ranges. Our reader deliberately
      // rejoins them, so a round trip alone would miss a wrong material.
      const size=new DataView(file.buffer,file.byteOffset).getUint32(12,true)
      const doc=JSON.parse(new TextDecoder().decode(file.subarray(20,20+size)))
      const bark=new Set()
      for(const [l,mesh] of doc.meshes.entries()){
        const parts=hybrid.netze.filter(g=>g.l===l)
        let part=-1,end=0
        for(const p of mesh.primitives){
          if(!p.extras.continuation){
            if(part>=0&&parts[part].I.length!==end)throw Error('Missing draw range')
            part++;end=0
          }
          const {m,A,I,patina}=parts[part]
          const range=doc.accessors[p.indices],stride=range.componentType===5123?2:4
          if((range.byteOffset||0)!==end*stride||range.count%3)throw Error('Invalid draw offset')
          for(let i=end;i<end+range.count;i+=3){
            const tag=A[I[i]*29+13]
            const twig=m==='bark'&&tag===14||m==='spray'&&patina&&(tag===252||tag===253)
            if(twig)bark.add(tag)
            const material=twig?'Bark':{bole:'Bark',bark:'Vine',spray:'Foliage',lamina:'Bromeliad'}[m]
            if(doc.materials[p.material].name!==material)throw Error('Incorrect '+m+' material at LOD '+l)
          }
          end+=range.count
        }
        if(part!==parts.length-1||end!==parts[part].I.length)throw Error('Incomplete level')
      }
      if(![14,252,253].every(tag=>bark.has(tag)))throw Error('Missing wood geometry')
      const restored=await rv.lies(file)
      for(const g of restored.netze){
        const original=hybrid.netze.find(o=>o.m===g.m&&o.l===g.l)
        if(original.I.length!==g.I.length||original.I.some((v,i)=>v!==g.I[i]))throw Error('Wood index order changed')
      }
      const original=restored.canopySource
      const atlas=await bitmap(original.blatt)
      const individual=rv.buildCanopy({...source,netze:original.netze,blatt:atlas},null,false)
      return {right,square:[preview.width,preview.height],legacy:[legacy.width,legacy.height],
        atlas:[atlas.width,atlas.height],sameCount:hybrid.count[0]===individual.count[0]}
    })
    assert.deepEqual(result,{right:true,square:[1024,1024],legacy:[1024,512],atlas:[1536,1536],sameCount:true})
    console.log('Kapok hybrid save, reload, conversion to individual leaves and canvas previews verified')
  }finally{await browser.close()}
}
