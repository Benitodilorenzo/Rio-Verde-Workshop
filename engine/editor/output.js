// Bridge to the output of the single model. Use net before moving into the workshop scene.
import {windspur as spur} from '../renderer/front.js'
import {windskelett,windAufnahme,verpackeWind,leseWind} from '../generator/wind.mjs'
const send=o=>{if(parent!==window)parent.postMessage({rio:'baum',...o},'*')}
let current,serial=0
export function block(busy){send({busy})}
export function ready(modell,blatt,rinde,info){
 if(!modell)return
 const {id,plan:p,masse}=modell
 const brief={serial:++serial,id,h:masse.h,typ:p.stamm.trieb,form:p.stamm.aufbau,...info}
 current={modell,blatt,rinde,brief}
 send({brief})
}
const encode=b=>{
 if(b.toBase64)return b.toBase64()
 let s='';for(let i=0;i<b.length;i+=16000)s+=String.fromCharCode(...b.subarray(i,i+16000))
 return btoa(s)
}
async function gzip(b){
 return encode(new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()))
}
async function prepare({modell,blatt,rinde,brief}){
 const {plan:p,masse,mesh}=modell
 const w=blatt.height, c=document.createElement('canvas')
 c.width=c.height=w
 c.getContext('2d').drawImage(blatt,0,0,w,w,0,0,w,w)
 const leaf=encode(new Uint8Array(await (await new Promise(ok=>c.toBlob(ok,'image/png'))).arrayBuffer()))
 const bark=rinde?await gzip(new Uint8Array(await new Blob([rinde.farbe,rinde.relief]).arrayBuffer())):null
 const texel=rinde?Math.round(Math.sqrt(rinde.farbe.byteLength/4)):1024
 const canopy=modell.canopy?{...modell.canopy,wood:modell.controls.wood,grouped:modell.controls.grouped}:undefined
 if(canopy?.mode==='hybrid'){
   canopy.soft=true
   canopy.schedule=modell.controls.schedule
 }
 const meta={...masse,canopy,trieb:p.stamm.trieb??null,aufbau:p.stamm.aufbau??null,breite:rinde?.breite??1,texel,relief:p.stamm.relief??1,moos:p.bewuchs.moos??0,fern:brief.fern,w}
 if(!masse.levels?.every(([n])=>n>0)||!Number.isFinite(meta.rad+meta.h+meta.fern))throw Error('Invalid detail levels or dimensions in model.')
 const rig=p.stamm.trieb==='staude'?null:windskelett(p)
 let wind=null
 if(rig){
  wind=[]
  for(const tempo of [9,24])for(const richtung of [0,90]){
   await new Promise(ok=>setTimeout(ok,1))
   const clip=verpackeWind(rig,windAufnahme(rig,{tempo,boeen:tempo===9?.62:.92,richtung,dauer:8,hz:tempo===9?18:24}))
   clip.front=encode(new Uint8Array(spur(rig,masse.h,leseWind(rig,clip)).buffer))
   wind.push(wind.length?{...clip,rig:{id:rig.id}}:clip)
  }
 }
 return {brief,meta,wind,data:{leaf,mesh:await gzip(mesh),bark,klassisch:!rinde&&p.stamm.trieb!=='staude'}}
}
addEventListener('message',async e=>{
 if(e.source!==parent||e.data?.rio!=='pack'||window===parent)return
 const {token,nr}=e.data
 try{
  if(!current||current.brief.serial!==nr||window.pruef?.gesperrt)throw Error('Wait for the tree to finish generating.')
  const model=await prepare(current)
  if(current.brief.serial!==nr)throw Error('Model changed during generation.')
  send({token,model})
 }catch(err){send({token,error:err.message})}
})
