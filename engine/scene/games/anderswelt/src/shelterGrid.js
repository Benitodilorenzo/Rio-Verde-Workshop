import {ground,sample} from './terrain.ts'
export const scale=8
// Upper envelope of the actual rosettes, ferns, young palms and aroids.
// Positions are read once before the mechanical solver first bends them.
export function ceilingGrid(leaf,stem){
  const high=new Map()
  for(const attr of [leaf,stem]){
    if(!attr)continue
    const a=attr
    for(let i=0;i<a.length;i+=6){
      const x=Math.round(a[i]*scale),z=Math.round(a[i+2]*scale)
      if(x<0||x>=4096||z<0||z>=4096)continue
      const k=x+z*4096
      const h=Math.round((a[i+1]-sample(ground,x/scale,z/scale))*44)
      if(h>6&&h>(high.get(k)||0))high.set(k,Math.min(255,h))
    }
  }
  const spans=new Uint32Array(high.size)
  let n=0
  for(const [k,h]of high)spans[n++]=k|(h<<24)
  return spans
}