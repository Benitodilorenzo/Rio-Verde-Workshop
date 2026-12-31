// cfg = operating mode, joint number, time, distance cover of the individual model.
struct Gelenke { cfg:vec4f, luft:vec4f, takt:vec4f, masse:vec4f, feld:array<vec4f,10>, daten:array<vec4f> }
// The generator provides its own weight for leaf base and blade tip.
// The phase depends on the location in a state of rest, never on camera or triangle number.
fn blattschlag(p:vec3f,n:vec3f,f:f32,i:Inst)->Biegung{
 let t=rig.takt;
 let a=rig.luft;
 let cs=i.cs.xy;
 let wind=vec3f(dot(a.xy,cs),0.,a.y*cs.x-a.x*cs.y);
 let quer=vec3f(-wind.z,0.,wind.x);
 let ort=p+i.loc.xyz;
 let lag=dot(ort,vec3f(.51,.43,.27));
 let w=t.x;
 let druck=clamp(.65+a.w*(.39*sin(2.*w-.21*lag)+.18*cos(3.*w+.31*lag)),.13,1.3);
 let phase=dot(ort,vec3f(2.83,1.76,-1.47));
 let flug=sin(t.y*w+phase)+.47*sin(t.z*w+1.73*phase);
 let k=f*a.z*druck;
 let flanke=cos(t.y*w+phase*.91);
 let hub=(vec3f(0.,1.,0.)*.061*flug+(.054+.037*flanke)*wind+.054*sin(5.*w+lag)*quer);
 let r=hub*k*mix(1.,.76,t.w);
 let kippen=clamp(.24*k*flug,-.43,.43);
 let delta=cross(quer,n)*kippen+cross(wind,n)*(.132*flanke*k);
 return Biegung(r,delta);
}
@group(1) @binding(10) var<storage,read> rig:Gelenke;
@group(1) @binding(11) var<storage,read> haut:array<vec2u>;
struct Biegung { ort:vec3f, norm:vec3f }
fn dreheDelta(q:vec4f,p:vec3f)->vec3f{
 let t=2.*cross(q.xyz,p);
 return q.w*t+cross(q.xyz,t);
}
fn gelenk(id:u32,p:vec3f,n:vec3f,cs:vec2f)->Biegung{
 let anz=u32(rig.cfg.y);
 let wald=rig.cfg.x>1.5;
 let ort=rig.daten[select(2u,4u,wald)*anz+id].xyz;
 let r=p-ort;
 let q=rig.daten[2u*id];
 let v=rig.daten[2u*id+1u].xyz-ort;
 let a=dreheDelta(q,r)+v;
 let b=dreheDelta(q,n);
 if(!wald){return Biegung(a,b);}
 // The two recorded axes form a common world direction,
 // independent of the rotation angle of each instance.
 let j=2u*(anz+id);
 let k=rig.daten[j];
 let z=dreheDelta(k,r)+rig.daten[j+1u].xyz-ort;
 return Biegung(cs.x*a-cs.y*z,cs.x*b-cs.y*dreheDelta(k,n));
}
fn hautpunkt(code:u32,p:vec3f,n:vec3f,cs:vec2f)->Biegung{
 if(code==0u){return Biegung(vec3f(0),vec3f(0));}
 let f=f32(code>>24u)/255.;
 let a=gelenk(code&4095u,p,n,cs);
 let b=gelenk((code>>12u)&4095u,p,n,cs);
 return Biegung(mix(a.ort,b.ort,f),mix(a.norm,b.norm,f));
}
fn kanteWind(id:u32,n:vec3f,cs:vec2f)->Biegung{
 let k=15u*id;
 let p=bitcast<vec3f>(vec3u(punkte[k],punkte[k+1],punkte[k+2]));
 return hautpunkt(haut[id].x,p,n,cs);
}
fn biegen(idx:u32,v:V,i:Inst,n:vec3f)->Biegung{
 let a=haut[idx];
 let k=i.blend.x;
 let u=hautpunkt(a.x,v.p,n,i.cs.xy);
 if(k<=0.){return u;}
 var b:Biegung;
 if((a.y&4095u)==4095u){
   let e=haut[a.y>>12u];let f=f32(e.x>>20u)/4095.;
   let s=kanteWind(e.x&1048575u,n,i.cs.xy);let t=kanteWind(e.y,n,i.cs.xy);
   b=Biegung(mix(s.ort,t.ort,f),mix(s.norm,t.norm,f));
 }else{b=hautpunkt(a.y,v.p+v.delta,n,i.cs.xy);}
 return Biegung(mix(u.ort,b.ort,k),mix(u.norm,b.norm,k));
}

