// Bent skylight in a small part of the existing irradiance texture.
// A point on a vertical trunk can see a different lobe from the ground
// beneath it. Keep the first horizontal moment: opposing gaps cancel.
export const side=32, startX=72, startZ=157 // 144..208, 314..378 metres
// Round the mirrored 30° and 60° taps identically, including +/-0.5.
const step=t=>Math.sign(t)*Math.floor(Math.abs(t)+.5000001)
const lobes=Array.from({length:12},(_,i)=>{
  const ux=Math.cos(i*Math.PI/6),uz=Math.sin(i*Math.PI/6)
  return {ux,uz,x:[0,1,2,3,4].map(j=>step(j*ux)),z:[0,1,2,3,4].map(j=>step(j*uz))}
})
export function opening(occupancy,light,n,depth,x,z,y){
  const slab=n*n
  let dx=0,dz=0,sum=0,scatter=0
  for(let i=0;i<12;i++){
    const lobe=lobes[i],{ux,uz}=lobe
    let free=1
    // Nested cones reach to the neighbouring crown. The diffuse field at
    // the end already includes all the layers above that point.
    for(let j=1;j<=4;j++){
      const u=x+lobe.x[j],v=z+lobe.z[j]
      const k=Math.min(depth-1,y+j)
      const p=u+v*n+k*slab
      free*=1-occupancy[p]*.83
      const w=free*light[p]*(j===1?.26:j===2?.32:j===3?.24:.18)
      dx+=ux*w;dz+=uz*w;sum+=w
    }
    scatter+=free
  }
  const f=1.69/(sum+.69),length=Math.max(1,Math.hypot(dx,dz)*f)
  return [dx*f/length,dz*f/length,sum/12,scatter/12]
}
export function sideField(data,n,depth,occupancy,sky){
  const stride=n+side
  // Only 32 x 32 useful cells per layer. Filtering keeps metre boundaries
  // smooth and reuses the same WebGPU sampler as diffuse irradiance.
  for(let y=0;y<depth;y++)for(let v=0;v<side;v++)for(let u=0;u<side;u++){
    const [x,z,light,open]=opening(occupancy,sky,n,depth,u+startX,v+startZ,y)
    const p=((y*n+v)*stride+n+u)*4
    data[p]=Math.round(127+127*x)
    data[p+1]=Math.round(127+127*z)
    data[p+2]=Math.round(255*light)
    data[p+3]=Math.round(255*open)
  }
}
