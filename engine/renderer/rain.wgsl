// Only for the single view. Each particle has a fixed phase in
// World coordinate system. The fall distance closes after a loop duration.
struct Tropfen {
 @builtin(position) pos:vec4f,
 @location(0) uv:vec2f,
 @location(1) dichte:f32
}
// Independent samples for location and speed avoid that
// a shiver splits into narrow bands.
fn regenzahl(k:u32)->f32{
 var x=k*747796405u+2891336453u;
 x=((x>>((x>>28u)+4u))^x)*277803737u;
 return f32((x>>22u)^x)/4294967296.;
}
@vertex fn schauer(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Tropfen{
 let punkt=vec3f(regenzahl(5u*i),regenzahl(5u*i+1u),regenzahl(5u*i+2u));
 let art=regenzahl(5u*i+3u);
 let lauf=C.wetter.z/C.wetter.w;
 let wind=C.wetter.xy;
 let w=length(wind);
 let ax=select(vec2f(1,0),wind/max(w,.001),w>.001);
 let q=vec2f(-ax.y,ax.x);
 let auge=vec3f(dot(C.eye.xz,ax),C.eye.y,dot(C.eye.xz,q));
 let box=vec3f(32.,24.,32.);
 let fall=round((7.1+art*3.8)*C.wetter.w/box.y);
 let waag=round((.35+.09*art)*w*C.wetter.w/box.x+regenzahl(5u*i+4u)-.5);
 let tempo=vec3f(waag,-fall,0.);
 let ph=TAU*(2.*lauf+punkt.y*.14);
 let phase=lauf*tempo+vec3f(-waag*.014*cos(ph),0.,.005*sin(ph+punkt.z*TAU));
 let p=(fract(punkt+phase-auge/box+.5)-.5)*box;
 let ort=C.eye.xyz+vec3f(ax.x*p.x+q.x*p.z,p.y,ax.y*p.x+q.y*p.z);
 let v2=ax*(waag*(1.+.176*sin(ph)))+q*(.063*cos(ph+punkt.z*TAU));
 let vel=vec3f(v2.x,-fall,v2.y)*box/C.wetter.w;
 let z=length(p);
 var o:Tropfen;
 o.uv=array<vec2f,6>(vec2f(-1,0),vec2f(1,0),vec2f(-1,1),vec2f(1,0),vec2f(1,1),vec2f(-1,1))[v];
 let b=C.vp*vec4f(ort,1.);
 let a=C.vp*vec4f(ort-vel*(.009+.012*art),1.);
 if(min(a.w,b.w)<.32||z>15.9||ort.y<0.){
   o.pos=vec4f(2,2,2,1);o.dichte=0.;return o;
 }
 let d=(b.xy/b.w-a.xy/a.w)*C.ctl.zw;
 let r=vec2f(-d.y,d.x)/max(.001,length(d));
 var s=mix(a,b,o.uv.y);
 let halb=(.58+.47*art+min(.9,1.58/z))*max(.78,C.ctl.w/840.);
 s=vec4f(s.xy+o.uv.x*r*halb*2.*s.w/C.ctl.zw,s.zw);
 o.pos=s;
 o.dichte=(.125+.33*art)*(1.-smoothstep(6.,15.8,z))*smoothstep(.42,1.8,z)*(1.-smoothstep(9.8,12.,abs(p.y)));
 return o;
}
@fragment fn regentropfen(o:Tropfen)->@location(0) vec4f{
 let licht=(1.-abs(o.uv.x))*sin(PI*o.uv.y);
 return vec4f(.78,.89,.93,licht*o.dichte);
}

