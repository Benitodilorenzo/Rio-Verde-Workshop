struct SoilOut { @builtin(position) pos:vec4f, @location(0) p:vec3f,@location(1) n:vec3f,@location(2) info:vec2f}
@vertex fn earth(@location(0) p:vec3f,@location(1) n:vec3f,@location(2) info:vec2f)->SoilOut{
 var o:SoilOut;o.p=p;o.pos=C.vp*vec4f(p,1);o.n=n;o.info=info;return o;
}
@fragment fn earthShadow(o:SoilOut){}
@fragment fn earthColor(o:SoilOut)->@location(0) vec4f{
 if(einzel && o.info.y>10.){return vec4f(mix(vec3f(.073,.046,.037),vec3f(.86,.43,.089),step(.5,fract(5.*o.info.x))),1.);}
 let x=o.p.xz;
 if(C.sun.w>0.&&o.p.y<.0){discard;}
 let y=vec2f(x.x*.81+x.y*.58,x.y*.81-x.x*.58);
 let wetsoil=1.-smoothstep(-.02,.52,o.p.y);
 // The river bottom reaches to -8.84. Scatter starts below -9.7.
 if(o.info.y< -9.25){
  let n=normalize(o.n);let key=o.info.x;
  let u=(o.p.xz+o.p.y*vec2f(.38,.78))*.92;
  let grain=textureSample(ground,sam,u*1.44,3).rgb;
  var albedo=mix(vec3f(.194,.081,.028),vec3f(.63,.418,.18),pow(key,1.31));
  if(o.info.x<.19){albedo=vec3f(.198,.229,.071);}
  var N=n;var rough=.61;
  if(o.info.y< -18.){
    let uv=vec2f(o.info.x,o.info.y+24.);
    let w=textureSample(ground,sam,uv,9).rgb;
    let mossSkin=textureSample(ground,sam,u*.64,7).rgb;
    let cover=smoothstep(.19,.978,.29*n.y+grain.g*.625-.014);
    albedo=mix(w*vec3f(.91,.83,.713),mossSkin*vec3f(.455,.529,.36),cover);
    let bump=textureSample(ground,sam,uv,10).rg-.5;
    N=normalize(n+vec3f(bump.x,bump.y,bump.x)*.71);
    rough=.83;
  }else if(o.info.y< -13.){
    let mossSkin=textureSample(ground,sam,u*.78,7).rgb;
    let coat=textureSample(ground,sam,u*1.1,6).xy-.5;
    let cover=smoothstep(.32,.84,.42*n.y+grain.g*.986+.32*key-.047);
    albedo=mix(grain*mix(vec3f(.724,.672,.623),vec3f(1.05,1.092,1.147),key),mossSkin*vec3f(.57,.674,.51),cover*.62);
    albedo*=1.-wetsoil*.39;rough=.79-.56*wetsoil;
    N=normalize(n+vec3f(coat.x,0.,coat.y)*.86);
  }else{
    let l=abs(o.info.y+10.);
    let mid=1.-smoothstep(.0,.015,l);
    albedo*=.57+.94*grain.r+.32*mid;
  }
  return vec4f(radiance(albedo,N,o.p,0.,.78,rough),1.);
 }
 // Multiple scales and rotated samples prevent visible
 // Lines of tiles on the flat model stage, even when flying over.
 if(einzel && o.info.y>.5){
   let n1=grad(y*.207+7.13);
   let n2=grad(x*.137+vec2f(3.49,11.76));
   let n3=grad(y*.053);
   let warp=vec2f(n1-.5,n2-.5);
   let uv=y*.512+warp*.18;
   let b=textureSample(ground,sam,uv,1);
   let a=textureSample(ground,sam,x*.343-warp*.24,0);
   let c=textureSample(ground,sam,x*.164+warp*.095,1);
   let d=textureSample(ground,sam,y*.226+vec2f(.17,.13),2);
   let n=textureSample(ground,sam,uv,5).xy-.5;
   let speck=grad(y*1.72+warp);
   let clump=smoothstep(.12,.78,.62*n1+.27*n2+.11*speck+.34*(c.r-.36));
   let shade=mix(vec3f(.834,.886,.817),vec3f(.95,.90,.86),n3);
   let moss=smoothstep(.408,.854,.42*n2+.31*(1.-n1)+.15*speck+.12*n3);
   let dry=mix(a.rgb,b.rgb,.26+.61*clump);
   let damp=mix(d.rgb*.75,c.rgb,clump);
   let lit=mix(dry,damp,.12+.38*n2)*shade*(.872+.22*n1+.129*speck);
   let tint=mix(lit,lit*vec3f(.59,.929,.54),moss);
   let normal=normalize(o.n+vec3f(.81*n.x+.58*n.y,0.,.58*n.x-.81*n.y)*(.43+.74*clump));
   if(C.wetter.w>0.){
     let z=distance(C.eye.xyz,o.p);
     let p=o.p.xz*4.2;
     let r=noise(floor(p));
     let t=fract(r+C.wetter.z/C.wetter.w*round((1.42+.63*r)*C.wetter.w));
     let d=distance(fract(p),vec2f(.28+.44*r,.27+.44*noise(floor(p)+4.2)));
     let ring=(1.-smoothstep(.012,.061,abs(d-t*.46)))*(1.-t)*(1.-smoothstep(4.,19.,z));
     let lack=clamp(.33+.56*n1+.3*speck,0.,1.);
     let boden=radiance(tint*.78,normal,o.p,0.,.67+.27*n2,.47-.21*lack);
     return vec4f(boden+vec3f(.48,.62,.65)*(.13*ring+.072*pow(1.-clamp(C.eye.y/z,0.,1.),3.)*lack)*exp(-.012*z),1.);
   }
   if(C.stil.x>0.){
     let d=distance(C.eye.xyz,o.p);
     let breite=smoothstep(6.,19.,d);
     let details=grad(x*.44+warp)*.44+grad(y*.126)*.36+.2*speck;
     let erde=mix(lit,vec3f(dot(lit,vec3f(.48,.39,.13))),.43)*vec3f(1.19,1.045,.76);
     let streu=textureSample(ground,sam,uv*2.25,1).rgb;
     let licht=radiance(erde*(.73+.88*streu),normal,o.p,0.,.78+.17*n2,.81-.12*moss);
     let dunkel=vec3f(.009,.013,.018)+licht*vec3f(.108,.113,.116)*(.38+1.45*details);
     return vec4f(mix(mix(licht,dunkel,breite),vec3f(.048,.068,.084),smoothstep(68.,247.,d)),1.);
   }
   return vec4f(radiance(tint,normal,o.p,0.,.78+.17*n2,.81-.12*moss),1.);
 }
 let a=textureSample(ground,sam,x*.376,0);
 let b=textureSample(ground,sam,y*.573,1);
 let c=textureSample(ground,sam,y*.415,2);
 let e=textureSample(ground,sam,y*.293,3);
 let z=textureSample(ground,sam,x*.64,4);
 let m=textureSample(ground,sam,y*.573,5).xy-.5;
 let h=textureSample(ground,sam,x*.64,6).xy-.5;
 let clump=grad(x*.79);
 let d=abs(o.info.x+.33*(a.r-.4)+.48*(clump-.5));
 let trail=smoothstep(.136,.842+clump*.42,d+.55*(b.g-.32));
 let veg=mix(a.rgb,b.rgb,smoothstep(.17,.79,clump+.46*(b.r-.36)));
 let path=mix(c.rgb,z.rgb,.135+.39*grad(x*.29));
 let litter=smoothstep(.25,.76,b.g*.76+.53*clump-.122);
 let earth=mix(path,mix(a.rgb,b.rgb,.81),litter*.81+.079);
 let mud=mix(c.rgb,e.rgb,.46)*(1.-wetsoil*.21);
 let glade=mix(earth*vec3f(1.07,.91,.76),veg,trail);
 let albedo=mix(mud,glade,smoothstep(.064,.692,o.info.y+.58*(a.g-.41)));
 let aux=textureSample(ground,sam,x*1.73,2).rgb;
 let l=mix(albedo*(.722+aux.r*.879)*(.861+.24*clump),vec3f(.119,.194,.082)*(.38+e.g+grad(x*.45)),smoothstep(65.,168.,length(x)));
 let bump=mix(h,vec2f(.81*m.x+.58*m.y,.58*m.x-.81*m.y),.82*trail+.18*litter);
 let n=normalize(o.n+vec3f(bump.x,.0,-bump.y)*1.63);
 let wet=max(wetsoil,(1.-trail)*smoothstep(.4,.69,clump-aux.g*.14));
 return vec4f(radiance(l*(1.-wet*.17),n,o.p,.0,.68+.28*smoothstep(.08,.51,aux.r),.87-.61*wet),1.);
}
struct Screen { @builtin(position) pos:vec4f,@location(0) uv:vec2f }
@vertex fn screen(@builtin(vertex_index) v:u32)->Screen{
 let uv=vec2f(f32((v<<1u)&2u),f32(v&2u));
 var o:Screen;o.uv=uv;o.pos=vec4f(uv*vec2f(2,-2)+vec2f(-1,1),.999999,1.);return o;
}
fn at(uv:vec2f,z:f32)->vec3f{
 let q=C.inv*vec4f(uv*vec2f(2,-2)+vec2f(-1,1),z,1.);
 return q.xyz/q.w;
}
@fragment fn air(o:Screen)->@location(0) vec4f{return vec4f(sky(normalize(at(o.uv,1.)-C.eye.xyz)),1);}
@group(1) @binding(7) var mirror:texture_2d<f32>;
// Color value and height of the opaque surface before the water pass.
// Color from all four samples. Depth and selection identifier belong together
// And do not be able to mediate between a wave and its background.
struct BlattPixel {@location(0) farbe:vec4f,@builtin(frag_depth) z:f32}
@fragment fn blattResolve(o:Screen)->BlattPixel{
 let start=vec2i(o.pos.xy)*2;
 var sum=vec3f(0);var id=1.;var z=1.;
 for(var i=0;i<4;i++){
   let p=start+vec2i(i&1,i>>1);
   let a=textureLoad(frame,p,0);
   let d=textureLoad(zImage,p,0);
   sum+=a.rgb;
   if(d<z){z=d;id=a.a;}
 }
 return BlattPixel(vec4f(sum*.25,id),min(.99999994,z));
}
@fragment fn bedCopy(o:Screen)->@location(0) vec4f{
 let coord=vec2i(o.uv*C.ctl.zw);
 let z=textureLoad(zImage,coord,0);
 let y=at(o.uv,z).y;
 let texel=textureLoad(frame,coord,0);
 // For step testing, pass the identification of underwater leaves.
 if(einzel && C.dir.w>0. && abs(texel.a)>=8.){return texel;}
 return vec4f(texel.rgb,clamp(y,-8.,8.));
}
fn riverHeight(p:vec2f,t:f32)->f32{
 let a=p.x*3.1+p.y*1.3+.86*t;
 let b=p.y*4.74-p.x*1.852+1.9*t;
 return .0032*sin(a+.7*sin(.6*b))+.0027*sin(b+sin(p.x*.62+t*.3));
}
fn riverPoint(v:u32)->vec3f{
 let ix=v/6u;let k=v%6u;
 let corner=array<vec2f,6>(vec2f(0,0),vec2f(1,0),vec2f(0,1),vec2f(1,0),vec2f(1,1),vec2f(0,1));
 let ij=vec2f(f32(ix%128u),f32(ix/128u))+corner[k];
 if(einzel){
  let xz=(ij-64.)*(.20+.0027*pow(max(0.,max(abs(ij.x-64.),abs(ij.y-64.))-23.),2.));
  return vec3f(xz.x,riverHeight(xz,C.eye.w)*.48,xz.y);
 }
 let z=ij.y-208.;
 let p=vec2f((ij.x-64.)*.344,z*(.293+.000024*z*z)+select(0.,.00031*pow(max(0.,abs(z)-99.),3.)*sign(z),highFlight)-20.);
 return vec3f(p.x,riverHeight(p,C.eye.w),p.y);
}
@vertex fn river(@builtin(vertex_index) v:u32)->SoilOut{
 let p=riverPoint(v);var o:SoilOut;o.p=p;o.pos=C.vp*vec4f(p,1);return o;
}
fn ripple(a:vec2f,sp:f32,phase:f32,time:f32)->vec2f{
 let index=floor(a);let p=fract(a)-.5;
 let n=noise(index+phase);
 let t=fract(time*sp+n*18.);
 let d=p+(vec2f(n,noise(index.yx+phase*2.7))-.5)*.51;
 let r=length(d);let shape=clamp(1.-abs(r-t*.314)*16.,0.,1.);
 return d/max(.001,r)*sin((r-t*.314)*125.)*shape*shape*(1.-t)*smoothstep(0.,.16,t)*smoothstep(.77,1.,n);
}
@fragment fn water(o:SoilOut)->@location(0) vec4f{
 let delta=o.p-C.eye.xyz;let d=length(delta);let dir=delta/d;
 let t=C.eye.w;let p=o.p.xz;
 let flow=vec2f(.18*sin(p.y*.062),1.);
 let f1=p+flow*(.291*t);let f2=p+flow*(t*.179);
 let band=grad(f1*.374);
 let a=f1.x*2.87+f1.y*5.69+5.*grad(f1*.985);
 let b=f2.y*13.8-f2.x*5.88+4.*grad(f2*1.221);
 let c=f2.y*32.+f2.x*8.6+7.61*grad(f2*4.);
 let fine=1.-smoothstep(9.,44.,d);
 let littles=vec2f(grad(f2*vec2f(8.9,22.)),grad(f1*vec2f(15.,7.)))-.5;
 let small=vec2f(.008,.015)*sin(c)+littles*.052+ripple(f1*.63,.61,18.3,t)*.118+ripple(f2*.415,.47,8.7,t)*.098;
 let waves=vec2f(.015,.029)*cos(a)+vec2f(-.009,.024)*sin(b)+vec2f(.042,.039)*(grad(f2*vec2f(3.,4.8))-.5);
 let boee=select(0.,windband(o.p)*C.stil.w,!einzel&&C.stil.w>0.);
 let slope=(waves+small*fine)*(.37+.62*band+.23*boee)+vec2f(.016,.004)*sin(p.x*11.+p.y*2.-t*8.)*boee;
 let n=normalize(vec3f(slope.x,1.,slope.y));
 let v=clamp(-dot(n,dir),.001,1.);
 let f=.037+.963*pow(1.-v,4.87);
 let r=reflect(dir,n);
 let uv=o.pos.xy/C.ctl.zw;
 let base=textureLoad(frame,vec2i(o.pos.xy),0);
 if(einzel && C.dir.w>0. && abs(base.a)>=8.){return base;}
 let path=clamp(-base.w/max(.092,-dir.y),0.,3.4);
 let bent=textureSampleLevel(frame,sam,pixel(uv+slope*vec2f(.32,.43)*min(1.3,path)/(.55+.16*d)),0.);
 let under=select(bent,base,bent.a>.002);
 let depth=clamp(-under.w/max(.085,-dir.y),0.,4.);
 let vis=shadow(o.p,vec3f(0.,1.,0.));
 let micro=sin(21.*f1.y+sin(f1.x*11.+cos(f1.y*7.4))*2.7+6.*band);
 let caustic=.45*vis*smoothstep(.81,1.,micro)*smoothstep(.23,.67,band);
 let absorption=exp(-vec3f(3.78,1.93,2.38)*depth*select(1.,.26,tauchend));
 let scatter=vec3f(.011,.033,.026)*(.31+vis*1.34+.48*band);
 let substrate=under.rgb*vec3f(.74,.97,.85)*(.9+.52*vis+caustic);
 let body=mix(haze(scatter,o.p),substrate,absorption);
 let reflected=textureSampleLevel(mirror,sam,pixel(uv+slope*vec2f(.31,.52)*smoothstep(.025,.51,path)/(1.+d*.015)),0.).rgb;
 let reflection=reflected*vec3f(.858,.957,.98)/(1.+reflected*.52);
 let glint=pow(max(0.,dot(r,C.sun.xyz)),1536.)*vis;
 let spark=3.6*pow(max(0.,dot(r,C.sun.xyz)),188.)*vis;
 let edge=1.-smoothstep(.01,.11,path);
 let color=mix(body,reflection,min(.98,f+.157*(1.-v)+.052)*select(1.,.43,tauchend))+(glint*11.+spark*.15)*vec3f(1.,.876,.55);
 return vec4f(mix(color,base.rgb,.68*edge),1.);
}
@group(1) @binding(8) var frame:texture_2d<f32>;
@group(1) @binding(9) var zImage:texture_depth_2d;
@group(1) @binding(10) var old:texture_2d<f32>;
@group(1) @binding(11) var mist:texture_2d<f32>;
fn pixel(uv:vec2f)->vec2f{return clamp(uv,vec2f(.001),vec2f(.999));}
// Point pairs in opposite directions appreciate the local cover of the sky.
fn contact(uv:vec2f,p:vec3f,phase:f32)->f32{
 let d=distance(C.eye.xyz,p);if(d>34.){return 1.;}
 let scale=clamp(.24/d,.0037,.091);
 let va=normalize(C.eye.xyz-p);
 var occ=0.;
 for(var i=0;i<6;i++){
  let a=(f32(i)+phase)*.5235988;
  let step=vec2f(cos(a)*C.ctl.w/C.ctl.z,sin(a))*scale*(.071+.884*pow(fract(f32(i)*.613+.29*phase),2.));
  var level=0.;
  for(var j=-1;j<2;j+=2){
    let u=pixel(uv+step*f32(j));
    let coord=vec2i(u*C.ctl.zw);
    let sz=textureLoad(zImage,coord,0);
    let here=at((vec2f(coord)+.5)/C.ctl.zw,sz);
    let h=here-p;
    let r=length(h);
    level+=(dot(h,va)/max(.002,r))*(1.-smoothstep(.07,.62,r));
  }
  occ+=clamp(level-.097,0.,1.24);
 }
 return 1.-min(.46,occ*.191)*(1.-smoothstep(8.,34.,d));
}
@fragment fn scatter(o:Screen)->@location(0) vec4f{
 // The AO runs on a third of the resolution.
 // its neighbours must go through the respective pixel centers, including
 // if the width or height of the image are not exactly divisible by three.
 let coord=vec2i(o.uv*C.ctl.zw);
 let mitte=(vec2f(coord)+.5)/C.ctl.zw;
 let depth=textureLoad(zImage,coord,0);
 let delta=at(mitte,depth)-C.eye.xyz;
 let dir=normalize(delta);
 let m=min(41.,length(delta));let phase=noise(o.pos.xy+C.ctl.y);
 let halo=pow(max(dot(dir,C.sun.xyz),0.),4.);
 if(C.stil.x>0.||C.wetter.w>0.){return vec4f(vec3f(0),contact(mitte,C.eye.xyz+delta,phase));}
 var ray=0.;
 for(var i=0;i<14;i++){
   let d=(f32(i)+phase)*m/14.;
   let p=C.eye.xyz+dir*d;
   let a=(C.sunNear*vec4f(p,1)).xyz;
   let k=textureSampleCompareLevel(sh1,cmp,a.xy*vec2f(.5,-.5)+.5,a.z);
   ray+=k*select(1.,1.-smoothstep(20.,36.,abs(C.eye.y)),highFlight)*(1.-smoothstep(.85,1.,max(abs(a.x),abs(a.y))))*(1.-smoothstep(5.,21.,p.y))*(1.-d*.012);
 }
 return vec4f(vec3f(.99,.873,.55)*(ray*m*(.000083+.00053*halo)),contact(mitte,C.eye.xyz+delta,phase));
}
@fragment fn taa(o:Screen)->@location(0) vec4f{
 let z=textureLoad(zImage,vec2i(o.pos.xy),0);
 let world=at(o.uv,z);
 let v=C.prev*vec4f(world,1.);
 let uv=v.xy/v.w*vec2f(.5,-.5)+.5;
 let basisfarbe=textureLoad(frame,vec2i(o.pos.xy),0);
 let center=basisfarbe.rgb;
 let veil=textureSample(mist,sam,pixel(o.uv));let fog=veil.rgb;
 // With spatial smoothing no foreign colour from another time.
 if(C.stil.z>0.){return vec4f(center*veil.a+fog,dot(world-C.eye.xyz,C.dir.xyz));}
 let past=textureSample(old,sam,pixel(uv));
 var lo=center;var hi=center;
 for(var j=0;j<4;j++){
  let step=array<vec2i,4>(vec2i(-1,0),vec2i(1,0),vec2i(0,-1),vec2i(0,1));
  let a=textureLoad(frame,vec2i(o.pos.xy)+step[j],0).rgb;
  lo=min(lo,a);hi=max(hi,a);
 }
 let good=all(uv>=vec2f(.002))&&all(uv<=vec2f(.998))&&v.w>0.&&C.ctl.y>0.;
 let sprung=abs(past.a-v.w)/max(.4,v.w);
 var t=select(0.,mix(.77,.21,smoothstep(.013,.1,sprung)),good);
 if(einzel&&C.wetter.w>0.){t*=1.-smoothstep(.004,.04,sprung);}
 if(C.stil.x>0.&&C.wetter.w==0.){
   // Get strong contrasts at light-backed leaf gaps.
   let kontrast=dot(abs(past.rgb-center),vec3f(.23,.66,.11));
   let detail=1.-smoothstep(21.,43.,v.w);
   t*=1.-.34*detail*smoothstep(.018,.19,kontrast);
 }
 // The wings move independently of the camera. Their outlines
 // should not leave an old spring position in the case of a slip.
 let result=mix(center*veil.a+fog,clamp(past.rgb,lo*veil.a+fog-.012,hi*veil.a+fog+.012),select(t,min(t,.18),basisfarbe.a==2.));
 return vec4f(result,select(distance(C.eye.xyz,world),dot(world-C.eye.xyz,C.dir.xyz),highFlight||einzel));
}
// The colour remains smoothed over time. The identification is from the
// current, deep-tested fragment, also in leaf gaps and on the shore.
@group(1) @binding(12) var finalBild:texture_2d<f32>;
@group(1) @binding(13) var kennung:texture_2d<f32>;
fn nachbarn(p:vec2i)->vec3f{
 let x=vec2i(1,0);let y=vec2i(0,1);
 let ende=vec2i(textureDimensions(finalBild))-1;
 return (textureLoad(finalBild,min(p+x,ende),0).rgb+textureLoad(finalBild,max(p-x,vec2i(0)),0).rgb+
         textureLoad(finalBild,min(p+y,ende),0).rgb+textureLoad(finalBild,max(p-y,vec2i(0)),0).rgb)*.25;
}
@fragment fn grade(o:Screen)->@location(0) vec4f{
 let xy=o.uv;
 var col=textureLoad(finalBild,vec2i(o.pos.xy),0).rgb;
 let referenz=C.stil.x>0.&&C.wetter.w==0.;
 let glatteKante=C.stil.z>0.||C.wetter.w>0.;
 let pix=vec2i(o.pos.xy);
 var bild=vec3f(0);
 // Large displays without additional buffer smooth only local contrast edges.
 if(C.stil.z>0.&&C.stil.y==0.){
   let b=nachbarn(pix);
   let k=dot(abs(col-b),vec3f(.21,.72,.07));
   col=mix(col,b,.28*smoothstep(.014,.059,k));
 }
 if(referenz){
   if(!glatteKante){
     let nah=1.-smoothstep(19.,40.,textureLoad(finalBild,pix,0).a);
     let b=nachbarn(pix);
     col+=clamp((col-b)*.37,-col*.27,col*.24)*nah;
   }
   let linear=clamp(col*select(C.ctl.x,C.ctl.x/1.32,einzel),vec3f(0),vec3f(1));
   bild=select(12.92*linear,1.055*pow(linear,vec3f(1./2.4))-.055,linear>vec3f(.0031308));
 }else{
   if(!glatteKante){
     var glow=vec3f(0);
     for(var j=0;j<6;j++){
      let a=f32(j)*TAU/6.;
      let v=vec2f(cos(a),sin(a));
      glow+=max(vec3f(0),textureSample(finalBild,sam,pixel(xy+v*vec2f(.003,.005))).rgb-.43);
      glow+=max(vec3f(0),textureSample(finalBild,sam,pixel(xy+v*vec2f(.008,.014))).rgb-.59)*.66;
     }
     col+=glow*.0076;
     let blur=nachbarn(pix);
     col+=clamp((col-blur)*.29,-.026*vec3f(1),.027*vec3f(1));
   }
   let k=length((xy-.5)*vec2f(1.,.88));
   col*=C.ctl.x*(1.-.44*k*k);
   let a=max(vec3f(.0001),col);
   var res=clamp(a*(2.51*a+.03)/(a*(2.43*a+.59)+.14),vec3f(0.),vec3f(1.));
   res=mix(res,vec3f(dot(res,vec3f(.26,.64,.10))),.134);
   res=pow(res,vec3f(.466))*.99+vec3f(.004,.012,.014);
   let grain=(noise(o.pos.xy+C.ctl.y)-.5)*.011;
   bild=res+grain;
 }
 if(C.dir.w>0.){
   let id=textureLoad(kennung,pix,0).a;
   let gruppe=floor(.5*C.dir.w);
   let alpha=C.dir.w-2.*gruppe;
   if(abs(id)>=8. && (gruppe==0. || (id>0.)==(gruppe==1.))){
     let stufe=u32(abs(id))%8u;
     bild=mix(bild,stufen[stufe],alpha);
   }
 }
 return vec4f(bild,1.);
}
