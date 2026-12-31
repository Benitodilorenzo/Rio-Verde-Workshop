import {cos,mix,float,smoothstep} from 'three/tsl'
import {FLOW_FLOOR,FLOW_PERIOD} from '@forest/engine/render/sapFlow.js'

// Computed once per vertex before interpolation, including the distant pass.
// The output can only attenuate existing radiance. No extra light, draw call,
// scrolling texture or frame-to-frame state. The mirror uses the same phase.
export function sapPulse(U,phase){
 const crest=cos(phase.sub(U.t.mul(2*Math.PI/FLOW_PERIOD)))
 const breath=smoothstep(-1,1,crest).mul(1-FLOW_FLOOR).add(FLOW_FLOOR)
 return mix(float(1),breath,U.pulse)
}
