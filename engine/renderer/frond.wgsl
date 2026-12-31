// Per template and time. The position of a point in the forest is
// p + ux * dx + uz * dz. Only the respective specimen delivers the two
// Coefficients from its orientation and the local wind front.
@group(0) @binding(18) var<storage,read_write> wAus:array<vec4f>;
@group(1) @binding(12) var<storage,read> wPose:array<vec4f>;

fn wedelAchse(p:vec3f,n:vec3f,id:u32,cs:vec2f,art:u32)->Biegung{
 // In the case of wind silence, an earlier recording can still be in the buffer.
 if(rig.cfg.x<=0.){return Biegung(vec3f(0),vec3f(0));}
 var b=hautpunkt(haut[id].x,p,n,cs);
 if((art==2u||art==3u)&&rig.luft.z>0.){
   var inst:Inst;inst.cs=vec4f(cs,0.,0.);
   let gewicht=unpack4x8unorm(punkte[id*15u+14u]).x*2.;
   let s=blattschlag(p,n,gewicht,inst);
   b.ort+=s.ort;b.norm+=s.norm;
 }
 return b;
}
@compute @workgroup_size(64)
fn wedelPunkte(@builtin(global_invocation_id) gid:vec3u){
 let kopf=knoten[knoten[1].w];let j=gid.x;
 if(j>=kopf.y){return;}
 let id=kopf.x+j;let k=15u*id;
 let p=bitcast<vec3f>(vec3u(punkte[k],punkte[k+1],punkte[k+2]));
 let n=unpack4x8snorm(punkte[k+3]).xyz;
 let art=punkte[k+3]>>24u;
 let a=wedelAchse(p,n,id,vec2f(1,0),art);
 // In the workshop there is exactly one alignment. The GPU places
 // the deformed point and the normal once per image finished.
 if(einzel){
    wAus[j*2u]=vec4f(p+a.ort,0.);
    wAus[j*2u+1u]=vec4f(normalize(n+a.norm+vec3f(.000001)),0.);
    return;
 }
 var b:Biegung;
 if(!einzel){b=wedelAchse(p,n,id,vec2f(0,-1),art);}
 // Each direction a shift and a normal change.
 wAus[j*3u]=vec4f(p,a.norm.x);
 wAus[j*3u+1u]=vec4f(a.ort,a.norm.y);
 wAus[j*3u+2u]=vec4f(b.ort,a.norm.z);
 if(!einzel){wAus[kopf.y*3u+kopf.z*6u+j]=vec4f(b.norm,0.);}
}
fn bereich(id:u32,gross:bool){
 let o=knoten[1].w;let h=knoten[o];let m=knoten[o+1u];
 if(id>=select(m.x,m.y,gross)){return;}
 let f=knoten[o+2u+h.z+h.w+id+select(0u,m.x,gross)];
 var p0=vec3f(1.e20);var a0=p0;var b0=p0;
 var p1=-p0;var a1=-p0;var b1=-p0;
 if(einzel){
    // Exact limits of the already deformed points instead of the sum
    // three independent areas of movement.
    let start=h.y*2u;
    for(var j=f.y;j<f.z;j++){
       let ix=knoten[m.z+(j>>2u)][j&3u]*2u;
       if(gross){
         p0=min(p0,wAus[start+ix].xyz);p1=max(p1,wAus[start+ix+1u].xyz);
       }else{
         let v=wAus[ix].xyz;p0=min(p0,v);p1=max(p1,v);
       }
    }
    let adr=start+f.x*2u;
    wAus[adr]=vec4f(p0-.00002,0.);wAus[adr+1u]=vec4f(p1+.00002,0.);
    return;
 }
 let grund=h.y*3u;
 for(var j=f.y;j<f.z;j++){
    let ix=knoten[m.z+(j>>2u)][j&3u];
    if(gross){
      let t=grund+ix*6u;
      p0=min(p0,wAus[t].xyz);p1=max(p1,wAus[t+1u].xyz);
      a0=min(a0,wAus[t+2u].xyz);a1=max(a1,wAus[t+3u].xyz);
      b0=min(b0,wAus[t+4u].xyz);b1=max(b1,wAus[t+5u].xyz);
    }else{
      let p=wAus[ix*3u].xyz;let a=wAus[ix*3u+1u].xyz;let b=wAus[ix*3u+2u].xyz;
      p0=min(p0,p);p1=max(p1,p);
      a0=min(a0,a);a1=max(a1,a);
      b0=min(b0,b);b1=max(b1,b);
    }
 }
 let t=grund+f.x*6u;
 wAus[t]=vec4f(p0-.00002,0.);wAus[t+1u]=vec4f(p1+.00002,0.);
 wAus[t+2u]=vec4f(a0,0.);wAus[t+3u]=vec4f(a1,0.);
 wAus[t+4u]=vec4f(b0,0.);wAus[t+5u]=vec4f(b1,0.);
}
@compute @workgroup_size(64)
fn wedelFein(@builtin(global_invocation_id) gid:vec3u){bereich(gid.x,false);}
@compute @workgroup_size(64)
fn wedelGrob(@builtin(global_invocation_id) gid:vec3u){bereich(gid.x,true);}

