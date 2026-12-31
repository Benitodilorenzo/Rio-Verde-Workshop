@group(2) @binding(0) var sh1:texture_depth_2d;
@group(2) @binding(1) var sh2:texture_depth_2d;
@group(2) @binding(2) var cmp:sampler_comparison;
@group(2) @binding(3) var sh3:texture_depth_2d;
fn shadow(P:vec3f,n:vec3f)->f32{
 let b=P+n*.019+C.sun.xyz*.026;
 let a=(C.sunNear*vec4f(b,1)).xyz;
 let u=a.xy*vec2f(.5,-.5)+.5;
 let q=(C.sunFar*vec4f(b+C.sun.xyz*.11,1)).xyz;
 let v=q.xy*vec2f(.5,-.5)+.5;
 let e=max(abs(a.x),abs(a.y));
 let v2=max(abs(q.x),abs(q.y));
 var res=.74;
 if(v2<1.){
   res=mix(textureSampleCompareLevel(sh2,cmp,v,q.z),.74,smoothstep(.86,1.,v2));
 }
 if(e<1.){
  let k=.64/f32(textureDimensions(sh1).x);
  let near=.25*(textureSampleCompareLevel(sh1,cmp,u+vec2f(k,k*.48),a.z)+textureSampleCompareLevel(sh1,cmp,u+vec2f(-k*.48,k),a.z)+textureSampleCompareLevel(sh1,cmp,u+vec2f(-k,-k*.48),a.z)+textureSampleCompareLevel(sh1,cmp,u+vec2f(k*.48,-k),a.z));
  let weich=select(0.,smoothstep(20.,36.,abs(C.eye.y)),highFlight);
  res=mix(near,res,max(weich,smoothstep(.81,1.,e)));
 }
 if(highFlight && (v2>.75 || distance(C.eye.xyz,P)>116.)){
   let air=max(smoothstep(.75,1.,v2),smoothstep(116.,318.,distance(C.eye.xyz,P)));
   let uv=q.xy*vec2f(.5,-.5)*(213./713.)+.5;
   let t=.5+(479.*q.z-229.-.215)/1800.;
   let r=mix(.000108,.000279,smoothstep(90.,380.,distance(C.eye.xyz,P)));
   let h=vec2f(1.,.35)*r;
   let k=vec2f(-.35,1.)*r;
   let v0=textureSampleCompareLevel(sh3,cmp,uv,t);
   let v1=textureSampleCompareLevel(sh3,cmp,uv+h,t)+textureSampleCompareLevel(sh3,cmp,uv-h,t);
   let v2=textureSampleCompareLevel(sh3,cmp,uv+k,t)+textureSampleCompareLevel(sh3,cmp,uv-k,t);
   res=mix(res,(v0*2.+v1+v2)/6.,air);
 }
 return res;
}
