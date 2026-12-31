import * as T from 'three/webgpu'
import {mix,smoothstep as s,vec2,vec3,texture,float,normalize,dot,cross,atan,asin,exp,sin,cos,pow,max,min,abs,clamp} from 'three/tsl'
import {dice} from './terrain.ts'
const one=v=>float(1).sub(v)

// An angular catalogue, independent of observer position. Small stars have
// a finite footprint. Mipmaps preserve integrated flux on a slow head turn.
// The fine sky outside the stellar disk remains visible over every azimuth.
function catalogue(){
  const W=1536,r=dice(9128506),d=new Uint8Array(W*W*4)
  const {min,max,pow,sqrt,cos,sin,PI,floor,ceil,exp,abs,round}=Math
  function deposit(x,y,r,g,b){
    x=(x+W)%W;y=(y+W)%W
    const base=4*(x+y*W)
    d[base]=min(255,d[base]+round(255*r))
    d[base+1]=min(255,d[base+1]+round(255*g))
    d[base+2]=min(255,d[base+2]+round(255*b))
    d[base+3]=255
  }
  for(let i=0;i<17351;i++){
    const u=W*r(),v=W*r(),bright=pow(r(),11)
    const temp=r(),dim=r()
    const strength=dim*dim*.048+.003+bright*.256+(i<16?.662:i<104?.22:.0)
    const disk=(.503+bright*.242)*(i<16?1.94:i<104?1.597:1)
    const halo=i<21?21:i<198?11:bright>.73?4:2
    const red=.61+.58*temp,green=.84+.165*temp,blue=1.36-.61*temp
    for(let j=-halo;j<=halo;j++)for(let k=-halo;k<=halo;k++){
      const x=round(u)+k,y=round(v)+j
      const dx=x-u,dy=y-v,rad=dx*dx+dy*dy
      let F=strength*exp(-rad/(disk*disk))
      if(halo>2)F+=strength*.042*exp(-sqrt(rad)*.8/disk)
      if(i<16)F+=.062*exp(-(min(abs(dx),abs(dy))*2.41+sqrt(rad)*.14))
      if(F>.0012)deposit(x,y,red*F,green*F,blue*F)
    }
  }
  const map=new T.DataTexture(d,W,W)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  map.name='Sternenstaub'
  return map
}
export function heavens(U,band,noise){
  const stars=catalogue()
  band.name='Sternenband'
  band.wrapT=T.ClampToEdgeWrapping
  const {sun,day,sunset,t,energy,rain}=U
  // At the lily cove the brighter bulge lies to the right, with the
  // dark rift leading to the observer's left. It turns slowly in the night.
  const centre=normalize(vec3(.406,.347,-.845))
  const tangent=normalize(vec3(-.65913,.75194,-.0079))
  const axis=normalize(cross(centre,tangent))
  const az=U.sidereal
  const starRay=ray=>import.meta.env.AW_WALDLABOR?U.starChart.mul(ray):
    vec3(ray.x.mul(cos(az)).add(ray.z.mul(sin(az))), ray.y, ray.z.mul(cos(az)).sub(ray.x.mul(sin(az))))
  const rayBand=direction=>{
    const v=starRay(direction)
    const lon=atan(dot(v,tangent),dot(v,centre))
    const lat=asin(dot(v,axis).clamp(-1,1))
    const uv=vec2(lon.mul(.1591549431).add(.5),lat.mul(.72756545).add(.5))
    const galaxy=texture(band,uv).rgb
    const dust=pow(max(vec3(.00001),galaxy),vec3(3.135)).mul(vec3(2.81,3.15,3.71))
    const nucleus=pow(max(0,dot(v,centre)),112).mul(vec3(2.734,1.715,.86)).add(1)
    const spread=v.xz.div(max(.548,v.y.add(1)))
    const field=texture(stars,spread.mul(1.71).add(vec2(.457,.731))).rgb
    const seeds=texture(stars,vec2(spread.x.mul(.79).add(spread.y.mul(.56)),spread.y.mul(.79).sub(spread.x.mul(.56))).mul(2.48)).rgb
    const flicker=sin(dot(v,vec3(951,602,816)).add(t.mul(1.38))).mul(.057).mul(U.pulse).add(.938)
    const starLight=field.mul(2.342).add(seeds.mul(.693)).mul(flicker)
    const low=s(.004,.347,direction.y)
    const night=one(s(.016,.37,day.add(sunset.mul(.34))))
    const ext=low.mul(.87).add(.13).mul(night).mul(one(rain.mul(.98)))
    const cool=mix(vec3(.819,.613,.479),vec3(.943,.975,1.08),low)
    const stripe=import.meta.env.AW_WALDLABOR?dust.mul(U.groveNight.w):dust
    return {col:stripe.mul(nucleus).mul(cool).add(starLight).mul(ext),lat,lon}
  }
  function overcast(D){
    // Projected stratiform sheet and a broken layer of smaller lit cumulus.
    const u=D.xz.div(max(.036,D.y.add(.057)))
    const drift=t.mul(.00091)
    const v=u.mul(.072).add(vec2(drift,drift.mul(-.69)))
    const mist=texture(noise,v).rgb
    const layers=texture(noise,v.mul(1.413).sub(vec2(.142,drift))).rgb
    const shapes=texture(noise,v.mul(3.68).add(drift.mul(.7))).rgb
    const micro=texture(noise,v.mul(9.371)).rgb
    const slow=mist.x.mul(.482).add(mist.y.mul(.119)).add(layers.y.mul(.244)).add(shapes.y.mul(.108))
      .add(micro.r.mul(.047))
    const thickness=s(.49,.719,slow).mul(.782).add(s(.334,.518,slow).mul(.158))
    const shadow=s(.451,.761,layers.y.mul(.521).add(mist.r.mul(.379)).add(micro.y.mul(.1)))
    return {cover:mix(thickness.mul(.73),float(.975),rain),shadow,slow}
  }
  function dome(D) {
    const {col:space,lon,lat}=rayBand(D)
    const {cover,shadow,slow}=overcast(D)
    const height=max(0,D.y)
    const ray=max(0,dot(D,sun))
    const high=s(.007,.557,height)
    const cobalt=mix(vec3(.431,.622,.957),vec3(.061,.227,.442),high)
    const vapor=pow(one(height),7)
    const drift=vec3(.563,.433,.289).mul(vapor).mul(day)
    const evening=mix(vec3(1.19,.401,.143),vec3(.077,.098,.308),s(.01,.63,height))
    const dark=mix(vec3(.0102,.0152,.0276),vec3(.00028,.000516,.00143),s(0,.386,height))
    const clean=mix(dark,cobalt,day).add(drift)
    const warm=mix(clean,evening,sunset.mul(day.mul(.36).add(.54)))
    const colour=mix(vec3(1,.861,.619),vec3(1,.516,.176),sunset)
    const corona=pow(ray,7).mul(.58).add(pow(ray,114).mul(1.23)).add(pow(ray,857).mul(3.8))
    const sunDisc=pow(ray,25891).mul(19.3).add(pow(ray,5748).mul(1.36))
    const sunOut=day.add(sunset.mul(.62)).mul(one(rain.mul(.976)))
    const sky=warm.add(colour.mul(corona.add(sunDisc)).mul(sunOut))
    const twilight=mix(vec3(.053,.108,.174),vec3(.211,.294,.369),height)
    const cloudTone=mix(vec3(1.029,.982,.931),twilight,shadow.mul(.837))
      .mul(day.mul(.87).add(.028))
      .add(colour.mul(pow(ray,12)).mul(sunOut))
      .add(vec3(.372,.138,.047).mul(sunset))
    const clouds=mix(sky,cloudTone,cover.mul(day.mul(.97).add(.03)))
    const grey=mix(vec3(.213,.258,.302),vec3(.418,.54,.643),slow).mul(day.mul(.836).add(.032))
    const rainBank=mix(vec3(.422,.471,.551),vec3(.159,.216,.259),s(.073,.737,height))
      .mul(day).mul(shadow.mul(-.327).add(1.12))
    const veil=mix(clouds,mix(grey,rainBank,day.mul(.731)),rain.mul(.926))
    // Thin filaments in the darker lanes, sharing the Milky Way's coordinates.
    const ripple=texture(noise,vec2(lon.mul(.17),lat.mul(.31)).add(t.mul(.0007))).r
    const contours=sin(lat.mul(113).add(lon.mul(14)).add(ripple.mul(12)).add(sin(lon.mul(8).sub(t.mul(.063))).mul(2.3)))
    const bands=pow(abs(contours),12).mul(vec3(.00014,.00008,.00045)).mul(energy).mul(s(.019,.48,height))
      .mul(one(rain.mul(.871))).mul(one(s(.412,.748,abs(lat))))
    return veil.add(space).add(bands)
  }
  return {dome,rayBand}
}
