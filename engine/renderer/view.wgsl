// The angles and planes of the four images are within a
// Impostors constant. The depth correction remains individual per fragment.
struct RasterView {
 @builtin(position) pos:vec4f, @location(0) q:vec3f,
 @location(1) @interpolate(flat) loc:vec4f, @location(2) @interpolate(flat) cs:vec4f,
 @location(3) @interpolate(flat) eye:vec4f, @location(4) @interpolate(flat) bands:vec4f,
 @location(5) @interpolate(flat) p0:vec4f, @location(6) @interpolate(flat) p1:vec4f,
 @location(7) @interpolate(flat) p2:vec4f, @location(8) @interpolate(flat) p3:vec4f,
 @location(9) @interpolate(flat) e0:vec2f, @location(10) @interpolate(flat) e1:vec2f,
 @location(11) @interpolate(flat) t0:vec4f,@location(12) @interpolate(flat) t1:vec4f,
 @location(13) @interpolate(flat) t2:vec4f,@location(14) @interpolate(flat) t3:vec4f,
 @location(15) @interpolate(flat) bewegung:vec4f
}
fn hzPair(f:f32,l:i32,n:i32,j:i32,w:f32)->vec4f{
 let i=(i32(f)+j)%n;
 let a=f32(i)*TAU/f32(n);
 return vec4f(cos(a),sin(a),f32(start[l]+i),w);
}
struct Band {p:vec4f,q:vec4f,e:vec2f}
fn makeBand(az:f32,l:i32,g:f32)->Band{
 let n=count[l];let f=az/TAU*f32(n);
 let t=select(smoothstep(0.,1.,fract(f)),0.,n==1);
 let h=phi[l]*PI/180.;
 return Band(hzPair(f,l,n,0,g*(1.-t)),hzPair(f,l,n,1,g*t),vec2f(cos(h),sin(h)));
}
@vertex fn farReady(i:Inst,@builtin(vertex_index) ix:u32)->RasterView{
 let o=distant(i,ix);
 let a=makeBand(o.ang.x,i32(o.ang.z),1.-o.ang.w);
 let b=makeBand(o.ang.x,i32(o.ang.z)+1,o.ang.w);
 return RasterView(o.pos,o.q,o.loc,o.cs,vec4f(rot(C.eye.xyz-o.loc.xyz,vec2f(o.cs.x,-o.cs.y))/o.loc.w,o.druck),o.bands,a.p,a.q,b.p,b.q,a.e,b.e,
 model.fenster[i32(a.p.z)],model.fenster[i32(a.q.z)],model.fenster[i32(b.p.z)],model.fenster[i32(b.q.z)],o.bewegung);
}
@group(1) @binding(7) var abstand:texture_3d<f32>;
// Backward from camera-side entry point to the first occupied
// Cell of LOD-4 geometry. Empty leaf margins are not occupied.
fn ursprung(q:vec3f,strahl:vec3f)->vec2f{
 let sk=vec3f(1.05,1.052,1.05)*21.5/model.bbox.xyx;
 let p=q*sk;
 let a=strahl*sk;
 let l=length(a);
 let d=a/l;
 let inv=select(vec3f(-1),vec3f(1),d>=vec3f(0))/max(abs(d),vec3f(.000001));
 let u=(-24.-p)*inv;let v=(24.-p)*inv;
 let hi=max(u,v);let lo=min(u,v);
 var t=min(hi.x,min(hi.y,hi.z));
 let ende=max(lo.x,max(lo.y,lo.z));
 for(var j=0;j<20&&t>=ende;j++){
  let step=textureSampleLevel(abstand,sam,clamp((p+d*t)/48.+.5,vec3f(.011),vec3f(.989)),0.).r*31.875;
  if(step<1.32){return vec2f((t-.97)/l,1);}
  t-=max(.74,step-.45);
 }
 return vec2f(0);
}
struct Lines {color:vec4f,normal:vec3f,depth:f32,kind:f32}
fn probe(view:vec4f,az:vec4f,el:vec2f,localQ:vec3f,strahl:vec3f,lod:f32,hit:vec2f,res:ptr<function,Lines>){
 let weight=az.w;
 if(weight<.0005){return;}
 let x=az.x;let y=az.y;let u=el.x;let v=el.y;
 let ax=mat3x3f(vec3f(y,0,-x),vec3f(-x*v,u,-y*v),vec3f(x*u,v,y*u));
 let id=i32(az.z);
 let local=transpose(ax)*localQ;
 let offset=transpose(ax)*strahl;
 let cell=vec2f(f32(id%12),f32(id/12));

 let inv=1./max(.25,offset.z);
 let slope=offset.xy*inv;
 let zero=local.xy-slope*local.z;
 // The intersection point on the individual camera beam is placed in the
 // perspective image window projected. With identical cameras
 // The depth dependence of the image coordinates disappears exactly.
 let k=model.atlas.x;
 let base=view.xy+zero*view.zw;
 let delta=(slope+zero*k)*view.zw;
 let initial=mix(0.,local.z+hit.x*offset.z,hit.y);
 let pad=max(.51*model.atlas.y*exp2(ceil(lod)),.005);
 let seed=base+delta*(initial/(1.-initial*k));
 if(any(abs(seed-.5)>vec2f(.572))){return;}
 let uv0=(cell+clamp(seed,vec2f(.018),vec2f(.982)))/12.;
 let stamm=1.-smoothstep(.72,1.08,model.bbox.x/model.bbox.y);
 let tiefeMip=2.-stamm*1.1;
 let coverage=textureSampleLevel(farA,sam,uv0,tiefeMip).a;
 let z0=textureSampleLevel(farC,sam,uv0,tiefeMip);
 let nearZ=select(z0.b-.5*coverage,z0.r-.5,packedBC)*model.bbox.w/max(.038,coverage);
 let agreement=1.-smoothstep(.055,.20,abs(nearZ-initial)/model.bbox.w);
 let confidence=smoothstep(.026,.29,coverage)*mix(1.,.88*agreement,hit.y);
 let first=clamp(mix(initial,nearZ,confidence),-.5*model.bbox.w,.5*model.bbox.w);
 let xy=base+delta*(first/(1.-first*k));
 if(any(abs(xy-.5)>vec2f(.5))){return;}
 let t=xy/model.atlas.y-.5;
 let fractT=fract(t);
 let sharper=(smoothstep(vec2f(.06),vec2f(.94),fractT)-fractT)*model.atlas.y;
 let kSharp=select(0.,.63*(1.-smoothstep(0.,.7,lod)),k>0.);
 let pos=(cell+clamp(xy+sharper*kSharp,vec2f(pad),vec2f(1.-pad)))/12.;
 let col=textureSampleLevel(farA,sam,pos,lod);
 var p=textureSampleLevel(farB,sam,pos,lod).rg;
 var z=textureSampleLevel(farC,sam,pos,lod).rg;
 if(!packedBC){
  p+=(1.-col.a)*.5;
  z=textureSampleLevel(farC,sam,pos,lod).ba+(1.-col.a)*.5;
 }
 let amount=col.a*weight;
 let n=(p-.5)*2./max(.005,col.a);
 (*res).color+=col*weight;(*res).normal+=ax*vec3f(n,sqrt(max(.05,1.-dot(n,n))))*amount;
 let travel=((z.x-.5)*model.bbox.w-local.z*col.a)*inv;
 let diff=abs(travel-hit.x*col.a)/(max(.05,col.a)*model.bbox.w);
 // A branch in an opening is often clearly behind the rough
 // In case of matching rays, the recording depth applies.
 let correction=length(delta)*model.bbox.w;
 let anchor=hit.y*smoothstep(.06,.22,diff)*smoothstep(.035,.22,correction);
 (*res).depth+=mix(travel,hit.x*col.a,anchor)*weight;
 (*res).kind+=((z.y-.5)+.33*col.a)*weight;
}
@group(3) @binding(2) var zuvor:texture_depth_2d;
// Back projection of the same spatial motion field, step 4
// Beam and test volume remain in the dormant model room.
fn rueckweg(o:RasterView)->vec3f{
 if(all(o.bewegung==vec4f(0.))&&o.cs.w==0.){return vec3f(0);}
 let r=normalize(o.eye.xyz-o.q);
 let y=model.bbox.z;
 let p=o.q+vec3f(0,y,0)+r*(abs(r.y)*.65*model.bbox.y);
 let s=feldhub(p,o.bewegung,o.cs.w);
 return feldhub(p-s,o.bewegung,o.cs.w);
}
@fragment fn farLit(o:RasterView)->FarPix{return composite(o);}
fn verdeckt(o:RasterView)->bool{
 // The displacement along the unit beam is limited to one radius.
 let w=1./o.pos.w-.5*model.bbox.w*o.loc.w-.01;
 let prevZ=textureLoad(zuvor,vec2i(o.pos.xy),0);
 return w>.075 && (1.-.075/w)*(750./749.925)>prevZ+.000003;
}
@fragment fn farHidden(o:RasterView)->FarPix{
 if(verdeckt(o)){discard;}
 return composite(o);
}
@fragment fn fineLit(o:RasterView)->FarPix{return preciseView(o,dpdx(o.q),dpdy(o.q));}
@fragment fn fineHidden(o:RasterView)->FarPix{
 // Determine derivatives while the 2×2 quad is still complete.
 let dx=dpdx(o.q);let dy=dpdy(o.q);
 if(verdeckt(o)){return FarPix(vec4f(0.),1.);}
 return preciseView(o,dx,dy);
}
fn preciseView(o:RasterView,dx:vec3f,dy:vec3f)->FarPix{
 let cover=o.bands.y*o.bands.w;
 if(cover<1.&&dither(o.pos.xy)>=cover){return FarPix(vec4f(0.),1.);}
 let px=select(-o.bands.x,o.bands.x-1.,o.bands.x>.5);
 if(o.bands.z<0.){
   if(o.bands.z<=-1.||dither(o.pos.yx+vec2f(11.,43.))< -o.bands.z){
     return wBild(o,dx,dy);
   }
 }
 // Negative sign marks the moving contour without additional
 // Static Hierarchy. The remaining cover goes directly to the Atlas.
 let anteil=select(smoothstep(abs(model.profil.w),model.profil.z,px),0.,model.profil.w<0.);
 if(anteil>0.&&(anteil>=1.||dither(o.pos.yx+vec2f(11.,43.))<anteil)){
   // The rough field discards free areas next to the narrow trunks.
   let hub=rueckweg(o);
   var probeOrt=o;probeOrt.q-=hub;probeOrt.eye-=vec4f(hub,0.);
   if(model.atlas.x>0.&&ursprung(probeOrt.q,normalize(probeOrt.eye.xyz-probeOrt.q)).y==0.){discard;}
   return konturbild(probeOrt,dx,dy,hub);
 }
 var fallback=o;
 if(o.bands.z<0.){fallback.bands.z=clamp(log2(1./(model.atlas.y*px))-.38,0.,3.);}
 return composite(fallback);
}
fn composite(o:RasterView)->FarPix{
 let cover=o.bands.y*o.bands.w;
 if(cover<1.&&dither(o.pos.xy)>=cover){discard;}
 let lod=o.bands.z;
 let strahl=normalize(o.eye.xyz-o.q);
 let hub=rueckweg(o);
 let ort=o.q-hub;
 var hit=vec2f(0);
 if(model.atlas.x>0.){
  hit=ursprung(ort,strahl);
  if(hit.y==0.){discard;}
 }
 var acc:Lines;
 probe(o.t0,o.p0,o.e0,ort,strahl,lod,hit,&acc);
 probe(o.t1,o.p1,o.e0,ort,strahl,lod,hit,&acc);
 probe(o.t2,o.p2,o.e1,ort,strahl,lod,hit,&acc);
 probe(o.t3,o.p3,o.e1,ort,strahl,lod,hit,&acc);
 let color=acc.color;let normal=acc.normal;let depth=acc.depth;let kind=acc.kind;
 // Leaf gaps should remain open when mixing multiple shots.
 let leaf=smoothstep(.22,.67,kind/max(.01,color.a));
 let woody=1.-leaf;
 let spread=smoothstep(.46,1.05,model.bbox.x/model.bbox.y);
 let threshold=mix(.472,.52,spread)-mix(.13,.015,1.-smoothstep(.72,1.08,model.bbox.x/model.bbox.y))*woody-.075*smoothstep(.8,2.4,lod);
 let alphaTest=select(.276+.19*noise(o.pos.xy),threshold,model.atlas.x>0.);
 if(color.a<alphaTest){discard;}
 let N=blattneigung(rot(feldnormal(normalize(normal+vec3f(.001)),ort+vec3f(0,model.bbox.z,0),o.bewegung,o.cs.w),o.cs.xy),o.eye.w*leaf);
 let offsetZ=clamp(depth/color.a,-.5*model.bbox.w,.5*model.bbox.w);
 let P=o.loc.xyz+rot(o.q+strahl*offsetZ,o.cs.xy)*o.loc.w;
 if(C.sun.w>0. && P.y<0.){discard;}
 let yp=C.vp*vec4f(P,1);
 var y:FarPix;
 y.z=clamp(yp.z/yp.w,0.,1.);
 y.color=vec4f(light(color.rgb*(o.cs.z/color.a),N,P,clamp(kind/color.a/.8,0.,1.),1.),(model.atlas.z+5.)*model.atlas.w);
 return y;
}

