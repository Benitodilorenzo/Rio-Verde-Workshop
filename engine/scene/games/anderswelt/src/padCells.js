// The basin loses amplitude towards the open channel. Keep one small
// lookup over the occupied rectangle, with room for lateral displacement
// and the one-metre cells beyond each moving rim.
export function padCells(sites,swellAt){
  const xs=sites.map(p=>p.x),zs=sites.map(p=>p.z)
  const x=Math.floor(Math.min(...xs))-5,z=Math.floor(Math.min(...zs))-5
  const w=Math.ceil(Math.max(...xs))-x+5,h=Math.ceil(Math.max(...zs))-z+5
  const data=new Float32Array(w*h*4)
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
    data[k++]=swellAt(x+i,z+j)
    data[k++]=swellAt(x+i+1,z+j)
    data[k++]=swellAt(x+i,z+j+1)
    data[k++]=swellAt(x+i+1,z+j+1)
  }
  return {x,z,w,h,data}
}
