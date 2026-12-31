import {DataTexture} from 'three/webgpu'
import {float,mix,normalize,vec3,smoothstep as s} from 'three/tsl'

// Estimate the opening above a texel from the opposing surface slopes.
// GL normal maps point up in V, while the canvas rows run down. Use the
// same periodic boundary as the sampler, including across both corners.
export function cavities(rgb,normal,w,h){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=4*(x+y*w)
    let relief=0
    for(let d=3;d<=27;d*=3){
      const west=4*((x-d+w)%w+y*w),east=4*((x+d)%w+y*w)
      const north=4*(x+((y-d+h)%h)*w),south=4*(x+((y+d)%h)*w)
      const contrast=rgb[i+1]-(rgb[west+1]+rgb[east+1]+rgb[north+1]+rgb[south+1])*.25
      relief+=normal?(normal[east]-normal[west]+normal[north+1]-normal[south+1])*.47+contrast*.48:contrast*1.36
    }
    rgb[i+3]=Math.min(255,Math.max(0,128+relief))
  }
}

// Retain the three original colour channels. The alpha channel of each
// existing colour sample now also carries its filtered micro-occlusion.
export function loamPlate(colour,normal){
  const canvas=document.createElement('canvas')
  const w=canvas.width=colour.image.width,h=canvas.height=colour.image.height
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const read=t=>{
    ctx.drawImage(t.image,0,0,w,h)
    return ctx.getImageData(0,0,w,h).data
  }
  const pixels=read(colour)
  cavities(pixels,normal&&read(normal),w,h)
  canvas.width=canvas.height=1
  const packed=new DataTexture(new Uint8Array(pixels.buffer),w,h)
  for(const key of ['wrapS','wrapT','flipY','magFilter','minFilter','anisotropy','generateMipmaps']){
    packed[key]=colour[key]
  }
  packed.name='Humus · '+colour.name
  packed.needsUpdate=true
  colour.dispose()
  return packed
}

export function loamSurface({d,N,stone,leaf,road,leaves,mud,gravelAmt,pathAmt,leafAmt,sand,sediment,springDepth}){
  const near=s(1.7,8.35,d).oneMinus().mul(sediment).mul(springDepth.oneMinus()).mul(sand.oneMinus())
  const grain=mix(leaf,stone,pathAmt).mul(s(10,38,d).oneMinus())
  const close=near.mul(.51).add(near.mul(pathAmt).mul(.264)).add(1)
  const normal=normalize(N.add(vec3(grain.x,0,grain.y).mul(close.mul(2.8))))
  const cavity=mix(mix(mud.a,leaves.a,leafAmt),mix(mud.a,road.a,gravelAmt),pathAmt)
  const depth=cavity.sub(.5).mul(near)
  // Narrow cuts see less sky. Moisture sets there first, so the high
  // ridges and the wet seams also differ under the moving specular lobe.
  const cover=float(1).add(depth.mul(1.07)).clamp(.48,1.14)
  return {normal,cover,near,finish:depth.mul(.215).add(grain.y.mul(.28))}
}
