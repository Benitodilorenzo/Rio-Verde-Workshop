// Phases and attenuation repeat themselves after exactly one world tile.
// This allows the camera to move its origin safely in flight.
fn windband(p:vec3f)->f32{
 let sturm=step(1.5,rig.cfg.w);
 let t=C.eye.w;
 let u=kanon(p.xz)*(TAU/768.);
 let ort=u.x+.06545*sin(5.*u.y)+.02945*sin(12.*u.y+2.*u.x);
 let a=ort-mix(9.,24.,sturm)*t*(TAU/768.);
 let welle=.5+.5*cos(5.*a+u.y+1.23*sin(2.*a+6.*u.y));
 let puls=.5+.5*sin(11.*a+4.*u.y+sin(13.*u.x));
 let band=smoothstep(.22,.96,welle)*(.72+.28*puls);
 return mix(.52-.23*sturm,1.04,band);
}
fn boeenfront(p:vec3f,h:f32)->f32{
 if(rig.cfg.w<=0.){return 0.;}
 let u=kanon(p.xz)/768.+vec2f(.5);
 let dach=clamp((92.*textureSampleLevel(kronendach,sam,u,6.).a-p.y)/15.,0.,1.);
 let frei=smoothstep(1.2,15.,h);
 return windband(p)*(1.-dach*(.79-.71*frei));
}