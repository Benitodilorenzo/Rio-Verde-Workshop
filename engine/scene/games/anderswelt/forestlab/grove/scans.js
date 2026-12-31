import * as T from 'three/webgpu'
import {horizons,bankField,tileStart} from './relief.js'
import {bankSheet} from '../forest/zones.js'
import {hill} from '../../src/terrain.ts'
import {litterBed} from '../../src/soil.ts'
import t0 from './scans/brown_mud_03_Diffuse.webp'
import t1 from './scans/brown_mud_03_nor_gl.webp'
import t2 from './scans/brown_mud_03_Displacement.webp'
import t3 from './scans/brown_mud_03_AO.webp'
import t4 from './scans/red_mud_stones_Diffuse.webp'
import t5 from './scans/red_mud_stones_nor_gl.webp'
import t6 from './scans/red_mud_stones_Displacement.webp'
import t7 from './scans/red_mud_stones_AO.webp'
import t8 from './scans/brown_mud_leaves_01_Diffuse.webp'
import t9 from './scans/brown_mud_leaves_01_nor_gl.webp'
import t10 from './scans/brown_mud_leaves_01_Displacement.webp'
import t11 from './scans/brown_mud_leaves_01_AO.webp'
import t12 from './scans/bark_willow_02_Diffuse.webp'
import t13 from './scans/bark_willow_02_nor_gl.webp'
import t14 from './scans/bark_willow_02_Displacement.webp'
import t15 from './scans/bark_willow_02_AO.webp'

// A single, repeatable array. The soil and bark programs already use
// their full WebGPU sampler budget. Layers 8 and 9 replace the old
// colour maps. Four half-size fields share a single extra slice.
export async function scanLayers(loader,dirt,moss,materials){
  const n=1024, stride=4*n*n
  const files=[t0,t1,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11,t12,t13,t14,t15]
  const pairs=files.length/2,buffer=new Uint8Array(stride*(pairs+4))
  const c=document.createElement('canvas')
  c.width=c.height=n
  const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true})
  ctx.translate(0,n);ctx.scale(1,-1)
  const read=(map)=>{
    ctx.drawImage(map.image,0,0,n,n)
    const p=ctx.getImageData(0,0,n,n).data
    map.dispose()
    return p
  }
  buffer.set(read(dirt),pairs*stride)
  buffer.set(read(moss),(pairs+1)*stride)
  for(let offset=0;offset<files.length;offset+=4){
    const [albedo,normal,height,ao]=await Promise.all(files.slice(offset,offset+4)
      .map(url=>loader.loadAsync(url).then(read)))
    if(offset===0)horizons(buffer,tileStart(0,0),height,.032)
    if(offset===4)horizons(buffer,tileStart(1,0),height,.038)
    if(offset===12)horizons(buffer,tileStart(0,1),height,.036)
    // rgba = albedo, displacement / tangent normal, sky access, length.
    // The Z channel follows the normal instead of an unfiltered constant,
    // so distant mip levels carry a useful estimate of subpixel slops.
    for(let i=0;i<stride;i+=4){
      albedo[i+3]=height[i]
      normal[i+3]=normal[i+2]
      normal[i+2]=ao[i]
    }
    buffer.set(albedo,offset/2*stride)
    buffer.set(normal,(offset/2+1)*stride)
  }
  c.width=c.height=1
  const map=new T.DataArrayTexture(buffer,n,n,pairs+4)
  // Geometry is conformed after materials are made, before the first
  // upload. Derive adhesion from this final surface, never the seed grid.
  Object.defineProperty(materials,'dressBanks',{value:()=>{bankField(buffer,hill,litterBed);bankSheet(buffer,stride*(pairs+3))}})
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.anisotropy=1
  map.name='Hain · Erdschichten und Borke'
  map.needsUpdate=true
  return map
}
