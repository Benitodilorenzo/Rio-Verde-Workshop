import {DataTexture} from 'three/webgpu'

// Integrate opposing slopes from both sides of a bark scale. A convex
// shoulder has negative X on the left and positive X on the right. Image
// rows increase downwards, so the positive V neighbour is in the row above.
// The inner band also carries the dark, narrow cracks in the colour print.
export function barkHeights(normal,colour,w,h){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=4*(x+y*w)
    let ridge=0,pore=0
    for(let d=1;d<=16;d*=2){
      const west=4*((x-d+w)%w+y*w),east=4*((x+d)%w+y*w)
      const north=4*(x+((y-d+h)%h)*w),south=4*(x+((y+d)%h)*w)
      const slopes=normal[east]-normal[west]+normal[north+1]-normal[south+1]
      const contrast=colour[i+1]-(colour[east+1]+colour[west+1]+colour[north+1]+colour[south+1])*.25
      ridge+=slopes*(d<4?.076:.276)
      pore+=contrast*.578+slopes*(d<4?.289:.052)
    }
    normal[i+2]=Math.min(255,Math.max(0,128+ridge))
    normal[i+3]=Math.min(255,Math.max(0,128+pore))
  }
}

// RG stay unchanged for the existing tangent normals on branches and logs.
// Filter the two signed fields with the same mip chain as their slopes.
export function corkPlate(source,colour){
  const c=document.createElement('canvas')
  const w=c.width=source.image.width,h=c.height=source.image.height
  const context=c.getContext('2d',{alpha:false,willReadFrequently:true})
  const read=image=>{
    context.drawImage(image,0,0,w,h)
    return context.getImageData(0,0,w,h).data
  }
  const pixels=read(source.image)
  barkHeights(pixels,read(colour.image),w,h)
  c.width=c.height=1
  const packed=new DataTexture(new Uint8Array(pixels.buffer),w,h)
  for(const key of ['wrapS','wrapT','flipY','magFilter','minFilter','anisotropy','generateMipmaps']){
    packed[key]=source[key]
  }
  packed.name='Borke · Schuppen und Poren'
  packed.needsUpdate=true
  source.dispose()
  return packed
}
