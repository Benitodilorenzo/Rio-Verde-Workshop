// The long-distance image remains a rectangle of two triangles.
// Wedel in the picture still to be dissolved, we determine the first area
// on the current beam and test the real leaf transparency.
@group(1) @binding(8) var<storage,read> knoten:array<vec4u>;
@group(1) @binding(9) var<storage,read> punkte:array<u32>;
fn blattUV(i:u32)->vec2f{return bitcast<vec2f>(vec2u(punkte[i+5],punkte[i+6]));}
fn konturbild(o:RasterView,dx:vec3f,dy:vec3f,hub:vec3f)->FarPix{
 let start=o.q+vec3f(0,model.bbox.z,0);
 let d=o.q-o.eye.xyz;
 let inv=select(vec3f(-1),vec3f(1),d>=vec3f(0))/max(abs(d),vec3f(.0000001));
 var t=1.e7;
 var idx=vec4u(0);
 var bary=vec3f(0);
 var front=false;
 var farbe=vec4f(0.);
 var dxLocal=vec3f(0);var dyLocal=vec3f(0);
 var tx=vec2f(0);var ty=vec2f(0);
 var i=0u;
 let end=knoten[1].w;
 while(i<end){
   let a=knoten[i];let b=knoten[i+1u];
   let s=(bitcast<vec3f>(a.xyz)-start)*inv;
   let e=(bitcast<vec3f>(b.xyz)-start)*inv;
   let lo=min(s,e);let hi=max(s,e);
   let begin=max(lo.x,max(lo.y,lo.z));
   i+=2u;
   if(begin>min(t,min(hi.x,min(hi.y,hi.z)))){i=b.w;continue;}
   if(a.w==0u){continue;}
   while(i<b.w){
     let v0=knoten[i];let v1=knoten[i+1];let v2=knoten[i+2];i+=3u;
     let r=start-bitcast<vec3f>(v0.xyz);let e1=bitcast<vec3f>(v1.xyz);let e2=bitcast<vec3f>(v2.xyz);
     let I=cross(d,e2);let det=dot(e1,I);
     if(abs(det)<1.e-20){continue;}
     let U=dot(r,I)/det;
     if(U<0.||U>1.){continue;}
     let J=cross(e1,d);let V=dot(r,J)/det;
     if(V<0.||U+V>1.){continue;}
     let N=cross(e1,e2);
     let h=dot(N,r)/det;
     if(!(h<t&&h> -1.)){continue;}
     let p=vec4u(v0.w,v1.w,v2.w,punkte[v0.w+3]>>24u);
     if(p.w==2u){
        let e=blattUV(p.x);let f=blattUV(p.y)-e;let g=blattUV(p.z)-e;
        let qx=vec2f(dot(I,dx),dot(J,dx))*((1.+h)/det);
        let qy=vec2f(dot(I,dy),dot(J,dy))*((1.+h)/det);
        let X=(f*qx.x+g*qx.y)*vec2f(1.,-1.);
        let Y=(f*qy.x+g*qy.y)*vec2f(1.,-1.);
        let z=textureSampleGrad(leaf,sam,localUv(e+f*U+g*V),X*.70222,Y*.70222);
        if(z.a<.36-.18*model.profil.y*smoothstep(.002,.014,max(length(X),length(Y)))){continue;}
        farbe=z;tx=X;ty=Y;
        dxLocal=e1*qx.x+e2*qx.y;dyLocal=e1*qy.x+e2*qy.y;
     }
     idx=p;t=h;front=det>0.;bary=vec3f(1.-U-V,U,V);
   }
 }
 if(t>1.e6){discard;}
 let a=idx.x;let b=idx.y;let c=idx.z;
 var p:Out;
 p.kind=idx.w;
 p.local=start+d*t;
 p.world=o.loc.xyz+rot(o.q+d*t+hub,o.cs.xy)*o.loc.w;
 if(C.sun.w>0.&&p.world.y<0.){discard;}
 p.rgb=(mat3x3f(unpack4x8unorm(punkte[a+4]).rgb,unpack4x8unorm(punkte[b+4]).rgb,unpack4x8unorm(punkte[c+4]).rgb)*bary)*o.cs.z;
 p.n=mat3x3f(unpack4x8snorm(punkte[a+3]).xyz,unpack4x8snorm(punkte[b+3]).xyz,unpack4x8snorm(punkte[c+3]).xyz)*bary;
 p.uv=mat3x2f(blattUV(a),blattUV(b),blattUV(c))*bary;
 p.moos=dot(vec3f(unpack4x8unorm(punkte[a+14]).b,unpack4x8unorm(punkte[b+14]).b,unpack4x8unorm(punkte[c+14]).b),bary)*2.-1.;
 p.info.w=1.;
 let s=material(p,-.51,true,farbe,dxLocal,dyLocal,tx,ty);
 let n=blattneigung(rot(feldnormal(s.n,p.local,o.bewegung,o.cs.w),o.cs.xy),o.eye.w*s.plant)*select(1.,-1.,!front&&s.plant>.1);
 let coord=C.vp*vec4f(p.world,1);
 return FarPix(vec4f(radiance(s.albedo,n,p.world,s.plant,s.ao,s.rough),(model.atlas.z+5.)*model.atlas.w),clamp(coord.z/coord.w,0.,1.));
}

