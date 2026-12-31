import * as T from 'three/webgpu'
import {dice,clamp,tau} from './terrain.ts'
import {positionGeometry as bind,texture,vec2,vec3,smoothstep as s,pow,abs,float,cos,dot,sin,normalize,mix,atan} from 'three/tsl'
import {handprint} from './handprint.js'
const {sqrt,floor}=Math
const one=x=>float(1).sub(x)

// A repeat at skin scale. Pigment spots, little beads and short parallel
// folds are stored separately. Capillaries have a much longer spatial scale
// and can catch a passing glimmer without lighting up the whole limb.
function vellum(){
  const m=512,n=1024,rand=dice(710321)
  const data=new Uint8Array(m*n*4)
  for(let i=0;i<data.length;i+=4){
    data[i]=169+rand()*22
    data[i+1]=101+rand()*52
  }
  function tap(x,y,w,h,tone,height,wet=0,ink=0,skew=0){
    const l=w*(1+Math.abs(skew))
    for(let j=floor(y-h);j<=y+h;j++){
      const dz=(j-y)/h
      for(let i=floor(x-l);i<=x+l;i++){
        const dx=(i-x)/w+dz*skew
        const d=1-dz*dz-dx*dx
        if(d<=0)continue
        const p=4*((i&(m-1))+m*(j&(n-1)))
        const soft=d*d
        data[p]=clamp(data[p]+tone*soft,0,255)
        data[p+1]=clamp(data[p+1]+height*soft,0,255)
        if(wet)data[p+2]=Math.max(data[p+2],wet*sqrt(d)*(.819-.321*dz))
        if(ink)data[p+3]=Math.max(data[p+3],ink*soft)
      }
    }
  }
  for(let i=0;i<319;i++){
    const r=rand(),f=rand()
    tap(rand()*m,rand()*n,6+r*21,8+r*41,13*(f-.561),0)
  }
  for(let i=0;i<9910;i++){
    const r=rand()**3
    tap(rand()*m,rand()*n,.6+1.24*r,.68+1.38*r,-6-r*18,-37-r*47)
  }
  for(let i=0;i<261;i++){
    const r=rand()**2
    tap(rand()*m,rand()*n,.93+2.75*r,1.14+2.45*r,-18-58*r,-17)
  }
  for(let i=0;i<2359;i++){
    const r=rand()**4
    tap(rand()*m,rand()*n,.68+3.46*r,.74+4.37*r,-18*r,42,124+108*r,0,.263-rand()*.52)
  }
  function thread(x,y,length,tilt,breadth,depth){
    let u=x,v=y,heading=tilt
    const a=rand()*tau
    for(let i=0;i<length;i++){
      const k=i/length,r=.74+breadth*Math.sin(k*Math.PI)**.427
      tap(u,v,r*2.7,4.7,-.41,.37)
      tap(u,v,r,3.54,-.74,1.53,0,(195+44*rand())*Math.sin(k*Math.PI)**.41)
      heading+=(tilt+.244*Math.sin(i*.108+a)+.326*Math.cos(i*.023)-heading)*.221+(rand()-.5)*.117
      u+=heading;v+=1.46
      if(depth&&i>45&&i<length-48&&rand()<.0087)
        thread(u,v,68+rand()*length*.478,heading+(rand()>.5?.727:-.694),breadth*.528,depth-1)
    }
  }
  for(let j=0;j<4;j++)thread(m*(.12+j*.25),56,559+94*rand(),.179*(rand()-.5),2.44,2)
  const tex=new T.DataTexture(data,m,n,T.RGBAFormat)
  tex.name='Hautporen und Kapillaren'
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.anisotropy=4
  tex.needsUpdate=true
  return tex
}

