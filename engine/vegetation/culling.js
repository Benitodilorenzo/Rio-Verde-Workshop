import code from './culling.wgsl'

// Private buffers belong to this module. The device, depth textures,
// source stream and command encoder belong to the embedding renderer.
export const stride=48, maxInstancesPerDraw=4096
export function pyramidSize(w,h){
 return [8,32,128].reduce((n,k)=>n+Math.ceil(w/k)*Math.ceil(h/k),0)
}
export async function createVegetation(device,{source,capacity,draws=256,outputCapacity=capacity}){
 const B=GPUBufferUsage,q=device.queue
 if(!(capacity>=1&&draws>=1&&Number.isInteger(draws)&&Number.isInteger(capacity))||!Number.isInteger(outputCapacity)||outputCapacity<1||!source||source.size<capacity*stride||!(source.usage&B.STORAGE))throw Error('Invalid instance buffer')
 const owned=new Set()
 const alloc=(size,usage,label)=>{
   const b=device.createBuffer({label,size,usage})
   owned.add(b);return b
 }
 const shader=device.createShaderModule({code,label:'Vegetation – Sichtbarkeit'})
 const problems=(await shader.getCompilationInfo()).messages.filter(m=>m.type==='error')
 if(problems.length)throw Error(problems.map(m=>m.lineNum+' '+m.message).join('\n'))
 const layout=device.createBindGroupLayout({entries:[0,1,2,3,4,5,6].map(binding=>({binding,visibility:GPUShaderStage.COMPUTE,...(binding===0?{texture:{sampleType:'depth'}}:{buffer:{type:binding===2?'uniform':binding===3||binding===4?'read-only-storage':'storage'}})}))})
 const pipeline=device.createPipelineLayout({bindGroupLayouts:[layout]})
 const [p8,p32,p128,compact]=await Promise.all(['tiles','tiles32','tiles128','compact'].map(entryPoint=>device.createComputePipelineAsync({label:entryPoint,layout:pipeline,compute:{module:shader,entryPoint}})))
 const stream=alloc(outputCapacity*stride,B.STORAGE|B.VERTEX,'Vegetation – sichtbare Instanzen')
 const commands=alloc(draws*32,B.STORAGE|B.INDIRECT|B.COPY_SRC,'Vegetation – indirekte Befehle')
 const batches=alloc(draws*64,B.STORAGE|B.COPY_DST,'Vegetation – Formen')
 const bytes=new ArrayBuffer(draws*64),u=new Uint32Array(bytes),f=new Float32Array(bytes)
 const eyes=new Map()
 let pyramid,number=0,dst=0,busy=false,closed=false,readback,mirror,mirrored=false
 const check=()=>{if(closed)throw Error('Vegetation module closed')}
 function bind(eye){
    const data=[eye.depth.createView(),pyramid,eye.uniform,source,batches,stream,commands]
    eye.bindGroup=device.createBindGroup({layout,entries:data.map((b,binding)=>({binding,resource:binding?{buffer:b}:b}))})
 }
 function view(name,depth){
   check()
   if(!depth||depth.sampleCount!==1||!(depth.usage&GPUTextureUsage.TEXTURE_BINDING))throw Error('A readable single-sample depth texture is required')
   const eye=eyes.get(name)??{uniform:alloc(128,B.UNIFORM|B.COPY_DST,'Vegetation – Kamera'),data:new Float32Array(32)}
   eye.depth=depth;eyes.set(name,eye)
   const size=pyramidSize(depth.width,depth.height)*4
   if(!pyramid||size>pyramid.size){
     if(pyramid){owned.delete(pyramid);pyramid.destroy()}
     pyramid=alloc(size,B.STORAGE,'Vegetation – Hi-Z')
     for(const e of eyes.values())bind(e)
   }else bind(eye)
 }
 function begin(){check();number=0;dst=0;mirrored=false}
 function snapshot(enc){
   if(!number)return
   mirror??=alloc(commands.size,B.COPY_SRC|B.COPY_DST,'Vegetation – Spiegelstatistik')
   enc.copyBufferToBuffer(commands,0,mirror,0,number*32)
   mirrored=true
 }
 function add({start,count,vertices,first=0,radius,bottom,top,margin=0,depthRadius=0,groundMin=0,groundMax=0,groundHeight=0}){
   check()
   if(!Number.isInteger(vertices)||!Number.isInteger(first)||first<0||![radius,bottom,top,margin,depthRadius,groundMin,groundMax,groundHeight].every(Number.isFinite)||!Number.isInteger(count)||!Number.isInteger(start)||start<0||start+count>capacity||count<1||!(vertices>0)||!(radius>=0&&top>=bottom&&margin>=0&&depthRadius>=0))throw Error('Invalid vegetation batch')
   if(dst+count>outputCapacity)throw Error("Output buffer too small")
   if(number+Math.ceil(count/maxInstancesPerDraw)>draws)throw Error('Too many vegetation batches')
   const id=number
   for(let j=0;j<count;j+=maxInstancesPerDraw){
     let k=16*number++
     u[k]=start+j;u[k+1]=Math.min(count-j,maxInstancesPerDraw);u[k+2]=vertices;u[k+3]=first
     u[k+4]=dst;dst+=u[k+1];k+=4
     f[k+4]=radius;f[k+5]=bottom;f[k+6]=top;f[k+7]=margin
     f[k+8]=depthRadius;f[k+9]=groundMin;f[k+10]=groundMax;f[k+11]=groundHeight
   }
   return [id,number]
 }
 function upload(){check();if(number)q.writeBuffer(batches,0,bytes,0,number*64)}
 function encode(enc,name,{matrix,eye,near,far,fx,fy,rect,depth=true,first=0,end=number}){
   check()
   if(first>=end)return
   const v=eyes.get(name)
   if(!v||!(near>0&&far>near&&fx>0&&fy>0&&Number.isFinite(far))||first<0||end>number)throw Error('Invalid camera or group')
   const {width:w,height:h}=v.depth
   const [x,y,a,b]=rect??[0,0,w,h]
   const m=v.data
   m.set(matrix,0);m.set(eye,16);m.set([x,y,x+a,y+b,near,far,fx,fy],20)
   new Uint32Array(m.buffer,112).set([first,Number(!!depth),end-first,0])
   q.writeBuffer(v.uniform,0,m)
   const p=enc.beginComputePass({label:'Vegetation – '+name})
   p.setBindGroup(0,v.bindGroup)
   if(depth){
     p.setPipeline(p8);p.dispatchWorkgroups(Math.ceil(w/64),Math.ceil(h/64))
     p.setPipeline(p32);p.dispatchWorkgroups(Math.ceil(w/256),Math.ceil(h/256))
     p.setPipeline(p128);p.dispatchWorkgroups(Math.ceil(w/1024),Math.ceil(h/1024))
   }
   p.setPipeline(compact);p.dispatchWorkgroups(end-first);p.end()
 }
 function draw(pass,slot,range,indexed){
   for(let i=range[0];i<range[1];i++){
     pass.setVertexBuffer(slot,stream,u[16*i+4]*stride,u[16*i+1]*stride)
     if(indexed)pass.drawIndexedIndirect(commands,i*32)
     else pass.drawIndirect(commands,i*32)
   }
 }
 // Optional telemetry, never used to decide visibility in a later frame.
 async function counts(){
   if(closed||busy||!number)return null
   busy=true
   try{
     const n=number,m=mirrored
     readback??=alloc(2*commands.size,B.COPY_DST|B.MAP_READ,'Vegetation – Messung')
     const enc=device.createCommandEncoder()
     enc.copyBufferToBuffer(commands,0,readback,0,n*32)
     if(m)enc.copyBufferToBuffer(mirror,0,readback,n*32,n*32)
     q.submit([enc.finish()])
     await readback.mapAsync(GPUMapMode.READ)
     const raw=new Uint32Array(readback.getMappedRange())
     function reduce(offset){
     const result={tested:0,visible:0,hidden:0,outside:0,triangles:0,saved:0,draws:n,mesh:0,billboards:0}
     for(let j=0;j<n;j++){
       const i=offset+j*8,k=raw[i]/3,left=raw[i+1],before=raw[i+5]
       result.tested+=before;result.visible+=left;result.hidden+=raw[i+7];result.outside+=raw[i+6]
       result.triangles+=left*k;result.saved+=(before-left)*k
       result[k<=8?'billboards':'mesh']+=before-left
     }
     return result
     }
     const result=reduce(0)
     if(m)result.reflection=reduce(8*n)
     readback.unmap()
     return result
   }finally{busy=false}
 }
 function dispose(){if(closed)return;closed=true;for(const b of owned)b.destroy();owned.clear();eyes.clear()}
 return {view,begin,add,upload,encode,draw,snapshot,counts,dispose,get size(){return number},get bytes(){let sum=0;for(let b of owned)sum+=b.size;return sum}}
}