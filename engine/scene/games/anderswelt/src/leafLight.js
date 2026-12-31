import {abs, float, max, mix, smoothstep as s, vec3} from 'three/tsl'

// Keep leaf thickness separate from both albedo and alpha coverage. Pigment
// is already graded by shoot order in herbarium, by pinna in underwood and
// by individual leaflet in the crown atlas. It is stable across LODs.
export function greenBlade(tint,vein=0,pinna=false){
  const live=s(-.045,.065,tint.g.sub(tint.r))
  // Palm and fern pinnae carry much less red than the broad plates.
  const young=pinna?s(.136,.347,tint.g):s(.165,.405,tint.g.mul(.77).add(tint.r.mul(.46)))
  return {live,young,vein}
}

export function botanicalBlade(tint,plate,uv){
  // The atlas encodes raised vascular tissue in the red and blue channels.
  // Exclude the curled, oxidised margin and leave the night ink independent.
  const vascular=s(.503,.666,plate.r).mul(s(.532,.68,plate.b))
  const mid=s(.001,.019,abs(uv.x.sub(.5))).oneMinus()
  return greenBlade(tint,max(vascular.mul(.74),mid.mul(.94)))
}

export function crownBlade(ink,live){
  // spray.js paints midribs at (133,132) and bends the two halves away
  // from that slope. Use the existing filtered signals, not UVs of the
  // entire branch card. Brown twigs do not transmit the leaf colour.
  const flat=abs(ink.g.sub(133/255)).add(abs(ink.b.sub(132/255)))
  const vein=s(.003,.023,flat).oneMinus().mul(s(.52,.75,ink.r)).mul(.57)
  return {live,young:s(.398,.812,ink.r),vein}
}

// Both lighting paths use the same material response. The shadow map
// resolves leaf-on-leaf occlusion, the coarse sky field separates interior
// foliage from an isolated leaf. Never add emission or change the night pass.
export function leafResponse(tissue,day,visibility,light){
  const {live,young,vein}=tissue
  const fraction=live.mul(day)
  const shade=visibility.oneMinus().mul(light.r.mul(.66).add(light.a.mul(.34)).oneMinus())
  const pigment=mix(vec3(.82,.93,.91),vec3(1.13,1.055,.91),young)
  const shelter=vec3(1).sub(vec3(.299,.205,.046).mul(shade))
  const scatter=mix(vec3(.78,.89,.73),vec3(2.24,1.52,.62),young)
    .mul(float(1).sub(float(vein).mul(.81)))
  return {
    ambient:mix(vec3(1),pigment.mul(shelter),fraction),
    front:mix(vec3(1),pigment,fraction),
    back:mix(vec3(1),scatter,fraction)
  }
}
