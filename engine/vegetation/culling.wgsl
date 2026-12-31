// Orthogonal axes, standard WebGPU depth (near 0, far 1). The camera
// data and the depth texture must belong to this particular render pass.
struct View {
 vp:mat4x4f,
 eye:vec4f,
 rect:vec4f,             // pixel edges x0 y0 x1 y1
 clip:vec4f,             // near, far, horizontal and vertical focal scale
 flags:vec4u,            // first draw, depth available, number of draws, padding
}
struct Instance { loc:vec4f, cs:vec4f, blend:vec4f }
struct Group {
 draw:vec4u,             // first instance in shared array, count, vertices/indices, first vertex/index
 ziel:vec4u,
 shape:vec4f,            // local radius, bottom, top, margin for motion
 extra:vec4f,            // billboard depth, min and max ground, terrain adjustment height
}
struct Cmd {
 count:u32, instances:u32, first:u32, base:u32, start:u32,
 tested:u32, outside:u32, hidden:u32
}
@group(0) @binding(0) var z:texture_depth_2d;
@group(0) @binding(1) var<storage,read_write> pyramid:array<f32>;
@group(0) @binding(2) var<uniform> view:View;
@group(0) @binding(3) var<storage,read> source:array<Instance>;
@group(0) @binding(4) var<storage,read> groups:array<Group>;
@group(0) @binding(5) var<storage,read_write> stream:array<Instance>;
@group(0) @binding(6) var<storage,read_write> command:array<Cmd>;

