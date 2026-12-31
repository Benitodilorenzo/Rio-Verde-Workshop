import {BufferAttribute} from 'three/webgpu'

// Only immutable display attributes are compacted. Keep positions, control
// cages for subdivision and UVs spanning more than one repetition at full
// precision. WebGL and WebGPU both expand normalized inputs to shader floats.
function fixed(g,key,Ctor,factor,low,high,deferred) {
  const attr=g.attributes[key]
  if(!attr||attr.normalized||attr.count<40)return
  const src=attr.array
  if(low!=null)for(let j=0;j<src.length;j++)if(src[j]<low||src[j]>high)return
  // Optional worker-only selection. Use the original threshold and the
  // FULL source for format selection even when the offending UV is hidden.
  if(deferred&&attr.count===g.attributes.position.count&&src instanceof Float32Array&&!changingNormals.has(g)){
    deferred.set(attr,{Ctor,factor})
    return
  }
  const dst=new Ctor(src.length)
  for(let i=0;i<dst.length;i++)dst[i]=Math.round(src[i]*factor)
  g.setAttribute(key,new BufferAttribute(dst,attr.itemSize,true))
}
const rigid=new Set(['ground','flat','stone','rock','outcrop','plank','fallen','moss','water'])
const unusedUV=new Set(['water','rock','stone','flat','stream'])
const matte=new Set(['runner','flat','spray','leaf','grove','bark','ground','fallen','moss','bush'])
const keep=new Set([...rigid,...matte,'herb','lamina','fan','stream'])
// The active renderer decides this before forest creation. Plain CPU rigs
// and WebGL keep the original format. Never change a resident GPU layout.
let alignPlantNormals=false
const changingNormals=new WeakSet()
export function useAlignedPlantNormals(enabled){
  alignPlantNormals=enabled
}
export function registerPlantNormals(g,records,offset,stride){
  if(!alignPlantNormals||!g)return
  for(let i=0;i<records.length;i+=stride){
    if(records[i+offset]===records[i+offset+1])continue
    changingNormals.add(g)
    alignNormals(g)
    break
  }
}
// Some batches bind their hinges before packing, others afterwards.
// Preserve all three quantised values and leave the padding word zero.
function alignNormals(g){
  if(!alignPlantNormals||!changingNormals.has(g))return
  const n=g.attributes.normal
  if(!n?.normalized||n.itemSize!==3||!(n.array instanceof Int16Array))return
  const original=n.array,padded=new Int16Array(4*n.count)
  for(let i=0,j=0;i<original.length;i+=3,j+=4){
    padded[j]=original[i]
    padded[j+1]=original[i+1]
    padded[j+2]=original[i+2]
  }
  n.itemSize=4
  n.array=padded
}
export function packSurface(g,key,deferred) {
  if(!keep.has(key)||g.userData.ancient||g.userData.stems)return
  if(rigid.has(key))g.deleteAttribute('flex')
  if(unusedUV.has(key))g.deleteAttribute('uv')
  else fixed(g,'uv',Uint16Array,65535,0,1,deferred)
  fixed(g,'tint',Uint8Array,255,0,1,deferred)
  if(key==='ground')fixed(g,'bed',Uint8Array,255,0,1)
  if(matte.has(key)) fixed(g,'normal',Int8Array,127,null,null,deferred)
  else fixed(g,'normal',Int16Array,32767,null,null,deferred)
  if(key==='herb'||key==='lamina')alignNormals(g)
}
export function packCell(parent) {
  for(const node of parent.children)if(node.isMesh)packSurface(node.geometry,node.userData.surface)
}
