// Exercise the real renderer input including atlas fitting, packing and
// wind tags. Pass template IDs to restrict this to a particular crown.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {build} from '../engine/node_modules/esbuild/lib/main.js'
import {chromium} from '../engine/node_modules/playwright-core/index.mjs'
import {VORLAGEN,vorlage} from '../engine/generator/templates.mjs'
import {texturen} from '../engine/renderer/textures.mjs'

const ids=process.argv.slice(2)
if(!ids.length)ids.push(...Object.keys(VORLAGEN).filter(id=>vorlage(id).stamm.trieb!=='staude'))
const worker=await build({entryPoints:['engine/editor/worker.js'],bundle:true,write:false})
const bundle=await build({stdin:{resolveDir:resolve('engine'),contents:`
 export {vorlage} from './generator/templates.mjs'
 export {werkzeuge} from './generator/production.mjs'
 export {druckeLaub} from './generator/atlas.mjs'
 export {canopyModel} from './renderer/canopy.js'
 export {softRanges,shootKey} from './botany/soft.mjs'`},
 bundle:true,format:'iife',globalName:'rv',write:false,loader:{'.wgsl':'text'},
 plugins:[texturen(resolve('engine/scene'))]})
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})
try{
 const page=await browser.newPage()
 await page.route('http://workshop.test/**',async route=>{
   const file=route.request().url().split('/').pop()
   if(file==='')return route.fulfill({body:'<!doctype html>',contentType:'text/html'})
   return route.abort()
 })
 await page.goto('http://workshop.test/')
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 await page.evaluate(async ({worker,kernel,atlas})=>{
   window.tools=rv.werkzeuge(worker,kernel)
   window.image=new Image()
   image.src='data:image/png;base64,'+atlas
   await image.decode()
 },{worker:worker.outputFiles[0].text,kernel:readFileSync('engine/editor/kernel.wasm','base64'),
    atlas:readFileSync('engine/editor/oval-leaves.png','base64')})
 for(const id of ids){
   const result=await page.evaluate(async id=>{
     const plan=rv.vorlage(id)
     const {netze}=await window.tools.berechne(plan)
     const blatt=Object.assign(document.createElement('canvas'),{width:1536,height:1536})
     rv.druckeLaub(blatt.getContext('2d'),768,plan,image)
     const base={id,plan,netze,blatt}
     const fail=msg=>{throw Error(id+' '+msg)}
     // Comparing triangle winding with vertex normals alone misses an
     // inverted tube if both point inward. Check the UV seam against
     // the opposite side of each ring, also at the next morph target.
     for(const {m,l,A,I} of netze)if(m==='bark'){
       const signs=[0,0]
       let seams=0,winding=0
       for(let a=0;a<A.length;a+=29){
         if(A[a+13]!==14)continue
         for(const j of [6,7,8,12]){
           if(A[a+j]!==A[a+(j===12?18:j+17)])fail('wood tint shifts in LOD '+l)
         }
         if(A[a+9]!==0)continue
         let b=a+29
         while(b<A.length&&A[b+13]===14&&A[b+9]>0&&A[b+10]===A[a+10])b+=29
         if(b-a<116)continue
         seams++
         const other=a+29*Math.floor((b-a)/58)
         for(let j=0;j<3;j++){
           const d=A[a+j]-A[other+j]
           signs[0]+=d*A[a+3+j]
           signs[1]+=(d+A[a+15+j]-A[other+15+j])*A[a+19+j]
         }
       }
       for(let i=0;i<I.length;i+=3){
         const a=29*I[i],b=29*I[i+1],c=29*I[i+2]
         if(A[a+13]!==14)continue
         for(let j=0;j<3;j++){
           const x=a+(j+1)%3,y=a+(j+2)%3
           winding+=((A[x+b-a]-A[x])*(A[y+c-a]-A[y])-(A[y+b-a]-A[y])*(A[x+c-a]-A[x]))*
             (A[a+3+j]+A[b+3+j]+A[c+3+j])
         }
       }
       if(seams&&!(signs[0]>0&&signs[1]>=0&&winding>0))fail('inverted twig bark in LOD '+l)
     }
     function inspect(settings){
       const model=rv.canopyModel(base,{mode:'hybrid',...settings})
       const {mesh,masse,controls:{schedule,wood,grouped}}=model
       if(!model.foliage.palm){
         const colours=new Map()
         let shoots=0
         for(let p=0;p<masse.count*60;p+=60){
           if(mesh[p+15]!==2||![124,125].includes(mesh[p+19]))continue
           if(mesh[p+47]<3)fail('shoot sent to a leaf material')
           const id=mesh[p+58]+256*mesh[p+59]
           const rgb=mesh[p+16]*65536+mesh[p+17]*256+mesh[p+18]
           const tone=rgb*256+mesh[p+47]
           if(!rgb||(colours.has(id)&&colours.get(id)!==tone))fail('inconsistent shoot bark')
           for(let c=0;c<3;c++)if(mesh[p+16+c]!==mesh[p+44+c])fail('branch tint changed during morph')
           colours.set(id,tone);shoots++
         }
         if(shoots&&!netze.some(g=>g.m==='bark'&&g.A.some((v,i)=>i%29===13&&v===14)))fail('missing wood tags')
       }
       const index=new Uint32Array(mesh.buffer,mesh.byteOffset+masse.count*60)
       const [count,first]=masse.levels[1],start=first+wood[1]
       const ends=[[start,first+count],[grouped[1],grouped[0]+grouped[1]]]
       const sets=[]
       for(const [side,layer] of [schedule.from,schedule.to].entries()){
         const {keys,offset}=layer,found=new Set()
         if(offset[0]!==ends[side][0]||offset.at(-1)!==ends[side][1])fail('incomplete range')
         keys.forEach((key,i)=>{
           if(i&&keys[i-1]>=key||offset[i]>=offset[i+1]||offset[i]%3)fail('invalid draw order')
           for(let j=offset[i];j<offset[i+1];j++){
             const p=index[j]*60,tag=mesh[p+19],type=mesh[p+47]
             if(mesh[p+15]!==2)fail('wood in leaf range')
             if(!type){
               if(model.foliage.palm&&tag!==127)fail('unassigned frond')
               if(key!==(side?0:65535))fail('incorrect accessory timing')
               continue
             }
             const shoot=type===2?tag-1:mesh[p+58]+256*mesh[p+59]
             if(rv.shootKey(shoot)!==key)fail('wrong vertex timing')
             found.add(shoot)
           }
         })
         sets.push(found)
       }
       if(!sets.every(s=>s.size))fail('no shoots')
       const common=[...sets[1]].filter(s=>sets[0].has(s)).length
       if(!settings&&common!==Math.min(...sets.map(s=>s.size)))fail('missing pairs '+common+' of '+sets.map(s=>s.size))
       const totals=[]
       for(let i=0;i<=100;i++){
         const t=i/100,{from,to}=rv.softRanges(schedule,t)
         if(from[0]+from[1]!==ends[0][1]||to[1]!==ends[1][0])fail('range overrun')
         if(i===0&&(to[0]||from[1]!==start)||i===100&&(from[0]||to[0]!==grouped[0]))fail('endpoint coverage')
         for(const [side,{keys,offset}] of [schedule.from,schedule.to].entries()){
           keys.forEach((h,j)=>{
             const local=(t-.64*h/65535)/.36
             const visible=side?offset[j]<to[1]+to[0]:offset[j]>=from[1]
             if((side?local>1e-5:local<.99999)&&!visible)fail('premature cull')
           })
         }
         totals.push((wood[1]+from[0]+to[0])/3)
       }
       return {paired:common,mid:totals[50],full:(count+grouped[0])/3}
     }
     const result=inspect()
     inspect({counts:[27,3,1,1,1],sizes:[1,2.4,1.3,1.6,2]})
     return result
   },id)
   console.log(id,JSON.stringify(result))
 }
 console.log(ids.length,'Hybrid canopies verified including sparse settings')
}finally{await browser.close()}
