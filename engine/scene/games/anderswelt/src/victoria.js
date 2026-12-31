import * as T from 'three/webgpu'
import { vec3,vec2,vec4,float,uv,modelWorldMatrix,floor,sqrt,attribute,positionWorld as P,positionLocal as L,mix,smoothstep as s,pow,max,sin,cos,fwidth,fract,abs,length,dot,normalize,texture,cross,dFdx,dFdy,Fn,ivec2,textureLoad } from 'three/tsl'
import { Geometry,mid,times,drift,off } from './mesh.js'
import {victoriaPlate} from './victoriaModel.js'
import { dice,tau,hill,hypot,smooth,clamp } from './terrain.ts'
import {moor,pond,submersion} from './mooring.js'
import { waveAt,rippleAt } from './water.js'
import { lakeAt as lake } from './island/water/depth.ts'
import { swellAt } from './basin.js'
import { padCells } from './padCells.js'
import {localWave} from './island/water/pressureNode.js'
const {cos:C,sin:S,PI}=Math
const one=v=>float(1).sub(v)
// Use the lake's actual triangles, including the 10--01 diagonal. Near
// shallow angles a small difference between the smooth wave and its mesh
// used to let a patch of reflected sky cut through a floating leaf.
import {swell} from './island/water/lagoon.js'
export {swell}
// One texel per water cell, containing its four actual vertex weights.
// Defer until shade compilation so the extended follows the registered pads.
function weights(){
  const {x,z,w,h,data}=padCells(sites,swellAt)
  const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
  map.needsUpdate=true
  return {map,origin:vec2(x,z)}
}
const waveNode=(p,t,amplitude)=>swell(p,t).mul(amplitude).add(localWave(p).x)
function skinHeight(p,t) {
  const i=floor(p), u=fract(p)
  const g=u.x.add(u.y).sub(1)
  let grid
  const f=Fn(()=>{
    grid??=weights()
    return textureLoad(grid.map,ivec2(i.sub(grid.origin)))
  })()
  const a=waveNode(i,t,f.x),b=waveNode(i.add(vec2(1,0)),t,f.y)
  const c=waveNode(i.add(vec2(0,1)),t,f.z),d=waveNode(i.add(1),t,f.w)
  return a.add(u.x.mul(b.sub(a))).add(u.y.mul(c.sub(a)))
    .add(max(0,g).mul(a.add(d).sub(b).sub(c)))
}
export function victoriaLight(m,U,shade,surface,rand,N,dir,padPulse){
  const q=uv(),colour=attribute('tint','vec3')
  const sink=attribute('wash','float')
  const map=texture(rand,P.xz.mul(2.31)).rgb
  const rim=s(.878,.987,q.y)
  const x=q.x,y=q.y
  function tooth(f,w){
    const pixel=fwidth(f).clamp(.004,2.27)
    return one(s(float(w).sub(pixel.mul(.4)),float(w).add(pixel.mul(.57)),abs(fract(f.add(.5)).sub(.5))))
      .mul(one(s(.42,1.56,pixel)))
  }
  const patches=texture(rand,L.xz.mul(.432).add(.164))
  const grain=texture(rand,L.xz.mul(7.52))
  const mottled=patches.r.mul(.57).add(map.g.mul(.337)).add(grain.g.mul(.162))
  const fold=attribute('flex','float')
  const corrugation=fold.mul(.68).add(abs(N.y).oneMinus().mul(.335)).clamp()
  const ribs=x.add(sin(y.mul(11.31).add(x.mul(6.283))).mul(.014)).add(map.b.sub(.5).mul(.044))
  const main=tooth(ribs,.027).mul(s(.047,.327,y))
  const left=abs(fract(ribs.add(.5)).sub(.5))
  const shoulder=s(.026,.37,left)
  const hand=y.mul(12.3).sub(left.mul(y).mul(2.64)).add(patches.g.mul(.69))
  const lace=tooth(hand.add(map.y.mul(.231)),.078).mul(s(.19,.57,y))
  const needle=tooth(hand.mul(3.21).add(map.z.mul(1.91)),.113)
  const veins=main.add(lace.mul(.53)).add(needle.mul(.144)).clamp().mul(one(corrugation.mul(.92)))
  const cyan=vec3(.276,.382,.074)
  const cuticle=mix(colour.mul(mottled.mul(.633).add(.512)),cyan,veins.mul(.728).mul(one(rim)))
    .mul(one(fold.mul(grain.b.mul(.415).add(.104))))
  const rot=s(.648,.835,map.r.mul(.73).add(map.b.mul(.27)))
  const sub=mix(cuticle,vec3(.379,.226,.103),rot.mul(.596))
  // The moving part of the lamina takes the light with it. Keep the
  // original smooth normals around the narrow, rolled return of the lip.
  const waterFace=normalize(cross(dFdx(P),dFdy(P)))
  const tilted=mix(N,waterFace.mul(dot(waterFace,N).sign()),s(.002,.047,sink).mul(one(fold)).mul(.185))
  const direct=normalize(tilted.add(vec3(map.g.sub(.5),.01,map.b.sub(.5)).mul(.133))
    .add(vec3(grain.g.sub(.5),grain.r.sub(.5),grain.b.sub(.5)).mul(.082)))
  const glitter=cos(x.mul(12.56).add(y.mul(3.8))).mul(.032).add(.389).add(s(.006,.103,sink).mul(.256))
  const rimFlash=s(.979,.998,fold).mul(.34).mul(map.g)
  const spark=veins.add(rimFlash).mul(U.energy).mul(one(U.day)).mul(s(.051,.741,y)).mul(padPulse).mul(.071)
  const dew=s(.68,.813,map.b.mul(.66).add(grain.g.mul(.425)))
  const flicker=pow(abs(dot(direct,normalize(dir.sub(vec3(.15,.517,.85))))),11).mul(.038).add(dew.mul(.025))
  const rebounded=one(U.day).mul(vec3(.118,.31,.437)).mul(flicker).mul(one(corrugation))
  m.lily=surface('Victoria',shade(sub,direct,glitter,float(.958),.19,.016)
    .add(mix(vec3(.041,.742,.611),vec3(1,.364,.051),rim).mul(spark)).add(rebounded))
  // The rim rolls underneath the water. Displace it as one section,
  // without flattening the ribbing or lifting the submerged return.
  const hinge=attribute('hinge','float')
  const anchor=modelWorldMatrix.mul(vec4(L.x,hinge,L.z,1)).xyz
  const deficit=skinHeight(anchor.xz,U.t).add(.0105).sub(anchor.y)
  const support=deficit.add(sqrt(deficit.mul(deficit).add(.000024))).mul(.5)
  // Along the rotated local vertical, with a correction for the angle.
  const zenith=modelWorldMatrix.mul(vec4(0,1,0,0)).y
  m.lily.positionNode=L.add(vec3(0,support.sub(sink).div(max(.91,zenith)),0))
  const side=abs(q.x)
  const sideGlow=pow(side,3)
  const variegated=sin(q.x.mul(17.2).add(q.y.mul(2.619))).mul(.042).add(.957)
  const rib=colour.mul(variegated).mul(y.mul(.326).add(.729))
  const petal=shade(rib,N,float(.31),y.mul(.381).add(.619),.32,.014)
  const centre=one(s(.021,.161,length(L.xz)))
  const lucent=mix(vec3(1.652,.51,.047),vec3(1.703,1.224,.816),s(.055,.514,y))
  const light=one(U.day).mul(U.energy.mul(.463).add(.107))
    .mul(float(.127).add(centre.mul(.43)).add(sideGlow.mul(.273)).add(y.mul(.26)))
    .mul(sin(U.t.mul(.736)).mul(.098).mul(U.pulse).add(.87))
  const glow=lucent.mul(light)
  m.petal=surface('Nachtblüte',petal.add(glow))
  const bend=attribute('flex','float').mul(U.day.add(sin(U.t.mul(.517)).mul(U.pulse).mul(.023)))
  m.petal.positionNode=L.add(vec3(L.x.negate(),length(L.xz).mul(.87),L.z.negate()).mul(bend))
  m.anther=surface('Blütenstaub',shade(colour,N,float(.362),float(1),.213,.014).add(vec3(1.4,.603,.062).mul(U.energy.mul(.72).add(.06))))
}

