// Block compression on the GPU. The four mip steps are directly taken from the
// No rereading of the images via the main memory.
// Colors are multiplied by their coverage. For the additional data,
// before packing half the cover is removed. So also a very
// light bark at an almost empty pixel a stable depth value.
import {CompressedTexture,RGBA_BPTC_Format,RED_GREEN_RGTC2_Format,LinearMipmapLinearFilter} from 'three/webgpu'
const code=`
@group(0) @binding(0) var farbe: texture_2d<f32>;
@group(0) @binding(1) var richtung: texture_2d<f32>;
@group(0) @binding(2) var<storage, read_write> blocks: array<vec4u>;
var<private> c:array<vec4f,16>;
var<private> n:array<vec4f,16>;

// BC4. The bigger end is first, then there are eight entries.
// One BC5 block contains two independent BC4 blocks.
fn kanal(k:u32, unten:vec4f, oben:vec4f)->vec2u {
 let a=u32(oben[k]);
 let b=u32(unten[k]);
 var low=a|(b<<8u);
 var high=0u;
 let schritt=7.0/max(1.0,oben[k]-unten[k]);
 for(var i=0u;i<16u;i++){
  let t=u32(round((oben[k]-n[i][k])*schritt));
  let j=select(select(t+1u,1u,t==7u),0u,t==0u);
  let p=16u+i*3u;
  if(p<32u){low=low|(j<<p);}
  if(p>=32u){high=high|(j<<(p-32u));}
  else if(p==31u){high=high|(j>>1u);}
 }
 return vec2u(low,high);
}
// BC7 mode 6. One P-bit per endpoint, 16 interpolated RGBA tones.
// The first Texel has only three index bits. Is its fourth bit
// the two end points and the index direction are swapped.
fn endpunkt(x:vec4f)->vec4u {
 let a=clamp(x,vec4f(0),vec4f(255));
 let e=clamp(round(a*.5),vec4f(0),vec4f(127))*2.;
 let o=clamp(round((a-1.)*.5),vec4f(0),vec4f(127))*2.+1.;
 return vec4u(select(e,o,dot(a-e,a-e)>dot(a-o,a-o)));
}
fn rgb(start:vec4f, ende:vec4f)->vec4u {
 var a=start;
 var b=ende;
 // Smallest squares on the combination of the two colors.
 let v=b-a;
 let inv=1.0/max(dot(v,v),.001);
 var xx=0.; var xy=0.; var yy=0.;
 var links=vec4f(0); var rechts=vec4f(0);
 for(var i=0u;i<16u;i++){
  let t=round(clamp(dot(c[i]-a,v)*inv,0.,1.)*15.)*(1./15.);
  let r=1.-t;
  xx+=r*r; xy+=t*r; yy+=t*t;
  links+=r*c[i]; rechts+=t*c[i];
 }
 let det=xx*yy-xy*xy;
 if(det>.0001){
  a=(links*yy-rechts*xy)/det;
  b=(rechts*xx-links*xy)/det;
 }
 var p=endpunkt(a);
 var q=endpunkt(b);
 let da=c[0]-vec4f(p);let db=c[0]-vec4f(q);
 if(dot(da,da)>dot(db,db)){let alt=p;p=q;q=alt;}
 let z=vec4f(q)-vec4f(p);
 let s=15./max(.001,dot(z,z));
 let rot=(p.r>>1u)|((q.r>>1u)<<7u);
 let gruen=(p.g>>1u)|((q.g>>1u)<<7u);
 let blau=(p.b>>1u)|((q.b>>1u)<<7u);
 let alpha=(p.a>>1u)|((q.a>>1u)<<7u);
 let x=64u|(rot<<7u)|(gruen<<21u);
 let y=(gruen>>11u)|(blau<<3u)|(alpha<<17u)|((p.r&1u)<<31u);
 var u=(q.r&1u)|(min(7u,u32(round(max(0.,dot(c[0]-vec4f(p),z)*s))))<<1u);
 var w=0u;
 for(var i=1u;i<16u;i++){
  let j=u32(round(clamp(dot(c[i]-vec4f(p),z)*s,0.,15.)));
  if(i<8u){u=u|(j<<(i*4u));}
  else{w=w|(j<<((i-8u)*4u));}
 }
 return vec4u(x,y,u,w);
}
@compute @workgroup_size(8,8,1)
fn packen(@builtin(global_invocation_id) id:vec3u){
 let dim=textureDimensions(farbe,0).x/4u;
 if(id.x>=dim||id.y>=dim){return;}
 let zeile=(dim+15u)&0xfffffff0u;
 let index=id.y*zeile+id.x;
 let offset=zeile*dim;
 var a=vec4f(255);var b=vec4f(0);
 var lo=vec4f(255);var hi=vec4f(0);
 for(var i=0u;i<16u;i++){
  let p=vec2i(id.xy*4u+vec2u(i%4u,i/4u));
  let f=textureLoad(farbe,p,0);
  let t=textureLoad(richtung,p,0);
  c[i]=f*255.;
  n[i]=round(clamp(t+(1.-f.a)*.5,vec4f(0),vec4f(1))*255.);
  a=min(a,c[i]); b=max(b,c[i]);
  lo=min(lo,n[i]);hi=max(hi,n[i]);
 }
 blocks[index]=rgb(a,b);
 blocks[index+offset]=vec4u(kanal(0u,lo,hi),kanal(1u,lo,hi));
 blocks[index+offset*2u]=vec4u(kanal(2u,lo,hi),kanal(3u,lo,hi));
}`

