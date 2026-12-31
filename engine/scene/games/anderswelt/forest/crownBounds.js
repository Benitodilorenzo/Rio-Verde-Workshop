// Initial survey only. The first mesh in a district can start at zero;
// subsequent trees must never inherit any part of their neighbours.
export function crownBounds(p,first){
 if(!p||first>=p.length)return null
 let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
 for(let i=first;i<p.length;i+=3){
  x=Math.min(x,p[i]);X=Math.max(X,p[i])
  y=Math.min(y,p[i+1]);Y=Math.max(Y,p[i+1])
  z=Math.min(z,p[i+2]);Z=Math.max(Z,p[i+2])
 }
 return {x,y,z,X,Y,Z}
}
// Geometry metadata, kept off the immutable input sent to cell workers.
export const crowns=new WeakMap()

// The two folded cards used to span up to four independent random radii.
// Project the measured crown as an ellipse. Allow for the empty top of
// the atlas and keep the fold within the measured cross-section.
export function fitCrown(tree,b,angle){
 const rx=(b.X-b.x)*.5,rz=(b.Z-b.z)*.5
 const width=Math.hypot(rx*Math.cos(angle),rz*Math.sin(angle))
 const height=b.Y-tree.y
 if(width<=0||height<=0)return null
 return {width,height:height*1.025,fold:.5,
  dx:(b.x+b.X)*.5-tree.x,dz:(b.z+b.Z)*.5-tree.z}
}
