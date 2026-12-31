import * as T from 'three/webgpu'
import {dice} from './terrain.ts'
import {fibrePlate,leafFibres} from './nightFibres.js'
const {cos,sin,PI,min,max,pow,round,abs}=Math
const byte=n=>min(255,max(0,round(n)))

// Four unlit botanical plates. Growth, glossy cuticle, branching veins, the
// blotches of age and tiny excavations are independent of direct lighting.
// Write height and stain masks, differentiate once, upload a single RGBA map.
// r = pigment, gb = tangent normal, a = torn or intact cuticle.
export function veinPlates() {
  const size=768,W=2*size,H=W
  const pixels=new Uint8Array(4*W*H)
  const night=fibrePlate(W*2)
  const plate=document.createElement('canvas')
  plate.width=size;plate.height=size
  const p=plate.getContext('2d',{alpha:false,willReadFrequently:true})
  const rgb=(r,g,b,a=1)=>'rgba('+round(r)+','+round(g)+','+round(b)+','+a+')'
  const swatch=(x,y,w,h,ang,style)=>{
    p.fillStyle=style
    p.beginPath()
    p.ellipse(x,y,w,h,ang,0,PI*2)
    p.fill()
  }
  for(let id=0;id<4;id++){
    const trace=leafFibres(night,id,size,dice(75931+id*127))
    const rng=dice(2119481+id*2337),broad=id<2,ripped=id===1, pleated=id===2
    const n=[9,12,39,19][id]
    // Base and slow convergent veins. Work in a straightened leaf frame;
    // curvature and the shape of the margin belong to the geometry.
    p.fillStyle=rgb(117,111,164)
    p.fillRect(0,0,size,size)
    for(let i=0;i<273;++i){
      const x=rng()*size,y=rng()*size,r=(.17+.77*rng())*size*.056
      swatch(x,y,r*.747,r*1.697,rng()-.5,rgb(48+rng()*154,61+rng()*113,162,.081))
    }
    const makeStroke=(pts,w,style)=>{
      p.beginPath()
      p.moveTo(pts[0],pts[1]);p.bezierCurveTo(...pts.slice(2))
      p.strokeStyle=style;p.lineWidth=w
      p.stroke()
    }
    p.lineCap='round'
    // Areoles on the faces between two larger veins. Irregular, connected
    // loops hug the direction of growth and share their fine side walls.
    const rib=dice(72031+id*2513)
    const gap=broad?12.4:pleated?6.63:8.71
    for(const dir of [-1,1]){
      const ar=[]
      for(let j=0;j<485/gap;j++){
        const d=j*gap+rib()*1.7
        const knots=[]
        for(let i=0;i<80;i++){
          const run=(i-17)*17.13
          const s=.85+sin(d*.039+run*.016+id)*.28
          const r=d+(rib()-.5)*gap*.73+3.16*sin(i*.578+j*.791)
          const u=384+r*dir
          const v=run+sin(r*.036+i*.269)*1.3+r*(pleated?.138:broad?.514:.309)*(1-r*.00055)+8.7*(rib()-.57)+((j%2)*4.3)
          knots.push([u,v,s])
          if(j===0||i===0)continue
          const a=ar[j-1][i],b=knots[i-1]
          const ink=(1-.39*(d/420))*(.28+rib()*.64)
          const stroke=(k,g)=>{
            const [x,y,t]=k,corner=2.49*dir*Math.sin(run*r+id)
            makeStroke([x,y,.77*x+.23*u+corner*.43,.77*y+.23*v,.63*u+.37*x,.37*y+.63*v+corner*.37,u,v],
              (.52+.75*rib())*t*g,rgb(159,155,164,ink*(broad?.596:.473)))
          }
          stroke(a,1)
          if(!pleated||i%4===0)stroke(b,.74)
          if((i+j)%3===0)stroke(ar[j-1][i-1],.453)
        }
        ar.push(knots)
      }
    }
    for(const dir of [-1,1]){
      const phase=rng()*PI*2
      for(let j=-n*.38;j<n*1.13;j+=1){
        const t=(j+.092*rng())/n
        const base=(t+.017*dir)*size
        const pitch=size*(pleated?.047:broad?.134+.075*rng():.164)*(.92-.13*t)
        const len=size*.542
        const noise=sin(t*16.36+phase)*23
        const pos=(u,f)=>{
          const w=(broad?.38:pleated?.72:.32)+noise/375
          const angle=sin(u*2.85+t*6.37+noise)*1.12
          return [384+len*dir*u+noise*.039,base+pitch*u*(1+w*(1-u))+angle+f*size/n]
        }
        const points=(s,e,h,k)=>[...pos(s,h),...pos(s*.683+e*.317,h),
          ...pos(e*.64+s*.36,k),...pos(e,k)]
        const line=points(0,1,0,0)
        trace(line,dir)
        const ridge=(broad?3.14:pleated?.96:1.55)*(.7+.34*rng())
        makeStroke(line,ridge*4.38,rgb(149,136,157,.41))
        makeStroke(line,ridge*1.81,rgb(163,148,171,.47))
        makeStroke(line,ridge,rgb(179,176,179,.69))
        const pieces=broad?18:8
        for(let l=0;l<pieces;l++){
          const u=l/pieces
          const h=rng()*.91
          const vein=points(u,u+.19+.14*rng(),0,h)
          makeStroke(vein,.56+rng()*.467,rgb(175,137,173,.437))
          if(broad) {
            const b=rng()*.34
            const fine=points(u+b,u+.22+b,h*.61,1)
            makeStroke(fine,.73,rgb(164,147,168,.38))
          }
        }
        if(t>.13&&t<.84&&(ripped&&rng()<.693||pleated&&rng()<.139)){
          const from=pleated?.39+rng()*.47:.164+rng()*.5
          const lineWidth=pleated?2+rng()*7:9+rng()*18
          // Long cuts open towards the margin, never like a straight slot.
          const open=(pad,ink)=>{
            const outline=[]
            for(const sign of [-1,1]){
              const points=[]
              for(let k=0;k<=19;k++){
                const v=k/19, u=from+(1-from)*v
                const w=pow(v,.47)*(.76+.23*sin(v*9)+.25*rib())*lineWidth
                const p=pos(u,.415+.224*v+.011*sin(v*7.7+t*23.4))
                p[1]+=sign*(w+pad*.5)
                points.push(p)
              }
              outline.push(...(sign<0?points:points.reverse()))
            }
            p.beginPath()
            for(const [x,y] of outline)p.lineTo(x,y)
            p.closePath()
            p.fillStyle=ink
            p.fill()
          }
          open(5,rgb(84,78,145,.86))
          open(1.6,rgb(138,129,148))
          open(0,rgb(118,111,0))
          if(ripped&&rng()<.78){
            const [x,y]=pos(from-.116,.438)
            swatch(x,y,21,10,.37*dir,rgb(124,113,142))
            swatch(x,y,18,8,.37*dir,rgb(127,121,0))
          }
        }
      }
    }
    const veinWidth=broad?12:8
    for(let j=0;j<7;j++){
      const l=(1-j/7)*veinWidth
      p.fillStyle=rgb(144+j*7.7,129+j*8,176)
      p.beginPath();p.moveTo(384-l,-1);p.lineTo(384-l*.73,size*.382)
      p.lineTo(384,size+4);p.lineTo(384+l*.66,size*.44);p.lineTo(384+l,-1);p.fill()
    }
    // A curled amber margin, with small islands of oxidation interrupting it.
    for(const sign of [-1,1]){
      for(let v=0;v<size;v++){
        const q=sin(v*.034+id*7.13)+.67*sin(v*.118+sign*.328)+.211*sin(v*.31)
        const r=(.34+.67*v/size)*(1.12*max(0,q)+.347*rib())
        const edge=384+sign*377
        p.fillStyle=rgb(90,95,156,.65)
        p.fillRect(edge-sign*(2+r*3),v,sign*(10+r*3),1.04)
        p.fillStyle=rgb(158,147,164,.762)
        p.fillRect(edge-sign*(1+r),v,sign*(9+r),1.03)
        if(r>1)swatch(edge-sign*r*4,v,r*r*2.7,r*2.8,v/14,rgb(87,92,139,.329))
      }
    }
    for(let i=0;i<(broad?163:85);i++){
      const x=rng()*size,y=rng()*size,r=(.16+pow(rng(),4)*.604)*11
      if(abs(x-384)<32)continue
      const angle=rng()*PI
      swatch(x,y,r,r*.79,angle,rgb(147,118,162,.25))
      swatch(x,y,r*.67,r*.69,angle,rgb(92,103,158,.43))
      if(rng()<.19)swatch(x-1,y,r*.49,r*.41,angle,rgb(92,81,0))
    }
    const src=p.getImageData(0,0,size,size).data
    const s=rng()*13, h=new Float32Array(size*size)
    for(let y=0;y<size;y++){
      const a=sin(y*.036+s)*13
      for(let x=0;x<size;x++){
        const i=x+y*size
        const side=abs(x-384)
        const fiber=pleated?cos(side*.21-y*.714+a*.28)*4.07:cos(side*.27-y*.45+a*.12)*1.73
        h[i]=src[i*4+1]+fiber+(rng()-.5)*8+3*sin(.138*x+.21*y+s)*sin(y*.068)
      }
    }
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=x+y*size, out=4*((id%2)*size+x+((id>>1)*size+y)*W)
      const dx=h[i+(x<size-1?1:0)]-h[i-(x>0?1:0)]
      const dy=h[i+(y<size-1?size:0)]-h[i-(y>0?size:0)]
      const a=src[4*i+2]
      const f=114/78
      pixels[out]=byte(src[i*4]+(rng()-.5)*18+(h[i]-112)*.067)
      pixels[out+1]=byte(128-dx*f)
      pixels[out+2]=byte(128-dy*f)
      pixels[out+3]=a
    }
  }
  const map=new T.DataTexture(pixels,W,H,T.RGBAFormat)
  map.name='Spreiten und Blattadern'
  map.anisotropy=4
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
  map.needsUpdate=true
  return {plates:map,capillaries:night.texture('Blattlicht')}
}
