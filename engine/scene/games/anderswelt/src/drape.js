// Imprint the real contact vertices into a small movable patch of ground.
// 48 samples per metre, independent of the screen and the direction of sunlight.
// Heights are relative to the triangular surface. A higher frond makes a wider,
// softer mark. A stone and the tip of a leaf cast different microshadows.
import { hill } from './terrain.ts'
export const density=48
export const tile=12
export const edge=tile*density
export function impression(batch,x,z){
  const anchors=[]
  const {min,max,round}=Math
  for(const [key,g] of Object.entries(batch.a)){
    let freq,reach,weight,height
    switch(key){
      case 'fallen': freq=2;reach=1.94;weight=.79;height=.113;break
      case 'stone': freq=2;reach=2.98;weight=.88;height=.21;break
      case 'runner':case 'bark': freq=4;reach=2.71;weight=.81;height=.23;break
      case 'flat': freq=6;reach=3.12;weight=.64;height=.235;break
      case 'herb':case 'lamina': freq=6;reach=2.82;weight=.61;height=.332;break
      case 'leaf':case 'bush': freq=2;reach=3.65;weight=.52;height=.46;break
      default:continue
    }
    const p=g.p
    for(let i=0;i<p.length;i+=freq*3){
      const vx=p[i],vz=p[i+2],h=p[i+1]-hill(vx,vz)
      if(h<-.08||h>=height)continue
      const t=max(0,h/height)
      const w=round(255*weight*(1-t)*(1-t*.37)),s=min(15,round(reach*(1+3.1*t)))
      const u=round((vx-x)*density)+688,v=round((vz-z)*density)+688
      if(w>12&&u>=0&&u<2048&&v>=0&&v<2048)anchors.push((v<<11)+u,(w<<4)+s)
    }
  }
  return new Uint32Array(anchors)
}
