import * as T from 'three/webgpu'
import { dice, tau } from './terrain.ts'

const {sin,cos,hypot,round,max,min}=Math

// An ink plate for the cambium. Red is the descending sapwood, green the
// capillary mesh, blue the diffuse light just below the ridges. The plate
// carries no colour or timing. It can also run up a vine or along a root.
export function bastPlate() {
  const w=1024,h=2048,canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const pen=canvas.getContext('2d',{alpha:false})
  pen.fillStyle='black'
  pen.fillRect(0,0,w,h)
  pen.globalCompositeOperation='lighter'
  pen.lineJoin=pen.lineCap='round'
  const random=dice(549751),toss=()=>random()<.5?-1:1
  function line(pts,width,a,b,c) {
    if(width<.07)return
    let x0=1e5,x1=-x0,y0=x0,y1=-x0
    const path=new Path2D()
    for(let i=0;i<pts.length;i++){
      const [x,y]=pts[i]
      x0=min(x,x0);x1=max(x,x1)
      y0=min(y,y0);y1=max(y,y1)
      if(!i)path.moveTo(x,y)
      else path.lineTo(x,y)
    }
    pen.lineWidth=width
    pen.strokeStyle='rgb('+round(a)+','+round(b)+','+round(c)+')'
    for(let i=-Math.floor((x1+width)/w);i<=Math.floor((w-x0+width)/w);i++)
      for(let j=-Math.floor((y1+width)/h);j<=Math.floor((h-y0+width)/h);j++){
        pen.setTransform(1,0,0,1,w*i,h*j)
        pen.stroke(path)
      }
  }
  function taper(points,width,green,gain){
    const count=points.length-1
    if(width>1.45) {
      line(points,width*8,0,0,21*gain)
      line(points,width*3.76,0,0,42*gain)
      line(points,width*1.89,0,0,51*gain)
    }
    const scale=width*(.74+random()*.33)
    const block=max(2,Math.ceil(count/11))
    for(let i=0;i<count;i+=block) {
      const t=(i+.39*block)/count
      const segment=points.slice(i,i+block+1)
      const r=scale*max(.09,1-t*.97)*(.76+random()*.39)
      const v=(.62+random()*.38)*gain
      line(segment,r,(1-green)*255*v,green*255*v,41*v)
      if(r>2.32) line(segment,.473*r,(1-green)*78*v,green*78*v,49*v)
    }
  }
  // A branch grows out of its parent with a continuous tangent, turns
  // asymmetrically and subdivides at irregular intervals until it dies away.
  const bud=(x,y,angle,len,width,depth,green,power)=>{
    const points=[[x,y]],sign=toss(),sway=(random()-.5)*.81
    const count=max(12,round(len/5)),unit=len/count
    let dir=angle
    const p=random()*tau
    let skip=.116+.29*random()
    for(let i=1;i<=count;i++) {
      const t=i/count
      dir+=.23*(angle+sway*t-dir)+.061*sin(t*12+p)+.163*(random()-.5)
      x+=unit*sin(dir); y+=unit*cos(dir)
      points.push([x,y])
      if(depth>0 && t>skip && t<.91){
        const s=toss()
        bud(x,y,dir+s*(.27+random()*.88),len*(.19+.33*random())*(1-.52*t),
          width*.59,depth-1,random()<.16?1-green:green,power*(.51+.47*random()))
        skip=t+.129+random()*.37
      }
    }
    if(depth && random()<.29) {
      let curl=dir
      for(let j=0;j<49;j++){
        curl+=sign*(.092+.005*j)
        const r=unit*(1-j/53)
        x+=sin(curl)*r;y+=cos(curl)*r
        points.push([x,y])
      }
    }
    taper(points,width,green,power)
  }
  // Parallel return paths and a stepped meander, nested in a few older
  // channels. Ink placed along the wood acquires its warp in the material.
  const knot=(x,y,turn,scale)=>{
    const steps=[[0,-21],[0,-15],[4,-15],[4,-13],[8,-13],[8,-9],[5,-9],
      [5,-6],[2,-6],[2,-4],[7,-4],[7,2],[10,2],[10,6],[13,6],[13,12],
      [6,12],[6,7],[8,7],[8,10],[10,10],[10,8]]
    const reverse=steps.map(([a,b])=>[-a,-b])
    for(const pts of [steps,reverse]){
      for(let i=-1;i<=1;i++){
        const nodes=pts.map(([a,b],k)=>{
          const prev=pts[max(0,k-1)],nx=pts[min(pts.length-1,k+1)]
          const dx=a===nx[0]?1:0,dy=b===nx[1]?1:0
          return [x+turn*scale*(a+i*(dx?Math.sign(nx[1]-b):Math.sign(b-prev[1]))*.61),
            y+scale*(b-i*(dy?Math.sign(nx[0]-a):Math.sign(a-prev[0]))*.61)]
        })
        line(nodes,i?.79:1.87,i?15:219,i===1?122:8,47)
        if(!i)line(nodes,10,0,0,21)
      }
    }
  }
  for(let i=0;i<4;i++){
    const green=i===1?.92:i===3?.22:.013
    const phase=random()*tau
    const curve=t=>(.12+i*.25)*w+43*sin(t*2+phase)+31*sin(t*5-phase)+11*sin(t*11+phase)+4*sin(t*29+phase)
    let end=0
    const pts=[]
    for(let j=0;j<=512;j++){
      const t=j/512*tau,y=h*j/512,x=curve(t)
      pts.push([x,y])
      if(j<end || j===512)continue
      const s=toss(),v=random(),z=160+random()*392
      const branch=[...Array(round(z/5))].map((_,k,rows)=>{
        const t=k/rows.length
        const u=y+t*z
        const offset=sin(Math.PI*t)*s*(35+v*72+sin(t*7.9+phase)*28+sin(t*23+v)*5)
        return [curve(tau*u/h)+offset,u]
      })
      taper(branch,1.13+random()*2.41,random()<.25?1-green:green,.45+.45*random())
      if(random()<.69) {
        const root=branch[round(branch.length*.333)]
        bud(...root,.67*s+random()*.4,z*.48,1.77,2,green,.93)
      }
      bud(x,y,-s*(.31+random()*.431),z*.69,2.78,2,green,.97)
      end=j+17+random()*46
    }
    line(pts,38,0,0,29)
    line(pts,17,0,0,56)
    line(pts,7,0,0,67)
    line(pts,i?2.39:4.11,(1-green)*192,green*192,62)
    line(pts,1.4,(1-green)*66,green*66,32)
    const offset=random()*h
    if(i!==1)for(let j=0;j<2;j++){
      const y=offset+j*h*.5
      const sign=toss()
      knot(curve(y/h*tau)+sign*(43+random()*61),y,sign,6.1+random()*3.5)
    }
  }
  for(let i=0;i<62;i++)bud(w*random(),h*random(),(random()-.5)*1.82,157+random()*242,1+random(),2,random()>.58?.91:.04,.77)
  // Use the fourth channel for surface relief. Several layers of flaking
  // bark have different lengths, branching, thickness and vertical shear.
  // Reuse the same physical texture slot on machines limited to 16 samplers.
  const pixels=pen.getImageData(0,0,w,h).data
  const randomB=dice(42173)
  const furrow=document.createElement('canvas')
  furrow.width=w;furrow.height=h
  const tool=furrow.getContext('2d',{alpha:false})
  tool.lineJoin=tool.lineCap='round'
  tool.fillStyle='#888'
  tool.fillRect(0,0,w,h)
  const mark=(path,tint,size,offset=0)=>{
    tool.lineWidth=size
    tool.strokeStyle=tint
    for(const u of [-w,0,w])for(const v of [-h,0,h]){
      tool.setTransform(1,0,0,1,u+offset,v)
      tool.stroke(path)
    }
  }
  for(let layer=0;layer<3;layer++){
    const unit=[32,14.5,5.2][layer]
    const total=[3.27,1.68,.982][layer]
    const count=round(w/unit*total)
    for(let i=0;i<count;i++){
      const scale=unit*(.44+randomB()*.831)
      const start=randomB()*h,x0=w*i/count
      const span=unit*(7.1+randomB()*20.3)
      const phase=randomB()*tau, e=(randomB()-.5)*scale
      const path=new Path2D()
      for(let j=0;j<=37;j++){
        const t=j/37,y=start+t*span,q=y*tau/h
        const meander=17.63*sin(3*q+x0*.015)+7.83*sin(q*8-x0*.029)+6*sin(q*19+x0*.085)
        const wave=unit*(.174*sin(t*6.71+phase)+.092*cos(t*21.73-phase)+.046*sin(t*32.6+phase))
        const x=x0+meander+wave+e*(t*t*2-1)+randomB()*.84
        if(!j)path.moveTo(x,y)
        else path.lineTo(x,y)
      }
      const sign=randomB()<.5?1:-1
      mark(path,'rgba(236,236,236,.24)',scale*.839,sign*scale*.476)
      mark(path,'rgba(54,54,54,.47)',scale*.641)
      mark(path,'rgba(6,6,6,.62)',scale*.274)
      mark(path,'rgba(250,250,250,.42)',scale*.212,sign*scale*.312)
    }
  }
  const height=tool.getImageData(0,0,w,h).data
  for(let i=0;i<pixels.length;i+=4)pixels[i+3]=height[i]
  const atlas=new T.DataTexture(new Uint8Array(pixels.buffer),w,h)
  atlas.magFilter=T.LinearFilter
  atlas.minFilter=T.LinearMipMapLinearFilter
  atlas.generateMipmaps=true
  atlas.needsUpdate=true
  atlas.name='Bast · Kapillaren'
  atlas.flipY=false
  atlas.wrapS=atlas.wrapT=T.RepeatWrapping
  atlas.anisotropy=2
  return atlas
}
