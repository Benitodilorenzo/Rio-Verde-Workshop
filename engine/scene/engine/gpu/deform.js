// Geometry owns the resolved weights. A second view (including the diver
// and depth-only draws) uses the same vertex buffers, never a second pose.
const shapes=new WeakMap(),devices=new WeakMap()
export function registerShape(geometry,shape){
 shapes.set(geometry,shape)
}
export function prepareShapes(renderer,actors){
 const device=devices.get(renderer)
 if(!device)return
 for(const a of actors)for(const m of a?.morphs??[]){
  const g=m?.mesh.geometry,s=g&&shapes.get(g)
  if(s)device.prepare(g,s)
 }
}

// Compressed rows, one per position or normal. Keep Studio target order.
// Entry = weight index and three full-precision deltas. No atomics, no
// per-frame expansion of the GLB and no race between overlapping targets.
export function packShape({restP,restN,targets},limit=Infinity){
 const n=restP.length/3,rows=n*2
 if(!Number.isInteger(n)||!n||restP.length!==restN.length||!targets.length)return
 const size=rows+1+rows*3
 if(size*4>limit)return
 const starts=new Uint32Array(rows+1)
 let count=0
 for(const key of ['p','n']){
  const offset=key==='p'?0:n
  for(const t of targets){
   const {list,v}=t[key]
   if(v.length!==(list?.length??n)*3)return
   for(let j=0,k=0;j<v.length;j+=3,k++){
    const i=list?list[k]:k
    if(i>=n||i<0||list&&k&&list[k-1]>=i)return
    if(v[j]||v[j+1]||v[j+2]){starts[offset+i+1]++;count++}
   }
  }
 }
 if((size+count*4)*4>limit)return
 const packed=new Uint32Array(size+count*4),f=new Float32Array(packed.buffer)
 starts[0]=size
 for(let r=1;r<=rows;r++)starts[r]=starts[r-1]+starts[r]*4
 packed.set(starts)
 f.set(restP,rows+1);f.set(restN,rows+1+restP.length)
 for(const key of ['p','n']){
  const offset=key==='p'?0:n
  for(let w=0;w<targets.length;w++){
   const {list,v}=targets[w][key]
   for(let j=0,k=0;j<v.length;j+=3,k++){
    if(!v[j]&&!v[j+1]&&!v[j+2])continue
    const row=offset+(list?list[k]:k),at=starts[row]
    packed[at]=w;f[at+1]=v[j];f[at+2]=v[j+1];f[at+3]=v[j+2]
    starts[row]+=4
   }
  }
 }
 return packed
}
const shader=`
@group(0) @binding(0) var<storage, read> table: array<u32>;
@group(0) @binding(1) var<storage, read> weights: array<f32>;
@group(0) @binding(2) var<storage, read_write> points: array<f32>;
@group(0) @binding(3) var<storage, read_write> normals: array<f32>;
fn triplet(i:u32) -> vec3f {
 return bitcast<vec3f>(vec3u(table[i],table[i+1],table[i+2]));
}
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u){
 let n=arrayLength(&points)/3u;
 let r=id.x;
 if(r>=2u*n){return;}
 var p=triplet(2u*n+1u+3u*r);
 let end=table[r+1u];
 for(var i=table[r];i<end;i+=4u){
  let w=weights[table[i]];
  if(w!=0.0){p+=triplet(i+1u)*w;}
 }
 if(r<n){
  let j=3u*r;
  points[j]=p.x;points[j+1u]=p.y;points[j+2u]=p.z;
 }else{
  let j=3u*(r-n);
  normals[j]=p.x;normals[j+1u]=p.y;normals[j+2u]=p.z;
 }
}`

// Three r187, regular 12-byte vec3 attributes. Request storage usage on the
// existing vertex buffers before their first draw. No extra vertex copies.
export async function installShapes(renderer){
 const b=renderer.backend,d=b?.device,attributes=renderer._attributes
 if(!b?.isWebGPUBackend||!attributes?.update||!renderer._renderObjects||
    !d?.createComputePipelineAsync||d.limits.maxStorageBuffersPerShaderStage<4)return
 const limit=Math.min(d.limits.maxStorageBufferBindingSize,d.limits.maxBufferSize)
 let pipeline
 try{
  pipeline=await d.createComputePipelineAsync({label:'Studio · morph',layout:'auto',
   compute:{module:d.createShaderModule({code:shader,label:'Studio · sparse shapes'}),entryPoint:'main'}})
 }catch(error){console.warn('CPU shape fallback',error);return}
 const resident=new WeakMap(),active=new Set(),B=GPUBufferUsage
 function prepare(g,s){
  if(resident.has(g))return resident.get(g)
  const {position:p,normal:n}=g.attributes
  const groups=Math.ceil(p.count*2/64)
  if(p.isInterleavedBufferAttribute||n.isInterleavedBufferAttribute||p.count!==n.count||
    groups>d.limits.maxComputeWorkgroupsPerDimension||s.weights.byteLength>limit)return
  const packed=packShape(s,limit)
  if(!packed){resident.set(g,null);return}
  // AttributeType.STORAGE on a regular BufferAttribute keeps itemSize=3.
  attributes.update(p,3);attributes.update(n,3)
  const a=b.get(p).buffer,z=b.get(n).buffer
  if(!(a?.usage&B.STORAGE)||!(z?.usage&B.STORAGE)||a.size!==p.array.byteLength||z.size!==n.array.byteLength){
   resident.set(g,null);return
  }
  const table=d.createBuffer({label:'Studio · shape data',size:packed.byteLength,usage:B.STORAGE,mappedAtCreation:true})
  new Uint32Array(table.getMappedRange()).set(packed)
  table.unmap()
  const weights=d.createBuffer({label:'Studio · weights',size:s.weights.byteLength,usage:B.STORAGE|B.COPY_DST})
  const bind=d.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:
   [table,weights,a,z].map((buffer,binding)=>({binding,resource:{buffer}}))})
  const slot={weights,groups,bind,revision:-1,release}
  function release(){
   g.removeEventListener('dispose',release)
   p.removeEventListener('dispose',release);n.removeEventListener('dispose',release)
   table.destroy();weights.destroy()
   resident.delete(g);active.delete(slot);s.detach()
  }
  g.addEventListener('dispose',release)
  p.addEventListener('dispose',release);n.addEventListener('dispose',release)
  resident.set(g,slot);active.add(slot);s.attach()
  return slot
 }
 devices.set(renderer,{prepare})
 const draw=renderer._renderObjects,dispose=renderer.dispose
 renderer._renderObjects=function(list,...args){
  let encoder,pass
  for(let i=0;i<list.length;i++){
   const g=list[i].geometry
   if(!list[i].object.isSkinnedMesh)continue
   const s=shapes.get(g)
   if(!s)continue
   const slot=prepare(g,s)
   if(!slot||slot.revision===s.revision)continue
   if(!pass){
    encoder=d.createCommandEncoder({label:'Studio · deformation'})
    pass=encoder.beginComputePass({label:'Studio · morph'})
    pass.setPipeline(pipeline)
   }
   d.queue.writeBuffer(slot.weights,0,s.weights)
   pass.setBindGroup(0,slot.bind);pass.dispatchWorkgroups(slot.groups)
   slot.revision=s.revision
  }
  // Submitted ahead of the draw encoder (also before a nested reflection).
  if(pass){pass.end();d.queue.submit([encoder.finish()])}
  return draw.call(this,list,...args)
 }
 renderer.dispose=function(...args){
  for(const slot of active)slot.release()
  devices.delete(renderer)
  return dispose.apply(this,args)
 }
}
