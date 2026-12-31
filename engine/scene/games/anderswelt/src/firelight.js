import * as T from 'three/webgpu'
import {cameraWorldMatrix,Fn,Loop,vec2,vec3,vec4,float,uv,attribute,abs,sin,cos,sign,fract,max,min,dot,exp,mix,
  length,smoothstep as s,pow,texture,normalize,positionWorld as P,cameraPosition as eye} from 'three/tsl'

const one=x=>float(1).sub(x)

// A single heat signal for the emitter, indirect light and the floor reflection.
// Keep the three different sources out of phase. Damping reduces the variation,
// without changing the mean exposure when accessibility settings change.
export function heat(t,wind,rain,amount,out){
  const u=t*wind
  const flutter=(a,k,p)=>{
    const l=u*k+p
    return 1+a*amount*(.47*Math.sin(l+1.23*Math.sin(.63*l))+.31*Math.cos(1.82*l+1.7)
      +.207*Math.sin(3.21*l+Math.sin(l*.51))+.37*Math.sin(.43*l+.29))
  }
  out.set(flutter(.068,6.32,.19),flutter(.223,7.96,2.38)*(1-.193*rain),flutter(.101,5.08,4.27))
}

function luminous(name,linear){
  const mat=new T.NodeMaterial()
  mat.name=name
  mat.fog=false
  mat.transparent=true
  mat.blending=T.AdditiveBlending
  mat.depthWrite=false
  mat.colorNode=vec4(linear,1)
  return mat
}

// A short ray through the actual flame volume. Each wick carries its source
// position, two half-extents and a turbulence parameter in the batch. The centre
// is fuel-rich and dark near the wick. The sides break up in the rising stream.
function fire(U,rand){
  const centre=attribute('tint','vec3'), gust=attribute('flex','float')
  const half=vec3(uv().x,uv().y,uv().x)
  const torch=s(.59,.87,gust), oil=one(s(.05,.17,gust))
  const heat=mix(mix(U.flicker.z,U.flicker.x,oil),U.flicker.y,torch)
  const clock=U.t.mul(U.wind).mul(U.pulse.mul(.77).add(.23))
  const key=gust.mul(57.7)
  const tide=clock.mul(7.11).add(key)
  const sway=vec2(sin(tide.mul(.74)).add(sin(tide.mul(1.64)).mul(.38)),cos(tide).mul(.64))
    .mul(gust.mul(.179).add(.028)).add(vec2(.245,.063).mul(torch))
  const strength=U.day.mul(-.17).add(1).mul(heat)
  const gas=Fn(()=>{
    const Q=P.sub(centre).div(half)
    const D=normalize(P.sub(eye).div(half))
    const limits=one(sign(D).mul(Q)).div(max(abs(D),vec3(.00001)))
    const step=max(0,min(min(limits.x,limits.y),limits.z)).mul(1/18)
    const stride=D.mul(step)
    const skew=vec2(sin(tide.mul(.26)),cos(tide.mul(.26)))
    const rgb=vec3(0).toVar()
    Loop(18,({i})=>{
      const p=Q.add(stride.mul(float(i).add(.5)))
      const y=p.y.mul(.5).add(.5)
      const h=y.div(heat.mul(.68).add(.32))
      const q=p.xz.sub(sway.mul(h.mul(h).mul(1.24)))
      const t=h.mul(.417).sub(clock.mul(.431)).add(key)
      const curl=texture(rand,vec2(q.x.mul(.123).add(q.y.mul(.056)),t.mul(.61))).level(0).gba.sub(.5)
      const sw=texture(rand,vec2(q.y.mul(.139).sub(q.x.mul(.034)),t.mul(.948).add(curl.x.mul(.056)))).level(0).gba.sub(.5)
      const flow=vec2(curl.x,sw.x).mul(h.mul(.643).add(.088)).mul(gust)
      const curve=q.add(flow)
      const r=length(curve).add(curl.y.add(sw.z).mul(.149).mul(gust))
      const rise=s(.021,.161,h)
      const radii=mix(float(.127),.386,rise).mul(one(s(.129,.92,h).mul(.97)))
        .add(gust.mul(sw.y.add(curl.z).mul(.208).add(curl.x.mul(.13))).mul(h.add(.17)))
      const fold=sin(dot(skew,curve).mul(16).sub(h.mul(8.13)).add(curl.x.mul(4.23)).add(tide.mul(.61)))
      const field=radii.sub(r).sub(torch.mul(h.mul(.137).add(.046)))
        .add(fold.mul(.097).mul(torch)).add(sw.x.mul(.131).mul(torch))
      const tongue=length(curve.add(skew.mul(curl.y.mul(.18).add(.235))))
      const ribbon=one(s(.049,.157,tongue.add(sw.z.mul(.188))))
        .mul(one(s(.273,.708,h))).mul(torch)
      const burn=s(.018,.091,h).mul(one(s(.68,.951,h)))
        .mul(one(s(.716,.997,y))).mul(one(s(.81,.985,length(p.xz))))
      const cone=s(.029,.371,h).add(s(.006,.173,r).mul(.69)).clamp()
      const shell=s(-.043,.044,field).add(ribbon.mul(.71)).mul(burn)
      const centre=s(-.018,.293,field).mul(one(s(.18,.63,h)))
      const edge=one(s(.022,.15,abs(field)))
      const blue=one(s(.035,.154,h)).mul(burn).mul(edge).mul(one(torch.mul(.81)))
      const colour=vec3(3.21,.383,.024).mul(one(s(.42,.91,h).mul(.81)))
        .add(vec3(6.23,4.067,1.08).mul(centre.add(ribbon.mul(.361))))
        .add(vec3(1.621,.607,.029).mul(edge))
      const mantle=vec3(1,.161,.0152).mul(one(s(-.091,.337,field.negate()))).mul(.202).mul(burn)
      rgb.addAssign(colour.mul(shell).mul(cone).add(vec3(.32,.33,1.865).mul(blue)).add(mantle))
    })
    return rgb.mul(step).mul(strength).mul(one(s(56,83,length(eye.sub(P)))))
  })()
  return luminous('Flammenkern und aufsteigende Gase',gas)
}

