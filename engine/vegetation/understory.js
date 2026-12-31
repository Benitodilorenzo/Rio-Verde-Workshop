import {beginn} from '../renderer/silhouette.js'
import src from './understory.wgsl'
// Only the large 3D plants of the near range we move per image over the CPU.
// The undergrowth is once in the graphics memory.
// Artwise written into contiguous areas and drawn indirectly.
export async function sichtsystem({d,q,arten,shader,buf,bind}){
 const B=GPUBufferUsage
 const k=arten.filter(a=>a.unten)
 let n=0
 for(let a of k){a.offset=n;n+=a.group.length}
 const speicher=new Float32Array(16*n)
 let kap=n
 for(const a of k)if(a.fein){a.fStart=kap;kap+=a.group.length}
 for(let a of k){
   let i=a.offset*16
   for(let p of a.group){
     const s=p.size
     speicher.set([p.x,p.y,p.z,s,p.c,p.s,p.farbe,p.erde,p.h,p.r,a.fern*Math.max(.78,s),a.index,a.offset,a.px,a.ymin*s,a.fStart??0],i)
     i+=16
   }
 }
 const limits=new Float32Array(arten.length)
 for(const a of k)limits[a.index]=a.fein*beginn
 const schwellwerte=buf(limits,B.STORAGE)
 const daten=buf(speicher,B.STORAGE),inst=buf(48*kap,B.STORAGE|B.VERTEX)
 let sz=(2*arten.length+1)*16
 const befehle=buf(sz,B.STORAGE|B.INDIRECT|B.COPY_SRC|B.COPY_DST)
 const init=buf(sz,B.COPY_SRC),option=buf(48,B.UNIFORM),back= d.createBuffer({size:sz,usage:B.MAP_READ|B.COPY_DST})
 // One bit per source instance and contour class. Padding between
 // species keeps the two edges of partial words independent.
 const slots=[],owner=new Uint32Array(4*Math.ceil((Math.ceil(n/32)+arten.length)/4))
 for(const a of k){
   const start=(a.offset>>>5)+a.index
   const words=Math.ceil((a.offset+a.group.length)/32)-(a.offset>>>5)
   for(let j=0;j<words;j++)owner[start+j]=32*((a.offset>>>5)+j)+1
   for(let f=0;f<=(a.fein?1:0);f++)slots.push(2*start+f,words,2*a.index+f,0)
 }
 const size=(Math.ceil(n/32)+arten.length)*8
 const flags=buf(size,B.STORAGE),rank=buf(size,B.STORAGE),ranges=buf(new Uint32Array([...slots,...owner]),B.STORAGE)
 let val=0,stable=true,detail=true
 const module=await shader(src)
 const layout=d.createBindGroupLayout({entries:[0,1,2,3,4,5,6,7,8,9,10].map(binding=>({binding,visibility:4,...(binding===0?{texture:{sampleType:'depth'}}:{buffer:{type:binding===2||binding===6?'uniform':binding===3||binding===7||binding===10?'read-only-storage':'storage'}})}))})
 const pipeline=d.createPipelineLayout({bindGroupLayouts:[layout]})
 const pipe=entryPoint=>d.createComputePipelineAsync({layout:pipeline,compute:{module,entryPoint}})
 const [tiles,tiles2,scan,blocks,emit]=await Promise.all(['dach','dach2','pruefe','scan','emit'].map(pipe))
 let maxZ,groups
 function resize(z,m,eyes){
    maxZ?.destroy()
    maxZ=buf(Math.ceil(z.width/8)*Math.ceil(z.height/8)*68,B.STORAGE)
    groups=[z,m].map((t,j)=>bind(layout,[t,maxZ,eyes[j].u,daten,inst,befehle,option,schwellwerte,flags,rank,ranges]))
 }
 function config(f,count,filter,near=.075,far=750){
   if(val!==count){
     const v=new Uint32Array(sz/4)
     for(let a of k)v[a.index*8]=v[a.index*8+4]=count
     q.writeBuffer(init,0,v);val=count
   }
   detail=!filter.ohneVegetation&&!filter.offen
   q.writeBuffer(option,32,new Float32Array([near,far,slots.length/4,0]))
   stable=filter.stabil!==false
   q.writeBuffer(option,0,new Float32Array([f,count===6?1:0,filter.offen?0:1,(filter.statistik?1:0)+(filter.nurAtlas?2:0)+(stable?4:0)+(detail?8:0)]))
 }
 function scanView(enc,z,ref,offen,rect){
   if(ref){const [x,y,w,h]=rect??[0,0,z.width,z.height];q.writeBuffer(option,16,new Float32Array([x,y,x+w,y+h]))}
   enc.copyBufferToBuffer(init,0,befehle,0,sz)
   if(stable)enc.clearBuffer(flags)
   const p=enc.beginComputePass()
   p.setBindGroup(0,groups[+ref])
   if(detail){p.setPipeline(tiles2);p.dispatchWorkgroups(Math.ceil(z.width/32),Math.ceil(z.height/32))}
   else if(!offen){p.setPipeline(tiles);p.dispatchWorkgroups(Math.ceil(z.width/64),Math.ceil(z.height/64))}
   p.setPipeline(scan);p.dispatchWorkgroups(Math.ceil(n/128))
   if(stable){
     p.setPipeline(blocks);p.dispatchWorkgroups(slots.length/4)
     p.setPipeline(emit);p.dispatchWorkgroups(Math.ceil(owner.length/16))
   }
   p.end()
 }
 function paint(pass,prog,detail=prog){
   pass.setPipeline(prog)
   for(let a of k){
     pass.setVertexBuffer(0,inst,48*a.offset,48*a.group.length)
     pass.setBindGroup(1,a.grp)
     pass.drawIndirect(befehle,a.index*32)
   }
   pass.setPipeline(detail)
   for(let a of k)if(a.fein){
     pass.setVertexBuffer(0,inst,48*a.fStart,48*a.group.length)
     pass.setBindGroup(1,a.grp)
     pass.drawIndirect(befehle,a.index*32+16)
   }
 }
 let busy=false
 async function counts(){
   if(busy)return null
   busy=true
   try{
    const enc=d.createCommandEncoder()
    enc.copyBufferToBuffer(befehle,0,back,0,sz);q.submit([enc.finish()])
    await back.mapAsync(GPUMapMode.READ)
    const v=new Uint32Array(back.getMappedRange()).slice()
    back.unmap()
    let n=0,proArt={},fein=0
    for(let a of k){const f=v[a.index*8+5];let cnt=v[a.index*8+1]+f;proArt[a.id]=cnt;n+=cnt;fein+=f}
    return {n,fein,verborgen:v[arten.length*8+1],tri:n*val/3,proArt}
   }finally{busy=false}
 }
 return {resize,config,scanView,paint,counts,mehrBytes:owner.byteLength+32+2*size+slots.length*4+48*(kap-n)+limits.byteLength+48*arten.length}
}