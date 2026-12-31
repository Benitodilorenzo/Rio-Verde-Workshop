// Same field of motion for the last network stage and its telephoto.
// The resting atlas remains unchanged, moving the sample backwards.
fn rioHub(o:RasterView)->vec3f{
 if(all(o.bewegung==vec4f(0.)) && o.cs.w==0.){return vec3f(0);}
 let r=normalize(o.eye-o.q);
 let p=o.q+vec3f(0,model.bbox.z,0)+r*(abs(r.y)*.65*model.bbox.y);
 let s=feldhub(p,o.bewegung,o.cs.w);
 return feldhub(p-s,o.bewegung,o.cs.w);
}