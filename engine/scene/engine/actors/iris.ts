// The corneal dome, limbus and sclera share one closed circumference.
// Only the inner polar coordinate changes in dim light. No disc can
// separate from the globe, even at grazing incidence or on a half blink.
import type {BufferAttribute} from 'three/webgpu'
const {cos,sin,atan2,hypot,min,max,exp,PI,round}=Math
const center=.89,extent=.098,scale=extent/.00755
const rim=.00605,dayPupil=.00212
const cap=(t:number)=>min(1,max(0,t))
function ease(a:number,b:number,x:number){
  const u=cap((x-a)/(b-a))
  return u*u*(3-2*u)
}
type Shell={i:number[];v(p:number[],c:number[],u:number,v:number,key:number):number}

// Two padded corners above the temples on the existing skin atlas.
// The red, green and blue channels contain ratios to the individual
// albedo, rather than a baked highlight. Alpha is the limbus mask.
export function irisPlates(pixels:Uint8Array,n:number){
  for(const s of [-1,1]){
    const cx=.5+s*(center-.5),cy=center
    const a=round(n*cx),b=round(n*cy),w=round(n*extent)
    for(let j=b-w;j<b+w;j++)for(let i=a-w;i<a+w;i++){
      const x=((i+.5)/n-cx)/scale,y=((j+.5)/n-cy)/scale
      const u=hypot(x,y)/rim,t=atan2(y,x)+.24*s
      const angle=t+.012*sin(18*t+u*5)+.011*cos(8*t-u*3)
      const haze=.16*cos(29*angle+.76*s)+.13*sin(72*angle-u*6+s)+.09*sin(135*t+u*3)
      const rays=.69+.12*sin(14*angle)+haze+.105*sin(47*angle+cos(15*t)+s+u*7)
      const pits=.5+.5*cos(t*18+1.6*sin(9*t)+3*u)
      const border=.537+.058*sin(21*angle)+.054*pits+.046*sin(8*t)
      const gold=exp(-(((u-border)/.078)**2))
      const inner=ease(dayPupil/rim-.017,dayPupil/rim+.017,u+.007*sin(24*angle))
      const outer=ease(.965,1.052,u)
      const limb=1-.61*ease(.764,.94,u)
      const depth=.959-.24*cap(y/rim+.294)+.078*sin(83*u+t*4)
      const chroma=inner*limb*depth*(rays+.154+.16*gold)
      const white=.68-.16*exp(-(((u-1)/.168)**2))
      const c=chroma*(1-outer)+.046*(1-inner)+white*outer
      const k=(j*n+i)*4
      pixels[k]=255*cap(c+.078*gold)
      pixels[k+1]=255*cap(c-.051*gold+.026*haze*(1-outer))
      pixels[k+2]=255*cap(c-.124*gold+.09*ease(.69,.94,u)*(1-outer))
      pixels[k+3]=255*cap(1-outer)
    }
  }
}

const arcs=[.073,.144,.199,.261,.323,.373,.403,.421,.46,.527,.649,.79,.927,1.081,1.248,1.443,1.703]
const rays=44
export function globe(g:Shell,s:number,iris:number[],sclera:number[]){
  const cx=.5+s*(center-.5)
  const pole=g.v([0,0,.01537],iris,cx,center,4)
  const mul=iris.map(k=>k*1.52)
  for(let k=0;k<arcs.length;k++){
    const a=arcs[k],radius=.01468*sin(a)
    const z=.0147*cos(a)+.00067*(1-ease(0,.00686,radius))
    const edge=ease(.00566,.00665,radius)
    const irisRadius=min(radius,.00722)
    for(let i=0;i<rays;i++){
      const u=i*2*PI/rays,dx=cos(u),dy=sin(u)
      const x=radius*dx,y=radius*dy
      const fold=1-.295*ease(.0002,.0047,y)-.175*ease(.007,.013,Math.abs(x))
      const wash=.856-.193*ease(.003,.012,Math.abs(x))
      const color=mul.map((value,j)=>(value*(1-edge)+sclera[j]*edge*wash)*fold)
      const b=g.v([x,y,z],color,cx+dx*scale*irisRadius,center+dy*scale*irisRadius,4)
      const c=i+1<rays?b+1:b+1-rays
      if(k)g.i.push(b-rays,b,c,c,c-rays,b-rays)
      else g.i.push(pole,b,c)
    }
  }
  let prev=-1
  return (attr:BufferAttribute,day:number)=>{
    const target=dayPupil+.00121*(1-cap(day))
    if(Math.abs(target-prev)<.000024)return
    prev=target
    for(let j=0;j<arcs.length;j++){
      const r=.01468*sin(arcs[j])
      if(r>=rim)break
      const image=r<=target?r*(dayPupil/target):
        dayPupil+(rim-dayPupil)*(r-target)/(rim-target)
      for(let i=0;i<rays;i++){
        const angle=i*2*PI/rays
        attr.setXY(1+j*rays+i,cx+cos(angle)*image*scale,center+sin(angle)*image*scale)
      }
    }
    attr.needsUpdate=true
  }
}
