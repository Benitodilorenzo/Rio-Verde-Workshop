import * as T from 'three/webgpu'
import {float,vec2,vec3,smoothstep,sin,cos,min,max,exp,abs,mix,normalize,positionWorld as P} from 'three/tsl'
import { dice, clamp as sat } from '../../terrain.ts'
const s = (low, hi, v) => smoothstep(float(low), float(hi), v)
const one = (v) => float(1).sub(v)

export function noiseField() {
  const size = 256,
    a = new Uint8Array(size * size * 4),
    rnd = dice(417)
  for (let channel = 0; channel < 4; channel++) {
    const oct = []
    for (let n = channel === 0 ? 4 : channel === 1 ? 10 : 28; n <= 256; n *= 2) {
      const b = new Float32Array(n * n)
      for (let j = 0; j < b.length; j++) b[j] = rnd()
      oct.push({ b, n })
    }
    for (let z = 0; z < size; z++)
      for (let x = 0; x < size; x++) {
        let f = 0,
          fac = 1,
          sum = 0
        for (const { n, b } of oct) {
          const u = (x * n) / size,
            v = (z * n) / size,
            i = u | 0,
            j = v | 0
          let s = u - i,
            t = v - j
          s *= s * (3 - 2 * s)
          t *= t * (3 - 2 * t)
          const p = (u, v) => b[(v % n) * n + (u % n)]
          f +=
            fac *
            ((p(i, j) * (1 - s) + p(i + 1, j) * s) * (1 - t) +
              (p(i, j + 1) * (1 - s) + p(i + 1, j + 1) * s) * t)
          sum += fac
          fac *= 0.59
        }
        a[4 * (z * size + x) + channel] = Math.round(255 * sat((f / sum - 0.5) * 1.47 + 0.5))
      }
  }
  const tex = new T.DataTexture(a, size, size, T.RGBAFormat)
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

export function swell(p,t){
  return sin(p.x.mul(1.38).add(p.y.mul(.82)).sub(t.mul(1.21))).mul(.018)
    .add(cos(p.y.mul(2.07).sub(p.x.mul(.4)).add(t.mul(1.55))).mul(.011))
}

export function lagoonRipples({n,t,day,rain,d,dir,U,w1,w2,swell,churn,ringShift,wake,flickers,rainlope,trail36}){
  // A low amplitude gravity wave carries the broad reflection. Capillary
  // ripples break the highlights along the wind, receding with the footprint
  // of a pixel. Radial impulses change the local slope on both crests.
  const wind = n(P.xz.mul(vec2(.057,.041)).add(vec2(.131,t.mul(.0114)))).r
  const seaBreeze = s(.275,.722,wind).mul(.67).add(.116)
    .add(day.mul(.36)).add(rain.mul(1.37))
  const capillary=n(P.xz.mul(vec2(.797,1.37)).add(vec2(t.mul(.121),t.mul(.036)))).gb.sub(.5)
  const small=one(s(3.2,22,d))
  const splay = w1.sub(.5).mul(.68).add(w2.sub(.5).mul(.41))
  const eddy=sin(P.x.mul(1.43).add(P.z.mul(.651)).add(t.mul(.531))).mul(.021)
    .add(w1.mul(.127))
  const grain = n(P.xz.mul(vec2(.316,.787)).sub(vec2(t.mul(.027),t.mul(.081))).add(eddy)).r.sub(.5)
  const distortion=vec2(w2.sub(.5).mul(.539).add(grain.mul(.58)),splay.add(grain.mul(.877)))
    .add(capillary.mul(small.mul(.29)))
    .mul(seaBreeze)
    .add(capillary.mul(.196).mul(U.swimDir.z).mul(small))
    .add(vec2(swell.mul(.067),swell.mul(.134)))
    .add(vec2(.19,1).mul(churn.sub(.46)).mul(rain.mul(.37).add(.261)))
    .add(vec2(ringShift.x.mul(.62),ringShift.y).mul(.75))
    .add(vec2(.45,1).mul(wake.add(flickers.mul(.44))))
    .add(rainlope.xy.mul(.478))
  const breeze36=U.opt36.y.mul(day.mul(.8).add(rain.mul(.5)).min(1))
    .mul(one(s(12,65,d))).mul(seaBreeze.min(1))
  const chop36=vec2(sin(P.x.mul(3.2).add(P.z.mul(.96)).sub(t.mul(2.12)).add(grain.mul(.92))),
    cos(P.z.mul(4.26).sub(P.x.mul(.83)).add(t.mul(2.64)).add(w1)))
    .mul(breeze36.mul(.146))
  const glass=distortion.add(trail36.xy).add(chop36).mul(vec2(.015,.031)).mul(one(s(19,104,d).mul(.44)))
  const slope=distortion.add(trail36.xy).add(chop36).mul(vec2(.043,.061))
  const slant=normalize(vec3(dir.x.add(slope.x),abs(dir.y).add(slope.y),dir.z.sub(slope.x.mul(.38))))
  return {wind,seaBreeze,capillary,grain,distortion,glass,slant}
}

export function lagoonMix({waterPath,depth,oblique,d,source,day,rain,fresnel,selfCone,shower,foamLine,currentPalm,flick,flickers,shine}){
  const thickness=min(waterPath,depth.mul(oblique.mul(.85).add(1)))
  const shallow=one(s(.4,1.69,waterPath)).mul(one(s(6.6,18,d)))
  const absorption=max(max(s(.41,2.38,depth),s(5,12,d).mul(one(source))).mul(one(shallow)),
    one(exp(thickness.mul(-1.166))))
  const darkWater=one(day).mul(one(rain)).mul(one(source))
  const shimmer=mix(fresnel,oblique.mul(oblique).mul(.84).add(.155),darkWater.mul(.704))
  const reflectionWeight=max(shimmer.mul(one(source.mul(.181))),selfCone.mul(.842))
    .add(shower.mul(.137)).add(foamLine.mul(.35)).add(abs(currentPalm.x).mul(.319)).clamp(.026,.965)
  const opacity=reflectionWeight.add(one(reflectionWeight).mul(absorption.mul(.965).add(.035)))
    .add(flick).add(flickers.mul(.221)).add(shine.mul(.41))
    .add(source.mul(.13)).clamp(.089,1)
  return {darkWater,reflectionWeight,opacity}
}