export async function blockformat(r,kante){
 const backend=r.backend,d=backend.device
 if(!backend.isWebGPUBackend||!d?.features.has('texture-compression-bc'))return null
 const stufen=Array.from({length:4},(_,i)=>({width:kante>>i,height:kante>>i}))
 const atlas=format=>{
  const tex=new CompressedTexture(stufen,kante,kante,format)
  tex.minFilter=LinearMipmapLinearFilter
  tex.source.dataReady=false
  tex.needsUpdate=true
  r.initTexture(tex)
  return tex
 }
 const shader=d.createShaderModule({label:'144 Ansichten',code})
 const pipeline=await d.createComputePipelineAsync({label:'Fernkuppel · BC7 und BC5',layout:'auto',compute:{module:shader,entryPoint:'packen'}})
 const ziele=[atlas(RGBA_BPTC_Format),atlas(RED_GREEN_RGTC2_Format),atlas(RED_GREEN_RGTC2_Format)]
 const ziel=ziele.map(t=>backend.get(t).texture)
 if(ziel.some(a=>a.mipLevelCount!==4)||ziel[0].format!=='bc7-rgba-unorm'||ziel[1].format!=='bc5-rg-unorm'){
  ziele.forEach(t=>t.dispose())
  return null
 }
 function schreibe(farbe,richtung){
  const quelle=[farbe,richtung].map(t=>backend.get(t).texture)
  const buffer=d.createBuffer({size:Math.ceil(kante/64)*256*kante/4*3,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC})
  try{
   const cmd=d.createCommandEncoder()
   stufen.forEach(({width,height},mipLevel)=>{
    const bytesPerRow=Math.ceil(width/64)*256
    const entries=quelle.map((t,binding)=>({binding,resource:t.createView({baseMipLevel:mipLevel,mipLevelCount:1})}))
    entries.push({binding:2,resource:{buffer}})
    const g=d.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries})
    const pass=cmd.beginComputePass()
    pass.setPipeline(pipeline);pass.setBindGroup(0,g)
    pass.dispatchWorkgroups(Math.ceil(width/32),Math.ceil(height/32))
    pass.end()
    ziel.forEach((texture,i)=>cmd.copyBufferToTexture(
     {buffer,offset:i*bytesPerRow*height/4,bytesPerRow},{texture,mipLevel},{width,height}))
   })
   d.queue.submit([cmd.finish()])
  }finally{buffer.destroy()}
 }
 return {ziele,schreibe,bytes:stufen.reduce((s,{width})=>s+3*width*width,0)}
}