// Flecks leave the char in small, irregular groups and cool in flight.
function plume(U,rand){
  const phase=attribute('flex','float'),base=attribute('tint','vec3')
  const ash=s(.4,.6,base.x)
  const speed=U.wind.mul(U.pulse.mul(.76).add(.24))
  const loop=U.t.mul(speed).mul(base.y).add(phase)
  const age=fract(loop)
  const launch=loop.sub(age).mul(2.863).add(phase.mul(13.71))
  const lift=age.mul(base.z).add(.075)
  const h=lift.mul(lift)
  const side=sin(launch).mul(.041).add(cos(lift.mul(7.8).add(launch.mul(1.83))).mul(.057).mul(lift))
  const led=vec3(side.add(h.mul(.14)),lift,cos(launch).mul(.053).add(sin(lift.mul(4.6).add(launch)).mul(h).mul(.091)))
  const shape=uv().mul(2).sub(1)
  const size=mix(age.mul(.138).add(.072),mix(.004,.012,base.y.sub(.47)),ash)
  const n=shape.mul(size).mul(vec2(one(ash.mul(.54)),ash.mul(.3).add(1)))
  const uvw=shape.mul(.167).add(vec2(phase,age.mul(.197)))
  const wisps=texture(rand,uvw).g
  const halo=one(s(.11,.96,length(shape)))
  const alpha=halo.mul(s(.0,.21,age)).mul(one(s(.39,.99,age)))
  const glint=s(.28,.92,sin(launch)).mul(U.pulse)
  const coal=vec3(4.6,1.281,.068).mul(glint).mul(halo).mul(U.flicker.y)
  const vapour=mix(vec3(.037,.013,.005),vec3(.039,.042,.044),U.day)
    .mul(wisps.mul(wisps)).mul(.948)
  const mat=luminous('Harzfunken und Rauch',mix(vapour,coal,ash).mul(alpha).mul(one(s(19,31,length(eye.sub(P))))))
  mat.positionNode=attribute('position','vec3').add(led)
    .add(cameraWorldMatrix.element(0).xyz.mul(n.x)).add(cameraWorldMatrix.element(1).xyz.mul(n.y))
  mat.side=T.DoubleSide
  mat.forceSinglePass=true
  return mat
}
export function firelight(m,{U,N,rand,surface,lit}){
  m.fire=fire(U,rand)
  m.ash=plume(U,rand)
  const tint=attribute('tint','vec3')
  const k=attribute('flex','float')
  const sight=normalize(eye.sub(P)),incidence=abs(dot(N,sight)).clamp()
  const grain=texture(rand,vec2(P.x.add(P.z),P.y).mul(vec2(4.63,9.12)))
  const lamp=U.lamp.sub(P),dir=normalize(lamp)
  const brass=lit(tint.mul(grain.b.mul(.341).add(.821)),N,float(.39),.74,0,.072,.237)
  const spec=pow(dot(N,normalize(dir.add(sight))).clamp(),33)
  const sky=pow(dot(N,normalize(vec3(-.72,.44,.51).add(sight))).clamp(),52)
  const hot=vec3(1,.412,.12).mul(U.flicker.x).mul(spec.mul(1.81).add(dot(dir,N).clamp().mul(.147)))
  const gleam=hot.add(vec3(.78,.531,.267).mul(sky).mul(U.day.add(.173)))
    .mul(grain.b.mul(.417).add(.736)).mul(.042).div(dot(lamp,lamp).add(.037))
  m.brass=surface('Messing und Grünspan',brass.add(gleam))
  const rim=pow(one(incidence),2.82)
  const smear=texture(rand,uv().mul(vec2(3.64,.77)))
  // The sleeve reflects the bright opening facing the lagoon in long streaks.
  const back=N.mul(dot(sight,N).mul(2)).sub(sight)
  const slot=pow(dot(normalize(back.xz),vec2(.497,-.868)).clamp(),83)
    .add(pow(dot(normalize(back.xz),vec2(-.84,.542)).clamp(),312).mul(.73))
    .mul(one(s(.046,.729,abs(back.y))))
  const glass=vec3(.089,.146,.204).mul(U.day.add(.062)).mul(rim.mul(1.61).add(sky))
    .add(vec3(1,.383,.089).mul(U.flicker.x).mul(spec.mul(.679).add(rim.mul(.137))))
    .add(vec3(.31,.473,.68).mul(slot).mul(U.day.add(.057)))
    .add(vec3(.73,.316,.078).mul(pow(one(abs(back.y)),41))
      .mul(.024).mul(smear.r.add(slot.mul(3))))
    .mul(smear.b.mul(.431).add(.794))
  m.chimney=luminous('Geblasenes Lampenglas',glass)
  const fuel=lit(tint.mul(grain.a.mul(.324).add(.838)),N,.87,.81,0,.018,.12)
  const roll=texture(rand,uv().mul(vec2(2.16,.93)).sub(U.t.mul(vec2(0,.15)).mul(U.pulse))).g
  const incandescence=vec3(1,.138,.0052).mul(pow(k.clamp(),2.4)).mul(U.flicker.y)
    .mul(s(.293,.668,roll.mul(.48).add(grain.b.mul(.42)).add(k.mul(.19))).mul(2.61).add(.106))
  m.char=surface('Glut unter der Asche',fuel.add(incandescence))
}