export function integument(U,skinOnly,N){
  // Read the undeformed coordinates of the skin, so that a mark moves
  // with the hand rather than sliding down it as the elbow bends.
  const point=bind
  const sideX=abs(point.x).sub(.177)
  const arm=one(s(.062,.12,abs(sideX))).mul(one(s(.211,.3,point.y)))
    .mul(s(-.314,-.235,point.y)).mul(skinOnly)
  const h=float(-.059).sub(point.y)
  const hand=s(-.042,-.018,h).mul(arm)
  const wrist=s(-.062,-.026,h)
  const plane=point.z.mul(5.24).add(sideX.mul(2.354))
  const cylinder=atan(point.z,sideX.add(.000001)).mul(1/tau)
  const u=mix(plane,cylinder,one(wrist).mul(arm)).add(.321)
  const v=point.y.mul(2.26).add(.568).add(point.z.mul(.22))
  const sample=texture(vellum(),vec2(u,v))
  const id=sample.a
  const freckles=sample.r.sub(.703).mul(.991)
  const pore=sample.g.sub(.5)
  const droplets=sample.b
  const wet=U.soak.mul(arm).mul(droplets)
  // Two anatomical charts share a single lookup. Suppress both away
  // from the joins, so the atlas transition never appears on the skin.
  const elbow=one(s(.032,.046,abs(h.add(.254)))).mul(arm)
  const lower=one(s(-.179,-.112,h))
  const chart=texture(handprint(),vec2(
    mix(point.z.add(.080),sideX.add(.067),lower).div(.134),
    h.add(mix(.137,.302,lower)).div(.333)))
  // The fingertips arc towards the palm at rest. Follow the dorsal
  // surface up to the distal creases instead of blending in the palm.
  const back=s(-.009,.008,sideX.add(.0041).add(s(.089,.146,h).mul(.0027)))
  const line=chart.r.mul(one(back)).add(chart.g.mul(back)).sub(.502).mul(hand)
  const blue=chart.b.mul(back).mul(hand)
  const ridge=mix(chart.r,chart.g,s(-.008,.011,point.z)).sub(.502)
    .mul(elbow).mul(s(.007,.032,abs(point.z)))
  const fold=pore.mul(.167).add(freckles).sub(id.mul(.016)).mul(skinOnly)
    .add(line.mul(.972)).add(ridge.mul(.541))
  const mark=one(s(-.003,.033,abs(point.y.add(.061)))).mul(arm)
    .mul(cos(v.mul(411).add(u.mul(4.14))).mul(.011))
  const stain=vec3(1,.83,.68).mul(fold.add(mark).sub(wet.mul(.137))).add(1)
    .add(vec3(-.15,.049,.097).mul(blue)).add(vec3(.037,.058,.042).mul(one(back)).mul(hand))
  const n=dot(N,normalize(vec3(-.311,.796,-.722))).clamp()
  const gloss=n.mul(.81).add(.19).mul(pow(wet,4.173))
  const pearl=vec3(.633,.863,1.248).mul(gloss).mul(U.day.mul(.641).add(.048))
  const glimmer=sin(v.mul(9.17).add(sin(u.mul(6.39)).mul(.72)).add(U.t.mul(2.26)))
  const amplitude=U.vision.mul(1.67).add(U.energy.mul(.108).mul(U.breath))
  const warm=vec3(.601,.16,.022).mul(pow(glimmer.mul(.5).add(.5),3.64))
  const thread=arm.mul(id.mul(.614).add(id.mul(id))).mul(amplitude)
  const veins=warm.add(vec3(.026,.277,.243).mul(one(glimmer).mul(.327))).mul(thread)
  const inward=U.gesture.mul(hand).mul(s(.124,.164,point.x))
  const flux=h.mul(33.18).sub(U.t.mul(3.12)).add(sin(point.z.mul(45)).mul(.731))
  const tide=pow(cos(flux).mul(.5).add(.5),5.08)
  const living=chart.a.mul(chart.a).mul(tide.add(.081)).add(chart.b.mul(.138).mul(tide))
  const warmth=U.energy.mul(.731).add(U.vision.mul(.731)).add(.022).mul(inward).mul(living)
  const lumen=vec3(.898,.369,.073).mul(warmth)
  return {stain,pearl,veins:veins.add(lumen),fold}
}
