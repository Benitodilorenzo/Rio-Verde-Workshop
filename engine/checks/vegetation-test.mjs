// Run from the unpacked export, using a local WebGPU-capable browser.
import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.KRONEN_BROWSER||'chrome',headless:true,args:['--force-high-performance-gpu']})
try{
 for(const entry of ['Culling','Vegetation']){
 console.log(entry)
 const p=await browser.newPage()
 const error=[]
 p.on('pageerror',e=>error.push(e.message))
 await p.route('http://localhost/**',r=>r.request().url().endsWith('sicht.mjs')?
    r.fulfill({path:fileURLToPath(new URL('../'+entry+'.mjs',import.meta.url)),contentType:'text/javascript'}):r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await p.goto('http://localhost/',{timeout:120000})
 const rows=await p.evaluate(async()=>{
    const {createVegetation,stride}=await import('/sicht.mjs')
    const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
    const d=await adapter.requestDevice()
    const issues=[]
    d.addEventListener('uncapturederror',e=>issues.push(e.error.message))
    const W=129,H=73,B=GPUBufferUsage,T=GPUTextureUsage,N=4217
    const src=new Float32Array(N*12)
    for(let i=0;i<N;i++){src.set([0,0,-12,1,1,0,1,-999,0,1,0,1],i*12)}
    src[0]=300;src[12+2]=-.08
    const buf=d.createBuffer({size:stride*N,usage:B.COPY_DST|B.STORAGE})
    d.queue.writeBuffer(buf,0,src)
    const v=await createVegetation(d,{source:buf,capacity:N,draws:3})
    const t=d.createTexture({size:[W,H],format:'depth24plus',usage:T.RENDER_ATTACHMENT|T.TEXTURE_BINDING})
    const color=d.createTexture({size:[W,H],format:'rgba8unorm',usage:T.RENDER_ATTACHMENT})
    const index=d.createBuffer({size:12,usage:B.INDEX|B.COPY_DST})
    d.queue.writeBuffer(index,0,new Uint32Array([0,1,2]))
    const small=d.createTexture({size:[1,1],format:'depth24plus',usage:T.RENDER_ATTACHMENT|T.TEXTURE_BINDING})
    v.view('A',small)
    v.view('A',t)
    small.destroy()
    v.view('B',t)
    const shader=d.createShaderModule({code:`
      fn p(i:u32)->vec4f{return vec4f(array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3))[i],1,1);}
      @vertex fn hole(@builtin(vertex_index)i:u32)->@builtin(position)vec4f{return p(i);}
      @vertex fn vs(@location(0) pos:vec4f,@builtin(vertex_index)i:u32)->@builtin(position)vec4f{return p(i)+vec4f(pos.x,0,0,0);}
      @fragment fn fs()->@location(0)vec4f{return vec4f(0,1,0,1);}
    `})
    const hole=d.createRenderPipeline({layout:'auto',vertex:{module:shader,entryPoint:'hole'},depthStencil:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'always'}})
    const render=d.createRenderPipeline({layout:'auto',vertex:{module:shader,entryPoint:'vs',buffers:[{arrayStride:stride,stepMode:'instance',attributes:[{shaderLocation:0,format:'float32x4',offset:0}]}]},fragment:{module:shader,entryPoint:'fs',targets:[{format:'rgba8unorm'}]}})
    const near=.075,far=750,f=far/(far-near)
    const info={matrix:[1,0,0,0,0,1,0,0,0,0,-f,-1,0,0,-near*f,0],eye:[0,0,0],near,far,fx:1,fy:1}
    const rows=[]
    for(const mode of ['geschlossen','Loch','wieder zu','Rand','ohne Tiefe','Spiegel']){
      v.begin()
      const a=v.add({start:0,count:N-1,vertices:3,bottom:-.1,top:.1,radius:.1})
      const b=v.add({start:N-1,count:1,vertices:3,bottom:-.1,top:.1,radius:.1})
      v.upload()
      const enc=d.createCommandEncoder()
      const p=enc.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:t.createView(),depthClearValue:.4,depthLoadOp:'clear',depthStoreOp:'store'}})
      if(mode==='Loch'||mode==='Rand'){
        p.setPipeline(hole);p.setScissorRect(mode==='Loch'?64:128,mode==='Loch'?36:72,1,1);p.draw(3)
      }
      p.end()
      v.encode(enc,'A',{...info,rect:mode==='Spiegel'?[1,0,10,20]:null,depth:mode!=='ohne Tiefe'})
      if(mode==='Spiegel'){
        v.snapshot(enc)
        v.encode(enc,'B',{...info,depth:false})
      }
      const pass=enc.beginRenderPass({colorAttachments:[{view:color.createView(),loadOp:'clear',storeOp:'store'}]})
      pass.setPipeline(render);pass.setIndexBuffer(index,'uint32')
      v.draw(pass,0,a,false);v.draw(pass,0,b,true)
      pass.end()
      d.queue.submit([enc.finish()])
      const c=await v.counts()
      if(mode==='Spiegel'&&c.visible!==N-1)throw Error('Camera switch failed')
      const stats=c.reflection??c
      rows.push([mode,stats.tested,stats.visible,stats.outside,stats.hidden,stats.draws])
    }
    await d.queue.onSubmittedWorkDone()
    v.dispose();v.dispose();d.destroy()
    if(issues.length)throw Error(issues.join('\n'))
    return rows
 })
 assert.deepEqual(error,[])
 console.table(rows)
 const n=4217
 assert.deepEqual(rows.map(r=>r.slice(1)),[[n,1,1,n-2,3],[n,n-1,1,0,3],[n,1,1,n-2,3],[n,1,1,n-2,3],[n,n-1,1,0,3],[n,1,n-1,0,3]])
 console.log('GPU visibility and both indirect draw paths verified.')
 await p.close()
 }
}finally{await browser.close()}