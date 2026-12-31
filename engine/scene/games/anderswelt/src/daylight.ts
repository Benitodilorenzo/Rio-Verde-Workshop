import {smooth,mix} from './terrain.ts'
import type {Vector3} from 'three'

// Direction through the canopy. The interval running across midnight is
// the morning of the next cycle. Both luminaries meet below the canopy at
// twilight, so the active light never has to jump over the sky.
const path = [
  [-128, .776,.278,-.536],
  [  69, .526,.663,-.73],
  [ 257, .191,.752,-.816],
  [ 395,-.126,.954,-.892],
  [ 505,-.311,.81,-.942],
  [ 647,-.682,.796,-.972],
  [ 803,-.728,.543,-.731],
  [ 940,-.793,.347,-.712],
  [1027,-.754,.211,-.807],
  [1074,-.758,.07,-.791],
  [1182,-.726,.405,-.764],
  [1381,-.563,.721,-.877],
  [1500,-.441,.777,-.893],
  [1743, .252,.799,-.974],
  [1884, .731,.493,-.734],
  [1940, .851,.129,-.557],
  [2032, .776,.278,-.536],
  [2229, .526,.663,-.73],
  [2417, .191,.752,-.816],
] as const

export function solarVector(value:number,axis:Vector3){
  const t=(value%2160+2160)%2160
  let i=0
  while(path[i+1][0]<t)i++
  const current=path[i],next=path[i+1]
  const before=path[i===0?path.length-4:i-1],after=path[i+2]
  const step=next[0]-current[0]
  const u=(t-current[0])/step
  const factor=u*u*(3-2*u)
  function hermite(j:1|2|3){
    const derivative=(next[j]-before[j])*step/(next[0]-before[0]+(i===0?2160:0))
    const end=(after[j]-current[j])*step/(after[0]-current[0])
    return mix(current[j],next[j],factor)+u*(1-u)*((1-u)*derivative-u*end)
  }
  return axis.set(hermite(1),hermite(2),hermite(3)).normalize()
}

// The last sun leaves the ground before the colour has faded from the clouds.
export function keyHeight(t:number){
  return 1-.963*smooth(1020,1080,t)*(1-smooth(1080,1177,t))
    -.961*smooth(1873,1940,t)*(1-smooth(1940,2002,t))
}
