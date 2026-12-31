import * as T from 'three/webgpu'
import {dice,clamp,tau} from './terrain.ts'
const {abs,min,max,cos,sin,PI,floor,ceil,hypot,sqrt}=Math

// Surface chart in millimetres, relative to the centre of the wrist.
// R palm, G dorsum, B subdermal colour, A the paths followed by the light.
// Both hands share the same joint layout. The skin grain in pores.js is
// independent, so folds do not move over the joins as the fingers turn.
export function handprint(){
  const m=536,n=1332,rand=dice(673803)
  // The first 96 mm of the chart cover the inside and the tip of
  // the elbow. Both use the same sampling density as the fingers.
  let baseX=80,baseY=137
  const data=new Uint8Array(m*n*4)
  for(let i=0;i<data.length;i+=4)data[i]=data[i+1]=128
  function dab(x,y,r,ch,strength){
    const l=4*(x+baseX),h=4*(y+baseY)
    const w=max(1.11,4*r)
    for(let b=max(0,ceil(h-w));b<=h+w&&b<n;b++){
      for(let a=max(0,ceil(l-w));a<=l+w&&a<m;a++){
        const d=1-((b-h)**2+(a-l)**2)/(w*w)
        if(d<=0)continue
        const v=(a+b*m)*4+ch
        const amount=d*d*strength
        if(ch<2)data[v]=clamp(Math.round(data[v]+amount),0,255)
        else data[v]=max(data[v],min(255,amount))
      }
    }
  }
  function trail(curve,ch,r,k,relief=0){
    let [x,y]=curve(0)
    for(let i=1;i<=38;i++){
      const [x2,y2]=curve(i/38)
      const dx=x2-x,dy=y2-y
      const length=hypot(dx,dy)
      const steps=max(1,ceil(length/.185))
      for(let j=0;j<steps;j++){
        const t=j/steps,q=(i-1+t)/38
        const s=sin(q*PI)**.42
        const f=.946+.137*rand()
        const u=x+t*dx,v=y+t*dy
        const w=r*(.592+.408*s)
        if(relief)dab(u,v+relief,w*.78,ch,-.662*k*s*f*length/(steps*w))
        dab(u,v,w,ch,k*s*f*(ch<2?length/(steps*w):1))
      }
      x=x2;y=y2
    }
  }
  function curve(a,b,c,d,turn,side,ch=0,width=1,ink=-53){
    const seed=rand()*tau
    trail(t=>{
      const f=4*t*(1-t)
      return [a+(c-a)*t+side*f,b+(d-b)*t+turn*f+.211*sin(13*t+seed)+.099*sin(37*t+2*seed)]
    },ch,width,ink,.413*width)
  }
  function line(a,b,c,d,turn,side,width,ink){
    curve(a,b,c,d,turn,side,0,width*2.761,ink*.263)
    curve(a,b,c,d,turn,side,0,width,ink)
    curve(a+2,b-.81,c-3,d+.513,turn+.79,side+.648,0,width*.471,ink*.537)
  }
  line(-33,74,-11,6,6,18,.91,-58)
  line(-35,69,32,31,-1.62,6,.82,-43)
  line(-22,81,39,62,-6.8,4,.79,-51)
  line(-18,77,2,43,3,7,.501,-38)
  line(-1,15,3,78,-7,-3.3,.57,-24)
  line(27,46,16,63,-2,-4,.59,-35)
  line(-29,-4,29,-1,3.8,1,.87,-42)
  line(-25,-8,25,-6,2.1,1,.67,-34)
  for(let k=0;k<69;k++){
    const a=rand()*65-32,b=6+rand()*74
    const l=rand()*26-13
    curve(a,b,a+(rand()-.38)*16,b+l,l*.123,l*.062,0,.24+rand()*.31,-11-rand()*18)
  }
  for(let i=0;i<5;i++){
    const thumb=i===4,x0=[-29.2,-8.95,11,29.4,-59.8][i],slope=[-3.61,-.87,1.07,3.33,-7.2][i]
    const len=[80,88,84,71,38][i],base=[90,93,89,80,56][i]
    const width=[9,9.4,8.52,7.58,10.81][i],angle=(rand()-.5)*.136
    for(const f of thumb?[.11,.677]:[.052,.423,.692]){
      const x=x0+(thumb?f-.677:f)*slope,y=base+len*f
      const tilt=(thumb?.355:angle)*width
      const w=width*(1.025-f*.24)
      curve(x-w,y-tilt,x+w,y+tilt,-.88,0,0,.889,-61)
      curve(x-w*.917,y-tilt-1.42,x+w*.89,y+tilt-1.36,-1.224,0,0,.47,-35)
      curve(x-w*.914,y-tilt+1.69,x+w*.824,y+tilt+1.93,-1.717,.47,0,.486,-31)
      for(let k=-4;k<=5;k++){
        const span=w*(.926+rand()*.17-.073*abs(k)),u=y+.723*k+rand()*.51
        curve(x-span,u-tilt,x+span,u+tilt,.137*k+rand()*.94,0,1,.337+.275*rand(),-19-24*rand())
      }
    }
    const tip=x0+(thumb?.88-.677:.88)*slope
    const h=base+len*(thumb?1.048:.87)
    for(let j=1;j<=19;j++){
      const r=j*.602
      trail(t=>[tip+r*cos(tau*t)+.104*r*sin(2*tau*t),h+r*1.29*sin(tau*t)+cos(tau*t)*r*.27],0,.231,-13)
    }
    // A fan of small, branching vessels with a different end in each pad.
    const u=(x0+.2*slope),v=(thumb?22:47)+rand()*13
    const mid=u*.638
    const path=t=>[mid+(tip-mid)*t+sin(7*t+i)*2.354+sin(13*t)*.829, v+(h-v)*t]
    trail(path,2,2.41,94)
    trail(path,3,.697,221)
    for(let j=1;j<10;j++){
      const p=path(j*.093)
      const d=(j%2?1:-1)*(.43+rand()*.57)
      trail(t=>[p[0]+d*(t*9+1.8*sin(4*t)),p[1]+13*t+sin(t*12+i)*.871],3,.368,184)
    }
    trail(t=>[mid*(.32+.68*t)+sin(8*t+i*2.183)*3.559,-34+(v+54)*t],2,3.42,139)
    trail(t=>[mid*(.32+.68*t)+sin(8*t+i*2.183)*3.559,-34+(v+54)*t],3,.981,216)
  }
  // Fine folds where the pads join the transverse arch, short lines
  // around the knuckles and the pale rise of the extensor tendons.
  for(let i=0;i<4;i++){
    const x=[-29.2,-8.95,11,29.4][i],y=[90,93,89,80][i]
    curve(x*.43,6,x,y-5,1.9,-1.23,1,2.38,15)
    curve(x*.43-3,11,x-3.1,y-6,1.14,-1,1,2.71,-12)
    curve(x-6,y-16,x+5,y-12,1,1,0,.62,-22)
    curve(x-8,y-6,x+8,y-4,2.4,.4,1,.48,-26)
    curve(x-7,y-7,x+6,y-6,2.4,.4,1,.41,-17)
  }
  baseX=67;baseY=48
  // The inner crease crosses the carrying axis obliquely. The back
  // has shorter, splayed wrinkles on the mobile skin over the ulna.
  curve(-27,4,26,-2,1.03,1.1,0,5.06,-14)
  curve(-24,3,27,-2,1.63,1.1,0,1.23,-34)
  curve(-19,1,29,-5.7,.6,3,0,.74,-31)
  curve(-33,5.3,-1,2,-.9,1,0,.66,-32)
  curve(-21,9,24,-.2,1.4,1,0,.57,-29)
  curve(6,-2,32,14,-4,2,0,.77,-22)
  curve(-31,-22,-9,2,6,2,0,.64,-21)
  for(let i=0;i<83;i++){
    const k=rand()-.5,y=48*k
    const x=(rand()-.5)*47,r=4+rand()*12
    curve(x-r,y-.14*x,x+r,y+.12*x,4.1*k+rand(),.6,1,.347+.58*rand(),-10-22*rand())
  }
  for(let i=0;i<31;i++){
    const x=(rand()-.5)*34,y=(rand()-.5)*37
    curve(x-3,y-5,x+5,y+5,1,1.4,1,.47,-11)
  }
  const map=new T.DataTexture(data,m,n,T.RGBAFormat)
  map.name='Handlinien und Ellenbogen'
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=4
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}
