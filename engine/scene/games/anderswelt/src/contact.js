import {groundShadows} from '../render/imprint.js'
import {updateShelter,extraCover} from './shelter.js'
import * as T from 'three/webgpu'
import { uniform, texture, smoothstep, length, abs, max, positionWorld as point } from 'three/tsl'
import { density, edge } from './drape.js'

const width=1024, map=new Uint8Array(width*width)
const atlas=new T.DataTexture(map,width,width,T.RedFormat)
atlas.minFilter=atlas.magFilter=T.LinearFilter
atlas.generateMipmaps=false
atlas.name='Auflage des Laubs'
atlas.needsUpdate=true
const origin=uniform(new T.Vector2(-999,-999))

export function localOcclusion(){
  const q=point.xz.sub(origin).mul(density/width)
  const a=abs(q.sub(.5))
  return texture(atlas,q).r.mul(smoothstep(.34,.485,max(a.x,a.y)).oneMinus())
}
let ox=-1e6, oz=-1e6, last=''
const raster=groundShadows(width,edge)
export function updateContacts(x,z,active){
  const ids=[]
  for(const [id,g] of active)if(g.userData.imprint)ids.push(id)
  const state=(extraCover()?'L':'')+ids.join('.')
  if(last===state&&Math.abs(x-ox)<2.06&&Math.abs(z-oz)<2.06)return
  updateShelter(x,z,active)
  last=state
  ox=x;oz=z
  const x0=Math.floor(x*density)-width/2,z0=Math.floor(z*density)-width/2
  raster(map,active,x0,z0)
  origin.value.set((x0-.5)/density,(z0-.5)/density)
  atlas.needsUpdate=true
}
