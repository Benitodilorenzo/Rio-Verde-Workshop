import {laubbild} from './foliage.mjs'
import {farnbild} from './fern-map.mjs'

export function druckeLaub(p,c,plan,bl,fremdblatt=null){
 p.save();p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,2*c,2*c);p.drawImage(fremdblatt??bl,0,0,2*c,2*c);const q=plan.blaetter;if(!fremdblatt&&(q.form!=='ei'||q.saat))laubbild(p,c,q.form,q.saat||11);if(!fremdblatt&&!plan.stamm.trieb&&['stamm','fuss'].includes(plan.bewuchs.nische))farnbild(p,c,plan.bewuchs.saat);p.restore()
}
async function encode(canvas){
 const blob=canvas.convertToBlob?await canvas.convertToBlob({type:'image/png'}):await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!blob)throw Error('Could not encode the leaf atlas')
 return new Uint8Array(await blob.arrayBuffer())
}
function sheet(width,height){
 if(typeof document==='undefined')return new OffscreenCanvas(width,height)
 return Object.assign(document.createElement('canvas'),{width,height})
}
function square(image){
 const n=image.height
 const canvas=sheet(n,n)
 canvas.getContext('2d').drawImage(image,0,0,n,n,0,0,n,n)
 return canvas
}
export const atlasPng=image=>encode(square(image))
export async function blattbilder(bild,{halfWidth=bild.width!==bild.height}={}){
 const k=square(bild)
 // Old cluster UVs address the left half of a wide texture. An expanded
 // botanical atlas addresses the whole square, including its right edge.
 const side=halfWidth?512:1024
 const v=sheet(1024,side),e=v.getContext('2d')
 e.translate(0,side)
 e.scale(1,-1)
 e.drawImage(k,0,0,side,side)
 const im=e.getImageData(0,0,v.width,v.height)
 for(let i=0;i<im.data.length;i+=4){
  const g=Math.min(255,110+im.data[i]*1.1)
  im.data[i]=im.data[i+1]=im.data[i+2]=g
 }
 e.putImageData(im,0,0)
 const [blatt,vor]=await Promise.all([encode(k),encode(v)])
 return {blatt,vor}
}