// A free sample at any level propagates toward the root. Clip edge tiles
// to the actual texture, including dimensions that are odd or smaller than 8.
@compute @workgroup_size(8,8)
fn tiles(@builtin(global_invocation_id) id:vec3u){
 let dim=textureDimensions(z);
 let n=(dim+7u)/8u;
 if(any(id.xy>=n)){return;}
 var m=0.;
 for(var y=0u;y<8u;y++){
   for(var x=0u;x<8u;x++){
     m=max(m,textureLoad(z,vec2i(min(id.xy*8u+vec2u(x,y),dim-1u)),0));
   }
 }
 pyramid[id.y*n.x+id.x]=m;
}
fn coarser(id:vec2u,n:vec2u,base:u32){
 let dst=(n+3u)/4u;
 if(any(id>=dst)){return;}
 var m=0.;
 for(var y=0u;y<4u;y++){
   for(var x=0u;x<4u;x++){
     let p=min(id*4u+vec2u(x,y),n-1u);
     m=max(m,pyramid[base+p.y*n.x+p.x]);
   }
 }
 pyramid[base+n.x*n.y+id.y*dst.x+id.x]=m;
}
@compute @workgroup_size(8,8)
fn tiles32(@builtin(global_invocation_id) id:vec3u){
 coarser(id.xy,(textureDimensions(z)+7u)/8u,0u);
}
@compute @workgroup_size(8,8)
fn tiles128(@builtin(global_invocation_id) id:vec3u){
 let n=(textureDimensions(z)+7u)/8u;
 coarser(id.xy,(n+3u)/4u,n.x*n.y);
}
fn blocked(a:vec2u,b:vec2u,off:u32,n:u32,d:f32)->bool{
 for(var y=a.y;y<=b.y;y++){
   for(var x=a.x;x<=b.x;x++){
     if(!(pyramid[off+y*n+x]<d)){return false;}
   }
 }
 return true;
}
fn hidden(lo:vec2f,hi:vec2f,near:f32)->bool{
 let dim=textureDimensions(z);
 let a=vec2u(lo)/8u;
 let b=min(dim-1u,vec2u(hi))/8u;
 let n=(dim+7u)/8u;
 let k=(n+3u)/4u;
 let base=n.x*n.y;
 let span=b-a+1u;
 let d=(1.-view.clip.x/near)*view.clip.y/(view.clip.y-view.clip.x)-.000003;
 if(max(span.x,span.y)>24u&&blocked(a/16u,b/16u,base+k.x*k.y,(k.x+3u)/4u,d)){return true;}
 if(max(span.x,span.y)>5u&&blocked(a/4u,b/4u,base,k.x,d)){return true;}
 if(span.x*span.y>576u){return false;}
 return blocked(a,b,0u,n.x,d);
}
// Returns 0 inside, 1 outside viewport, 2 hidden by actual depth.
fn test(i:Instance,g:Group)->u32{
 let scale=i.loc.w;
 let margin=g.shape.w*scale;
 let depth=g.extra.x*scale;
 let radius=g.shape.x*scale;
 var bot=g.shape.y*scale;
 var top=g.shape.z*scale;
 var pad=margin;
 if(depth>0.){
   // Perspective rectangle of the billboard including both motion axes.
   // It is centred on the camera-facing plane. All four corners fit
   // inside this sphere, even at grazing incidence and across the pole.
   let centre=i.loc.xyz+vec3f(0,(top+bot)*.5,0);
   let dist=length(view.eye.xyz-centre);
   if(dist<depth*1.1){return 0u;}
   let r=depth/1.06;
   let halfEdge=r*dist/(dist-r)+.024*depth+margin;
   pad=1.415*halfEdge;
   bot=(top+bot)*.5;top=bot;
 }else if(g.extra.w>0.&&i.cs.w> -900.){
   bot+=min(0.,g.extra.y-i.cs.w);
   top=max(top,min(12.,g.extra.w*scale+.12)+max(0.,g.extra.z-i.cs.w));
 }
 let p=i.loc.xyz+vec3f(0,(top+bot)*.5,0);
 let c=view.vp*vec4f(p,1);
 let r=select(length(vec2f(radius,(top-bot)*.5))+pad,pad,depth>0.)+.015;
 let near=c.w-r;
 if(!(near>view.clip.x)){return 0u;}
 let uv=c.xy/c.w;
 let dim=vec2f(textureDimensions(z));
 let mid=(uv*vec2f(.5,-.5)+.5)*dim;
 let ext=(view.clip.zw+abs(uv)+.01)*r/near*dim*.5+2.;
 let lo=max(mid-ext,view.rect.xy);
 let hi=min(mid+ext,view.rect.zw);
 if(any(lo>hi)){return 1u;}
 if(view.flags.y>0u&&near-depth>view.clip.x&&hidden(lo,hi,near-depth)){
   return 2u;
 }
 return 0u;
}
// A bit mask plus an exclusive offset per word reserves instance order.
// This matters for equal depths, alpha tests, and repeated camera paths.
var<workgroup> mask:array<atomic<u32>,128>;
var<workgroup> prefix:array<u32,128>;
var<workgroup> clipped:atomic<u32>;
@compute @workgroup_size(128)
fn compact(@builtin(workgroup_id) id:vec3u,@builtin(local_invocation_index) lane:u32){
 let j=id.x+view.flags.x;
 let g=groups[j];
 let start=g.draw.x;
 let count=g.draw.y;
 var outside=0u;
 for(var t=lane;t<count;t+=128u){
   let result=test(source[start+t],g);
   if(result==0u){atomicOr(&mask[t>>5u],1u<<(t&31u));}
   outside+=u32(result==1u);
 }
 if(outside>0u){atomicAdd(&clipped,outside);}
 workgroupBarrier();
 let words=(count+31u)/32u;
 if(lane<words){
   var pos=0u;
   for(var t=0u;t<lane;t++){pos+=countOneBits(atomicLoad(&mask[t]));}
   prefix[lane]=pos;
   if(lane+1u==words){
     let keep=pos+countOneBits(atomicLoad(&mask[lane]));
     let off=atomicLoad(&clipped);
     command[j]=Cmd(g.draw.z,keep,g.draw.w,0u,0u,count,off,count-keep-off);
   }
 }
 workgroupBarrier();
 for(var t=lane;t<count;t+=128u){
   let flags=atomicLoad(&mask[t>>5u]);
   let bit=1u<<(t&31u);
   if((flags&bit)!=0u){
     let dst=prefix[t>>5u]+countOneBits(flags&(bit-1u));
     stream[g.ziel.x+dst]=source[start+t];
   }
 }
}