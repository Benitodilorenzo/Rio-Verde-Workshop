import {uniform,screenUV,vec2,vec3,float,smoothstep as s,mix,abs,dot,normalize,fract,floor,
  fwidth,length,min,max,pow,texture} from 'three/tsl'

import {shower,shutterDefault,sunlight} from './shower.js'

// The same lighting graph serves both builds. Only the editor can split
// the viewport. For shutter comparisons keep the lighting on both sides.
function createLook(editor){
 const split=uniform(-.1),sun=uniform(1),gold=uniform(shower.gold/100),glints=uniform(shower.glints/100)
 const soft=uniform(shower.soft/100),halo=uniform(shower.halo/100),blur=uniform(shutterDefault),motionOnly=uniform(0)
 const mask=editor?s(split,split.add(.0006),screenUV.x):float(1)
 const lightMask=editor?max(mask,motionOnly):mask
 function weather(rain){
   sun.value=sunlight(rain)
   gold.value=shower.gold/100;glints.value=shower.glints/100
   soft.value=shower.soft/100;halo.value=shower.halo/100
 }
 const direct=(base,U)=>mix(base,sun,lightMask.mul(U.day))
 const shutter=(base,valid)=>mix(base,blur.mul(valid).mul(mask),motionOnly)
 const lens=(value,U)=>value.mul(lightMask).mul(U.day)
 function droplet(spec,light,U){
   // A narrow solar image and a broader shoulder on the physical drop.
   // Small projected drops spread the peak across its pixel footprint.
   const spread=fwidth(light).min(.36)
   const peak=pow(light,float(72).div(spread.mul(11).add(1))).div(spread.mul(4).add(1))
   return spec.add(peak.mul(lens(glints,U)).mul(2.46))
 }
 function airGlow(local,spread,wide,center,U){
   // Weight the low-frequency neighbourhood more than the hot core.
   // Use the existing downsampled highlights, including their colour.
   const radiance=spread.mul(.52).add(wide.mul(.38)).add(local.mul(.10))
   const luminance=vec3(.24,.69,.07)
   const level=dot(radiance,luminance)
   const adjacent=s(.008,.12,level).mul(s(.06,.68,dot(center,luminance)).mul(.85).oneMinus())
   const shoulder=radiance.div(level.mul(1.65).add(1))
   return shoulder.mul(vec3(.315,.197,.080)).mul(adjacent).mul(lens(halo,U))
 }
 function contour(amount,contrast,depth,U){
   return amount.add(s(.08,.51,contrast).mul(s(2.8,5.2,depth)).mul(lens(soft,U)).mul(.36)).min(.69)
 }
 function leaf({U,dir,d,rand,visibility,normal,uv,alpha,blade,tissue,moisture}){
   const incident=dot(normal,U.sun)
   const grazing=abs(dot(normal,dir)).clamp().oneMinus()
   const through=s(-.27,.85,incident.negate()).mul(.57).add(.14)
   const forward=s(-.12,.85,dot(dir,U.sun))
   const diffuse=through.add(forward.mul(.5)).add(grazing.mul(grazing).mul(.42))
   // A narrow inner margin follows either the blade geometry or the
   // texture cutout. Average it away when the blade fits into a few pixels.
   const width=max(.0001,fwidth(uv.x))
   const margin=abs(uv.x.sub(.5))
   const side=blade?s(float(.466).sub(width.mul(.4)),float(.495).add(width.mul(.4)),margin):float(0)
   const cut=alpha?s(.035,.48,fwidth(alpha)).mul(s(.05,.62,alpha)):float(0)
   const border=max(side,cut).mul(s(.018,.19,width).oneMinus())
   const field=uv.mul(vec2(10,17))
   const id=floor(field)
   const grain=texture(rand,id.mul(vec2(49,71)).add(.5).div(256)).level(0)
   // A narrow translucent strip, rather than a constant gold contour.
   // Keep the amber edge of a weathered blade, but not a woody twig.
   const hue=mix(vec3(.357,.233,.041),vec3(.542,.367,.047),tissue.young)
   const warmth=border.mul(diffuse).mul(gold).mul(s(6,23,d).oneMinus())
     .mul(grain.r.mul(.19).add(.81)).mul(hue).mul(blade?tissue.live.mul(.44).add(.56):tissue.live)
     .mul(through.mul(.6).add(forward.mul(.28)).add(.51).min(1.12))
   // Anchored to the lamina, with no animation of UVs. The view and
   // wind move the reflection across a fixed field of water beads.
   const footprint=min(1,max(fwidth(field.x),fwidth(field.y)))
   const radius=grain.g.mul(.059).add(.043)
   const support=radius.add(footprint.mul(.62))
   const offset=fract(field).sub(grain.ba.mul(.53).add(.235))
   const area=radius.div(support)
   const bead=s(float(0),support,length(offset)).oneMinus().mul(area).mul(area)
     .mul(s(.52,.72,grain.b)).mul(s(.36,.79,footprint).oneMinus())
   const half=normalize(U.sun.sub(dir).add(vec3(0,.0001,0)))
   const gloss=abs(dot(normal,half)).clamp()
   const catchLight=pow(gloss,9).mul(1.42).add(.17)
   // Actual menisci take precedence up close. At distance leave only
   // a broad reflection instead of subpixel flashes.
   const wet=s(.41,.96,moisture).mul(glints)
   const fine=bead.mul(catchLight).mul(s(2.2,5.4,d)).mul(s(13,21,d).oneMinus()).mul(19)
   const film=pow(gloss,24).mul(.122).mul(s(1.2,4.2,d))
   // A thin film gathers around a stationary bead. A passing ripple tilts
   // its normal, moving the reflection without moving the leaf's markings.
   // Taper both the footprint and the slope before it becomes subpixel.
   const tilt=U.t.mul(1.92).add(grain.r.mul(6.28)).sub(id.y.mul(.92)).sin()
   const centre=half.xz.mul(.073).add(vec2(.027,-.048).mul(tilt))
   const spot=offset.sub(centre)
   const ripple=dot(spot,spot).mul(105).oneMinus().max(0)
   const flash=ripple.mul(ripple).mul(s(.46,.79,grain.b)).mul(s(.043,.16,footprint).oneMinus())
     .mul(s(2.9,6.1,d).oneMinus()).mul(s(.678,.94,moisture))
     .mul(gloss.mul(.29).add(.095)).mul(tilt.mul(.37).add(.63))
   const sparkle=fine.add(film).add(flash).mul(wet).mul(vec3(1,.836,.542))
   const exposure=lens(sun,U).mul(visibility).mul(U.keyHeight).mul(s(22,50,d).oneMinus())
   return sparkle.add(warmth).mul(exposure)
 }
 return {split,sun,gold,glints,soft,halo,blur,motionOnly,weather,direct,shutter,droplet,airGlow,contour,leaf,
   active:false,rain:0,wet:0,pan:0,step:null,sample:null,manual:0,regrade:null}
}
const editor=import.meta.env?.MODE==='labs'
export const forestLight=createLook(editor)
export const labLook=editor?forestLight:null
