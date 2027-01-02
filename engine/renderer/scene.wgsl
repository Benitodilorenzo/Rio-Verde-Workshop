diagnostic(off, derivative_uniformity);
// stil.x Lichtprofil, stil.y 2×2-Abtastung, stil.z einzelne Palme
struct Camera {
 vp:mat4x4f, inv:mat4x4f, sunNear:mat4x4f, sunFar:mat4x4f, prev:mat4x4f,
 eye:vec4f, sun:vec4f, ctl:vec4f, dir:vec4f, wetter:vec4f, stil:vec4f
}
@group(0) @binding(0) var<uniform> C:Camera;
@group(0) @binding(1) var sam:sampler;
@group(0) @binding(2) var ground:texture_2d_array<f32>;
@group(0) @binding(3) var moss:texture_2d<f32>;
@group(0) @binding(4) var hoehen:texture_2d<f32>;
// The soil net uses the diagonal from (1.0) to (0.1).
fn untergrund(p:vec3f)->f32{
 let q=zelle(vec2f(p.x,-p.z));
 let k=vec2i(floor(q));
 let f=fract(q);
 let unten=f.x+f.y<=1.;
 let h=textureLoad(hoehen,k+select(vec2i(1),vec2i(0),unten),0).r;
 let hx=textureLoad(hoehen,k+vec2i(1,0),0).r;
 let hz=textureLoad(hoehen,k+vec2i(0,1),0).r;
 let uv=select(1.-f.yx,f,unten);
 return h+dot(uv,vec2f(hx,hz)-h);
}
struct Species {
 bbox:vec4f,par:vec4f,atlas:vec4f,
 fenster:array<vec4f,144>,ringe:array<vec4f,12>,profil:vec4f
}
@group(1) @binding(0) var<uniform> model:Species;
@group(1) @binding(1) var leaf:texture_2d<f32>;
@group(1) @binding(2) var wood:texture_2d<f32>;
@group(1) @binding(3) var grain:texture_2d<f32>;
@group(1) @binding(4) var farA:texture_2d<f32>;
@group(1) @binding(5) var farB:texture_2d<f32>;
@group(1) @binding(6) var farC:texture_2d<f32>;
@group(1) @binding(13) var<storage,read> solar:array<u32>;
const TAU=6.28318530718;
const PI=3.14159265359;
fn noise(p:vec2f)->f32{
 var a=fract(p.xyx*vec3f(.1031,.103,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
fn grad(p:vec2f)->f32{
 let i=floor(p); var f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(noise(i),noise(i+vec2f(1,0)),f.x),mix(noise(i+vec2f(0,1)),noise(i+vec2f(1)),f.x),f.y);
}
@group(0) @binding(5) var blau:texture_2d<f32>;
@group(0) @binding(6) var wolken:texture_2d<f32>;
// Complementary coverage for both displays, without diagonal rows.
fn dither(p:vec2f)->f32{
 let i=i32(C.ctl.y)&63;
 let q=(vec2i(p)+vec2i(23,37)*i)&vec2i(63);
 return (textureLoad(blau,q,0).r*255.+.5)/256.;
}
fn rot(p:vec3f,cs:vec2f)->vec3f{return vec3f(p.x*cs.x-p.z*cs.y,p.y,p.z*cs.x+p.x*cs.y);}
// The light behind the fiddle leaves must be smoothed before
// The gaps in the leaf also show this sky.
fn regenHimmel(ray:vec3f)->vec3f{
 let lauf=TAU*C.wetter.z/max(.001,C.wetter.w);
 let luft=ray.xz/(abs(ray.y)+.22)*.68+vec2f(.058*sin(lauf),.041*cos(lauf));
 let wolken=.58*grad(luft)+.27*grad(luft*2.7)+.15*grad(luft*6.);
 let grau=vec3f(.43,.526,.56)+(.51-wolken)*.235-.14*max(0.,ray.y);
 return max(vec3f(.011),grau*grau*vec3f(.524,.50,.475));
}
fn sky(ray:vec3f)->vec3f{
 if(einzel&&C.wetter.w>0.){return regenHimmel(ray);}
 let y=max(.001,ray.y);
 let ct=max(0.,dot(ray,C.sun.xyz));
 let a=ray.xz/(y+.125)*2.1;
 let f=grad(a)*.58+grad(a*2.35)*.27+grad(a*6.)*.11+grad(a*17.)*.04;
 if(C.stil.x>0.){
   // Tagesanteil von heavens.js, dieselben vier Wolkenschichten.
   let drift=.00091*C.eye.w;
   let v=ray.xz*(.072/max(.036,ray.y+.057))+vec2f(drift,-.69*drift);
   let a0=textureSample(wolken,sam,v).rg;
   let a1=textureSample(wolken,sam,v*1.413-vec2f(.142,drift)).rg;
   let a2=textureSample(wolken,sam,v*3.68+.7*drift).g;
   let a3=textureSample(wolken,sam,v*9.371).rg;
   let w=.482*a0.r+.119*a0.g+.244*a1.g+.108*a2+.047*a3.r;
   let decke=.73*(.782*smoothstep(.49,.719,w)+.158*smoothstep(.334,.518,w));
   let dunkel=smoothstep(.451,.761,.521*a1.g+.379*a0.r+.1*a3.g);
   let luft=mix(vec3f(.431,.622,.957),vec3f(.061,.227,.442),smoothstep(.007,.557,y))+vec3f(.563,.433,.289)*pow(max(0.,1.-y),7.);
   let strahl=vec3f(1,.861,.619);
   let glanz=.58*pow(ct,7.)+1.23*pow(ct,114.)+3.8*pow(ct,857.)+19.3*pow(ct,25891.)+1.36*pow(ct,5748.);
   let daemmerung=mix(vec3f(.053,.108,.174),vec3f(.211,.294,.369),y);
   let wolke=.898*mix(vec3f(1.029,.982,.931),daemmerung,dunkel*.837)+strahl*pow(ct,12.);
   return mix(luft+strahl*glanz,wolke,decke);
 }
 let sky=mix(vec3f(1.05,1.15,1.16),vec3f(.145,.404,.67),pow(y,.42));
 return mix(sky,vec3f(1.65,1.53,1.32),.58*smoothstep(.45,.78,f))+vec3f(1,.79,.43)*(pow(ct,7.)*.58+pow(ct,60.)*.96+pow(ct,1100.)*4.8+smoothstep(.99984,.99995,ct)*23.);
}
// Integrated air density along the beam of view. The same point remains
// in the haze of the near-floor layer, even if the camera rises above it.
fn haze(color:vec3f,p:vec3f)->vec3f{
 let v=p-C.eye.xyz;let d=max(.001,length(v));let xz=length(v.xz);
 if(einzel&&C.stil.x>0.){
   let df=max(0.,d-62.);
   return mix(vec3f(.052,.073,.089),color,exp(-df*.003));
 }
 let y0=abs(C.eye.y);let y1=max(0.,p.y);
 let glow=pow(max(0.,dot(v/d,C.sun.xyz)),5.);
 let sunGlow=vec3f(.215,.15,.082)*glow;
 let nearH=min(y0,y1);let dy=abs(y1-y0);
 let thin=exp(-nearH/20.);
 let layer=thin*select(20.*(1.-exp(-dy/20.))/max(.001,dy),1.-dy/40.,dy<.1);
 let ray=abs(v.y)/d;
 let low=1.-smoothstep(3.,34.,(y0+y1)*.5);
 let base=mix(vec3f(.36,.489,.59),vec3f(.116,.205,.211),low)+sunGlow;
 let backlight=mix(vec3f(.187,.302,.35)+sunGlow,vec3f(.54,.677,.77),smoothstep(182.,590.,xz)*(1.-ray));
 let atm=mix(base,backlight,smoothstep(36.,240.,d));
 let oblique=1.-smoothstep(.18,.65,ray);
 let optical=(.000147*d+.0074*d*layer+.00102*xz*oblique)*(.60+.40*smoothstep(0.,120.,d))
      + .0067*max(0.,xz-111.)*smoothstep(84.,265.,xz)*(.07+.93*oblique);
 // Cloud shadows firmly lying on the ground, no camera height switches.
 var tint=color;
 let f=smoothstep(18.,248.,d);
 if(f>0.){
   let web=grad(p.xz*.0113)+.36*grad(p.xz*.021)+.1*grad(p.xz*.056);
   let cover=smoothstep(.555,1.02,web);
   let variation=mix(vec3f(.788,.874,1.135),vec3f(1.047,.968,.773),smoothstep(.20,.854,grad(p.xz*.0172)));
   tint*=mix(vec3f(1.),variation*mix(1.075,.651,cover),f);
 }
 let edge=smoothstep(524.,625.,length(p.xz-vec2f(0.,-37.)));
 if(C.stil.x>0.){
   // Water and terrain also keep the same high above the forest
   // Height distribution of the haze. Directly on the motif, the air remains clear.
   let klar=smoothstep(6.,95.,d);
   let luft=mix(atm*.72,vec3f(.681,.788,.961),smoothstep(218.,612.,xz));
   return mix(luft,tint,exp(-optical*klar*.81)*(1.-edge*.94));
 }
 return mix(atm,tint,exp(-optical)*(1.-edge*.8));
}
// The atlases already contain the colour of the material.
// the mean pigment value is available instead of the individual veins.
fn radiance(col:vec3f,N:vec3f,P:vec3f,blatt:f32,ao:f32,rough:f32)->vec3f{
 return materiallicht(col,N,P,blatt,ao,rough,vec2f(.52,0.));
}
fn materiallicht(col:vec3f,N:vec3f,P:vec3f,blatt:f32,ao:f32,rough:f32,blattdaten:vec2f)->vec3f{
 return litSurface(col,N,P,blatt,ao,rough,blattdaten,P);
}
fn litSurface(col:vec3f,N:vec3f,P:vec3f,blatt:f32,ao:f32,rough:f32,blattdaten:vec2f,receiver:vec3f)->vec3f{
 let E=normalize(C.eye.xyz-P);let L=C.sun.xyz;
 let facing=dot(N,L);let f=clamp(blatt,0.,1.);
 let vis=shadow(receiver,N*sign(facing));
 let ambient=mix(vec3f(.081,.095,.052),vec3f(.282,.387,.5),N.y*.49+.5);
 let skyFill=.67+.47*smoothstep(1.,17.,P.y);
 let warm=vec3f(1.12,.933,.638);
 let trans=f*(.146+.731*max(-facing,0.)+.36*pow(max(0.,dot(-E,L)),3.));
 let sunlit=warm*(max(0.,facing)*1.51+trans)*vis;
 let h=normalize(L+E);
 let voh=clamp(dot(E,h),0.,1.);
 let fres=.036+.964*pow(1.-voh,5.);
 let alpha2=rough*rough*rough*rough;
 let nh=max(0.,dot(N,h));
 let g=nh*nh*(alpha2-1.)+1.;
 let NdotV=abs(dot(N,E));
 let spec=fres*alpha2/max(.001,PI*g*g)*clamp(facing,0.,1.)/max(.18,4.*NdotV*abs(facing)+rough*.52);
 let glint=vec3f(.49,.62,.672)*pow(1.-NdotV,3.)*pow(max(0.,reflect(-E,N).y),2.)*(1.-rough)*(.06+f*.115);
 let albedo=col*col;
 let radiance=albedo*((ambient*skyFill+vec3f(.043,.056,.019)*f)*ao+sunlit*1.45*mix(.47,1.,ao))+warm*vis*spec*1.67+glint*ao;
 if(einzel&&C.wetter.w>0.){
   let oberlicht=clamp(.42+.58*N.y,0.,1.);
   let nass=pow(1.-NdotV,3.)*max(0.,reflect(-E,N).y);
   let tropf=pow(nh,46.)*vis*(.021+.024*f);
   let weich=albedo*((ambient*skyFill*.85+vec3f(.036,.054,.052))*ao+sunlit*vec3f(.24,.31,.43));
   let feucht=weich+vec3f(.49,.65,.76)*ao*(tropf+.073*nass+.012*oberlicht*f)+glint*.31;
   let nebel=1.-exp(-.009*max(0.,distance(C.eye.xyz,P)-2.));
   return mix(feucht*vec3f(.86,.948,.99),regenHimmel(-E),nebel);
 }
 if(C.stil.x>0.){
   // Workshop daytime light. Influencing leaf pigment and vein mask
   // Forelight and passing light separated (leafLight / radiometry).
   let jung=blattdaten.x;
   let farbe=pow(max(col,vec3f(.0)),vec3f(2.2));
   let pigment=mix(vec3f(.82,.93,.91),vec3f(1.13,1.055,.91),jung);
   let durch=mix(vec3f(.78,.89,.73),vec3f(2.24,1.52,.62),jung)*(1.-.81*blattdaten.y);
   let front=farbe*mix(vec3f(1),pigment,f);
   let sonne=vec3f(7.81,5.51,2.88)*vis;
   let umfeld=vec3f(.39,.542,.861)*(.657+.396*N.y);
   let himmel=umfeld*mix(vec3f(.716,.79,1.063),vec3f(1.11,1.34,1.25),f)*ao+vec3f(.084,.073,.062)*max(-N.y,0.)*ao;
   let abschirmung=1.-f*vec3f(.299,.205,.046)*(1.-vis);
   let direkt=front*sonne*max(facing,0.)*mix(.48,1.,ao)*mix(vec3f(.954,.889,1.21),vec3f(1),f);
   let gegen=(.62*max(-facing,0.)+.174)*(.63+.78*pow(max(dot(-E,L),0.),4.));
   let blattstrahl=farbe*durch*vec3f(1.85,1.28,.39)*sonne*(gegen*.80*f);
   let spiegel=sonne*spec*mix(.36,.14,f)+glint*ao*.48;
   let nah=1.-smoothstep(.0,10.,distance(P,C.eye.xyz));
   let umgebung=front*himmel*abschirmung*(1.-.39*nah*(1.-f));
   return haze(umgebung+direkt+blattstrahl+spiegel,P);
 }
 return haze(radiance,P);
}
fn light(col:vec3f,N:vec3f,P:vec3f,blatt:f32,ao:f32)->vec3f{return radiance(col,N,P,blatt,ao,.72-.13*blatt);}
struct V {
 @location(0) p:vec3f,@location(1) n:vec4f,@location(2) color:vec4f,@location(3) uv:vec2f,
 @location(4) delta:vec3f,@location(5) nn:vec4f,@location(6) color2:vec4f,@location(7) st:vec2f,@location(8) extra:vec4f
}
struct Inst { @location(9) loc:vec4f,@location(10) cs:vec4f,@location(11) blend:vec4f }
struct Out {
 @builtin(position) pos:vec4f, @location(0) uv:vec2f,@location(1) n:vec3f,@location(2) rgb:vec3f,
 @location(3) world:vec3f,@location(4) local:vec3f,@location(5) @interpolate(flat) kind:u32,
 @location(6) @interpolate(flat) info:vec4f,@location(7) moos:f32,
 @location(8) @interpolate(flat) detail:f32,
 @location(9) @interpolate(flat) wurzel:u32,
 @location(10) sunShift:vec3f,
 @location(11) @interpolate(flat) rvId:u32
}
fn base(v:V,k:f32)->Out{
 var o:Out;
 // Positive weights slow the area loss of retiring blades. The spare
 // negative flag marks the outgoing canopy during the shoot transition.
 let leafK=k-(max(0.,v.nn.w)+2.6*max(0.,v.nn.w-.8)*k)*k*(1.-k);
 o.local=v.p+v.delta*leafK;
 o.uv=mix(v.uv,v.st,k);
 o.rgb=mix(v.color.rgb,v.color2.rgb,k);
 o.n=mix(v.n.xyz,v.nn.xyz,k);
 o.kind=u32(round(v.n.w*127.));
 o.wurzel=select(0u,u32(round(v.color.a*255.)),o.kind==1u);
 o.moos=mix(v.extra.b,v.extra.a,k)*2.-1.;
 // Geometry and wind still use the original stream. All woody surfaces
 // share the parent branch's triplanar bark, normals and roughness.
 let shootBark=round(v.color2.a*255.);
 if(o.kind==2u&&shootBark>=3.){
   o.kind=0u;
   o.moos=(shootBark-3.)/126.-1.;
 }
 if(o.kind==1u&&o.wurzel==4u){o.kind=0u;}
 return o;
}
@vertex fn plant(v:V,i:Inst,@builtin(vertex_index) ix:u32)->Out{return placed(v,i,ix);}
fn solarDelta(k:u32)->vec3f{
 let a=unpack4x8snorm(k);
 return a.xyz*(a.w*(127./32.));
}
@vertex fn caster(v:V,i:Inst,@builtin(vertex_index) ix:u32)->Out{
 var o=placed(v,i,ix);
 o.pos=C.vp*vec4f(o.world+o.sunShift,1.);
 return o;
}
// The precise far view reads raw vertices instead of calling base().
fn surfaceKind(p:u32)->u32{
 let kind=punkte[p+3u]>>24u;
 if(kind==1u&&(punkte[p+4u]>>24u)==4u){return 0u;}
 if(kind==2u&&(punkte[p+11u]>>24u)>=3u){return 0u;}
 return kind;
}
fn surfacePatina(p:u32)->f32{
 let weight=punkte[p+11u]>>24u;
 if(weight>=3u){return f32(weight-3u)/126.-1.;}
 return unpack4x8unorm(punkte[p+14u]).b*2.-1.;
}
// End precise bark
fn shootSeed(v:V)->u32{
 let channel=u32(round(v.color2.a*255.));
 if(channel==2u){return u32(round(v.color.a*255.));}
 if(channel!=0u){
   let bytes=vec2u(round(v.extra.ba*255.));
   return 1u+bytes.x+256u*bytes.y;
 }
 return 0u;
}
fn shootFade(t:f32,seed:u32)->f32{
 if(seed==0u){return t;}
 let h=((seed-1u)*2654435761u+1013904223u)>>16u;
 return smoothstep(0.,1.,(t-.64*f32(h)/65535.)/.36);
}
// End shoot timing
fn placed(v:V,i:Inst,ix:u32)->Out{
 let leaving=einzel&&v.nn.w< -0.5;
 let arriving=einzel&&i.blend.y<0.;
 var o=base(v,i.blend.x);
 // Only the shadow coordinates refer to the common shoot. The visible
 // silhouette, UVs and the displacement by the wind remain untouched.
 if(einzel&&o.kind==2u&&ix>=solar[0]&&ix<solar[1]){
   let j=2u+2u*(ix-solar[0]);
   o.sunShift=rot(mix(solarDelta(solar[j]),solarDelta(solar[j+1u]),i.blend.x),i.cs.xy)*i.loc.w;
 }
 o.world=i.loc.xyz+rot(o.local,i.cs.xy)*i.loc.w;
 // On the ground 1:1, without offset in the canopy.
 // extend the transition zone so that the strain does not become overturned.
 let ly=o.local.y*i.loc.w;
 let zone=clamp(model.bbox.y*.23*i.loc.w,.12,2.4);
 if(i.cs.w > -900. && ly<min(12.,max(zone,model.bbox.y*i.loc.w*.85))){
   let delta=untergrund(o.world)-i.cs.w;
   o.world.y+=delta*(1.-smoothstep(.025,max(zone,.08+1.65*delta),ly));
 }
 // Original operation without recorded wind.
 let d=distance(C.eye.xyz,i.loc.xyz)/min(1.,model.profil.x*max(.78,i.loc.w));
 var flutter=mix(v.extra.r,v.extra.g,i.blend.x)*2.;
 var phasePoint=o.local;
 if(o.kind==2u&&u32(round(v.color.a*255.))==126u){
   // Blades extend behind their insertion to fit a single triangle. Keep
   // phase constant across the blade and use a signed lever at the petiole.
   let pixel=vec2f(o.uv.x,1.-o.uv.y)*3072.;
   let tile=floor(pixel/vec2f(160.,128.));
   phasePoint=vec3f(tile*.37,dot(v.extra.ba,vec2f(91.,173.)));
   flutter*=(pixel.x-tile.x*160.-65.)/79.;
 }
 let wind=select(0.,1.,i.cs.w> -900.)*flutter*(1.-smoothstep(18.,select(54.,42.,model.profil.z>0.),d))*select(0.,1.,o.kind==2u||o.kind==3u);
 let a=dot((i.loc.xyz+rot(phasePoint,i.cs.xy)*i.loc.w).xz,vec2f(.44,.77))+C.eye.w*1.59;
 let pulse=sin(a)*.049+sin(a*.42+C.eye.w)*.071;
 if((rig.cfg.x>0.&&C.stil.w>=0.)||(!einzel&&C.stil.w>0.&&rig.cfg.y==0.)){
   let kraft=boeenfront(i.loc.xyz,model.bbox.y*1.9*i.loc.w);
   let voll=select(0.,i.blend.w,rig.cfg.x>0.);
   var versatz=vec3f(0);var dn=vec3f(0);
   if(voll>.00001){
     let b=biegen(ix,v,i,o.n);
     versatz=b.ort*(kraft*voll);dn=b.norm*(kraft*voll);
     if((o.kind==2u||o.kind==3u)&&rig.luft.z>0.){
       let z=blattschlag(phasePoint,o.n,flutter,i);
       versatz+=z.ort*(kraft*voll);dn+=z.norm*(kraft*voll);
     }
   }
   if(voll<1.){
     let zug=windzug(i,kraft);
     versatz+=feldhub(o.local,zug.delta,zug.seite)*(1.-voll);
     dn+=(feldnormal(o.n,o.local,zug.delta,zug.seite)-o.n)*(1.-voll);
   }
   o.world+=rot(versatz,i.cs.xy)*i.loc.w;
   o.n=normalize(o.n+dn+vec3f(.000001));
   if(!einzel&&o.kind>=2u){
     o.n=rot(blattneigung(rot(o.n,i.cs.xy),kraft),vec2f(i.cs.x,-i.cs.y));
   }
 }else if(rig.cfg.x==0.&&einzel){
   o.world+=vec3f(pulse,.029*cos(a*1.53),pulse*.35)*wind;
 }
 o.pos=C.vp*vec4f(o.world,1);
 o.info=vec4f(i.cs.xy,i.blend.y,i.cs.z);
 if(leaving||arriving){
   o.rvId=shootSeed(v);
   let fade=shootFade(select(i.blend.x,-i.blend.y,arriving),o.rvId);
   o.info.z=select(fade,-max(fade,.00001),arriving);
   if(leaving){o.wurzel=121u;}
 }
 o.detail=(model.atlas.z+i.blend.z)*model.atlas.w;
 o.rgb*=i.cs.z;
 return o;
}
fn localUv(u:vec2f)->vec2f{return vec2f(u.x,1.-u.y);}
struct Surface {albedo:vec3f,n:vec3f,plant:f32,ao:f32,rough:f32,blattdaten:vec2f}
fn shade(o:Out,mip:f32)->Surface{
 let uv=localUv(o.uv);
 return material(o,mip,false,vec4f(0),dpdx(o.local),dpdy(o.local),dpdx(uv),dpdy(uv));
}
fn material(o:Out,mip:f32,schon:bool,texel:vec4f,dp1:vec3f,dp2:vec3f,tx:vec2f,ty:vec2f)->Surface{
 var s:Surface;s.blattdaten=vec2f(.52,0.);
 let n=normalize(o.n+vec3f(.00001));s.n=n;s.ao=1.;s.albedo=o.rgb;s.plant=0.;s.rough=.72;
 if(o.kind==2u){
   var a=texel;
   if(!schon){a=textureSampleBias(leaf,sam,localUv(o.uv),mip);}
   let fussabdruck=smoothstep(.002,.014,max(length(tx),length(ty)));
   var grenze=.36;
   if(C.stil.x>0.&&C.stil.z==0.&&C.wetter.w==0.&&o.info.w>0.&&model.bbox.y>3.){
     let dist=distance(C.eye.xyz,o.world);
     let offen=.452/(1.+.43*smoothstep(11.,38.,dist));
     grenze=mix(.36,offen,.73*(1.-smoothstep(21.,35.,dist)));
   }
   if(a.a<grenze-.18*model.profil.y*fussabdruck){discard;}
   let ink=min(a.rgb/max(a.a,.38),vec3f(1));
   if(C.stil.x>0.){
     let ader=1.-smoothstep(.003,.023,abs(ink.g-133./255.)+abs(ink.b-132./255.));
     s.blattdaten=vec2f(smoothstep(.398,.812,ink.r),ader*smoothstep(.52,.75,ink.r)*.57);
   }
   let t=smoothstep(.226,.39,ink.r);
   let tone=mix(vec3f(.154,.114,.068),o.rgb*(ink.r*1.38+.39),t);
   let short=1.-smoothstep(1.7,5.6,model.bbox.y);
   let blade=localUv(o.uv);

   let xy=ink.gb-.5;
   let a1=cross(dp2,n);let a2=cross(n,dp1);
   let u=a1*tx.x+a2*ty.x;let v=a1*tx.y+a2*ty.y;
   let frame=(u*xy.x+v*xy.y)*inverseSqrt(max(1.e-16,max(dot(u,u),dot(v,v))));
   let tissue=(grad(blade*vec2f(117.,45.))-.5)*.15+(textureSample(ground,sam,blade*vec2f(3.,.24),7).g-.5)*.35;
   var lime=clamp((o.rgb.g-o.rgb.r)*5.,0.,1.);
   if(C.stil.x>0.&&C.wetter.w==0.&&o.info.w>0.){
     lime*=smoothstep(20.,37.,distance(C.eye.xyz,o.world));
   }
   s.albedo=tone*mix(vec3f(1.),vec3f(.922,1.012,.838),lime)*(1.+tissue*short);
   s.plant=t;
   s.rough=.62-.177*short-.126*(ink.r-.5);
   s.n=normalize(n+frame*(1.48+short*.55));
 }else if(o.kind==0u||o.wurzel==1u){
   let p=o.local/model.par.x;
   var w=n*n;w=w*w;w/=dot(w,vec3f(1));
   // When recording, the camera is in the model room.
   // has the same bark level as LOD 4.
   let fac=select(0.,1.-smoothstep(3.,16.,distance(C.eye.xyz,o.world)),o.info.w>0.);
   let base=vec2f(p.x+.717*p.z,p.y+.51*p.z);
   let wet=grad(base*3.23);
   let noiseTex=textureSample(ground,sam,base*.517,7).rgb;
   let pos=p+(noiseTex-.34)*.011;
   let u=pos.xy+vec2f(.012*wet,0);
   let v=pos.zy-vec2f(.018*wet,0);
   let b=vec2f(.8*pos.x+.6*pos.z,.8*pos.z-.6*pos.x);
   let a=textureSample(wood,sam,u)*w.z+textureSample(wood,sam,v)*w.x+textureSample(wood,sam,b)*w.y;
   let g=textureSample(grain,sam,u);let h=textureSample(grain,sam,v);let q=textureSample(grain,sam,b);
   var params=g*w.z+h*w.x+q*w.y;
   let G=g.xy-.5;let H=h.xy-.5;let Q=q.xy-.5;
   var coarse=vec3f(G,0)*w.z+vec3f(0.,H.g,H.r)*w.x+vec3f(Q.r*.8-Q.g*.6,0.,Q.g*.8+Q.r*.6)*w.y;
   let k=textureSample(wood,sam,u*4.75)*w.z+textureSample(wood,sam,v*4.75)*w.x+textureSample(wood,sam,b*4.75)*w.y;
   let grainU=(u+vec2f(.33*pos.z,.091*pos.z))*vec2f(2.4,1.4);
   let grainV=(v-vec2f(.3*pos.x,.125*pos.x))*vec2f(2.4,1.4);
   let N0=textureSample(ground,sam,grainU,8).rg-.5;
   let N1=textureSample(ground,sam,grainV,8).rg-.5;
   var fine=vec3f(N0.x,-N0.y,0)*w.z+vec3f(0,-N1.y,N1.x)*w.x;
   let barkUV=(u+v*vec2f(.77,0.))*vec2f(6.7,4.41);
   let pores=textureSample(ground,sam,barkUV,9).g;
   let fiber=textureSample(ground,sam,barkUV,10).rg-.5;
   let sub=o.local*1.342+(noiseTex-.37)*.19;
   let m0=textureSample(moss,sam,sub.xy);
   let m1=textureSample(moss,sam,sub.zy);
   let m2=textureSample(moss,sam,sub.xz);
   let pile=m0*w.z+m1*w.x+m2*w.y;
   let ly=m0.ba-.5;let lz=m1.ba-.5;let lx=m2.ba-.5;
   let hair=vec3f(ly,0)*w.z+vec3f(0.,lz.y,lz.x)*w.x+vec3f(lx.x,0.,lx.y)*w.y;
   let fabric=noiseTex.g*.38+wet*.35+.153*grad(base*9.5);
   let spur=.56*a.r+.44*k.r-.44;
   let ht=o.local.y+spur*1.12+(fabric-.38)*1.68;
   let damp=1.-smoothstep(.064,1.22,ht);
   let mos=clamp(smoothstep(.395,.66,o.moos*.49+n.y*.255+fabric+damp*.139+spur*.295-.121+(pile.r-.455)*.296+(pile.g-.412)*.126+(1.-params.b)*.102)*model.par.y,0.,1.);
   let mossColor=mix(vec3f(.144,.21,.066),vec3f(.37,.438,.116),smoothstep(.32,.748,pile.g)*smoothstep(.25,.62,pile.r))*(.64+.47*pile.r+.56*pile.g);
   let peel=a.rgb*(.82+.53*k.g)*(.867+.39*fabric)*(.78+.775*pores);
   let rind=mix(peel,mossColor,mos)*vec3f(.94,.991,1.18)*o.rgb*(1.-damp*.19);
   let stains=vec3f(.126,.096,.065)*(.47+fabric+.46*k.g);
   s.albedo=mix(stains,rind,smoothstep(.012,.29,ht+.06));
   // ROOT WOOD
   if(o.wurzel==1u){
     // Shaft at the waxing site, corky surface towards the ground.
     // All details hang on the local model. Bake also the telephoto
     // The same material. Fine pores are filtered with the mip steps.
     let frei=smoothstep(.035,.221,o.uv.y);
     let coord=vec2f(o.local.x+.43*o.local.z,o.local.y+.68*o.local.z);
     let fleck=grad(coord*6.7+noiseTex.xy*.72);
     let drift=grad(coord*vec2f(32.,24.));
     let reliefKorn=grad(coord*72.);
     let lichen=smoothstep(.48,.72,.44*fleck+.22*drift+.26*pile.g+.18*reliefKorn+.14*damp);
     let alter=mix(1.,.72,smoothstep(.18,.9,o.uv.y));
     let kontrast=clamp(.76+.63*(fleck-.5)+.46*(drift-.5)+.43*(reliefKorn-.5),.31,1.27);
     // Scars of leaves run around the shaft, not every support.
     let mark=textureSample(ground,sam,vec2f(o.local.x+.67*o.local.z,o.local.y+.39*o.local.z)*2.71,9).g;
     let fasern=textureSample(ground,sam,vec2f(o.uv.x*1.95,o.uv.y*.88),10).rg-.5;
     let cork=(.51+.44*mark+.33*noiseTex.g)*o.rgb*vec3f(.96,1.,1.02)*(.48+1.18*pores);
     let farbe=mix(s.albedo,cork*kontrast*alter,.954);
     let flechte=mix(vec3f(.058,.078,.026),vec3f(.278,.303,.151),pile.g)*(.54+.89*pile.r);
     s.albedo=mix(s.albedo,mix(farbe,flechte,.79*lichen)*(.96-.24*damp),frei);
     coarse=mix(coarse,vec3f(fasern.x,fasern.y,-fasern.x)*.71,frei);
     fine=fine+vec3f(fiber.y,fiber.x,-fiber.y)*.71*frei;
     params.b=mix(params.b,.87+.11*mark,frei);
   }
   // END ROOT WOOD
   let slope=(coarse*(.58+2.59*fac)+(fine*.72+vec3f(fiber.x,-fiber.y,fiber.x*.71)*1.03)*fac)*model.par.w*(1.-.44*mos)+hair*mos*1.17;
   s.n=normalize(n+slope-n*dot(n,slope));
   s.ao=clamp(params.b*(.81+.35*a.a)*(1.-.125*damp)*(1.+mos*.24*(pile.r-.49)),.15,1.);
   s.rough=clamp(params.a+.11*mos-.18*damp,.33,.96);
 }else if(o.wurzel==2u||o.wurzel==3u){
   // Air roots, rhizome and spines are already pigmented.
   // You don't need a second staining of the branch material.
   let p=o.local;
   let q=vec2f(p.x+.73*p.z,p.y+.26*p.z);
   let relief=textureSample(ground,sam,q*vec2f(5.8,2.4),10).rg-.5;
   let mottling=textureSample(ground,sam,q*2.7,9).g;
   let v=vec3f(relief.x,-relief.y,.74*relief.x);
   s.n=normalize(n+.68*(v-n*dot(n,v)));
   s.albedo=o.rgb*(.62+.53*mottling+.15*relief.x);
   s.ao=.82;
   s.rough=.77;
 }else if(o.kind==1u){
   // The stored tint is a factor for the bark.
   // Also when baking the telegrams, the same remains as at the near branch.
   let uk=o.uv*vec2f(.95,.65)+vec2f(.017,.013)*grad(o.local.xy*.83);
   let a=textureSample(ground,sam,uk,9).rgb;
   let b=textureSample(wood,sam,uk*vec2f(1.39,1.)).rgb;
   let veg=1.-smoothstep(1.18,2.9,model.bbox.y);
   let branch=mix(a,b,.55)*(vec3f(1.10,.968,.855)+.15*(grad(o.local.zy*5.7)-.5));
   s.albedo*=mix(clamp(branch,vec3f(.105),vec3f(.54,.465,.39)),.68+.54*a,veg);
   s.ao=mix(.75,.92,veg);
   s.rough=.89;
 }else{
   let s0=o.uv;
   let half=abs(s0.x-.5);
   let ribs=sin((s0.y-half*.316)*104.+2.*sin(s0.y*11.));
   let mid=1.-smoothstep(.0,.032,half);
   s.albedo*=.875+.065*ribs+mid*.28+.219*grad(o.local.xy*19.);
   s.plant=1.;s.rough=.49;
 }
 s.ao*=.63+.37*smoothstep(.0,.68,o.local.y);
 return s;
}
fn localMask(o:Out)->f32{
 if(o.rvId==0u){return dither(o.pos.xy);}
 let q=vec3i(floor(o.local*54.));
 let seed=i32(o.rvId);
 let cell=(q.xy+vec2i(13,29)*q.z+vec2i(23,37)*seed)&vec2i(63);
 return (textureLoad(blau,cell,0).r*255.+.5)/256.;
}
// End shoot mask
@fragment fn treeColor(o:Out,@builtin(front_facing) front:bool)->@location(0) vec4f{
 if(C.sun.w>0.&&o.world.y<0.){discard;}
 if(o.info.z>0.&&localMask(o)<o.info.z){discard;}
 if(o.info.z<0.&&localMask(o)>=-o.info.z){discard;}
 let s=shade(o,select(-.51,.05,C.stil.y>0.));
 let n=rot(s.n,o.info.xy)*select(1.,-1.,!front&&s.plant>.1);
 return vec4f(litSurface(s.albedo,n,o.world,s.plant,s.ao,s.rough,s.blattdaten,o.world+o.sunShift),o.detail);
}
@fragment fn depthOnly(o:Out){
 if(o.wurzel==121u&&localMask(o)<o.info.z){discard;}
 if(o.info.z<0.&&localMask(o)>=-o.info.z){discard;}
 if(o.kind==2u&&textureSampleBias(leaf,sam,localUv(o.uv),-.35).a<.455){discard;}
}
fn basis(a:f32,h:f32)->mat3x3f{
 let x=cos(a);let z=sin(a);let u=cos(h);let v=sin(h);
 return mat3x3f(vec3f(z,0,-x),vec3f(-x*v,u,-z*v),vec3f(x*u,v,z*u));
}
fn size(h:f32)->vec2f{return vec2f(model.bbox.x,model.bbox.x*sin(h)+model.bbox.y*cos(h));}
@vertex fn capture(v:V,@builtin(instance_index) index:u32)->Out{
 let ix=i32(index);
 var l=0;
 for(var j=1;j<8;j++){if(ix>=start[j]){l=j;}}
 let a=TAU*f32(ix-start[l])/f32(count[l]);let h=phi[l]*(PI/180.);
 let axes=basis(a,h);
 var o=base(v,0.);
 let p=transpose(axes)*(o.local-vec3f(0,model.bbox.z,0));
 let view=model.fenster[index];
 let w=1.-p.z*model.atlas.x;
 let q=(view.xy-.5)*w+p.xy*view.zw;
 let cell=vec2f(f32(ix%12),f32(ix/12));
 let xy=((cell+.5)*w+q)/6.*vec2f(1.,-1.)+vec2f(-w,w);
 o.pos=vec4f(xy,.5*w-p.z/model.bbox.w*(1.-.5*model.bbox.w*model.atlas.x),w);
 o.info=vec4f(a,h,0.,0.);o.world=p;
 return o;
}
struct Copies { @location(0) col:vec4f,@location(1) props:vec4f }
@fragment fn copyImage(o:Out,@builtin(front_facing) front:bool)->Copies{
 let s=shade(o,select(-.8,-.65,model.atlas.x>0.));
 let t=transpose(basis(o.info.x,o.info.y))*s.n;
 let normal=select(t,-t,!front&&s.plant>.1&&model.atlas.x>0.);
 var c:Copies;
 c.col=vec4f(s.albedo*sqrt(s.ao),1.);
 c.props=vec4f(normal.xy*.5+.5,.5+o.world.z/model.bbox.w,s.plant*.8+.17);
 return c;
}
struct FarOut {
 @builtin(position) pos:vec4f,@location(0) q:vec3f,@location(1) @interpolate(flat) loc:vec4f,@location(2) @interpolate(flat) cs:vec4f,
 @location(3) @interpolate(flat) ang:vec4f,@location(4) @interpolate(flat) bands:vec4f, @location(5) @interpolate(flat) bewegung:vec4f,@location(6) @interpolate(flat) druck:f32
}
// Projection of the case to the camera side plane. Including
// the perspectival supernatant of the outermost leaves, even when flying over.
fn rectangle(h:f32,d:f32)->vec3f{
 let u=cos(h);let v=sin(h);
 var w=0.;var lo=1e6;var hi=-1e6;
 for(var j=0;j<12;j++){
  let b=model.ringe[j];
  if(b.w==0.){continue;}
  let near=max(b.y*v,b.z*v)+b.x*u;
  w=max(w,b.x*d/max(.1*d,d-near));
  let xx=b.x*vec4f(-1.,1.,-1.,1.);
  let yy=b.yyzz;
  let height=(yy*u-xx*v)*d/max(vec4f(.1*d),d-yy*v-xx*u);
  lo=min(lo,min(min(height.x,height.y),min(height.z,height.w)));
  hi=max(hi,max(max(height.x,height.y),max(height.z,height.w)));
 }
 let pad=.012*model.bbox.w;
 return vec3f(w+pad,(hi-lo)*.5+pad,(hi+lo)*.5);
}
fn distant(i:Inst,ix:u32)->FarOut{
 var o:FarOut;
 let c=i.loc.xyz+vec3f(0,model.bbox.z*i.loc.w,0);
 let high=rot(C.eye.xyz-c,vec2f(i.cs.x,-i.cs.y));
 let a=atan2(high.z,select(high.x,.000001,length(high.xz)<.000001))+TAU;
 let h=atan2(high.y,length(high.xz));let t=max(h,0.);
 let gd=min(90.,t*180./PI);
 var lo=0;for(var j=1;j<7;j++){if(gd>phi[j]){lo=j;}}
 let corner=array<vec2f,6>(vec2f(0,0),vec2f(1,0),vec2f(0,1),vec2f(1,0),vec2f(1,1),vec2f(0,1));
 let b=ix/6;
 let v=corner[ix%6];
 let xy=select(v+vec2f(f32(b%2),f32(b/2))-1.,v*2.-1.,i.blend.x>.5);
 var rect=vec3f(size(abs(h)),0);
 if(model.atlas.x>0.||abs(i.blend.x)>1.){rect=rectangle(h,length(high)/i.loc.w);}
 let kraft=boeenfront(i.loc.xyz,model.bbox.y*1.9*i.loc.w);
 o.druck=select(kraft,0.,einzel);
 let zug=windzug(i,kraft);
 // Half pixel for transition to the resting position. Conservative edge
 // for the entire possible deflection, even with oblique top view.
 let weich=smoothstep(.14,.66,length(zug.delta)*C.ctl.w*i.loc.w/max(1.,length(high)));
 let z=zug.delta*weich;
 let pad=max((length(z.xyz)+length(vec2f(z.w,zug.seite*weich)))*1.32,select(0.,model.bbox.x*select(.54,.18,model.profil.w<0.),i.blend.z<0.));
 o.bewegung=z;
 o.q=basis(a,h)*vec3f((rect.xy+pad)*xy+vec2f(0,rect.z),0);
 o.pos=C.vp*vec4f(c+rot(o.q,i.cs.xy)*i.loc.w,1);
 o.ang=vec4f(a,h,f32(lo),smoothstep(phi[lo],phi[lo+1],gd));
 o.bands=i.blend;o.loc=vec4f(c,i.loc.w);o.cs=vec4f(i.cs.xyz,zug.seite*weich);
 return o;
}
struct FarPix {@location(0) color:vec4f,@builtin(frag_depth) z:f32}

