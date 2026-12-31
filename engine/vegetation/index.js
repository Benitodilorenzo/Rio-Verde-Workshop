import {lies} from '../generator/glb.mjs'
import {rindenbild} from '../generator/bark-profiles.mjs'
import {einzelmodell,pflanzendaten} from '../renderer/single.js'
export {windskelett,windphysik,windAufnahme,abspielen,pose,verpackeWind,leseWind} from '../generator/wind.mjs'
export {windbindung} from '../generator/wind-mesh.mjs'
export * from '../renderer/single.js'
export {renderer} from '../renderer/gpu.js'
export {createVegetation,pyramidSize,stride,maxInstancesPerDraw} from './culling.js'
export {createPopulation} from './population.js'
export {waldSicht} from './forest.js'
export {sichtsystem} from './understory.js'
export {bewegungsraum,feldgrenze,biegegrenze} from './bounds.js'
export {waldformat} from '../renderer/format.js'
export {STANDARD} from '../renderer/crown.js'
export {vorlage,VORLAGEN,maengel} from '../generator/templates.mjs'
export {lies,schreibe} from '../generator/glb.mjs'

// The GPU builds all 144 views on the target device, even for old GLBs
// that only contain horizontal captures.
export async function ladeGLB(canvas,bytes,optionen={}){
 const {netze,angaben,bild}=await lies(bytes)
 const plan=angaben.bauplan
 const m=pflanzendaten(netze,plan,angaben.vorlage)
 m.windclip=angaben.wind
 const typ=plan.stamm.rinde
 if(typ&&typ!=='klassisch')m.rinde=rindenbild(typ,plan.stamm.saat,1024)
 const png=bild('blattbild')
 if(!png)throw Error('GLB has no leaf atlas')
 m.blatt=await createImageBitmap(new Blob([png]),{premultiplyAlpha:'none',colorSpaceConversion:'none'})
 try{return await einzelmodell(canvas,m,optionen)}
 finally{m.blatt.close()}
}

