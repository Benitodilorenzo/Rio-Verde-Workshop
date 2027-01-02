import {himmelsfeld} from './sky.js'
import {windschutz,wedelnetz} from './front.js'
import frontShader from './front.wgsl'
import {wedelDaten} from './frond.js'
import wedelShader from './frond.wgsl'
import {winddaten} from './wind.js'
import schauer from './rain.wgsl'
import windShader from './wind.wgsl'
import {sichtsystem} from '../vegetation/understory.js'
import {createPopulation} from '../vegetation/population.js'
import {waldSicht} from '../vegetation/forest.js'
import {bewegungsraum} from '../vegetation/bounds.js'
import {N as raster,abstand} from './space.js'
import {maske} from './mask.js'
import {aufnahmen,kuppelWGSL} from './impostor.js'
import {STANDARD,krone} from './crown.js'
import {atlas,baum,farbcode,nahform} from './detail.js'
import {Matrix4,Vector3,WebGPUCoordinateSystem as W} from 'three'
import wg from './scene.wgsl'
import schatten from './shadow.wgsl'
import blick from './view.wgsl'
import {kontur,konturPixel,beginn,laubKontur,laubGrenzen} from './silhouette.js'
import konturWGSL from './silhouette.wgsl'
import {flussfenster,innen as abgedeckt} from './reflection.js'
import grid from './mesh.wgsl'
import w2 from './light.wgsl'
import bcwgsl from './bc.wgsl'
const {abs,min,max,sin,cos,hypot,sqrt,tan,PI,log2}=Math
const vec=(...a)=>new Vector3(...a)
const look=(p,t)=>new Matrix4().lookAt(p,t,vec(0,1,0)).setPosition(p).invert()
const mat=()=>new Matrix4()
const read=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const decode=async s=>ArrayBuffer.isView(s)?s:new Uint8Array(await new Response(new Blob([read(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
const picture=s=>createImageBitmap(typeof s==='string'?new Blob([read(s.split(',').pop())]):ArrayBuffer.isView(s)?new Blob([s]):s,{premultiplyAlpha:'none',colorSpaceConversion:'none'})
const clamp=(v,l=0,h=1)=>max(l,min(v,h))
const S=(l,h,n)=>{let x=clamp((n-l)/(h-l));return x*x*(3-2*x)}

// Both applications pass their data and soil geometry.
// File access, no world condition and no dependence on the interface.
export async function renderer(canvas,host){
 const {daten,arten,wald,sonne,netz,profil,shaderNetz,pflanze,aussen,ordne,imNahfeld,kontakte,feld,
   status=()=>{},flug=null,solo=null}=host
 let d,ctx,failure,closed=false
 const dispose=()=>{if(!closed){closed=true;ctx?.unconfigure();d?.destroy()}}
 try{
 const waldsonne=vec(...sonne).normalize(),sun=waldsonne.clone()
 // Sun stand of the previous workshop (solarVector(560)).
 const werklicht=vec(-.34477144215,.59986058099,-.72201103596).normalize()
 let klassisch=false,neuerSchatten=false,vierfach=false
 const stable=!!solo?.controls?.stable
 const palme=!!(solo&&arten[0].windRig?.joints.some(t=>t[5]===4))
const ortho=(x,z,L,flug=false)=>{
 let c=vec(x,solo?arten[0].h*.47:8,z)
 return mat().makeOrthographic(-L,L,L,-L,1,flug?1801:480,W).multiply(look(c.clone().addScaledVector(sun,flug?901:230),c))
}
 const extent=solo?max(.36,arten[0].rad*1.35,arten[0].h*.87):0
 const near=solo?ortho(0,0,extent):ortho(-5,-6,51),wide=solo?ortho(0,0,max(9,extent*2.6)):ortho(0,-26,213)
 if(!navigator.gpu)throw Error('WebGPU unavailable. Use Chrome or Edge with hardware acceleration enabled.')
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
 if(!adapter)throw Error('No WebGPU adapter available.')
 const bc=adapter.features.has('texture-compression-bc')&&host.kompression!==false&&!new URLSearchParams(location.search).has('rgba')
 const info=adapter.info||{}
 d=await adapter.requestDevice({requiredFeatures:bc?['texture-compression-bc']:[]})
 const q=d.queue
 const fault=e=>{
   if(closed||failure)return
   failure=String(e)
   if(!solo)host.fehlermeldung?.(failure)
   status(0,'Graphics error · '+failure.slice(0,480))
   host.fehler?.(failure)
   console.error(failure)
 }
 d.addEventListener('uncapturederror',e=>fault(e.error.message))
 d.lost.then(e=>{if(e.reason!=='destroyed')fault('WebGPU '+e.message)})
 ctx=canvas.getContext('webgpu')
 const fmt=navigator.gpu.getPreferredCanvasFormat()
 ctx.configure({device:d,format:fmt,alphaMode:'opaque',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC})
 const B=GPUBufferUsage,T=GPUTextureUsage
 const tex=(width,height,format='rgba8unorm',mipLevelCount=1,depthOrArrayLayers=1,usage=T.RENDER_ATTACHMENT|T.TEXTURE_BINDING|T.COPY_DST)=>d.createTexture({size:{width,height,depthOrArrayLayers},format,mipLevelCount,usage})
 const buf=(x,usage)=>{const a=d.createBuffer({size:x.byteLength||x,usage:usage|B.COPY_DST});if(x.byteLength)q.writeBuffer(a,0,x);return a}
 const bind=(layout,a,start=0)=>d.createBindGroup({layout,entries:a.map((x,j)=>({binding:start+j,resource:x instanceof GPUBuffer?{buffer:x}:x instanceof GPUTexture?x.createView():x}))})
 const shader=async src=>{
  const m=d.createShaderModule({code:src})
  const errors=(await m.getCompilationInfo()).messages.filter(m=>m.type==='error')
  if(errors.length)throw Error(errors.map(e=>e.lineNum+' '+e.message).join('\n').slice(0,1050))
  return m
 }
 const module=await shader(wg+'\n'+windShader+'\n'+frontShader+'\n'+(solo?schauer:'')+'\n'+schatten+'\n'+kuppelWGSL+'\n'+farbcode+'\n'+shaderNetz+'\n'+blick+'\n'+konturWGSL+'\n'+wedelShader+'\n'+w2+'\n'+grid+'\nconst packedBC:bool='+bc+'; const highFlight:bool='+!!flug+'; const einzel:bool='+!!solo+'; const tauchend:bool='+!!solo?.tauchend+';')
 const samp=d.createSampler({addressModeU:'repeat',addressModeV:'repeat',minFilter:'linear',magFilter:'linear',mipmapFilter:'linear'})
 const opaque=d.createSampler({compare:'less-equal',minFilter:'linear',magFilter:'linear'})
 const layout=(types,start=0)=>d.createBindGroupLayout({entries:types.map((s,i)=>({binding:i+start,visibility:s==='u'||s==='p'||s==='s'?3:s==='h'||s==='g'||s==='l'?1:2,...(s==='r'||s==='g'||s==='p'?{buffer:{type:'read-only-storage'}}:s==='u'?{buffer:{}}:s==='s'||s==='c'?{sampler:{type:s==='c'?'comparison':'filtering'}}:{texture:{sampleType:s==='h'?'unfilterable-float':s==='d'?'depth':'float',viewDimension:s==='a'?'2d-array':s==='v'?'3d':'2d'}})}))})
 const global=layout(['u','s','a','f','h','f','f','l']),species=layout(['u','f','f','f','f','f','f','v','r','p','g','g','r','g']),shadow=layout(['d','d','c','d'])
 const wQuelle=d.createBindGroupLayout({entries:[8,9,10,11].map(binding=>({binding,visibility:4,buffer:{type:'read-only-storage'}}))})
 const wZiel=d.createBindGroupLayout({entries:[{binding:18,visibility:4,buffer:{type:'storage'}}]})
 const wLayout=d.createPipelineLayout({bindGroupLayouts:[wZiel,wQuelle]})
 const wProgramme=await Promise.all(['wedelPunkte','wedelFein','wedelGrob'].map(entryPoint=>d.createComputePipelineAsync({layout:wLayout,compute:{module,entryPoint}})))
 const reflection=layout(['f','f'],7),atmos=layout(['f','d'],8),repro=layout(['f','d','f','f'],8),final=layout(['f','f'],12),empty=layout([])
 const storage=d.createBindGroupLayout({entries:[0,1].map(binding=>({binding,visibility:1,buffer:{type:'read-only-storage'}}))})
 const terrain={arrayStride:32,attributes:['float32x3','float32x3','float32x2'].map((format,i)=>({format,shaderLocation:i,offset:12*i}))}
 const mesh={arrayStride:60,attributes:['float32x3','snorm8x4','unorm8x4','float32x2','float32x3','snorm8x4','unorm8x4','float32x2','unorm8x4'].map((format,i)=>({format,shaderLocation:i,offset:[0,12,16,20,28,40,44,48,56][i]}))}
 const inst={arrayStride:48,stepMode:'instance',attributes:[0,1,2].map(i=>({format:'float32x4',offset:i*16,shaderLocation:i+9}))}
 const hdr='rgba16float'
 function pipeline(v,f,layouts,buffers=[],colors=[hdr],mode=1){
  const pl=d.createPipelineLayout({bindGroupLayouts:[global,...layouts]})
  return d.createRenderPipelineAsync({label:f,layout:pl,vertex:{module,entryPoint:v,buffers},fragment:{module,entryPoint:f,targets:colors.map(format=>({format}))},primitive:{topology:'triangle-list'},...(mode?{depthStencil:{format:'depth24plus',depthWriteEnabled:mode===1,depthCompare:mode===3?'always':mode===2?'less-equal':'less'}}:{})})
 }
 const groundCaster=await pipeline('earth','earthShadow',[],[terrain],[])
 const [plant,floor,air,water,shadows,shoot,scatter,taa,grade,bedCopy]=await Promise.all([
  pipeline('plant','treeColor',[species,shadow],[mesh,inst]),
  pipeline('earth','earthColor',[empty,shadow],[terrain]),pipeline('screen','air',[],[],[hdr],2),
  pipeline('river','water',[reflection,shadow]),pipeline('caster','depthOnly',[species],[mesh,inst],[]),
  pipeline('capture','copyImage',[species],[mesh],['rgba8unorm','rgba8unorm']),
  pipeline('screen','scatter',[atmos,shadow],[],[hdr],0),pipeline('screen','taa',[repro],[],[hdr],0),pipeline('screen','grade',[final],[],[fmt],0),pipeline('screen','bedCopy',[atmos],[],[hdr],0)
 ])
 const blattPass=palme?await pipeline('screen','blattResolve',[atmos]):null
 const regenPass=solo?await d.createRenderPipelineAsync({
  layout:d.createPipelineLayout({bindGroupLayouts:[global]}),
  vertex:{module,entryPoint:'schauer'},
  fragment:{module,entryPoint:'regentropfen',targets:[{format:fmt,blend:{
    color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},
    alpha:{srcFactor:'zero',dstFactor:'one'}
  }}]},
  depthStencil:{format:'depth24plus',depthWriteEnabled:false,depthCompare:'less'}
 }):null
 const blocker=layout(['d'],2)
 const cached=await pipeline('farReady','farLit',[species,shadow],[inst])
 const masked=await pipeline('farReady','farHidden',[species,shadow,blocker],[inst])
 const precise=await pipeline('farReady','fineLit',[species,shadow],[inst])
 const preciseMasked=await pipeline('farReady','fineHidden',[species,shadow,blocker],[inst])
 const [wTree,wFar,wFloor,wRiver,wSky,wHandle]=await Promise.all([
  pipeline('wireTree','wireLeaf',[species,shadow,storage],[inst],[fmt]),
  pipeline('wireFar','wireLeaf',[species],[inst],[fmt]),
  pipeline('wireFloor','wireBase',[empty,shadow,storage],[],[fmt]),
  pipeline('wireRiver','wireBase',[],[],[fmt]),
  pipeline('screen','wireSky',[],[],[fmt],2),
  pipeline('screen','handle',[],[],[fmt],3)
 ])
 const mipshader=await shader(`
 @group(0) @binding(0) var a:texture_2d<f32>;@group(0) @binding(1) var s:sampler;
 struct F{@builtin(position) pos:vec4f,@location(0) uv:vec2f}
 @vertex fn v(@builtin(vertex_index) n:u32)->F{let uv=vec2f(f32((n<<1u)&2u),f32(n&2u));return F(vec4f(uv*vec2f(2,-2)+vec2f(-1,1),0,1),uv);}
 @fragment fn f(v:F)->@location(0) vec4f{return textureSample(a,s,v.uv);}`)
 const mipPipe=d.createRenderPipeline({layout:'auto',vertex:{module:mipshader,entryPoint:'v'},fragment:{module:mipshader,entryPoint:'f',targets:[{format:'rgba8unorm'}]}})
 const mipGroup=mipPipe.getBindGroupLayout(0)
 const view=(t,j=0,i=0)=>t.createView({dimension:'2d',baseMipLevel:j,mipLevelCount:1,baseArrayLayer:i,arrayLayerCount:1})
 const att=view=>({view,loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]})
 const zatt=z=>({view:z.createView(),depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'store'})
 function mips(enc,t){
  for(let k=0;k<t.depthOrArrayLayers;k++)for(let j=1;j<t.mipLevelCount;j++){
   const pass=enc.beginRenderPass({colorAttachments:[att(view(t,j,k))]})
   pass.setPipeline(mipPipe);pass.setBindGroup(0,bind(mipGroup,[view(t,j-1,k),samp]));pass.draw(3);pass.end()
  }
 }
 const kachel=host.kachel??1024
 const ground=tex(kachel,kachel,'rgba8unorm',Math.log2(kachel),11),moss=tex(256,256,'rgba8unorm',7)
 function write(target,bytes,z=0){
  q.writeTexture({texture:target,origin:[0,0,z]},bytes,{bytesPerRow:4*target.width},[target.width,target.height])
 }
 async function loadPic(t,data,layer=0,pre=false,analyse=null){
  const im=await picture(data)
   if(analyse)analyse(im)
  q.copyExternalImageToTexture({source:im},{texture:t,origin:[0,0,layer],premultipliedAlpha:pre},[im.width,im.height]);im.close()
 }
 status(.02,'Lighting and forest floor')
 const soil=await daten('boden')
 for(const [j,p] of soil.bilder.entries())await loadPic(ground,p,j)
 write(moss,await decode(soil.moos))
 const enc1=d.createCommandEncoder()
 mips(enc1,ground);mips(enc1,moss);q.submit([enc1.finish()])
 pflanze()
 const [g,tr]=netz(),grund=profil(g)
 const ht=tex(grund.w,grund.h,'r32float',1,1,T.TEXTURE_BINDING|T.COPY_DST)
 q.writeTexture({texture:ht},grund.data,{bytesPerRow:4*grund.w},[grund.w,grund.h])
 const blau=tex(64,64,'r8unorm',1,1,T.TEXTURE_BINDING|T.COPY_DST)
 q.writeTexture({texture:blau},maske(),{bytesPerRow:64},[64,64])
 const luft=tex(256,256,'rgba8unorm',9)
 const himmel=himmelsfeld(),werte=new Uint8Array(himmel.length*2)
 for(let i=0;i<himmel.length;i+=2){werte[i*2]=himmel[i];werte[i*2+1]=himmel[i+1];werte[i*2+3]=255}
 write(luft,werte)
 const himmelEnc=d.createCommandEncoder()
 mips(himmelEnc,luft);q.submit([himmelEnc.finish()])
 let windAn=0
 const schutz=tex(256,256,'r8unorm',1,1,T.TEXTURE_BINDING|T.COPY_DST)
 const cam=()=>{let u=buf(416,B.UNIFORM);return {u,group:bind(global,[u,samp,ground,moss,ht,blau,luft,schutz])}}
 const blattCam=palme?cam():null,main=cam(),rCam=cam(),sunA=cam(),sunB=cam(),wCam=cam()
 const sm1=tex(4096,4096,'depth24plus'),sm2=solo?tex(1024,1024,'depth24plus'):tex(4096,4096,'depth24plus')
 const sm3=flug?tex(4096,4096,'depth24plus'):sm2
 const sunC=cam()
 rCam.spiegel=!solo
 const statisch=bind(shadow,[sm1,sm2,opaque,sm3]),nil=bind(empty,[])
 const laufend=solo?null:tex(1536,1536,'depth24plus')
 const lokal=solo?null:bind(shadow,[laufend,sm2,opaque,sm3]),licht=solo?null:cam()
 let shadowsGroup=statisch,lichtMatrix=null
 const set=(c,v,p,time,old,vp,w,h,exp,j,dir,slider=0,wetter=null)=>{
   let a=new Float32Array(104)
   a[100]=+klassisch
   a[101]=+vierfach
   a[102]=+palme
   a[103]=!solo&&(c===sunA||c===sunB||c===sunC)?-1:windAn
   if(wetter)a.set(wetter,96)
   a.set(v.elements);a.set(v.clone().invert().elements,16);a.set((lichtMatrix??near).elements,32);a.set(wide.elements,48);a.set(old.elements,64)
   a.set([p.x,p.y,p.z,time,sun.x,sun.y,sun.z,c===rCam?1:0,exp,j,w,h,dir.x,dir.y,dir.z,slider],80)
   q.writeBuffer(c.u,0,a)
 }
 const fixed=(c,M)=>set(c,M,vec(0,0,0),0,M,M,1,1,1,0,sun)
 function lichtmatrizen(){
   fixed(sunC,ortho(0,-26,713,true));fixed(main,near);fixed(sunA,near);fixed(sunB,wide)
 }
 lichtmatrizen()
 const gv=buf(g,B.VERTEX|B.STORAGE),gi=buf(tr,B.INDEX|B.STORAGE),soilRaw=bind(storage,[gv,gi])
 const bcpipe=bc?await d.createComputePipelineAsync({layout:'auto',compute:{module:await shader(bcwgsl),entryPoint:'packen'}}):null
 let stage
 function pool(px){
  if(stage?.px===px)return
  if(stage){for(let t of stage.targets)t.destroy();stage.z.destroy();stage.tmp?.destroy()}
  const n=px*12,dim=n/4
  const targets=[0,1].map(()=>tex(n,n,'rgba8unorm',4))
  stage={px,targets,z:tex(n,n,'depth24plus'),tmp:bc?buf(Math.ceil(dim/16)*256*dim*3,B.STORAGE|B.COPY_SRC):null}
 }
 const fallback=tex(1,1)
 write(fallback,new Uint8Array([128,121,96,255]))
 // Existing models remain standard. The optional curves only complement
 // the relevant key data before crown shells and atlases are created.
 const bogen=!!flug?.verbunden&&new URLSearchParams(location.search).get('zweige')==='bogen'
 const zweige=bogen?await daten('zweige'):null
 function volumen(n){
   return d.createTexture({dimension:'3d',size:[n,n,n],format:'r8unorm',usage:T.COPY_DST|T.TEXTURE_BINDING})
 }
 const leer=volumen(1)
 let bytesAtlas=0,bytesKontur=0,bytesWedel=0,bytesPose=0
 async function prepare(a){
  const data=await daten(a.id)
  const raw=await decode(data.mesh)
  const ergänzung=zweige?.[a.id]
  if(ergänzung){
    const patch=await decode(ergänzung.mesh)
    if(patch.byteLength!==60*a.count)throw Error('Branch data mismatch for '+a.id)
    const basis=new Uint32Array(raw.buffer,0,15*a.count),diff=new Uint32Array(patch.buffer)
    for(let i=0;i<diff.length;i++)basis[i]^=diff[i]
    a.h=ergänzung.h;a.rad=ergänzung.rad
    for(const p of a.group){p.h=a.h*p.size;p.r=a.rad*p.size}
    delete zweige[a.id]
  }
  if(a.bo){a.krone=krone(a,raw);a.nahform=nahform(a,raw)}
  const records=host.baumwind?.[a.id]
  const rig=a.windRig??records?.[0]?.rig
  const leicht=rig?.joints.some(t=>t[5]===4)?wedelnetz(a,raw):null
  let datenNetz=raw
  a.teil=null
  if(leicht){
    a.teil=[leicht.length,(raw.byteLength-60*a.count)/4]
    datenNetz=new Uint8Array(raw.byteLength+leicht.byteLength)
    datenNetz.set(raw);datenNetz.set(new Uint8Array(leicht.buffer),raw.byteLength)
    bytesWedel+=leicht.byteLength
  }
  a.geo=buf(datenNetz,B.VERTEX|B.INDEX|B.STORAGE);a.raw=bind(storage,[a.geo,a.geo]);a.base=a.count*60
  const formfeld=a.bo?volumen(raster):leer
  const lf=tex(a.w,a.w,'rgba8unorm',min(10,1+Math.floor(log2(a.w))))
  await loadPic(lf,data.leaf,0,true,a.bo?im=>{
    q.writeTexture({texture:formfeld},abstand(a,raw,im),{bytesPerRow:raster,rowsPerImage:raster},[raster,raster,raster])
  }:null)
  const encoder=d.createCommandEncoder()
  mips(encoder,lf)
  let A=fallback,N=fallback
  if(data.klassisch){
   // Also the reference gets real color and normal textures.
   const n=kachel
   A=tex(n,n,'rgba8unorm',log2(n));N=tex(n,n,'rgba8unorm',log2(n))
   await loadPic(A,soil.bilder[9]);await loadPic(N,soil.bilder[10])
   mips(encoder,A);mips(encoder,N)
  }else if(data.bark){
   const f=await decode(data.bark),r=a.texel,k=4*r*r;A=tex(r,r,'rgba8unorm',Math.log2(r));N=tex(r,r,'rgba8unorm',Math.log2(r))
   write(A,f.subarray(0,k));write(N,f.subarray(k));mips(encoder,A);mips(encoder,N)
  }
  // 144 cells per model. Wide crowns require during transition
  // more Texel, as they occupy a lot of image area in the projection.
  const baumPx=a.rad<6?192:a.rad>11?320:256
  const px=a.bo?(bc?baumPx:160):(bc?128:96)
  pool(px)
  a.px=px
  const n=px*12
  // A wide canopy contains many overlapping surfaces.
  // Sein Fernbild kann dieselben Gelenke wie das letzte Netz verwenden.
  // The feature comes from the model, also for imported variants.
  a.laubkrone=laubKontur(a,rig)
  a.fein=a.laubkrone?(solo?laubGrenzen[1]:0):konturPixel(a)
  const datenKontur=a.fein?kontur(a,raw):null
  const w=(a.teil||a.laubkrone)&&datenKontur?wedelDaten(datenKontur,a.laubkrone):null
  const extra=datenKontur?buf(w?.daten??datenKontur,B.STORAGE):a.geo
  bytesKontur+=w?.basis??datenKontur?.byteLength??0
  const proj=aufnahmen(a,raw,px)
  // The rest of the aperture uses the atlas, not a second contour test.
  proj[proj.length-2]=a.fein
  proj[proj.length-1]=a.laubkrone&&solo?-laubGrenzen[0]:a.fein*beginn
  const params=buf(proj,B.UNIFORM)
  const t=bc?['bc7-rgba-unorm','bc5-rg-unorm','bc5-rg-unorm'].map(f=>tex(n,n,f,4,1,T.TEXTURE_BINDING|T.COPY_DST)):[...stage.targets,stage.targets[1]]
  a.bewegung=winddaten(rig,raw,a,buf,B,q,records)
  if(!solo&&a.bo&&!rig)a.huelle=bewegungsraum(a,raw)
  let wPuffer=a.geo
  if(w){
    const len=solo?w.einzelBytes:w.bytes+w.gruppen[0]*16
    wPuffer=buf(len,B.STORAGE)
    bytesPose+=w.mehr+len
    a.wPose={quelle:bind(wQuelle,[extra,a.geo,a.bewegung.buffer,a.bewegung.skin],8),
     ziel:bind(wZiel,[wPuffer],18),gruppen:w.gruppen.map(n=>Math.ceil(n/64)),aktiv:false}
  }
  const anchors=buf(solo?.controls?.solar??new Uint32Array(2),B.STORAGE)
  a.grp=bind(species,[params,lf,A,N,...t,formfeld,extra,a.geo,a.bewegung.buffer,a.bewegung.skin,wPuffer,anchors])
  const pass=encoder.beginRenderPass({colorAttachments:stage.targets.map(x=>att(view(x))),depthStencilAttachment:zatt(stage.z)})
  pass.setPipeline(shoot);pass.setBindGroup(0,main.group)
  pass.setBindGroup(1,bc?a.grp:bind(species,[params,lf,A,N,fallback,fallback,fallback,formfeld,extra,a.geo,a.bewegung.buffer,a.bewegung.skin,wPuffer,anchors]))
  pass.setVertexBuffer(0,a.geo,0,a.base);pass.setIndexBuffer(a.geo,'uint32',a.base)
  pass.drawIndexed(a.levels[4][0],144,a.levels[4][1]);pass.end()
  for(let f of stage.targets)mips(encoder,f)
  if(bc){
   for(let j=0;j<4;j++){
    const w=n>>j,row=Math.ceil(w/64)*256
    const bg=bind(bcpipe.getBindGroupLayout(0),[...stage.targets.map(f=>view(f,j)),stage.tmp])
    const compute=encoder.beginComputePass();compute.setPipeline(bcpipe);compute.setBindGroup(0,bg);compute.dispatchWorkgroups(Math.ceil(w/32),Math.ceil(w/32));compute.end()
    t.forEach((f,i)=>encoder.copyBufferToTexture({buffer:stage.tmp,bytesPerRow:row,offset:i*row*w/4},{texture:f,mipLevel:j},[w,w]))
    bytesAtlas+=w*w*3
   }
  }else{
   bytesAtlas+=n*n*8*1.328125
  }
  q.submit([encoder.finish()])
  await q.onSubmittedWorkDone()
  if(!bc){stage.z.destroy();stage=null}
  if(failure)throw Error(failure)
 }
 for(let a of arten){
  status(.07+a.index/arten.length*.81,'Plants and impostors · '+(a.index+1)+' / '+arten.length)
  await prepare(a)
 }
 if(stage){stage.z.destroy();stage.tmp.destroy();for(let x of stage.targets)x.destroy();stage=null}
 status(.9,'Canopy shadows')

 const innen=wald.length, alteBaeume=arten.filter(a=>a.bo).reduce((s,a)=>s+a.group.length,0)
 const anz=arten.map(a=>[a.id,a.group.length])
 const rand=flug?.randwald(arten,wald)||0
 const extraWald=flug?.verbunden?aussen(arten,wald):0
 grund.verankern(wald,arten)
 q.writeTexture({texture:schutz},windschutz(wald),{bytesPerRow:256},[256,256])
 const nachbarn=kontakte?.(arten,wald)
 for(let a of arten){
   a.unten=!solo&&!a.bo&&!a.schwimmt
   if(a.unten)ordne(a)
 }
 const gruen=solo?null:await sichtsystem({d,q,arten,shader,buf,bind})
 let filter={},ecken=6
 const bewegt=arten.filter(a=>a.bewegung?.bild)
 const bytesWind=arten.reduce((s,a)=>s+(a.bewegung?.bytes||0),0)
 const einzelWind=solo?arten[0].bewegung.solo:null
 const wurf=solo?buf(new Float32Array([0,0,0,1,1,0,1,0,0,0,4,1]),B.VERTEX):null
 const nurBaum=()=>filter.keinKlein
 const nahbereich=wald.filter(p=>!p.saum)
 const kapazitaet=(solo?1:0)+nahbereich.length+Math.min(extraWald,50000)

 let vorab=STANDARD[3]
 let nahplus=!!solo||!!flug?.verbunden,seite=solo||flug?.verbunden?1:0,ebene=0
 const instance=buf(kapazitaet*96,B.VERTEX|(solo?0:B.STORAGE))
 const vegetation=solo||host.vegetation===false?null:await waldSicht(d,instance,grund.data,arten)
 let [rule,band,cost]=STANDARD
 const select=createPopulation({arten,solo,flug,imNahfeld,kapazitaet,einzelWind,
   upload:(pop,n)=>q.writeBuffer(instance,0,pop,0,n*12)})
 function arrange(p,dir,F,ratio,mode=0,m=null){
   return select({p,dir,F,ratio,mode,m,focus,hoehe:canvas.height,filter,windAn,rule,band,cost,nahplus,seite,massiv:mode?false:massiv,ecken})
 }
 let focus=900
 // For the first shadow cascade also trees outside of the
 // A fixed Texelraster prevents camera flickering.
 const netzSchatten=solo?null:new Map()
 if(!solo)for(const a of arten)for(const p of a.group){
   if(p.h<1.6)continue
   const key=Math.floor(p.x/24)+4096*Math.floor(p.z/24)
   if(!netzSchatten.has(key))netzSchatten.set(key,[])
   netzSchatten.get(key).push([a,p])
 }
 const wurfDaten=solo?null:new Float32Array(12*8192),wurfPuffer=solo?null:buf(wurfDaten.byteLength,B.VERTEX)
 const werfer=arten.map(()=>[])
 function sammelSchatten(p){
   lichtMatrix=null;shadowsGroup=statisch
   if(solo||!windAn||p.y>=36||filter.ohneWindschatten)return
   const x=Math.round(p.x*48)/48,z=Math.round(p.z*48)/48
   lichtMatrix=ortho(x,z,16)
   shadowsGroup=lokal
   for(const g of werfer)g.length=0
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     let gruppe=netzSchatten.get((Math.floor(x/24)+i)+4096*(Math.floor(z/24)+j))
     if(!gruppe)continue
     for(const [a,t] of gruppe){
       const dx=t.x-x,dz=t.z-z
       if(dx*dx+dz*dz>(24+t.r+t.h*.58)**2)continue
       if(!a.bo&&dx*dx+dz*dz>18*18)continue
       werfer[a.index].push(t)
       a.windnah=true
     }
   }
 }
 function sonnenbild(enc,time){
   if(!lichtMatrix)return
   set(licht,lichtMatrix,vec(0,0,0),time,lichtMatrix,lichtMatrix,1536,1536,1,0,sun)
   const pass=enc.beginRenderPass({colorAttachments:[],depthStencilAttachment:zatt(laufend)})
   pass.setPipeline(shadows);pass.setBindGroup(0,licht.group);pass.setVertexBuffer(1,wurfPuffer)
   let n=0
   for(const a of arten){
     const anfang=n
     for(const t of werfer[a.index]){
       if(n===8192)break
       const j=n++*12
       wurfDaten.set([t.x,t.y,t.z,t.size,t.c,t.s,t.farbe,t.erde,0,0,4,1],j)
     }
     if(n===anfang)continue
     const k=a.teil??a.levels[4]
     pass.setBindGroup(1,a.grp);pass.setVertexBuffer(0,a.geo,0,a.base);pass.setIndexBuffer(a.geo,'uint32',a.base)
     pass.drawIndexed(k[0],n-anfang,k[1],0,anfang)
   }
   if(n)q.writeBuffer(wurfPuffer,0,wurfDaten,0,n*12)
   pass.end()
 }
 function trees(pass,camera,items,sh=false,first=0,last=1,test=null,spaet=0,phase=0){
  pass.setBindGroup(0,camera.group)
  if(!sh)pass.setBindGroup(2,shadowsGroup)
  for(let j=first;j<=(sh?0:last);j++){
   pass.setPipeline(sh?shadows:j?(test?masked:cached):plant)
   if(test)pass.setBindGroup(3,test)
   pass.setVertexBuffer(1-j,instance)
   let fein=false,indirekt=false
   for(let z of items){
    let {l,a,anz,start}=z
    if((l===5)!==!!j||phase===1&&!z.davor||phase===2&&z.davor)continue
    if(j){
      const bewegt=z.fein&&a.wPose?.aktiv
      if(spaet&&(spaet===1?bewegt:!bewegt))continue
      const genau=z.fein&&(!camera.spiegel||bewegt)
      if(genau!==fein){fein=genau;pass.setPipeline(fein?(test?preciseMasked:precise):(test?masked:cached))}
    }
    pass.setBindGroup(1,a.grp)
    if(!j){pass.setVertexBuffer(0,a.geo,0,a.base);pass.setIndexBuffer(a.geo,'uint32',a.base)}
    if(!sh&&vegetation?.draw(pass,z,1-j)){indirekt=true;continue}
    if(indirekt){indirekt=false;pass.setVertexBuffer(1-j,instance)}
    if(j){pass.draw(ecken,anz,0,start);continue}
    const level=z.range??(z.teil?a.teil:a.levels[l])
    pass.drawIndexed(level[0],anz,level[1],0,start)
   }
  }
 }
 function schattenBauen(){
 for(let mode of flug?[1,2,3]:[1,2]){
  let s=mode===1
  const scene=arrange(s?vec(-5,7,-6):vec(0,7,-26),sun,1,1,mode)
  const encoder=d.createCommandEncoder()
  const pass=encoder.beginRenderPass({colorAttachments:[],depthStencilAttachment:zatt(s?sm1:mode===3?sm3:sm2)})
  pass.setPipeline(groundCaster);pass.setBindGroup(0,s?sunA.group:mode===3?sunC.group:sunB.group)
  pass.setVertexBuffer(0,gv);pass.setIndexBuffer(gi,'uint32');if(!solo)pass.drawIndexed(tr.length)
  trees(pass,s?sunA:mode===3?sunC:sunB,scene.batches,true)
  pass.end();q.submit([encoder.finish()])
 }
 }
 schattenBauen()
 await q.onSubmittedWorkDone()
 if(failure)throw Error(failure)
 // Only the light source and its shadows change.
 // store material data and can be reused unchanged.
 function darstellung(wahl){
   if(wahl===undefined)return klassisch?'referenz':'regenwald'
   if(wahl!=='regenwald'&&wahl!=='referenz')throw Error('Unknown rendering mode')
   if(klassisch!==(wahl==='referenz')){
     klassisch=wahl==='referenz'
     sun.copy(klassisch?werklicht:waldsonne)
     near.copy(solo?ortho(0,0,extent):ortho(-5,-6,51))
     wide.copy(solo?ortho(0,0,max(9,extent*2.6)):ortho(0,-26,213))
     lichtMatrix=null;lichtmatrizen()
     if(solo)neuerSchatten=true
     else schattenBauen()
     prev=null;jitter=0;spiegel=null
   }
   return wahl
 }
 const riverCount=solo?128*128*6:128*416*6
 let zs,zr,mask,maskR,early=true,spiegel=null
 let blattFarbe,blattTiefe,blattBindung,letzterRegen=false
 let rt=[],frame,bed,depth,texRef,zRef,hist,vol,waterGroup,atmosGroup,histGroup,finalGroup,histId=0,jitter=0,prev=null
 function resize(w,h){
  for(const a of rt)a.destroy()
  canvas.width=w;canvas.height=h
  function target(f=hdr,s=1){return tex(Math.ceil(w/s),Math.ceil(h/s),f)}
  const source=(a=1)=>tex(Math.ceil(w/a),Math.ceil(h/a),'depth24plus',1,1,T.RENDER_ATTACHMENT|T.TEXTURE_BINDING|T.COPY_SRC)
  frame=tex(w,h,hdr,1,1,T.RENDER_ATTACHMENT|T.TEXTURE_BINDING|T.COPY_SRC);bed=target();depth=source();texRef=target(hdr,2);zRef=source(2);vol=target(hdr,3)
  zs=target('depth24plus');zr=target('depth24plus',2)
  gruen?.resize(depth,zRef,[main,rCam])
  vegetation?.resize(depth,zRef)
  mask=bind(blocker,[zs],2);maskR=bind(blocker,[zr],2)
  hist=[target(),target()]
  rt=[zs,zr,frame,bed,depth,texRef,zRef,vol,...hist]
  // Four spatial samples instead of four old positions of a fast fiddle.
  // Limited to the single palm model, with limited storage requirements.
  vierfach=palme&&2*max(w,h)<=d.limits.maxTextureDimension2D&&w*h<=4*1024*1024
  if(vierfach){
   blattFarbe=target(hdr,.5);blattTiefe=target('depth24plus',.5)
   rt.push(blattFarbe,blattTiefe)
   blattBindung=bind(atmos,[blattFarbe,blattTiefe],8)
  }else blattBindung=blattFarbe=blattTiefe=null
  waterGroup=bind(reflection,[texRef,bed],7);atmosGroup=bind(atmos,[frame,depth],8)
  histGroup=hist.map(a=>bind(repro,[frame,depth,a,vol],8))
  finalGroup=hist.map(a=>bind(final,[a,frame],12))
  prev=null;histId=0;jitter=0
 }
 const samples=[[.5,1/3],[.25,2/3],[.75,1/9],[.125,4/9],[.625,7/9],[.375,2/9],[.875,5/9],[.063,8/9]]
 const gast=flug?.tier?await flug.tier({d,q,global,main,shader,hdr,schatten,shadow,shadowsGroup}):null
 let shot=-9,massiv=false,ara=true
 function draw(loc,time,split=0,guide=true){
  if(shot!==loc.cut||letzterRegen!==!!einzelWind?.regen){
    jitter=0;prev=null;shot=loc.cut;letzterRegen=!!einzelWind?.regen
  }
  const w=canvas.width,h=canvas.height,aspect=w/h
  const {x,y,z,yaw,pitch}=loc
  const eye=vec(x,y,z),dir=vec(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
  const zNear=loc.near??.075,zFar=loc.far??750
  const fov=(loc.fov||62)*PI/180,top=zNear*tan(fov*.5)
  focus=h/(2*tan(fov*.5))
  const proj=mat().makePerspective(-top*aspect,top*aspect,top,-top,zNear,zFar,W)
  const [jx,jy]=samples[jitter%8]
  if(!palme){proj.elements[8]=(jx-.5)*1.6/w;proj.elements[9]=(jy-.5)*1.6/h}
  const sight=loc.view?mat().fromArray(loc.view):flug||solo?mat().makeRotationZ(-(loc.bank||0)).multiply(mat().makeRotationX(-pitch)).multiply(mat().makeRotationY(yaw)).multiply(mat().makeTranslation(-x,-y,-z)):look(eye,eye.clone().add(dir))
  const vp=proj.multiply(sight)
  const exp=solo?(loc.exp||1):(loc.exp||1)*(.93+1.06*(1-S(3,20,y)))
  ecken=filter.acht?24:6
  gruen?.config(focus,ecken,filter,zNear,zFar)
  const data=arrange(eye,dir,fov,aspect,0,sight.elements)
  sammelSchatten(eye)
  let wetter=null
  const enc=d.createCommandEncoder()
  for(const a of bewegt){
    // The short Kronenspur runs even without near 3D instance.
    let nah=a.h
    if(solo){
     nah=1
     einzelWind.anteil=nah
     einzelWind.fern=solo.fernanteil
     einzelWind.wedelnetz=solo.wedel
     einzelWind.wedelanteil=solo.wedelanteil
     einzelWind.kronenanteil=solo.kronenanteil
     einzelWind.view=vp.elements
    }
    const neu=a.bewegung.bild(time,windAn,nah,!!solo||a.windnah)

    if(solo&&neu)neuerSchatten=true
  }
  if(solo){
    const ctl=solo.controls??(solo.controls={})
    const key=[Math.min(4,solo.stufe),solo.gleiten,ctl.split,ctl.trunk,ctl.leaves,ctl.follow?.join('/'),ctl.revision??0].join(':')
    // Original wind is analytic. It changes without a new skeleton pose.
    // Share its phase and distance attenuation with the colour pass.
    const wave=stable&&einzelWind?.modus==='original'
    // Beyond the analytic flutter range every vertex is back at rest.
    // Refresh once when crossing it, then the cached map is exact.
    const species=arten[0],root=species.group[0]
    const reach=species.fein>0?42:54
    const phaseDistance=wave?clamp(hypot(x-root.x,y-root.y,z-root.z)/min(1,species.fern*max(.78,root.size)),18,reach):reach
    const animated=wave&&(phaseDistance!==ctl.shadowDistance||phaseDistance<reach&&time!==ctl.shadowTime)
    if(neuerSchatten||ctl.lastShadow!==key||animated){
     ctl.shadowTime=time;ctl.shadowDistance=phaseDistance
     if(wave){
       set(sunA,near,eye,time,near,near,4096,4096,1,0,sun)
       set(sunB,wide,eye,time,wide,wide,1024,1024,1,0,sun)
     }
     neuerSchatten=false
     ctl.lastShadow=key
     for(const [sm,c] of [[sm1,sunA],[sm2,sunB]]){
       const pass=enc.beginRenderPass({colorAttachments:[],depthStencilAttachment:zatt(sm)})
       if(solo.fernanteil===1){
         // The last real mesh is the light-space source of the distant views.
         const a=arten[0]
         pass.setPipeline(shadows);pass.setBindGroup(0,c.group);pass.setBindGroup(1,a.grp)
         pass.setVertexBuffer(0,a.geo,0,a.base);pass.setVertexBuffer(1,wurf)
         pass.setIndexBuffer(a.geo,'uint32',a.base);pass.drawIndexed(a.levels[4][0],1,a.levels[4][1])
       }else trees(pass,c,data.batches,true)
       pass.end()
     }
    }
  }
    vegetation?.prepare(data,{y,wind:windAn,filter,vertices:ecken,active:early&&vorab&&!filter.offen&&data.levels[4]+data.levels[3]>0})
  let passWind=null
  for(const a of bewegt)if(a.wPose?.aktiv){
    passWind??=enc.beginComputePass()
    const {ziel,quelle,gruppen}=a.wPose
    passWind.setBindGroup(0,ziel);passWind.setBindGroup(1,quelle)
    for(let i=0;i<3;i++)if(gruppen[i]){
      passWind.setPipeline(wProgramme[i])
      passWind.dispatchWorkgroups(gruppen[i])
    }
  }
  passWind?.end()
  sonnenbild(enc,time)
  if(einzelWind?.regen){
    const w=einzelWind.werte,richtung=w.richtung*PI/180
    const bewegt=einzelWind.modus==='aufnahme'||einzelWind.modus==='simulation'
    const tempo=bewegt?w.tempo:0
    wetter=[cos(richtung)*tempo,sin(richtung)*tempo,(bewegt?einzelWind.zeit:time)%w.dauer,w.dauer]
  }
  set(main,vp,eye,time,prev||vp,vp,w,h,exp,palme?0:jitter,dir,ebene,wetter)
  if(vierfach)set(blattCam,vp,eye,time,vp,vp,2*w,2*h,exp,0,dir,ebene,wetter)
  const riverView=solo?solo.wasser&&y>0:(Math.abs(x)<53||!!flug)&&y>0
  const bereich=riverView&&!solo&&!filter.vollerSpiegel?flussfenster(vp.elements,x,y,z,texRef.width,texRef.height):[0,0,texRef.width,texRef.height]
  const refl=!!(riverView&&bereich&&(!(jitter%2)||y<9||!abgedeckt(bereich,spiegel)))
  if(refl)spiegel=solo||filter.vollerSpiegel?bereich:flussfenster(vp.elements,x,y,z,texRef.width,texRef.height,.035)
  if(!riverView||!bereich)spiegel=null
  function scene(c,t,zt,ref=false,transform=vp){
   let pass=enc.beginRenderPass({colorAttachments:[att(t.createView())],depthStencilAttachment:zatt(zt)})
   if(ref)pass.setScissorRect(...spiegel)
   pass.setBindGroup(0,c.group);pass.setBindGroup(2,shadowsGroup)
   // In the distance, other impostors usually hide the wedel.
   // The depth image already created for the undergrowth contains all of them.
   const spaet=(data.palm||data.kronen)&&gruen&&early&&!filter.offen&&!nurBaum()&&!filter.ohneFernkraut?1:0
   // The canopy first creates the deep mask.
   if(!solo&&early&&vorab&&data.levels[4]+data.levels[3]>0){
     const settings=vegetation?{matrix:transform.elements,eye:[x,ref?-y:y,z],near:zNear,far:zFar,fx:2*focus/w,fy:2*focus/h,rect:ref?spiegel:null}:null
     if(vegetation?.mesh){
       trees(pass,c,data.batches,false,0,0,null,0,1)
       pass.end()
       vegetation.encode(enc,ref,false,settings,vegetation.blockers)
       pass=enc.beginRenderPass({colorAttachments:[{view:t.createView(),loadOp:'load',storeOp:'store'}],depthStencilAttachment:{view:zt.createView(),depthLoadOp:'load',depthStoreOp:'store'}})
       if(ref)pass.setScissorRect(...spiegel)
       trees(pass,c,data.batches,false,0,0,null,0,2)
     }else trees(pass,c,data.batches,false,0,0)
     pass.end()
     if(vegetation?.far)vegetation.encode(enc,ref,true,settings,true)
     enc.copyTextureToTexture({texture:zt},{texture:ref?zr:zs},[zt.width,zt.height])
     pass=enc.beginRenderPass({colorAttachments:[{view:t.createView(),loadOp:'load',storeOp:'store'}],depthStencilAttachment:{view:zt.createView(),depthLoadOp:'load',depthStoreOp:'store'}})
     if(ref)pass.setScissorRect(...spiegel)
     trees(pass,c,data.batches,false,1,1,ref?maskR:mask,spaet)
   }else trees(pass,c,data.batches,false,0,1,null,spaet)
   if(!filter.ohneBoden){
     pass.setPipeline(floor);pass.setBindGroup(1,nil);pass.setVertexBuffer(0,gv);pass.setIndexBuffer(gi,'uint32');pass.drawIndexed(solo&&!loc.mass?solo.boden:tr.length)
   }
   if(gruen&&!nurBaum()&&!filter.ohneFernkraut){
     pass.end()
     gruen.scanView(enc,zt,ref,filter.offen,spiegel)
     // The 8×8 test allows for any gap. Now only a safe
     // The surface of the roof or floor is not covered by a fragment.
     if(early&&!filter.offen)enc.copyTextureToTexture({texture:zt},{texture:ref?zr:zs},[zt.width,zt.height])
     pass=enc.beginRenderPass({colorAttachments:[{view:t.createView(),loadOp:'load',storeOp:'store'}],depthStencilAttachment:{view:zt.createView(),depthLoadOp:'load',depthStoreOp:'store'}})
     if(ref)pass.setScissorRect(...spiegel)
     pass.setBindGroup(0,c.group);pass.setBindGroup(2,shadowsGroup)
     if(early&&!filter.offen)pass.setBindGroup(3,ref?maskR:mask)
     if(spaet)trees(pass,c,data.batches,false,1,1,ref?maskR:mask,2)
     gruen.paint(pass,early&&!filter.offen?masked:cached,ref?undefined:early&&!filter.offen?preciseMasked:precise)
   }
   if(gast&&ara&&loc.sek!=null&&(!ref||loc.ara))gast(pass,loc,c,shadowsGroup)
   pass.setPipeline(air);pass.draw(3);pass.end()
  }
  if(refl){
   const mv=vp.clone().scale(vec(1,-1,1))
   set(rCam,mv,vec(x,-y,z),time,mv,mv,w,h,exp,jitter,dir)
   scene(rCam,texRef,zRef,true,mv)
   if(filter.statistik)vegetation?.snapshot(enc)
  }
  if(vierfach){
    scene(blattCam,blattFarbe,blattTiefe)
    const pass=enc.beginRenderPass({colorAttachments:[att(frame.createView())],depthStencilAttachment:zatt(depth)})
    pass.setPipeline(blattPass);pass.setBindGroup(0,main.group);pass.setBindGroup(1,blattBindung);pass.draw(3);pass.end()
  }else scene(main,frame,depth)
  function post(target,p,g,shadowed=false){
   const pass=enc.beginRenderPass({colorAttachments:[att(target.createView())]})
   pass.setPipeline(p);pass.setBindGroup(0,main.group);pass.setBindGroup(1,g);if(shadowed)pass.setBindGroup(2,shadowsGroup)
   pass.draw(3);pass.end()
  }
  if(riverView){
   post(bed,bedCopy,atmosGroup)
   const pass=enc.beginRenderPass({colorAttachments:[{view:frame.createView(),loadOp:'load',storeOp:'store'}],depthStencilAttachment:{view:depth.createView(),depthLoadOp:'load',depthStoreOp:'store'}})
   pass.setPipeline(water);pass.setBindGroup(0,main.group);pass.setBindGroup(1,waterGroup);pass.setBindGroup(2,shadowsGroup);pass.draw(riverCount);pass.end()
  }
  post(vol,scatter,atmosGroup,true)
  post(hist[1-histId],taa,histGroup[histId])
  histId=1-histId

  const target=ctx.getCurrentTexture()
  post(target,grade,finalGroup[histId])
  if(wetter){
    const pass=enc.beginRenderPass({colorAttachments:[{view:target.createView(),loadOp:'load',storeOp:'store'}],depthStencilAttachment:{view:depth.createView(),depthLoadOp:'load',depthStoreOp:'store'}})
    pass.setPipeline(regenPass);pass.setBindGroup(0,main.group);pass.draw(6,50176);pass.end()
  }
  if(split>0){
   const boundary=Math.round((1-split)*w)
   const clean=mat().makePerspective(-top*aspect,top*aspect,top,-top,zNear,zFar,W).multiply(sight)
   set(wCam,clean,eye,time,clean,clean,w,h,exp,jitter,dir,boundary/w)
   const pass=enc.beginRenderPass({colorAttachments:[{view:target.createView(),loadOp:'load',storeOp:'store'}],depthStencilAttachment:zatt(depth)})
   pass.setScissorRect(boundary,0,w-boundary,h)
   pass.setBindGroup(0,wCam.group);pass.setBindGroup(1,nil);pass.setBindGroup(2,shadowsGroup)
   pass.setBindGroup(3,soilRaw)
   pass.setPipeline(wFloor);pass.draw(solo&&!loc.mass?solo.boden:tr.length)
   if(riverView){pass.setPipeline(wRiver);pass.draw(riverCount)}
   pass.setVertexBuffer(0,instance)
   pass.setPipeline(wTree)
   for(let z of data.batches){
    if(z.l===5)continue
    let a=z.a
    pass.setBindGroup(1,a.grp);pass.setBindGroup(3,a.raw)
    const level=z.range??(z.teil?a.teil:a.levels[z.l])
    pass.draw(level[0],z.anz,level[1],z.start)
   }
   pass.setPipeline(wFar)
   for(let z of data.batches){
    if(z.l!==5)continue
    pass.setBindGroup(1,z.a.grp);pass.draw(ecken,z.anz,0,z.start)
   }
   if(gruen&&!nurBaum()&&!filter.ohneFernkraut)gruen.paint(pass,wFar)
   pass.setPipeline(wSky);pass.draw(3)
   if(guide){
    pass.setScissorRect(Math.max(0,boundary-80),0,Math.min(w,boundary+80)-Math.max(0,boundary-80),h)
    pass.setPipeline(wHandle);pass.draw(3)
   }
   pass.end()
  }
  q.submit([enc.finish()])
  jitter++;prev=vp
  const boden=solo&&!loc.mass?solo.boden:tr.length
  return {kronen:data.kronen,palm:data.palm,teil:data.teil,rosen:data.rosen,unten3D:data.unten3D,ecken,gehalten:data.gehalten,gleit:data.gleit,imBild:data.imBild,rahmen:data.rahmen,rein:data.rein,kern:data.kern,doppel:data.doppel,pur:data.pur,randN:data.randN,kernTri:data.kernTri,tri:data.total,levels:data.levels,extra:split>0?data.total+boden/3+(riverView?riverCount/3:0):0,fern:data.fern,n:data.anzahl,draws:data.batches.length,full:(refl?2:1)*(data.total+boden/3)+(riverView?riverCount/3:0),mirror:refl}
 }
 const auslese=d.createBuffer({size:8,usage:B.MAP_READ|B.COPY_DST})
 let liest=false
 async function probe(u,v){
   if(liest||!ebene)return
   liest=true
   try{
    const x=clamp(Math.floor(u*frame.width),0,frame.width-1),y=clamp(Math.floor(v*frame.height),0,frame.height-1)
    const enc=d.createCommandEncoder()
    enc.copyTextureToBuffer({texture:frame,origin:[x,y,0]},{buffer:auslese},[1,1,1]);q.submit([enc.finish()])
    await auslese.mapAsync(GPUMapMode.READ)
    // Exact whole identifiers from RGBA16F, even without DataView.getFloat16.
    const bits=new Uint16Array(auslese.getMappedRange())[3]
    auslese.unmap()
    const id=(1024+(bits&1023))*2**(((bits>>10)&31)-25)
    if(id<8)return null
    const a=arten[(id>>3)-1],stufe=id&7
    if(!a||stufe>5)return null
    return {id:a.id,baum:a.istBaum??baum(a.id),art:a.name||atlas[a.id]?.[1]||a.id,nr:atlas[a.id]?.[0],stufe,dreiecke:stufe===5?ecken/3:a.levels[stufe][0]/3}
   }finally{liest=false}
 }
 return {draw,resize,dispose,darstellung,wind:einzelWind,windAn(an){
     windAn=an==='sturm'||an===2?2:an===true||an==='an'||an===1?1:0
     prev=null;jitter=0;spiegel=null
   },vegetation,counts:gruen?async()=>{
     const [u,b]=await Promise.all([!nurBaum()&&!filter.ohneFernkraut?gruen.counts():{tri:0,n:0},vegetation?.counts()])
     return u?{...u,baeume:b}:null
   }:undefined,nachbarn,feld,grund:grund.hoehe,probe,
   ebene:(gruppe=0,staerke=0)=>{ebene=staerke>0?2*gruppe+clamp(staerke):0},
   qualitaet:(nah=true,faktor=1)=>{nahplus=nah;seite=faktor;prev=null;jitter=0},
   filter:opts=>{if(!!filter.nurAtlas!==!!opts?.nurAtlas){prev=null;jitter=0}filter=opts||{}},schwelle:(px=STANDARD[0],b=STANDARD[1],k=STANDARD[2],turbo=px>0,verdeckt=true)=>{early=verdeckt;vorab=turbo;rule=px;band=b;cost=k;prev=null;jitter=0},modus:(voll=false,vogel=true)=>{massiv=voll;ara=vogel;prev=null;jitter=0},done:()=>q.onSubmittedWorkDone(),meta:{front:{schutz:65536,bytesPose,bytesWedel,kronen:arten.filter(a=>a.laubkrone).map(a=>a.id),wedel:arten.filter(a=>a.teil).map(a=>[a.id,a.teil[0]/3])},bytesWind,windArten:bewegt.map(t=>t.id),zellen:arten.map(a=>a.px),bogen,vendor:info.vendor,arch:info.architecture,adapter:info.description,bc,bytesAtlas,bytesKontur,bytesListen:gruen?.mehrBytes??0,kontur:arten.map(a=>a.fein),bytesFeld:raster**3*arten.filter(a=>a.bo).length,trees:alteBaeume,arten:anz,pflanzen:innen,rand,extraWald,gesamt:wald.length,rosen:arten.find(a=>a.schwimmt)?.group.length??0,bestand:arten.map(a=>[a.id,a.group.length])}}
 }catch(e){dispose();throw e}
}


