import {laubbild} from './foliage.mjs'
import {farnbild} from './fern-map.mjs'

export function druckeLaub(p,c,plan,bl,fremdblatt=null){
 p.save();p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,2*c,2*c);p.drawImage(fremdblatt??bl,0,0,2*c,2*c);const q=plan.blaetter;if(!fremdblatt&&(q.form!=='ei'||q.saat))laubbild(p,c,q.form,q.saat||11);if(!fremdblatt&&!plan.stamm.trieb&&['stamm','fuss'].includes(plan.bewuchs.nische))farnbild(p,c,plan.bewuchs.saat);p.restore()
}
export async function blattbilder(bild){
 const q=bild,n=q.height,k=document.createElement('canvas');k.width=k.height=n;const c=k.getContext('2d');c.drawImage(q,0,0,n,n,0,0,n,n);const blatt=new Uint8Array(await(await new Promise(j=>k.toBlob(j,'image/png'))).arrayBuffer())
 // Preview for other programs: same sheets in visible color, in their counting direction
 const v=document.createElement('canvas');v.width=1024;v.height=512;const e=v.getContext('2d');e.translate(0,512);e.scale(1,-1);e.drawImage(k,0,0,512,512);const im=e.getImageData(0,0,1024,512);for(let i=0;i<im.data.length;i+=4){const g=Math.min(255,110+im.data[i]*1.1);im.data[i]=im.data[i+1]=im.data[i+2]=g}e.putImageData(im,0,0);const vor=new Uint8Array(await(await new Promise(j=>v.toBlob(j,'image/png'))).arrayBuffer())

 return {blatt,vor}
}

