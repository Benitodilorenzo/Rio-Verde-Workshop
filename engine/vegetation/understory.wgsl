// Cover check from the current perspective, without time-delayed
// Read back. Each block stores the most distant pixel.
// A single clear view is enough to keep the plant.
struct Kamera {
 vp:mat4x4f, inv:mat4x4f, near:mat4x4f, wide:mat4x4f, prev:mat4x4f,
 eye:vec4f, sun:vec4f, ctl:vec4f, dir:vec4f
}
struct Anfang { loc:vec4f, cs:vec4f, masse:vec4f, basis:vec4f }
struct Exemplar { loc:vec4f, cs:vec4f, blend:vec4f }
struct Befehl { ecken:u32, n:atomic<u32>, start:u32, basis:u32 }
@group(0) @binding(0) var z:texture_depth_2d;
@group(0) @binding(1) var<storage,read_write> decke:array<f32>;
@group(0) @binding(2) var<uniform> cam:Kamera;
@group(0) @binding(3) var<storage,read> pfl:array<Anfang>;
@group(0) @binding(4) var<storage,read_write> bild:array<Exemplar>;
@group(0) @binding(5) var<storage,read_write> draws:array<Befehl>;
@group(0) @binding(6) var<uniform> opts:Options;
struct Options { flags:vec4f, rect:vec4f, clip:vec4f }
@group(0) @binding(7) var<storage,read> grenze:array<f32>;
@compute @workgroup_size(8,8)
fn dach(@builtin(global_invocation_id) id:vec3u){
 let dim=textureDimensions(z);
 let tiles=(dim+7u)/8u;
 if(any(id.xy>=tiles)){return;}
 var m=0.;
 for(var j=0u;j<8u;j++){
  for(var i=0u;i<8u;i++){
   let p=min(dim-1u,id.xy*8u+vec2u(i,j));
   m=max(m,textureLoad(z,vec2i(p),0));
  }
 }
 decke[id.y*tiles.x+id.x]=m;
}
// Read each depth sample once. One workgroup handles a 32 by 32 tile.
// Keep both fine and coarse maxima, so thin gaps only keep the plants
// that actually overlap them. Padding at the right/bottom reads edge depth.
var<workgroup> fine:array<f32,256>;
@compute @workgroup_size(16,16)
fn dach2(@builtin(global_invocation_id) id:vec3u,@builtin(local_invocation_index) j:u32){
 let dim=textureDimensions(z);
 let tiles=(dim+7u)/8u;
 let xy=id.xy*2u;
 let a=textureLoad(z,vec2i(min(dim-1u,xy)),0);
 let b=textureLoad(z,vec2i(min(dim-1u,xy+vec2u(1,0))),0);
 let c=textureLoad(z,vec2i(min(dim-1u,xy+vec2u(0,1))),0);
 let d=textureLoad(z,vec2i(min(dim-1u,xy+1u)),0);
 let t=max(max(a,b),max(c,d));
 fine[j]=t;
 workgroupBarrier();
 let dst=id.xy/4u;
 if(any(dst>=tiles)){return;}
 decke[tiles.x*tiles.y+id.y*4u*tiles.x+id.x]=t;
 if((j&51u)!=0u){return;}
 var m=t;
 for(var y=0u;y<4u;y++){
   let k=j+y*16u;
   m=max(m,max(max(fine[k],fine[k+1u]),max(fine[k+2u],fine[k+3u])));
 }
 decke[dst.y*tiles.x+dst.x]=m;
}
fn verborgen(lo:vec2f,hi:vec2f,nah:f32)->bool{
 if(nah<=opts.clip.x+.005||opts.flags.z<=0.){return false;}
 let dim=textureDimensions(z);
 let end=vec2f(dim-1u);
 let a=vec2u(clamp(lo-1.25,vec2f(0.),end))/8u;
 let b=vec2u(clamp(hi+1.25,vec2f(0.),end))/8u;
 if((b.x+1u-a.x)*(b.y+1u-a.y)>100u){return false;}
 let n=(dim.x+7u)/8u;
 let g=(1.-opts.clip.x/nah)*opts.clip.y/(opts.clip.y-opts.clip.x)-.0000015;
 let refine=(u32(opts.flags.w)&8u)!=0u&&max(hi.x-lo.x,hi.y-lo.y)<42.;
 let first=vec2u(clamp(lo-1.25,vec2f(0.),end))/2u;
 let last=vec2u(clamp(hi+1.25,vec2f(0.),end))/2u;
 let start=n*((dim.y+7u)/8u);
 for(var y=a.y;y<=b.y;y++){
   for(var x=a.x;x<=b.x;x++){
      if(decke[y*n+x]>=g){
        if(!refine){return false;}
        let corner=vec2u(x,y)*4u;
        let l=max(first,corner);let r=min(last,corner+3u);
        if(all(l==corner)&&all(r==corner+3u)){return false;}
        for(var v=l.y;v<=r.y;v++){
          for(var u=l.x;u<=r.x;u++){
            if(decke[start+v*4u*n+u]>=g-.000002){return false;}
          }
        }
      }
   }
 }
 return true;
}
@compute @workgroup_size(128)
fn pruefe(@builtin(global_invocation_id) id:vec3u){
 let i=id.x;if(i>=arrayLength(&pfl)){return;}
 let o=pfl[i];
 let dir=o.loc.xyz-cam.eye.xyz;
 let xz2=dot(dir.xz,dir.xz);
 let h=o.masse.x;let r=o.masse.y;
 let d2=xz2+pow(max(0.,abs(dir.y+.45*h)-.45*h),2.);
 let weit=140.+268.*smoothstep(20.,355.,abs(cam.eye.y));
 if(xz2>(weit+155.)*(weit+155.)||d2<42.*42.*o.masse.z*o.masse.z){return;}
 let s=o.basis.z;
 let center=o.loc.xyz+vec3f(0.,(h+s)*.5,0.);
 let clip=cam.vp*vec4f(center,1.);
 let extent=length(vec2f(r,(h-s)*.5));
 let rad=extent*1.52;
 if(clip.w+rad<opts.clip.x){return;}
 let dim=vec2f(textureDimensions(z));
 let u=cam.ctl.zw;
 let f=opts.flags.x;
 let radXY=rad*sqrt(vec2f(4.*f*f)/(u*u)+1.);
 if(any(abs(clip.xy)>clip.w+radXY)){return;}
 let inv=1./max(.07,clip.w);
 let sz=max(h,2.*r);
 let pix=sz*f*inv;
 // Hide only subpixel small nests. The direction of view and the
 // Resolutions go over the real position in the projection room.
 let mask=smoothstep(.72,2.25,pix)*(1.-smoothstep(weit,weit+155.,sqrt(xz2)));
 if(mask<.0005){return;}
 if(clip.w>rad+opts.clip.x){
   let uv=clip.xy*inv;
   let mid=(uv*vec2f(.5,-.5)+.5)*dim;
   let halfBox=(vec2f(2.*f)/u+abs(uv))*rad/(clip.w-rad)*dim*.5;
   if(cam.sun.w>0.&&(u32(opts.flags.w)&8u)!=0u){
      let guard=halfBox*1.35+3.;
      if(any(mid+guard<opts.rect.xy)||any(mid-guard>opts.rect.zw)){return;}
   }
   // The remote image has a limited depth correction of max. 1.06 radii.
   if(verborgen(mid-halfBox,mid+halfBox,clip.w-rad-1.07*extent)){
     if((u32(opts.flags.w)&1u)>0u){atomicAdd(&draws[arrayLength(&draws)-1u].n,1u);}
     return;
   }
 }
 let groesse=sz*f/max(.001,length(dir+vec3f(0.,h*.45,0.)));
 let genau=o.basis.w>0.&&groesse>grenze[u32(o.masse.w)]&&(u32(opts.flags.w)&2u)==0u&&cam.sun.w==0.;
 let sIndex=u32(o.masse.w)*2u+u32(genau);
 if((u32(opts.flags.w)&4u)>0u){
   let word=((i>>5u)+u32(o.masse.w))*2u+u32(genau);
   atomicOr(&bits[word],1u<<(i&31u));
   return;
 }
 let dst=u32(select(o.basis.x,o.basis.w,genau))+atomicAdd(&draws[sIndex].n,1u);
 schreibe(dst,o,genau,groesse,dir,d2);
}
fn schreibe(dst:u32,o:Anfang,genau:bool,groesse:f32,dir:vec3f,d2:f32){
 let h=o.masse.x;let sz=max(h,2.*o.masse.y);let f=opts.flags.x;
 let xz2=dot(dir.xz,dir.xz);
 let weit=140.+268.*smoothstep(20.,355.,abs(cam.eye.y));
 let pix=sz*f*(1./max(.07,(cam.vp*vec4f(o.loc.xyz+vec3f(0.,(h+o.basis.z)*.5,0.),1.)).w));
 let mask=smoothstep(.72,2.25,pix)*(1.-smoothstep(weit,weit+155.,sqrt(xz2)));
 let d=sqrt(d2)/o.masse.z;
 let lod=clamp(log2(o.basis.y*length(dir+vec3f(0.,h*.45,0.))/(sz*f))-.38,0.,3.);
 bild[dst]=Exemplar(o.loc,o.cs,vec4f(select(opts.flags.y,select(-groesse,1.+groesse,opts.flags.y>.5),genau),smoothstep(42.,60.4,d),lod,mask));
}

