import { Fn, If, vec3, clamp, float, dot, mix, normalize, abs, min, max, pow, exp, smoothstep as s, sqrt, positionWorld as point, cameraPosition as eye, texture } from 'three/tsl'
import { reflectedSap } from './resonance.js'
import {forestLight} from '../render/aesthetics.js'
import { bankLight } from './canopyGap.js'
import {flecks} from '../forestlab/grove/sunbreaks.js'
import {wellGlow} from '../forestlab/grove/air.js'
import { probe,skyOpening } from './probes.js'
import {leafResponse} from './leafLight.js'
import { shadows } from './trees.js'
const one=v=>float(1).sub(v)
const lin=v=>pow(max(vec3(.00001),v),vec3(2.2))

// Linear diffuse and glossy response. Albedo textures carry colour only.
// GGX uses a Schlick-Smith approximation, with transmitted light for thin leaves.
// Environment: a broad reflected canopy opening above the rougher sky lobe.
export function radiometry(U, rand, normal, visibility, flame,direction,environment,flames){
  const lights=probe(normal)
  const {sun,day,sunset,rain,mist,humidity}=U
  const view=normalize(eye.sub(point)), range=eye.sub(point).length()
  const daySky=vec3(.39,.542,.861).mul(one(sunset.mul(.44)))
  const charge=environment?Fn(()=>{
    const energy=vec3(0).toVar()
    const active=import.meta.env.AW_WALDLABOR?
      U.energy.mul(one(U.grove.w).add(U.localBio.y.min(1))).add(U.vision):U.energy.add(U.vision)
    If(active.greaterThan(.0001),()=>{
     energy.assign(reflectedSap(U,normal).mul(import.meta.env.AW_WALDLABOR?
       one(U.grove.w.mul(one(U.vision))).add(U.grove.w.mul(U.localBio.y.min(1)).mul(.065).mul(one(s(3.2,9,range)))):1))
    })
    return energy
  })():reflectedSap(U,normal)
  // Even under moonlight the canopy shields the forest floor. Specular
  // sky cuts are still present on a waxy lamina or a patch of wet soil.
  const moonSky=vec3(.01932,.03588,.07797)
  const sky=mix(moonSky,daySky,day)
  const salt=rain.mul(.7).add(.3)
  const star=vec3(.0614,.10833,.23322)
  const sunColor=mix(star, mix(vec3(7.81,5.51,2.88),vec3(5.58,1.92,.563),sunset),day)
    .add(vec3(1.96,.622,.133).mul(sunset)).mul(U.keyHeight).mul(U.nightAmbient)
  const rainLight=one(rain.mul(.989)).add(U.colour14.mul(.139))
  const wetGlow=forestLight.direct(rainLight,U)
  // Under the crowns a sliver of open sky can be much brighter than the
  // indirect blue fill. It still has to pass the very same visibility test.
  const local=import.meta.env.AW_WALDLABOR?
    U.grove.w.mul(one(s(17,30,point.xz.sub(vec3(176,0,345).xz).length()))):null
  const keyWeight=local?U.grove.x.mul(.13).add(U.grove.y.mul(1.08))
    .sub(s(.18,.96,rain).mul(.52)).mul(local).add(1):1
  const beamKey=local?keyWeight.mul(mix(float(1),U.groveNight.x,one(day).mul(local))):keyWeight
  const key=sunColor.mul(visibility).mul(wetGlow).mul(beamKey)
  const aperture=lights.r
  const transmission=lights.a
  const window=local?skyOpening(normal):null
  const fill=sky.mul(aperture.mul(.682).add(.153)).add(moonSky.mul(one(day)).mul(.156))
    .mul(rain.mul(.519).add(1).sub(U.colour14.mul(.61)))
    .mul(mix(lights.r.mul(.93).add(.235),float(1),day)).mul(U.nightAmbient)
    .mul(day.mul(vec3(.028,.171,.16)).add(1))
  const bounce=vec3(.231,.147,.079).mul(lights.g).add(vec3(.139,.246,.071).mul(lights.b))
    .mul(day.mul(.863).add(.025)).mul(one(rain.mul(.47)).add(U.colour14.mul(.245))).mul(U.nightAmbient)
  const solar=transmission.mul(.102).add(.004).mul(day).mul(U.nightAmbient)
  const dusk=mix(vec3(.83,.782,.598),vec3(1,.401,.171),sunset)
  const half=normalize(view.add(sun))
  const vDotH=dot(half,view).clamp()
  const glowDir=normalize(direction)
  // The emissive core is painted in display colour. Carry its broader
  // inverse-square light in linear space so a seated face can catch it.
  const halo=flames.div(flames.mul(1.46).add(1)).mul(one(day.mul(.87)))
  const fire=vec3(1,.409,.125).mul(halo)
  const fireDir=normalize(U.bonfire.sub(point).add(vec3(0,.0001,0)))
  const lamp=lin(flame).mul(1.59)
  const fwd=dot(sun,view.negate()).clamp()
  // World-space banks are slow, sheltered down in the hollows. Near contrast
  // is kept through rainfall. The water and vegetation use the same aerial veil.
  const trail=point.xz.mul(.0124).add(point.y.mul(.002)).add(U.t.mul(.00163))
  const vapour=texture(rand,trail).r
  const banks=vapour.mul(.953).add(.48).mul(one(s(-1,16,point.y)).mul(.639).add(.577))
  const density=U.fog.mul(banks).mul(day.mul(.253).add(.747)).mul(float(.00244).add(rain.mul(.00837).mul(one(U.strata14.mul(one(s(17,63,range))).mul(.88)))).add(mist.mul(.0033)))
  const airFactor=local?one(local.mul(one(s(9,31,range))).mul(rain.mul(.24).add(.39))):1
  const distance=range.mul(s(1.24,15.,range)).mul(airFactor)
  const air=one(exp(density.mul(distance).negate()))
  const horizon=mix(vec3(.00256,.00683,.0195),mix(vec3(.103,.163,.21),vec3(.248,.119,.086),sunset),day)
    .add(vec3(.05,.074,.072).mul(rain).mul(one(U.strata14.mul(.74))).mul(day)).add(vec3(.071,.032,.069).mul(sunset))
  const haze=horizon.add(vec3(.198,.145,.076).mul(pow(fwd,6)).mul(day.add(sunset)).mul(wetGlow)).mul(U.nightAmbient)
  function shade(albedo,n,rough,cover=float(1),leaf=0,shine=.039,skyAccess=1,screen=1,fireAccess=1,indirectNormal=n,branch=false,blade=null){
    const base=lin(albedo)
    const ao=float(cover)
    const r=float(rough).clamp(.142,.96)
    const nDotL=dot(n,sun)
    const nl=max(.0,nDotL)
    const nv=abs(dot(n,view)).clamp(.019,1)
    const nH=dot(n,half).clamp()
    const hemi=indirectNormal.y.mul(.396).add(.657)
    let through=1
    let indirect=fill.mul(hemi)
      .add(bounce.mul(one(n.y.mul(.53))))
      .add(dusk.mul(solar).mul(hemi))
      .add(charge.mul(.69).add(charge.mul(n.y.mul(.178))))
      .mul(ao)
    if(window){
      // The lobe is sampled with the geometric normal. Only the response
      // uses the much finer slopes of the bark, leaf or mud grains.
      const side=dot(indirectNormal.xz,window.rg.mul(255/127).sub(1)).clamp(-1,1)
      const access=window.b.mul(.82).add(window.a.mul(.18))
      const face=side.mul(.84).add(indirectNormal.y.mul(.28)).clamp(-.65,.86)
      const pocket=fill.mul(hemi).mul(face.mul(1.41).add(access.mul(.62)).sub(.079))
      const reflect=bounce.mul(side.mul(-.65).add(one(n.y).mul(.53))).mul(vec3(1.53,1.05,.74))
      // Only attenuate scattered light. Preserve a direct glitter, an actual
      // rim against the sky and the emissive markings on the blade itself.
      // skyAccess contains the moving understory height field for broad leaves.
      let response=face.mul(.93).add(access.mul(1.23)).add(.79).mul(3.5)
      if(leaf>.5){
        const openFace=s(-.17,.65,face)
        const wax=s(.04,.40,float(skyAccess))
        const under=s(.083,.78,visibility)
        const cup=openFace.mul(.26).add(wax.mul(.26)).add(.479)
        const fromSky=under.mul(.25).add(wax.mul(.134)).add(s(-.17,.73,nDotL).mul(.154))
        response=response.mul(cup).mul(fromSky.add(.63).min(1.05))
        // Limit the broad band of transmitted and reflected light on leaf
        // tissue. A small sky glint survives even when this face is dark.
        const waxKey=s(.033,.521,float(skyAccess))
        const tissue=s(.02,.84,nDotL).mul(.27).add(waxKey.mul(.24)).add(.41)
        through=mix(float(1),tissue,local.mul(one(day)))
      }
      if(branch)response=response.mul(.83)
      const lobe=fill.mul(hemi).mul(response.sub(1))
      indirect=indirect.add(mix(lobe,pocket.add(reflect),day).mul(ao).mul(local)).max(0)
    }
    const directFire=dot(n,glowDir)
    const warmth=lamp.mul(directFire.mul(.545).add(.611))
    const direct=key.mul(screen)
    const response=blade?leafResponse(blade,day,visibility,lights):null
    const front=direct.mul(nl).mul(through)
    const diffuse=response?indirect.mul(response.ambient).add(front.mul(response.front)):indirect.add(front)
    let diff=base.mul(diffuse.add(warmth.mul(fireAccess)))
    if(leaf) {
      const translucence=max(float(0),nDotL.negate()).mul(.62).add(.174)
      const subsurface=translucence.mul(pow(fwd,4).mul(.78).add(.63))
      const beam=direct.mul(base.mul(vec3(1.85,1.28,.39))).mul(subsurface).mul(leaf).mul(through)
      const skyFill=base.mul(fill).mul(.36).mul(leaf).mul(through)
      // The lower surface also receives diffuse skylight through the blade.
      // Only the part facing an actual opening transmits the sky colour.
      const backSky=response?mix(response.ambient,response.back,aperture.mul(max(0,n.y.negate()))):null
      diff=diff.add(response?beam.mul(response.back):beam).add(response?skyFill.mul(backSky):skyFill)
    }
    const a=r.mul(r), a2=a.mul(a)
    const h2=nH.mul(nH)
    const d=h2.mul(a2.sub(1)).add(1)
    const distribution=a2.div(d.mul(d).add(.000007))
    const k=r.add(1).mul(r.add(1)).mul(.125)
    const geometry=nl.div(mix(nv,float(1),k).mul(mix(nl,float(1),k)).mul(4))
    const fresnel=float(shine).add(one(shine).mul(pow(one(vDotH),5)))
    const reflection=n.mul(dot(n,view).mul(2)).sub(view)
    const canopy=texture(shadows,point.xz.add(reflection.xz.mul(11)).mul(.002)).a
    const lobe=clamp(s(-.27,.83,reflection.y).mul(canopy.mul(.89).add(.26)),0,1)
    const env=sky.mul(lobe.mul(1.23).add(aperture.mul(.19)).add(.047))
      .add(dusk.mul(day).mul(lobe).mul(.3)).mul(U.nightAmbient)
    const edgeF=float(shine).add(pow(one(nv),4).mul(.63))
    const glint=direct.mul(min(8.,distribution.mul(fresnel).mul(geometry)))
    const rim=local?local.mul(U.grove.y).mul(lobe).mul(one(r)).mul(1.45).add(1):1
    const broad=env.mul(rim).add(charge.mul(.31)).mul(edgeF).mul(leaf ? .29 : .726).mul(one(r.mul(.96))).mul(ao)
    // Sky visibility at the timber surface, independent of the first
    // bounce. A dry rafter protected by thatch sees almost no open sky.
    const leafKey=leaf?mix(float(skyAccess).mul(.866).add(.024),1,day):1
    const fireLight=Fn(()=>{
      const value=vec3(0).toVar()
      If(halo.greaterThan(.0001),()=>{
        const wrap=max(0,dot(n,fireDir).mul(.76).add(.24))
        const align=max(0,dot(n,normalize(fireDir.add(view).add(vec3(0,.0001,0)))))
        const spec=pow(align,float(76).sub(r.mul(63)))
        const wet=one(r).mul(.59).add(.068)
        const diffuse=base.mul(wrap.mul(2.42).add(.24))
        value.assign(fire.mul(diffuse.add(spec.mul(wet).mul(wrap))).mul(ao).mul(fireAccess))
      })
      return value
    })()
    if(import.meta.env.AW_WALDLABOR)diff=diff.add(wellGlow(U,point,n,base,ao,leaf))
      .add(flecks(U,rand,point,n,base,ao,leaf))
    return diff.add(glint.mul(leaf?.49:.88).mul(leafKey)).add(broad.mul(skyAccess)).add(fireLight)
      .add(bankLight(U,rand,point,n,view,r,base,ao,leaf))
  }
  const scatter=(linear)=>mix(linear,haze,air)
  // Distant clusters use the same local light field and atmosphere. At
  // subpixel leaf size a filtered backlit diffuse and a wide wax lobe are
  // more stable than the full normal map and its moving points of glare.
  function matte(visibility,n,foliage=false,coating=0,blade=null){
    const c=dot(n,sun)
    const through=max(0,c.negate()).mul(.518).add(.166)
    const direct=sunColor.mul(visibility).mul(wetGlow).mul(beamKey)
    let ambient=fill.mul(n.y.mul(.397).add(foliage?.98:.74)).add(bounce).add(dusk.mul(solar)).add(charge.mul(.69))
    if(window&&coating){
      // Preserve the main direction of the diffuse sky as detail recedes.
      // The cheap brunch has no bark normal map, so taper the response
      // through the next band before the distant silhouette takes over.
      const s0=dot(n.xz,window.rg.mul(255/127).sub(1)).clamp(-1,1)
      const face=s0.mul(.84).add(n.y.mul(.28)).clamp(-.65,.86)
      const access=window.b.mul(.82).add(window.a.mul(.18))
      const lobe=face.mul(.93).add(access.mul(1.23)).add(.79).mul(3.5)
      const weight=local.mul(one(day)).mul(one(s(12,31,point.xz.sub(U.brush.xz).length())))
      const side=foliage?s(-.17,.65,face).mul(.31).add(.63):1
      ambient=ambient.add(fill.mul(n.y.mul(.396).add(.657)).mul(lobe.mul(side).sub(1)).mul(weight).mul(coating))
    }
    const response=blade?leafResponse(blade,day,visibility,lights):null
    if(response)ambient=ambient.mul(response.ambient)
    const reflect=response?response.front.mul(max(0,c)).add(response.back.mul(through)):max(.0,c).add(foliage?through:0)
    const wrap=max(0,dot(n,fireDir).mul(.76).add(.24))
    return ambient.add(reflect.mul(direct)).add(fire.mul(wrap.mul(2.42).add(.24)))
  }
  return {shade,scatter,humidity,lights,matte,air}
}
