import * as T from 'three/webgpu'
import {roots,browShade} from '@forest/engine/actors/hairline.ts'
import {irisPlates} from '@forest/engine/actors/iris.ts'
import {dice,clamp} from './terrain.ts'
const {PI,floor,max,min,sin}=Math

// Surface features in face coordinates. Red is pigmentation, green and
// blue encode shallow local relief, alpha controls the oily T-zone. A
// filtered map preserves the shape of the features at portrait distance.
export function skinPlate(){
  const n=768,r=dice(71081)
  const pigment=new Float32Array(n*n)
  const height=new Float32Array(n*n)
  const wet=new Float32Array(n*n)
  const rgba=new Uint8Array(n*n*4)
  function deposit(x,y,w,h,tone,depth,oil=0) {
    const cx=(.5+x*.004)*n,cy=(.51+y*.0032)*n
    const a=n*.004*w,b=n*.0032*h
    const x0=max(0,floor(cx-a)),x1=min(n,cx+a+1),y0=max(0,floor(cy-b)),y1=min(n,cy+b+1)
    for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
      const d=max(0,1-((i+.5-cx)/a)**2-((j+.5-cy)/b)**2)
      if(!d)continue
      const k=j*n+i,f=d*d
      pigment[k]+=tone*f
      height[k]+=depth*f
      wet[k]+=oil*f
    }
  }
  roots(deposit,dice(19836))
  browShade(deposit,dice(41027))
  for(const s of [-1,1]){
    deposit(35*s,-27,34,25,.041,.002,.22)
    deposit(29*s,0,26,10,-.038,.001,-.15)
    for(let i=0;i<137;i++){
      const x=6+51*r(),y=-11-27*r()-(x<13?7:0)
      const w=.193+r()**3*1.16
      deposit(s*x,y,w,w*(.679+r()*.499),-.013-r()**3*.141,-.06*r())
    }
    // Lips, smile, water line and lid fold have distinct scales.
    for(let j=0;j<68;j++){
      const u=j/67,x=1+u*20.8
      const y=-71+1.5*u*u
      deposit(s*x,y,.3+r()*.55,4.2,-.029,-.094)
      deposit(s*x,y-3.74,.33+r()*.45,3.17,.029,-.05,.252)
      const g=17.6+29.7*u
      const arch=sin(u*PI)*4.7+1.73*u
      deposit(s*g,arch+2.7,.812,1.19,-.057,-.061,-.02)
      deposit(s*g,1.473*u-sin(u*PI)*4.43-1.42,.97,1.72,.059,.03,.19)
    }
  }
  // Soft patches sit below the freckles. The lip ridges gather toward
  // the centre instead of reading as a single smooth varnish.
  const scatter=dice(8421)
  for(const s of [-1,1]){
    for(let i=0;i<216;i++){
      const x=6+51*scatter(),y=-11-32*scatter()
      const a=scatter()
      deposit(s*x,y,.43+1.17*a,.87+.82*a,-.011-.083*a**3,-.03*a)
    }
    for(let i=0;i<31;i++){
      const u=(i+scatter())/31
      for(let j=0;j<7;j++){
        const f=j/6
        deposit(s*(.19+u*(19.9-2*f)),-71.1-6*f+2.83*u*u,
          .26+scatter()*.43,1.31,-.033*scatter(),-.053*scatter(),.031)
      }
    }
    // The bridge, inner corner and rolling lower lid catch more
    // skylight than the recessed crease below and behind each.
    deposit(s*10.4,-43.2,5.1,3.2,-.214,-.068)
    deposit(s*15.3,-39.8,4,4,.055,.036,.16)
    deposit(s*18,-39,1.81,6,-.127,-.057)
    deposit(s*5,-55.1,2.6,6,.037,.048)
    deposit(s*26,-45,15,16,.014,0,-.04)
    deposit(s*34,-21,23,11,.021,.017,.23)
    deposit(s*42,-40,21,16,-.015,.009,-.092)
    deposit(s*29,10.9,22.1,4.2,.039,.006,.13)
    deposit(s*9.2,-28.3,5.9,11.7,-.041,-.027,-.121)
    for(let i=0;i<46;i++){
      const u=(i+scatter())/46,f=sin(PI*u)
      const x=s*(16.8+u*7.9+f*1.63)
      deposit(x,-43-u*20,1.56,2.4,-.0051*f,-.006*f)
      deposit(x+2*s,-43-u*20,1.23,1.92,.0036*f,.004*f)
    }
    deposit(s*20,-1.23,2.6,3,-.086,-.041,.4)
    for(let i=0;i<50;i++){
      const u=(i+.5)/50, a=PI*u, arc=sin(a)
      const x=s*(19.63+26.29*u)
      const y=4.95*arc+u-.63, lower=-3.34*arc+1.79*u-1.83
      const w=arc**.64
      deposit(x,y+3.46,.92,1.02,-.067*w,-.05*w)
      deposit(x,y+1.68,1.41,.84,.025*w,.014*w,.05)
      deposit(x,lower-.31,.76,.9,.084*w,.051*w,.48*w)
      deposit(x,lower-2.37,1.33,1.32,-.031*w,-.031*w)
      deposit(x,-10.51+.65*u+1.84*(u-.5)**2,1.34,2.1,-.017*w,0)
    }
    deposit(s*22.2,-68.5,2,2.8,-.143,-.04)
  }
  // Vary the vermilion border and the wet edge. Avoid a continuous
  // bright painted lip outline, especially when viewed against the sun.
  for(const s of [-1,1]){
    for(let i=0;i<53;i++){
      const u=(i+.5)/53,x=s*23.4*u
      const line=-70.3+2.64*u*u+.6*s*u
      const a=sin(PI*u)
      deposit(x,line,1.1,1.08,-.088,-.03,-.21)
      deposit(x,line-4.46,1.23,1.21,.025*a,.028*a,.23*a)
      deposit(x,line+6.6+1.69*sin(2.48*u*PI)-3.4*u,1.28,1.07,.016*a,.014*a,.14*a)
      const w=sin(u*PI)**.65
      const nx=s*(5.17+9.04*u),ny=-44.95+2.46*w+.41*u
      deposit(nx,ny,.94,1.5,-.029*w,-.019*w,-.12*w)
      deposit(nx,ny+2.37,1.31,1.39,.012*w,.016*w,.07*w)
    }
    deposit(s*5.65,-62,3.7,1.8,.044,.033,.29)
    deposit(s*3.23,-40,4.2,3.26,.034,.023,.24)
    deposit(s*18.6,-40.3,1.32,4.5,-.093,-.061,-.22)
    deposit(s*7.7,-45.1,2.1,2.2,-.133,-.054,-.51)
  }
  deposit(-48.3,-34.2,1.26,1.53,-.42,.14)
  deposit(16.1,-74.7,.81,.92,-.165,.046)
  deposit(0,-29,14,32,.016,.001,.767)
  deposit(0,-36.8,6.1,4.4,.046,.026,.29)
  deposit(0,29,39,22,.031,0,.392)
  deposit(0,-75,18,4,.028,.021,.53)
  for(let i=0;i<16200;i++){
    const x=(r()-.5)*156,y=(r()-.5)*202-8
    const w=.167+r()*.482
    const f=r()
    deposit(x,y,w,w*1.24,-.042*f,-.21*f,-.45*f)
  }
  for(let i=0;i<n*n;i++){
    const k=4*i
    rgba[k]=clamp(.65+pigment[i]+(r()-.5)*.043)*255
    rgba[k+1]=clamp(.5+(height[i-1]||0)-(height[i+1]||0))*255
    rgba[k+2]=clamp(.5+(height[i-n]||0)-(height[i+n]||0))*255
    rgba[k+3]=clamp(.27+wet[i])*255
  }
  irisPlates(rgba,n)
  const map=new T.DataTexture(rgba,n,n)
  map.name='Sommersprossen und Hautrelief'
  map.anisotropy=4
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}
