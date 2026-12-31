import * as T from 'three/webgpu'
import { dice, clamp } from './terrain.ts'

// Synthetic bryophyte relief at roughly a millimetre per texel. Each tiny
// rosette forms a star of keeled blades over a darker cushion. Derive a
// normal and cavity together. The texture tiles, even across a blade tip.
export function featherMoss(){
  const n=512, count=n*n
  const pixels=new Uint8Array(count*4), heights=new Float32Array(count)
  const r=dice(74631), {cos,sin,abs,min,max,floor,sqrt}=Math
  const ix=(x,y)=>(x&511)+((y&511)<<9)
  for(let i=0;i<count;i++) heights[i]=r()*.24
  for(let i=0;i<6500;i++) {
    const x=r()*n, y=r()*n, size=1+r()**1.5*5.7
    const base=.096+r()*.4, tilt=r()*6.28, length=5+r()*4
    for(let j=0;j<length;j++){
      const a=tilt+j*2.39+r()*.38
      const L=size*(1.15-.56*j/length)*(.74+.56*r())
      const w=.43+r()*.74,dx=cos(a),dy=sin(a)
      const upper=base+.05*j+.16*r()
      for(let k=0;k<L;k+=.57) {
        const u=k/L
        const reach=w*sqrt(max(.01,1-3.54*(u-.5)**2))
        const rise=upper+u*.36
        const arc=(u*u-.5*u)*size*.28
        const px=x+k*dx+arc*dy,py=y+k*dy-arc*dx
        for(let l=-1;l<=1;l++)for(let m=-1;m<=1;m++){
          const tx=floor(px+.5)+m,ty=floor(py+.5)+l
          const d2=(tx-px)**2+(ty-py)**2,frac=1-d2/(reach*reach)
          if(frac<=0)continue
          const id=ix(tx,ty)
          heights[id]=max(heights[id],rise*(.47+.53*frac))
        }
      }
    }
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=ix(x,y),h=heights[i]
    const dx=heights[ix(x+1,y)]-heights[ix(x-1,y)],dy=heights[ix(x,y+1)]-heights[ix(x,y-1)]
    const len=1/sqrt(dx*dx+dy*dy+.462)
    pixels[i*4]=127-124*dx*len
    pixels[i*4+1]=127-124*dy*len
    pixels[i*4+2]=255*clamp(h*.791)
    pixels[i*4+3]=255*clamp(h*.912-(abs(dx)+abs(dy))*.12+r()*.072)
  }
  const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.generateMipmaps=true
  tex.name='Moosblättchen';tex.anisotropy=4;tex.needsUpdate=true
  return tex
}
