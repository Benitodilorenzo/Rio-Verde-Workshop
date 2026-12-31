// Horizontal coordinates relative to the facial cage in its rest pose.
// This file has no renderer or world dependency.
const {sin,cos,min,max,abs,PI}=Math
function smooth(lo:number,hi:number,v:number){
  const u=min(1,max(0,(v-lo)/(hi-lo)))
  return u*u*(3-2*u)
}
const bell=(v:number,w:number)=>Math.exp(-((v/w)**2))

// The same root contour shapes both the fitted hair and the diffuse
// contact shadow on the scalp. Angles are measured around the skull.
export function rootY(a:number) {
  const b=abs(a)
  return .063-.021*smooth(.28,.99,b)-.04*smooth(.8,1.37,b)
    +.011*bell(b-1.644,.241)-.059*smooth(1.86,2.55,b)
    -.0031*Math.cos(4*a+.24)+.00109*Math.sin(11*a)+.00096*Math.cos(17*a-.26)
    +.00178*Math.sin(3*a+.16)+.00056*Math.cos(32*a)
}

type Stamp=(x:number,y:number,w:number,h:number,tone:number,depth:number,oil?:number)=>void

// Front of the scalp in the planar skin atlas, in mm. Fade into real
// strands as the projection becomes oblique at the temples.
function edge(a:number){
  return sin(a)*(91.2-9*abs(a)-2.4*a**4)
}
export function roots(stamp:Stamp,random:()=>number){
  // Under the sweep a short band of fine overlapping roots makes
  // a soft transition to the opaque cap at both portrait scales.
  for(let j=0;j<197;j++){
    const a=2.2*(j/196-.5)
    const w=1-smooth(.82,1.1,abs(a))
    const y=1000*rootY(a)
    stamp(edge(a),y+1.1,3.8,5.1,-.068*w,-.016*w,-.12*w)
  }
  for(let i=0;i<590;i++){
    const a=2.2*((i+random())/590-.5)
    const b=abs(a),weight=1-smooth(.84,1.1,b)
    const x=edge(a),y=rootY(a)*1000
    const fan=Math.sign(a+.19)*(.26+.91*random())+.33*sin(4*a)
    const fine=random(),h=1.63+5.73*random()**2.5
    const length=h+3.8,curve=.74*(random()-.5)
    const depth=weight*(.111+.117*fine)
    for(let j=0;j<=32;j++){
      const t=j/32
      const u=x+fan*length*(t-.21)*.47+curve*sin(PI*t)
      const w=(.376+.179*fine)*(.82+.18*sin(PI*t))
      stamp(u,y-h+length*t,w,.599,-depth*smooth(.025,.61,t),.019*weight)
    }
  }
}

export function brow(u:number,side:number){
  const centre=.0131+.0051*sin(.946*PI*u)-.0036*u*u+.00034*side
  return centre+.00063*side*sin(4.29*u+.67)+.00031*cos(9*u+.34)
}
export function browShade(stamp:Stamp,random:()=>number){
  for(const s of [-1,1]){
    for(let i=0;i<121;i++){
      const u=i/120,x=11+42*u
      const w=smooth(-.027,.12,u)*(1-smooth(.79,1,u))
      stamp(s*x,1000*brow(u,s),2.71,3.98-1.82*u,-.032*w,0,-.013)
    }
    for(let i=0;i<216;i++){
      const u=(i+random())/216
      const curl=random(),length=.061+.127*random()
      const reach=(.18+random())*(3.92*(1-u)**2+.63)
      const spread=(random()-.5)*(3.84*(1-u)+1.65)
      const tone=.044+.055*random()
      for(let j=0;j<=16;j++){
        const f=j/16,t=u+f*length
        const base=(1-smooth(.89,1.13,t))*smooth(-.019,.051,t)
        const height=1000*brow(t,s)+spread+(f-.5)*reach+.59*curl*sin(f*PI)
        const ink=tone*base*(.093+sin(PI*f)**.57)
        stamp(s*(11+42*t),height, .55,.49,-ink,.015*base,-.006)
      }
    }
  }
}
