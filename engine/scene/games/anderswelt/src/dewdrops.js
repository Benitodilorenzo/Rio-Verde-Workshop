import * as T from 'three/webgpu'
import {Fn, attribute, vec3, positionLocal, normalLocal, normalize, dot, mix, float, texture,
  pow, clamp, smoothstep as s, max} from 'three/tsl'
import {localRain} from '../forestlab/grove/rainGrid.js'
import {moonWindow} from './shelter.js'
import {forestLight} from '../render/aesthetics.js'
import {dropBalance,volumeM3} from '@forest/engine/contact/dropBalance.ts'
import {runoff,carrierMotion,dropAnchor} from '@forest/engine/leafWater'
import {windPoint} from './island/flora/leafAir.js'
import {hingeSize} from './parting.js'
import {bed,smooth,deckUV} from './terrain.ts'
import {landing} from './island/water/depth.ts'
import {waveAt} from './water.js'

// Each moving lens carries the colour and texture address of its seat.
// Only the light reflected by its meniscus and the patch of refracted
// lamina change the colour. No opaque circle at the contact line.
export function lensMaterial({U,plates,N,dir,lights,occluder,surface,lamp}){
  const c0=attribute('capSide','vec4'),c1=attribute('capUp','vec4'),c2=attribute('capFlow','vec4')
  const rgba=attribute('leafBase','vec4')
  const optical=attribute('meniscus','vec4')
  const rise=normalize(c1.xyz),across=normalize(c0.xyz),along=normalize(c2.xyz)
  const incident=dot(N,dir.negate()).clamp()
  const edge=pow(incident.oneMinus(),3.4)
  const fresnel=edge.mul(.735).add(.021)
  const half=normalize(U.sun.sub(dir))
  const light=dot(N,half).clamp()
  const main=pow(light,112).mul(1.973).add(pow(light,12).mul(.087))
  const diff=dot(N,rise).clamp()
  const up=N.mul(incident.mul(2)).add(dir)
  const sky=s(-.27,.53,up.y)
  const lobes=up.x.mul(4.72).sub(up.z.mul(2.84)).add(up.y.mul(2.71))
  const channel=lobes.mul(1.443).sin().mul(.763).add(up.z.mul(15.34).sub(lobes).sin().mul(.24))
  const image=s(-.61,.62,channel).mul(.81).add(.32)
  const window=lights.r.mul(.67).add(.33)
  const night=moonWindow(U.sun)
  const cover=U.rain.mul(-.918).add(1)
  const direct=mix(vec3(.026,.054,.096).mul(night),vec3(3.21,2.52,1.494),U.day)
    .mul(occluder).mul(U.keyHeight).mul(forestLight.direct(cover,U))
  const reflected=mix(vec3(.002,.005,.012).mul(night),vec3(.269,.402,.562),U.day)
    .mul(sky).mul(window).mul(image)
  const ray=vec3(dot(N,across),dot(N,along),dot(dir,rise))
  const address=optical.xy.sub(ray.xy.mul(optical.zw).mul(.791))
  const lens=texture(plates,address).r.mul(1.823).add(.104)
  const base=pow(max(vec3(.0001),rgba.rgb.mul(lens)),vec3(2.2))
  const caustic=pow(dot(N,normalize(rise.mul(.69).sub(U.sun))).clamp(),6)
    .mul(diff.mul(.66).add(.34))
  const inside=base.mul(U.day.mul(.732).add(.024)).mul(window).mul(caustic.mul(3.13).add(.49))
  const softbox=pow(dot(N,normalize(vec3(.57,.917,-.19).sub(dir))).clamp(),53)
  const lightBox=softbox.mul(window).mul(U.day).mul(.841)
  // Sunlight refracted through the rounded top converges at the far
  // foot of the lens. A second, narrow line follows the leaf horizon.
  const hemisphere=dot(N,normalize(rise.mul(.817).sub(vec3(.57,.917,-.19)).sub(dir.mul(.59)))).clamp()
  const wrap=pow(hemisphere,7).mul(incident.mul(4).mul(incident.oneMinus()))
  const crescent=wrap.mul(base.mul(2.172).add(vec3(.054,.084,.053))).mul(U.day).mul(window)
  const rim=pow(s(-.08,.88,up.y),1.88).mul(edge.mul(.815).add(.103)).mul(.204)
    .mul(window).mul(U.day).mul(vec3(.819,.924,1))
  const reflection=forestLight.droplet(main,light,U).mul(direct).add(reflected.mul(fresnel.mul(.712).add(.144)))
    .add(vec3(.84,.923,1.08).mul(lightBox)).add(lamp.mul(main.mul(.24).add(.042)))
  // Keep the centre of an airborne drop transparent against dark leaves.
  const skyLight=vec3(.18,.26,.33).mul(U.day).mul(window).mul(rgba.a).mul(edge.mul(.74).add(.26))
  const col=inside.add(reflection).add(crescent).add(rim).add(skyLight)
  const veil=clamp(main.mul(.369).add(softbox.mul(.391)).add(edge.mul(.132)).add(wrap.mul(.39)).add(.32)
    .add(rgba.a.mul(edge.mul(.21).sub(.07))),.18,.928)
  const mat=surface('Tropfen auf dem Blatt',col)
  mat.positionNode=Fn(()=>{
    const x=c0.xyz,y=c1.xyz,z=c2.xyz
    const stretch=(v,k)=>v.mul(k).div(max(1e-12,dot(v,v)))
    normalLocal.assign(normalize(stretch(x,positionLocal.x).add(stretch(y,positionLocal.y)).add(stretch(z,positionLocal.z))))
    return vec3(c0.w,c1.w,c2.w).add(x.mul(positionLocal.x)).add(y.mul(positionLocal.y)).add(z.mul(positionLocal.z))
  })()
  mat.opacityNode=veil
  mat.transparent=true
  mat.side=T.FrontSide
  mat.depthWrite=false
  mat.userData.atlas=plates.image
  return mat
}