fn wOrt(ix:u32,u:vec2f)->vec3f{
 if(einzel){return wPose[ix*2u].xyz;}
 let i=ix*3u;
 return wPose[i].xyz+wPose[i+1u].xyz*u.x+wPose[i+2u].xyz*u.y;
}
fn wNorm(ix:u32,u:vec2f,base:u32,off:u32)->vec3f{
 if(einzel){return wPose[ix*2u+1u].xyz;}
 let i=ix*3u;
 var n=unpack4x8snorm(punkte[(ix+base)*15u+3u]).xyz;
 n+=u.x*vec3f(wPose[i].w,wPose[i+1u].w,wPose[i+2u].w);
 if(!einzel){n+=u.y*wPose[off+ix].xyz;}
 return normalize(n+vec3f(.000001));
}
fn wOrig(k:u32)->vec3f{return bitcast<vec3f>(vec3u(punkte[k],punkte[k+1u],punkte[k+2u]));}
fn wBild(o:RasterView,dx:vec3f,dy:vec3f)->FarPix{
 let start=o.q+vec3f(0,model.bbox.z,0);
 let d=o.q-o.eye.xyz;
 let inv=select(vec3f(-1),vec3f(1),d>=vec3f(0))/max(abs(d),vec3f(.0000001));
 let u=select(vec2f(o.cs.x,-o.cs.y)*o.eye.w,vec2f(1,0),einzel);
 let h=knoten[knoten[1].w];
 let base=h.y*select(3u,2u,einzel);let anfang=knoten[1].w+2u;
 var t=1.e7;var idx=vec4u(0);var bary=vec3f(0);var front=false;var farbe=vec4f(0.);
 var dxLocal=vec3f(0);var dyLocal=vec3f(0);var tx=vec2f(0);var ty=vec2f(0);
 var id=0u;
 while(id<h.z){
   let k=base+select(6u,2u,einzel)*id;
   let node=knoten[anfang+id];
   var low=wPose[k].xyz;var high=wPose[k+1u].xyz;
   if(!einzel){
     let a=wPose[k+2u].xyz*u.x;let b=wPose[k+3u].xyz*u.x;
     let c=wPose[k+4u].xyz*u.y;let e=wPose[k+5u].xyz*u.y;
     low=low+min(a,b)+min(c,e);high=high+max(a,b)+max(c,e);
   }
   let s=(low-start)*inv;let f=(high-start)*inv;
   let lo=min(s,f);let hi=max(s,f);
   if(max(lo.x,max(lo.y,lo.z))>min(t,min(hi.x,min(hi.y,hi.z)))){id=node.z;continue;}
   id++;
   if(node.w==0u){continue;}
   for(var j=node.x;j<node.y;j++){
     let ids=knoten[anfang+h.z+j].xyz;
     let v=wOrt(ids.x,u);let e1=wOrt(ids.y,u)-v;let e2=wOrt(ids.z,u)-v;
     let r=start-v;
     let I=cross(d,e2);let det=dot(e1,I);
     if(abs(det)<1.e-20){continue;}
     let U=dot(r,I)/det;
     if(U<0.||U>1.){continue;}
     let J=cross(e1,d);let V=dot(r,J)/det;
     if(V<0.||U+V>1.){continue;}
     let dist=dot(cross(e1,e2),r)/det;
     if(!(dist<t&&dist> -1.)){continue;}
     let adr=15u*(ids+vec3u(h.x));let art=punkte[adr.x+3u]>>24u;
     if(art==2u){
        let e0=blattUV(adr.x);let f1=blattUV(adr.y)-e0;let f2=blattUV(adr.z)-e0;
        let qx=vec2f(dot(I,dx),dot(J,dx))*((1.+dist)/det);
        let qy=vec2f(dot(I,dy),dot(J,dy))*((1.+dist)/det);
        let X=(f1*qx.x+f2*qx.y)*vec2f(1.,-1.);
        let Y=(f1*qy.x+f2*qy.y)*vec2f(1.,-1.);
        let mip=select(.70222,1.03526,C.stil.y>0.);
        let z=textureSampleGrad(leaf,sam,localUv(e0+f1*U+f2*V),X*mip,Y*mip);
        if(z.a<.36-.18*model.profil.y*smoothstep(.002,.014,max(length(X),length(Y)))){continue;}
        farbe=z;tx=X;ty=Y;
        let orig=wOrig(adr.x);
        let u1=wOrig(adr.y)-orig;let u2=wOrig(adr.z)-orig;
        dxLocal=u1*qx.x+u2*qx.y;dyLocal=u1*qy.x+u2*qy.y;
     }
     idx=vec4u(ids,art);t=dist;front=det>0.;bary=vec3f(1.-U-V,U,V);
   }
 }
 if(t>1.e6){discard;}
 let adr=(idx.xyz+vec3u(h.x))*15u;
 let a=adr.x;let b=adr.y;let c=adr.z;
 var p:Out;p.kind=idx.w;
 p.local=mat3x3f(wOrig(a),wOrig(b),wOrig(c))*bary;
 p.world=o.loc.xyz+rot(o.q+d*t,o.cs.xy)*o.loc.w;
 if(C.sun.w>0.&&p.world.y<0.){discard;}
 p.rgb=(mat3x3f(unpack4x8unorm(punkte[a+4]).rgb,unpack4x8unorm(punkte[b+4]).rgb,unpack4x8unorm(punkte[c+4]).rgb)*bary)*o.cs.z;
 let off=base+6u*h.z;
 p.n=mat3x3f(wNorm(idx.x,u,h.x,off),wNorm(idx.y,u,h.x,off),wNorm(idx.z,u,h.x,off))*bary;
 p.uv=mat3x2f(blattUV(a),blattUV(b),blattUV(c))*bary;
 p.moos=dot(vec3f(unpack4x8unorm(punkte[a+14]).b,unpack4x8unorm(punkte[b+14]).b,unpack4x8unorm(punkte[c+14]).b),bary)*2.-1.;
 p.info.w=1.;
 if(!einzel&&p.kind>=2u){p.n=rot(blattneigung(rot(p.n,o.cs.xy),o.eye.w),vec2f(o.cs.x,-o.cs.y));}
 let s=material(p,select(-.51,.05,C.stil.y>0.),true,farbe,dxLocal,dyLocal,tx,ty);
 let n=rot(s.n,o.cs.xy)*select(1.,-1.,!front&&s.plant>.1);
 let coord=C.vp*vec4f(p.world,1);
 return FarPix(vec4f(materiallicht(s.albedo,n,p.world,s.plant,s.ao,s.rough,s.blattdaten),(model.atlas.z+5.)*model.atlas.w),clamp(coord.z/coord.w,0.,1.));
}

