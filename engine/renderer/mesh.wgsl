// The same index lists provide three barycentric index lists per triangle
// Coordinates. Position and sliding data remain in their GPU buffers.
@group(3) @binding(0) var<storage,read> raw:array<u32>;
@group(3) @binding(1) var<storage,read> ids:array<u32>;
struct Edge {
 @builtin(position) pos:vec4f,
 @location(0) @interpolate(linear) bary:vec3f,
 @location(1) tint:vec3f,
 @location(2) tex:vec2f,
 @location(3) @interpolate(flat) kind:f32,
 @location(4) @interpolate(flat) blend:f32,
 @location(5) local:vec3f,
 @location(6) @interpolate(flat) rvId:u32
}
fn number(i:u32)->f32{return bitcast<f32>(raw[i]);}
fn vector3(i:u32)->vec3f{return vec3f(number(i),number(i+1u),number(i+2u));}
fn edge(v:u32,pos:vec4f,tint:vec3f)->Edge{
 var o:Edge;o.pos=pos;o.tint=tint;
 let b=v%3u;
 o.bary=vec3f(select(0.,1.,b==0u),select(0.,1.,b==1u),select(0.,1.,b==2u));
 return o;
}
@vertex fn wireTree(i:Inst,@builtin(vertex_index) v:u32)->Edge{
 var a:V;
 let z=15u*ids[u32(model.par.z)+v];
 a.p=vector3(z);a.delta=vector3(z+7u);
 a.color=unpack4x8unorm(raw[z+4u]);
 a.color2=unpack4x8unorm(raw[z+11u]);
 a.n=unpack4x8snorm(raw[z+3u]);a.nn=unpack4x8snorm(raw[z+10u]);a.extra=unpack4x8unorm(raw[z+14u]);
 a.uv=vec2f(number(z+5u),number(z+6u));a.st=vec2f(number(z+12u),number(z+13u));
 let p=placed(a,i,z/15u);
 let hue=select(vec3f(.97,.762,.462),vec3f(.48,.945,.76),p.kind>=2u);
 var o=edge(v,p.pos,hue*(.7+.3*abs(dot(rot(p.n,i.cs.xy),C.sun.xyz))));
 o.tex=localUv(p.uv);o.kind=f32(p.kind);o.blend=p.info.z;
 o.local=p.local;o.rvId=p.rvId;
 return o;
}
@vertex fn wireFar(i:Inst,@builtin(vertex_index) v:u32)->Edge{
 let p=distant(i,v);
 var o=edge(v,p.pos,vec3f(.418,.779,1.));
 let phiIndex=u32(p.ang.z+step(.5,p.ang.w));
 let num=count[phiIndex];
 let id=start[phiIndex]+i32(round(p.ang.x/TAU*f32(num)))%num;
 let az=f32(id-start[phiIndex])*TAU/f32(num);
 let ort=p.q+vec3f(0,model.bbox.z,0);
 let hub=feldhub(ort-feldhub(ort,p.bewegung,p.cs.w),p.bewegung,p.cs.w);
 let proj=transpose(basis(az,phi[phiIndex]*PI/180.))*(p.q-hub);
 let view=model.fenster[id];
 let cell=vec2f(f32(id%12),f32(id/12));
 o.tex=(cell+clamp(view.xy+proj.xy*view.zw,vec2f(.011),vec2f(.989)))/12.;
 o.kind=5.;o.blend=i.blend.y*i.blend.w;
 return o;
}
@vertex fn wireFloor(@builtin(vertex_index) v:u32)->Edge{
 let j=ids[v]*8u;
 let q=vector3(j);let n=vector3(j+3u);
 let tone=select(vec3f(.496,.694,.635),vec3f(.87,.675,.406),number(j+7u)< -8.);
 return edge(v,C.vp*vec4f(q,1),tone*(.55+.45*abs(n.y)));
}
@vertex fn wireRiver(@builtin(vertex_index) v:u32)->Edge{
 return edge(v,C.vp*vec4f(riverPoint(v),1),vec3f(.236,.696,.99));
}
fn edgeColor(o:Edge)->vec4f{
 let w=max(fwidth(o.bary),vec3f(.000001));
 let q=o.bary/w;
 let h=min(q.x,min(q.y,q.z));
 let width=clamp(C.ctl.w/1080.,.66,1.58);
 let pattern=1.-smoothstep(.06*width,.92*width,h);
 let detail=smoothstep(.72,4.2,1./max(w.x,max(w.y,w.z)));
 let dist=1./max(o.pos.w,.000001);
 // The wire model also remains legible at the top of the trajectory.
 let fog=.84+.16*exp(-dist*.012);
 let bg=vec3f(.045,.127,.144);
 let base=bg+o.tint*mix(.045,.157,detail);
 let l=mix(.22,.91,detail)*pattern;
 return vec4f(mix(vec3f(.108,.214,.23),base+o.tint*l,fog),1.);
}
@fragment fn wireLeaf(o:Edge)->@location(0) vec4f{
 let color=edgeColor(o);
 if(o.kind==5.){
  if(dither(o.pos.xy)>=o.blend){discard;}
  let mask=textureSampleLevel(farA,sam,o.tex,1.).a;
  // Show the contour of the actual plane. Previously, the
  // Alpha test just the outer edges of the wire model.
  let q=o.bary/max(fwidth(o.bary),vec3f(.000001));
  let gap=min(q.x,min(q.y,q.z));
  if(mask<.19 && gap>.75){discard;}
  let fill=mix(vec3f(.025,.083,.101),vec3f(.057,.249,.259),smoothstep(.15,.83,mask));
  let stroke=1.-smoothstep(.1,.89,gap);
  return vec4f(mix(fill,vec3f(.318,.713,.865),stroke*.85),1.);
 }else{
  var sample:Out;
  sample.rvId=o.rvId;sample.local=o.local;sample.pos=o.pos;
  if(o.blend>0.&&localMask(sample)<o.blend){discard;}
  if(o.blend<0.&&localMask(sample)>=-o.blend){discard;}
  if(o.kind==2.&&textureSampleBias(leaf,sam,o.tex,-.51).a<.36){discard;}
 }
 return color;
}
@fragment fn wireBase(o:Edge)->@location(0) vec4f{return edgeColor(o);}
@fragment fn wireSky(o:Screen)->@location(0) vec4f{
 return vec4f(mix(vec3f(.033,.073,.097),vec3f(.108,.214,.23),o.uv.y),1.);
}
@fragment fn handle(o:Screen)->@location(0) vec4f{
 let p=abs(o.pos.xy-vec2f(round(C.dir.w*C.ctl.z),C.ctl.w*.5))/max(.82,C.ctl.w/980.);
 let d=length(p);
 let edge=vec3f(.944,1.,.817);
 if(d<26.2){
  let chev=abs(p.x-12.6+p.y*.95);
  if(d>24.4||(p.y<6.9&&chev<1.79)){return vec4f(edge,1.);}
  return vec4f(.035,.145,.116,1.);
 }
 if(p.x>2.12){discard;}
 return vec4f(select(vec3f(.057,.185,.164),edge,p.x<=1.05),1.);
}