function blossom(petal,stamen,index,r,R){
  const k=.968+.077*r()
  const base=[0,.031,0]
  stamen.sphere(off(base,0,.052,0),.038,.023,.037,[.851,.357,.026],16,8)
  const phase=r()*tau
  for(let i=0;i<30;i++){
    const dormant=i>=21
    const row=i<11?0:i<21?1:2
    const a=phase+i*2.39996+r()*.117
    const size=k*(.953+.12*r())
    const width=[.051,.042,.026][row]*size
    const reach=[.197,.141,.069][row]*size
    const h=[.071,.144,.171][row]*size
    const stir=r()*.74-.37
    const pink=index%2===0?[1,.858,.749]:[.964,.739,.724]
    const c=times(pink,.824+r()*.147)
    const rows=9,across=6
    for(let l=0;l<=rows;l++){
      const f=l/rows
      const wide=width*(.013+S(PI*Math.pow(f,.881))**.761)
      const angle=a+.171*stir*f*f
      const y=.023+h*(1-C(f*1.478))+.016*S(PI*f)
      const center=drift(base,angle,.012+reach*(f*.52+S(PI*f*.47)*.48),y)
      const shade=mid([.973,.486,.142],c,smooth(0,.66,f))
      for(let j=0;j<=across;j++){
        const v=2*j/across-1
        const hue=times(shade,.86+.144*f+.071*Math.abs(v))
        const rise=wide*(v*v*(.481-.172*f)+v*stir)
        const pt=drift(center,angle+PI/2,v*wide,rise)
        const idx=petal.v(pt,hue,v,f,(dormant?.21:.527)*(.26+.741*f))
        if(l<rows&&j<across)petal.grid(idx,across+1)
      }
    }
  }
  for(let i=0;i<46;i++){
    const angle=i*2.39
    const start=drift(base,angle,.011,.036)
    const end=drift(base,angle,.011+.04*r(),.057+.058*r())
    stamen.tube(start,end,.0029,.0019,[.911,.373,.027],4)
    stamen.sphere(end,.0031,.0062,.0034,[.977,.674,.143],5,4)
  }
}
const sites=[]
const driftPads=pond(sites)
const tips=[new T.Vector3(),new T.Vector3()]
export function settlePads(t,p,swimming,left,right,hands,pelvis){
  const reach=hands&&pelvis&&(swimming||pelvis.y<.53)&&sites.some(a=>Math.abs(p.x-a.x)+Math.abs(p.z-a.z)<5)
  if(reach)for(let i=0;i<2;i++)hands[i].getWorldPosition(tips[i])
  driftPads(t,p,swimming,left,right,reach?tips:null,pelvis)
}
function lift(y,x,z,t){
  const delta=lake(x,z,t)+.0105-y
  return .5*(delta+Math.sqrt(delta*delta+.000024))
}
const frogPoint=new T.Vector3()
export function onPad(x,z){
  for(const s of sites){
    const dx=x-s.x,dz=z-s.z
    if(dx*dx+dz*dz<s.r*s.r*.827){
      frogPoint.set(dx,.013,dz).applyQuaternion(s.root.quaternion).add(s.root.position)
      frogPoint.y+=lift(frogPoint.y,frogPoint.x,frogPoint.z,s.t??0)-submersion(s,frogPoint.x-s.u,frogPoint.z-s.v)
      return frogPoint
    }
  }
  return null
}
export function lotus(scene,m,x,z,r,bloom,j,sound){
  const random=dice(15217+j*731)
  const root=new T.Group()
  const {pad,stem,height}=victoriaPlate(x,z,r,j,random)
  const floating=pad.mesh(m.lily)
  floating.geometry.setAttribute('hinge',new T.Float32BufferAttribute(pad.footing,1))
  // Only a loaded pad or its release modifies wash (see needsUpdate below).
  const wash=new T.BufferAttribute(new Float32Array(pad.f.length),1)
  const points=floating.geometry.getAttribute('position').array
  floating.geometry.setAttribute('wash',wash)
  let bent=false
  root.add(floating)
  const string=stem.mesh(m.flat)
  string.matrixAutoUpdate=false
  const anchor=new T.Vector3(),foot=new T.Vector3(.126,-height-.18,-.21)
  const inverse=new T.Quaternion()
  string.layers.set(1)
  root.add(string)
  let flower,pollen
  if(bloom){
    const petal=new Geometry(),pistil=new Geometry()
    blossom(petal,pistil,j,random,r)
    flower=petal.mesh(m.petal)
    pollen=pistil.mesh(m.anther)
    pollen.layers.set(1)
    root.add(flower,pollen)
  }
  const padState=moor(x,z,r)
  padState.root=root
  m.padShadows.push({root,leaf:floating,flower,state:padState})
  sites.push(padState)
  root.position.set(x,.023,z)
  scene.add(root)
  let prior=0,y=.027,vy=0,wet=false
  return (t,event,eye,observer,rim)=>{
    const dist=hypot(eye.x-x,eye.z-z)
    root.visible=dist<49
    if(!root.visible)return
    if(bloom)pollen.visible=dist<14
    string.visible=dist<19
    const step=t-prior
    const dt=Math.max(0,Math.min(.132,step))
    const {dx,dz,u:px,v:pz,px:ux,pz:uz,press}=padState
    padState.t=t
    const impact=clamp(rippleAt(px,pz,t),-.016,.016)
    const level=lake(px,pz,t)
    const target=.016+level+impact*.58-.004*press
    if(step>.36||!prior||step<0){vy=0;y=target;wet=false}
    else {
      const n=Math.max(1,Math.ceil(dt*70))
      for(let i=0;i<n;i++){
        vy+=(dt/n)*(68*(target-y)-8.138*vy)
        y+=vy*dt/n
      }
    }
    prior=t
    const slopeX=lake(px+.5,pz,t)-lake(px-.5,pz,t)
    const slopeZ=lake(px,pz+.5,t)-lake(px,pz-.5,t)
    root.rotation.z=.005*C(t*1.21+j)+.77*slopeX+impact-.032*press*ux
    root.rotation.x=.008*S(t*1.55+j*.674)-.84*slopeZ+.032*press*uz-impact*.57
    root.rotation.y=.041*C(t*.49+.13*j)+dz*.217
    root.position.set(x+dx,Math.max(level+.007,y),z+dz)
    padState.event=0
    const pressed=Math.abs(padState.press)>.00015
    if(pressed||bent){
      if(pressed){
        const base=hill(px+ux*r*.974,pz+uz*r*.974)
        padState.clearance=clamp(level-base-.018,.021,.22)
        root.updateMatrix()
        const A=root.matrix.elements
        let crest=Infinity,sx=0,sz=0
        for(let i=0,k=0;i<wash.count;i++,k+=3){
          const X=points[k],Z=points[k+2]
          wash.array[i]=submersion(padState,A[0]*X+A[8]*Z,A[2]*X+A[10]*Z)
          // Test the crown of the rolled lip, not its submerged underside.
          // Use the very same hinge correction as the vertex shader.
          if(i%pad.rows!==14)continue
          const x=A[0]*X+A[8]*Z+px,z=A[2]*X+A[10]*Z+pz
          const y=A[1]*X+A[9]*Z+A[13],h=pad.footing[i]
          const above=lift(y+A[5]*h,x+A[4]*h,z+A[6]*h,t)
          const v=points[k+1]+(above-wash.array[i])/Math.max(.91,A[5])
          const ax=x+A[4]*v,az=z+A[6]*v
          const edge=y+A[5]*v-lake(ax,az,t)
          if(edge<crest){crest=edge;sx=ax;sz=az}
        }
        if(wet?crest>.003:crest<-.004){
          wet=!wet
          padState.event=wet?1:-1
          waveAt(sx,sz,t)
          rim?.(sx,sz,t,Math.atan2(sx-px,pz-sz),padState.event)
          const pan=(sx-observer.x)*C(observer.angle)+(sz-observer.z)*S(observer.angle)
          sound?.rush(wet?1440:2630,.247,wet?.051:.023,pan)
          if(!wet)sound?.note(760,1137,.141,.007,pan,.063)
        }
      }else wash.array.fill(0)
      wash.needsUpdate=true
      bent=pressed
    }
    const centre=pressed?-submersion(padState,0,0):0
    if(bloom)flower.position.y=pollen.position.y=centre
    if(string.visible){
      // Shear the flexible stalk between its fixed attachment in the mud
      // and the moving socket of the leaf, without stretching its width.
      anchor.set(foot.x-dx,foot.y-root.position.y,foot.z-dz)
        .applyQuaternion(inverse.copy(root.quaternion).invert()).sub(foot)
      anchor.y-=centre
      anchor.divideScalar(foot.y+.008)
      string.matrix.set(
        1,anchor.x,0,.008*anchor.x,
        0,1+anchor.y,0,centre+.008*anchor.y,
        0,anchor.z,1,.008*anchor.z,
        0,0,0,1)
      string.matrixWorldNeedsUpdate=true
    }
  }
}
