// The ground shadow texture is R8. For each distinct radius/strength,
// store only nonzero byte contributions. The order of anchors matters:
// the test at the centre sees everything written by earlier anchors.
export function groundShadows(width,edge){
 const cache=[]
 function kernel(code){
  const radius=code&15,weight=code>>>4,points=[]
  for(let i=1-radius;i<radius;i++)for(let j=1-radius;j<radius;j++){
   const d=(i*i+j*j)/(radius*radius)
   if(d<1){
    const value=Math.trunc(weight*(1-d)**2)
    if(value)points.push((i*width+j)*256+value)
   }
  }
  return cache[code]=Int32Array.from(points)
 }
 return function raster(map,active,x0,z0){
  map.fill(0)
  for(const g of active.values()){
   const tiles=g.userData.imprint
   if(!tiles)continue
   const u=g.userData.i*edge-x0-688,v=g.userData.j*edge-z0-688
   for(let k=0;k<tiles.length;k+=2){
    const x=u+(tiles[k]&2047),z=v+(tiles[k]>>>11)
    if(x<16||z<16||x>=width-16||z>=width-16)continue
    const o=z*width+x,code=tiles[k+1]
    if(map[o]>(code>>>4)+16)continue
    const brush=cache[code]??kernel(code)
    for(let j=0;j<brush.length;j++){
     const point=brush[j],i=o+(point>>8)
     map[i]=Math.max(map[i],point&255)
    }
   }
  }
 }
}
