// Three r187 builds separate uniform bindings for each render object. A
// bone array is the same input for every material and view of its owner.
// Keep bind matrices, morphs, previous poses and all other uniforms private.
// Install once after renderer.init(), for the lifetime of that WebGPU device.
export function skinPalettes(renderer){
 const {backend,_bindings:table}=renderer
 if(!backend?.isWebGPUBackend||!table?.getForRender||!table.deleteForRender)return
 const {createUniformBuffer:create,updateBinding:update,destroyUniformBuffer:destroy}=backend
 if(!create||!update||!destroy||!backend.get||!backend.delete)return
 const original=table.getForRender
 const byArray=new WeakMap(),owners=new WeakMap(),sources=new WeakMap()
 let scope=null

 table.getForRender=function(ro){
  if(!ro.object.isSkinnedMesh)return original.call(this,ro)
  const src=ro.object.skeleton?.boneMatrices
  const previous=sources.get(ro)
  if(previous&&previous!==src){
   // Skin replacement (including another rig of exactly the same size)
   // needs new bind groups before any write to the replacement array.
   this.deleteForRender(ro)
   ro._bindings=null
  }
  const parent=scope
  scope=src instanceof Float32Array?src:null
  try{
   const groups=original.call(this,ro)
   sources.set(ro,src)
   return groups
  }finally{scope=parent}
 }

 backend.createUniformBuffer=function(binding){
  const src=scope
  if(!src||!binding.isNodeUniformBuffer||binding.groupNode?.shared||binding.buffer!==src||
     binding.byteLength!==src.byteLength||binding.updateRanges.length||owners.has(binding))
   return create.call(this,binding)
  const data=this.get(binding)
  if(data.buffer)return create.call(this,binding)
  let slot=byArray.get(src)
  if(!slot){
   create.call(this,binding)
   const words=new Uint32Array(src.buffer,src.byteOffset,src.length)
   slot={buffer:data.buffer,src,words,last:new Uint32Array(words.length),valid:false,users:0}
   byArray.set(src,slot)
  }else data.buffer=slot.buffer
  slot.users++
  owners.set(binding,slot)
 }

 backend.updateBinding=function(binding){
  const slot=binding.isNodeUniformBuffer&&owners.get(binding)
  if(!slot)return update.call(this,binding)
  // Compare exact bits, including changes within one frame. A camera
  // cut, a new pass or a new frame alone does not require another upload.
  const {words,last}=slot
  const full=binding.buffer===slot.src&&!binding.updateRanges.length
  if(full&&slot.valid){
   let i=0
   while(i<words.length&&words[i]===last[i])i++
   if(i===words.length)return
  }
  slot.valid=false
  update.call(this,binding)
  if(full){last.set(words);slot.valid=true}
 }

 backend.destroyUniformBuffer=function(binding){
  const slot=owners.get(binding)
  if(!slot)return destroy.call(this,binding)
  owners.delete(binding)
  if(--slot.users===0){
   byArray.delete(slot.src)
   destroy.call(this,binding)
  }else this.delete(binding)
 }
}
