import {BufferGeometry,BufferAttribute} from 'three/webgpu'

// A texel in the standard grove window is 8.17 cm wide. Cull tiny triangles
// by true area, independent of the current sun angle, so a moving sun can't
// switch a whole frond on. Keep the low blade indices and exact wind inputs.
export function leafShadowIndex(g,minArea=.012){
 const pos=g.attributes.position.array
 const raw=g.index.array
 const [start,count]=g.userData.levels?.[2]||[g.drawRange.start,Math.min(raw.length-g.drawRange.start,g.drawRange.count)]
 const limit=4*minArea*minArea
 const result=new raw.constructor(count)
 let n=0
 for(let j=start;j<start+count;j+=3){
  const a=3*raw[j],b=3*raw[j+1],c=3*raw[j+2]
  const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2]
  const u=pos[c]-pos[a],v=pos[c+1]-pos[a+1],h=pos[c+2]-pos[a+2]
  const dx=y*h-z*v,dy=z*u-x*h,dz=x*v-y*u
  if(dx*dx+dy*dy+dz*dz<limit)continue
  result[n++]=raw[j];result[n++]=raw[j+1];result[n++]=raw[j+2]
 }
 return result.slice(0,n)
}

export function distantLeaves(){
 const memory=new WeakMap()
 return source=>{
  if(source.userData.strips||!source.index)return null
  if(memory.has(source))return memory.get(source)
  if(!source.boundingBox)source.computeBoundingBox()
  if(source.boundingBox.max.y<5)return null
  const indices=leafShadowIndex(source)
  if(!indices.length){memory.set(source,null);return null}
  const leaves=new BufferGeometry()
  // The draw starts at zero on a dedicated index. Never write into a
  // shared drawRange used by the main scene or the water reflection.
  for(const [key,attr] of Object.entries(source.attributes))leaves.setAttribute(key,attr)
  leaves.setIndex(new BufferAttribute(indices,1))
  leaves.boundingSphere=source.boundingSphere
  leaves.boundingBox=source.boundingBox
  const retire=()=>{
   source.removeEventListener('dispose',retire)
   memory.delete(source)
   leaves.dispose()
  }
  source.addEventListener('dispose',retire)
  memory.set(source,leaves)
  return leaves
 }
}