const vector=()=>new T.Vector3(),cap=1184
export function beads(scene,material,U,observe){
  const g=new T.InstancedBufferGeometry()
  const shell=new T.SphereGeometry(1,10,7)
  g.setIndex(shell.index)
  g.setAttribute('position',shell.attributes.position)
  g.setAttribute('normal',shell.attributes.normal)
  g.instanceCount=0
  const attr=name=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4)
    a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a)
    return a
  }
  const x0=attr('capSide'),y0=attr('capUp'),z0=attr('capFlow'),pigment=attr('leafBase'),optical=attr('meniscus')
  const attributes=[x0,y0,z0,pigment,optical]
  const mesh=new T.Mesh(g,material)
  mesh.frustumCulled=false
  mesh.layers.set(1)
  mesh.visible=false
  mesh.name='Blattregen'
  mesh.renderOrder=4
  scene.add(mesh)
  const X=vector(),Y=vector(),Z=vector(),here=vector()
  const account=dropBalance(observe)
  const forward=vector()
  const exposure=({x,y,z})=>{
    const [u,v]=deckUV(x,z)
    const indoor=Math.min(1,smooth(3.4,3.67,Math.max(Math.abs(u),Math.abs(v)))+smooth(5.23,6.46,y))
    return import.meta.env?.AW_WALDLABOR&&indoor>0?indoor*localRain(x,y,z):indoor
  }
  const water=runoff({atlas:material.userData.atlas,account,enterRain:incident,splash,windPoint,hingeSize,exposure})
  // Simulation lifetime is independent of the number of drawable lenses.
  // Recycle only finished flights and retain stable time order for impacts.
  const falling=[],free=[]
  let count=0,last=-1,active=0,trickles=0,landed=0,interval=0
  function retire(d){d.source=null;free.push(d)}
  const from=vector(),transport=vector()
  function place(p,r,h,length,rgb,free,s,t,du,dv){
    if(count>=cap||r<.00031)return
    x0.setXYZW(count,X.x*r,X.y*r,X.z*r,p.x)
    y0.setXYZW(count,Y.x*h,Y.y*h,Y.z*h,p.y)
    z0.setXYZW(count,Z.x*length,Z.y*length,Z.z*length,p.z)
    pigment.setXYZW(count,rgb.x,rgb.y,rgb.z,free)
    optical.setXYZW(count,s,t,du,dv)
    count++
  }
  function attached(d,sheet,f){
    const r=d.r*f
    if(r<.00036||d.normal.lengthSq()<.81)return
    const q=Math.min(1,d.speed*1.673)
    Y.copy(d.normal)
    Z.copy(d.dy).normalize()
    X.crossVectors(Y,Z).normalize()
    Z.crossVectors(X,Y)
    if(q>.029){
      const vx=d.dx.dot(X)*d.su, vz=d.dy.length()*d.sv+d.dx.dot(Z)*d.su
      const angle=Math.atan2(vx,vz)
      Z.applyAxisAngle(Y,angle)
      X.crossVectors(Y,Z)
    }
    const stretch=1+q*.572
    const v=r*(.716+.247*d.retention)/Math.sqrt(stretch)
    here.copy(d.at).addScaledVector(Y,v*.36)
    place(here,r/Math.sqrt(stretch),v,r*stretch,sheet.tone,0,d.s,d.t,
      Math.min(.021,r*.432/Math.max(.012,d.dx.length())),
      Math.min(.021,r*.394/Math.max(.012,d.dy.length())))
    active+=+(d.speed>.028)
  }
  function flight(leaf,d,id,r){
    const drop=free.pop()??{p:vector(),v:vector(),tone:vector()}
    falling.push(drop)
    drop.waterId=id;drop.r=r;drop.life=0;drop.born=interval
    drop.kind='runoff'
    drop.tone.copy(leaf.tone).multiplyScalar(.443)
    drop.s=d.s;drop.t=d.t
    return drop
  }
  function incident(leaf,id,aim,r,speed,duration){
    const drop=flight(leaf,aim,id,r)
    drop.kind='rain'
    report.emitted++
    drop.source=null
    drop.v.set(-.0641*speed+.212,-speed,.026*speed)
    drop.p.copy(aim.at).addScaledVector(drop.v,-duration)
    drop.p.y+=4.905*duration*duration
    account?.transfer(drop,'rain','flight','rain',null,drop.v.toArray(),1)
  }
  function splash(leaf,d,id,r,velocity,age,impact){
    const child=flight(leaf,d,id,r)
    child.kind='splash';child.source=leaf;child.life=age
    child.p.copy(impact).addScaledVector(d.normal,r).addScaledVector(velocity,age)
    child.p.y-=4.905*age*age
    child.v.copy(velocity);child.v.y-=9.81*age
    report.bounced++
    return child
  }
  function release(d,leaf){
    const drop=flight(leaf,d,d.waterId,d.r)
    drop.p.copy(d.at).addScaledVector(d.normal,d.r*.29)
    drop.v.copy(d.dx).multiplyScalar(d.su).addScaledVector(d.dy,d.sv).clampLength(0,1.27)
    drop.v.y=Math.min(-.044,drop.v.y)
    drop.v.add(carrierMotion(leaf,d,transport))
    drop.source=leaf
    account?.transfer(d,'film','flight','detach',dropAnchor(leaf,d),drop.v.toArray())
    trickles++
  }
  const floorHit={x:0,y:0,z:0,wet:false,tau:Infinity}
  const report=mesh.userData.stats={releasePhase:'end',count:0,moving:0,runoff:0,released:0,
    emitted:0,strikes:0,bounced:0,returned:0,receivers:0}
  // One simulation owner. Sampling each settled sheet is independent of
  // drawing the lenses, which happens once for the last substep only.
  const weather={x:0,z:0,wind:0,rain:0,t:0,step,batches:new Set(),restore:water.restore}
  if(import.meta.env?.MODE==='validation')mesh.userData.rainBatches=weather.batches
  let stamp,fast,eye
  function begin(camera,x,z,low,{realm,epoch,tick}={}){
    stamp={realm,epoch,tick}
    weather.batches.clear()
    camera.getWorldDirection(forward)
    eye=camera.position;fast=low
    return Object.assign(weather,{x,z,eye,wind:U.wind.value,rain:U.rain.value})
  }
  function step(dt,time,sub,final,reset,mark,driven){
    const {x,z,wind,rain}=weather
    const clock={...stamp,sub}
    const was=report.clock
    const jumped=was&&(was.realm!==clock.realm||was.epoch!==clock.epoch||time<last||time-last>.56||reset&&dt>0)
    report.clock=clock;interval++
    account?.begin(clock,time)
    count=active=0
    if(jumped){
      water.clear()
      for(const drop of falling){
        account?.transfer(drop,'flight','reset','clear',null,drop.v.toArray())
        retire(drop)
      }
      falling.length=0
    }
    last=time
    if(jumped)dt=0
    water(eye,x,(U.walker?.value.y??bed(x,z))+.98,z,time,dt,wind,rain,U.humidity.value,fast,
      final?attached:null,release,clock,weather.batches,mark,forward,driven)
    report.receivers=water.receivers
    report.count=count;report.moving=active
    let retained=0
    for(const d of falling){
      // A bead detaches from the corrected END pose. Its flight clock
      // starts there. Charging that interval again skips the first arc.
      const flight=d.born===interval?0:dt
      from.copy(d.p)
      d.life+=flight
      d.p.addScaledVector(d.v,flight)
      d.p.y-=4.905*flight*flight;d.v.y-=9.81*flight
      const ground=flight&&landing(floorHit,from,d.p,time,flight)
      if(flight&&water.catch(d,from,ground?floorHit.tau:undefined)){
        if(d.kind==='rain')report.strikes++
        if(d.kind==='splash')report.returned++
        landed++;retire(d);continue
      }
      if(flight&&(ground||d.life>.941)){
        const tau=ground?floorHit.tau:1
        if(ground)d.v.y+=9.81*flight*(1-tau)
        account?.transfer(d,'flight',ground?floorHit.wet?'water':'earth':'perimeter',ground?'ground':'range',null,d.v.toArray(),tau,undefined,
          ground?[floorHit.x,floorHit.y,floorHit.z]:d.p.toArray())
        if(ground&&floorHit.wet&&d.r>.0062)waveAt(floorHit.x,floorHit.z,time-flight*(1-tau))
        retire(d)
        continue
      }
      falling[retained++]=d
      if(!final)continue
      const ratio=1+Math.min(3.2,d.v.length()*.54)
      const distance=eye.distanceTo(d.p)
      const r=d.r*smooth(.17,.61,distance)*(1-smooth(3.4,5.6,distance))
      Y.copy(d.v).normalize()
      X.set(1,0,0);if(Math.abs(Y.x)>.95)X.set(0,0,1)
      Z.crossVectors(X,Y).normalize();X.crossVectors(Y,Z)
      const width=r/Math.sqrt(ratio)
      place(d.p,width,r*ratio,width,d.tone,1,d.s,d.t,0,0)
    }
    falling.length=retained
    report.allocated=retained+free.length;report.flying=retained
    if(account){
      let inAir=0
      for(const d of falling)inAir+=volumeM3(d.r)
      account.finish(water.inventory(),inAir)
    }
    if(!final)return
    report.runoff=count-report.count
    report.released=trickles;report.landed=landed
    mesh.visible=count>0
    g.instanceCount=count
    if(!count)return
    for(const attr of attributes){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,count*4)
      attr.needsUpdate=true
    }
  }
  function update(camera,x,z,time,dt,fast,clock){
    begin(camera,x,z,fast,clock)
    step(Math.max(0,dt??0),time,clock?.sub??0,true,false)
  }
  update.begin=begin
  return update
}