// The counter still gives the number of submitted instances. The
// order is now the source order even when workgroups finish out of order.
@group(0) @binding(8) var<storage,read_write> bits:array<atomic<u32>>;
@group(0) @binding(9) var<storage,read_write> rank:array<u32>;
@group(0) @binding(10) var<storage,read> ranges:array<vec4u>;
var<workgroup> totals:array<u32,128>;
@compute @workgroup_size(128)
fn scan(@builtin(workgroup_id) g:vec3u,@builtin(local_invocation_index) j:u32){
 let r=ranges[g.x];
 let part=(r.y+127u)/128u;
 let a=j*part;let b=min(r.y,a+part);
 var n=0u;
 for(var i=a;i<b;i++){n+=countOneBits(atomicLoad(&bits[r.x+i*2u]));}
 totals[j]=n;
 workgroupBarrier();
 var pos=0u;
 for(var i=0u;i<j;i++){pos+=totals[i];}
 if(j==127u){atomicStore(&draws[r.z].n,pos+n);}
 for(var i=a;i<b;i++){
   let k=r.x+i*2u;
   rank[k]=pos;pos+=countOneBits(atomicLoad(&bits[k]));
 }
}
@compute @workgroup_size(128)
fn emit(@builtin(global_invocation_id) id:vec3u){
 let word=id.x>>3u;
 let offset=u32(opts.clip.z)+word/4u;
 if(offset>=arrayLength(&ranges)){return;}
 let base=ranges[offset][word&3u];
 if(base==0u){return;}
 let k0=word*2u;
 let shift=(id.x&7u)*4u;
 let c=atomicLoad(&bits[k0]);
 let f=atomicLoad(&bits[k0+1u]);
 var rest=(c|f)&(15u<<shift);
 while(rest!=0u){
   let j=firstTrailingBit(rest);
   rest&=rest-1u;
   let i=base-1u+j;
   let o=pfl[i];
   var k=k0;
   let bit=1u<<j;
 var m=c;
 if((m&bit)==0u){k++;m=f;}
 let genau=(k&1u)!=0u;
 let dst=u32(select(o.basis.x,o.basis.w,genau))+rank[k]+countOneBits(m&(bit-1u));
 let dir=o.loc.xyz-cam.eye.xyz;
 let xz2=dot(dir.xz,dir.xz);
 let h=o.masse.x;
 let d2=xz2+pow(max(0.,abs(dir.y+.45*h)-.45*h),2.);
 let groesse=max(h,2.*o.masse.y)*opts.flags.x/max(.001,length(dir+vec3f(0.,h*.45,0.)));
 schreibe(dst,o,genau,groesse,dir,d2);
}
}