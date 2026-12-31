import * as T from 'three/webgpu'
import { dice, tau, ceiba } from './terrain.ts'
import { vec2, vec3, float, mix, dot, fract, texture, sin, cos, abs, min, max, length, smoothstep as s, pow, positionWorld as point } from 'three/tsl'
const {sin:sn,cos:cs,min:lo,max:hi}=Math
const one=v=>float(1).sub(v)

// Fine branching paths of varying generation. A separate channel carries the
// broad broken glow. They are anchored in the lake bed rather than the lens.
function runnels() {
  const random=dice(591371)
  const plate=document.createElement('canvas')
  plate.width=plate.height=1536
  const p=plate.getContext('2d',{alpha:false})
  p.fillStyle='black'
  p.fillRect(0,0,1536,1536)
  p.globalCompositeOperation='lighter'
  p.lineJoin=p.lineCap='round'
  function path(pts,warm,width) {
    p.beginPath()
    pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y))
    p.strokeStyle='rgb('+warm.join(',')+')'
    p.lineWidth=width
    p.stroke()
  }
  function stream(x,y,vx,vy,l,w,n,dir,shade) {
    const count=Math.ceil(l*.31),speed=l/count,phase=random()*tau
    let bend=vx,curl=dir*(.085+random()*.366)
    const pts=[[x,y]]
    let next=.09+random()*.11
    for(let j=1;j<=count;j++){
      const f=j/count
      const slope=vx+sn(f*18+phase)*.31+cs(9.91*f+phase)*curl+sn(f*63+phase)*.144
      bend+=(slope-bend)*.21+(.5-random())*.145
      x+=speed*bend
      y+=speed*(vy+sn(f*13.2+phase)*.067)
      pts.push([x,y])
      if(n>0&&f>next&&f<.946) {
        const d=random()>.41?-dir:dir
        stream(x,y,vx*.443+d*(.18+random()*.476),vy,l*lo(.31,(1.317-f)*.81)*(.44+random()*.626),
          w*.52,n-1,d,random()<.238?1-shade:shade)
        next=f+.11+random()*.149
      }
    }
    if(w>2)path(pts,[0,0,20],w*5)
    if(w>.72)path(pts,[0,0,28],w*2.37)
    const span=hi(3,Math.floor(count/10))
    for(let k=0;k<count;k+=span){
      const f=1-.879*k/count
      const power=Math.round((n===0?120:194)*(.54+random()*.51))
      path(pts.slice(k,k+span+1),[power*(1-shade),power*shade,26],w*(f*.531+.496))
    }
  }
  for(let i=0;i<11;i++) {
    const f=(i-5)*.2
    stream(768+f*64,-10,f*(.272+random()*.069),1,1420+random()*242,
      2.94+random()*2.83,2,f<0?-1:1,i%4===3?1:0)
  }
  const tex=new T.CanvasTexture(plate)
  tex.name='Wurzelspiegel'
  tex.flipY=false
  tex.anisotropy=4
  return tex
}

export function waterways(U,distortion,wave,churn,wind,source,behind) {
  const delta=point.xz.sub(vec2(ceiba[0],ceiba[1]))
  const side=dot(delta,vec2(.99831,-.0579))
  const stretch=dot(delta,vec2(.0579,.99831))
  const range=length(delta)
  const t=U.t.mul(U.pulse)
  const width=stretch.mul(.148).add(8.66)
  const bend=sin(stretch.mul(.331)).mul(.032).add(cos(stretch.mul(.977)).mul(.014))
    .add(sin(stretch.mul(2.077).add(side.mul(.389))).mul(.0077))
  const q=vec2(side.div(width.max(.3)).add(.5).add(bend),stretch.div(89))
  const edge=one(s(.33,.497,abs(q.x.sub(.5)))).mul(s(.001,.038,q.y)).mul(one(s(.808,1,q.y)))
  const shift=distortion.mul(vec2(.098,.047)).add(vec2(wave.mul(.012),wave.mul(.035)))
  const path=texture(runnels(),q.add(shift))
  const moving=sin(stretch.mul(.337).sub(t.mul(.721)).add(side.mul(.728)).add(wind.mul(2.94))).mul(.5).add(.5)
  const pulse=sin(t.mul(.394).add(stretch.mul(.047))).mul(.48).add(.52)
  const tide=moving.mul(moving).mul(.842).add(.085)
  const gleam=path.r.add(path.g.mul(.593)).mul(churn.mul(.88).add(.393))
    .mul(tide).mul(pulse.mul(.789).add(.278))
  const roots=vec3(1,.243,.037).mul(gleam).add(vec3(.139,.042,.017).mul(path.b).mul(tide))
    .mul(edge).mul(s(4,17,range)).mul(U.energy.mul(.087).mul(U.breath).add(U.vision.mul(.862)))
  // Other coves answer a foot or hand. The wave distorts the pattern and
  // discharges it into small rings, even where the distant tree is hidden.
  const response=abs(wave).mul(.683).add(wind.mul(.281))
  const dark=vec3(.003,.041,.087).mul(s(.174,.534,response)).mul(one(s(.7,6,length(behind))))
  return roots.add(dark.mul(U.energy).mul(U.breath)).mul(one(source))
}
