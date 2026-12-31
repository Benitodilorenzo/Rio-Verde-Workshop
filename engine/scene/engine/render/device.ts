import {WebGPURenderer} from 'three/webgpu'
import {skinPalettes} from '../gpu/skinPalette.js'
import {installShapes} from '../gpu/deform.js'
import {compactUploads} from '../gpu/ranges.js'
export {prepareShapes} from '../gpu/deform.js'

export async function createRenderer(canvas:HTMLCanvasElement,options:{
 forceWebGL?:boolean; trackTimestamp?:boolean; antialias?:boolean; alpha?:boolean
}={}){
 const renderer=new WebGPURenderer({
  canvas,trackTimestamp:options.trackTimestamp??false,
  antialias:options.antialias??false,
  forceWebGL:options.forceWebGL||!('gpu' in navigator),
  alpha:options.alpha??false,samples:options.antialias?4:0
 })
 try{
  await renderer.init()
  skinPalettes(renderer)
  compactUploads(renderer.backend)
  await installShapes(renderer)
  return renderer
 }
 catch(error){try{renderer.dispose()}catch{} throw error}
}
