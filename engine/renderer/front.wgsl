// Gusts run across the world, regardless of camera, type, instance rotation
// and detail level. From the same time follow reflection and shadows.
@group(0) @binding(7) var deckung:texture_2d<f32>;
fn windband(p:vec3f)->f32{
 let sturm=step(1.5,C.stil.w);
 let t=C.eye.w;
 let ort=p.x+.13*p.z+8.*sin(.042*p.z)+3.6*sin(.096*p.z+.013*p.x);
 let a=ort-mix(9.,24.,sturm)*t;
 let welle=.5+.5*cos(.040*a+1.23*sin(.012*a+.047*p.z));
 let puls=.5+.5*sin(.093*a+.034*p.z+sin(.106*p.x));
 let band=smoothstep(.22,.96,welle)*(.72+.28*puls);
 return mix(.52-.23*sturm,1.04,band);
}
fn boeenfront(p:vec3f,h:f32)->f32{
 if(einzel){return 1.;}
 if(C.stil.w<=0.){return 0.;}
 let u=clamp(p.xz/1536.+vec2f(.5),vec2f(.003),vec2f(.997));
 let dach=textureSampleLevel(deckung,sam,u,0.).r;
 let frei=smoothstep(1.2,15.,h);
 return windband(p)*(1.-dach*(.79-.71*frei));
}
// The inclination of the small leaf surfaces still affects the lighting,
// if a single sheet in the telephoto is already too small to dissolve.
fn blattneigung(n:vec3f,druck:f32)->vec3f{
 let winkel=druck*select(.135,.49,C.stil.w>1.5);
 return normalize(n+vec3f(n.y,-n.x+.12*n.z,-.12*n.y)*winkel+vec3f(.000001));
}
struct Zug { delta:vec4f,seite:f32 }
fn sektor(k:u32,cs:vec2f)->vec3f{
 let u=rig.feld[k].xyz;
 if(einzel){return u;}
 return cs.x*u-cs.y*rig.feld[5u+k].xyz;
}
fn windzug(i:Inst,staerke:f32)->Zug{
 let h=model.bbox.y*1.9;
 let cs=i.cs.xy;
 if(rig.cfg.x>0.){
   let stamm=sektor(0u,cs);
   let a=sektor(1u,cs);let b=sektor(2u,cs);
   let c=sektor(3u,cs);let d=sektor(4u,cs);
   let pal=rig.masse.w;
   let krone=mix(stamm,(a+b+c+d)*.25,.94-.49*pal);
   let quer=vec2f(b.x+d.x-a.x-c.x,c.z+d.z-a.z-b.z)*.26;
   let r=max(.001,model.bbox.x);
   let limit=min(.28*h,r*.83);
   let hub=krone*min(1.,limit/max(.00001,length(krone)));
   let u=clamp(quer,vec2f(-.19*r),vec2f(.19*r));
   return Zug(vec4f(hub,u.x)*staerke,u.y*staerke);
 }
 if(!einzel&&C.stil.w>0.&&rig.cfg.y==0.){
   let ort=i.loc.xyz;
   let t=C.eye.w;
   let g=.62+.24*sin(4.3*t-.47*ort.x+.29*ort.z)+.12*sin(7.5*t+.33*ort.z);
   let a=min(.53,h*mix(.108,.32,step(1.5,C.stil.w)))*g*staerke;
   let q=rot(vec3f(a,-.21*a,.12*a),vec2f(cs.x,-cs.y));
   return Zug(vec4f(q,0.),0.);
 }
 return Zug(vec4f(0.),0.);
}
// The two components of the linear gradient come from four
// Crown sectors. The base foot remains fixed in all camera views.
fn feldhub(p:vec3f,w:vec4f,seite:f32)->vec3f{
 let f=clamp(p.y/(model.bbox.y*1.90),0.,1.16);
 let hebel=f*f*(1.60-.60*f);
 let uv=clamp(p.xz/model.bbox.x,vec2f(-1),vec2f(1));
 return (w.xyz+vec3f(w.w*uv.x,0.,seite*uv.y))*hebel;
}
fn feldnormal(n:vec3f,p:vec3f,w:vec4f,seite:f32)->vec3f{
 let h=model.bbox.y*1.9;
 let f=clamp(p.y/h,0.,1.);
 let xz=n.xz*(1.-vec2f(w.w,seite)*(f*f/model.bbox.x));
 let ny=n.y-dot(w.xyz,n)*(f*(3.2-1.8*f)/h);
 return normalize(vec3f(xz.x,ny,xz.y)+vec3f(.000001));
}

