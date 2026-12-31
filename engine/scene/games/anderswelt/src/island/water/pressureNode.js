import * as T from 'three/webgpu'
import {uniform,textureLoad,ivec2} from 'three/tsl'
import {width,pressure} from './pressure.mjs'
import {N,shore,sample,smooth} from '../../terrain.ts'
const map=new T.DataTexture(pressure.data,width,width,T.RGBAFormat,T.FloatType)
map.needsUpdate=true
const origin=uniform(new T.Vector2(-1000,-1000))
// The edge texels are always zero. The same integer address is used by
// the actual sheet vertex and by each of a lily's four triangle corners.
export const localWave=p=>textureLoad(map,ivec2(p.sub(origin).clamp(0,width-1)))
const coast=(x,z)=>x<2||z<2||x>N-3||z>N-3?42:shore[x+z*N]
export function updatePressure(U,x,z,t,diving){
 const lake=x>=140&&x<=342&&z>=202&&z<=321
 const river=!diving&&!lake&&x>0&&x<N-1&&z>0&&z<N-1
 const bank=river?1-smooth(12,21,Math.abs(sample(shore,x,z))):0
 const strokes=!diving&&U.wave36.value>.5?U.swells36:null
 if(pressure.update(x,z,t,strokes,U.swimDir.value,bank,coast)){
  origin.value.set(pressure.x,pressure.z)
  map.needsUpdate=true
 }
}