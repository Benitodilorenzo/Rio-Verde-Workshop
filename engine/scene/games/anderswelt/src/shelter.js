// A small height field under the crown covers leaves below the 2 m
// irradiance cells. The field is fixed to world texels. The camera only
// Decides which part to keep in memory. An overhead leaf closes the
// narrow reflection of the moon while diffuse skylight still gets through.
import {DataTexture,RGBAFormat,LinearFilter,Vector2} from 'three/webgpu'
import {uniform,vec2,texture,abs,max,mix,smoothstep as smooth,positionWorld} from 'three/tsl'
import {ground,sample} from './terrain.ts'
import {rootedFronds} from './parting.js'
import {ceilingGrid,scale} from './shelterGrid.js'
const S=256
const data=new Uint8Array(S*S*4)
const tops=new DataTexture(data,S,S,RGBAFormat)
tops.name='Lücken zwischen den Blättern'
tops.minFilter=tops.magFilter=LinearFilter
tops.generateMipmaps=false
tops.needsUpdate=true
const origin=uniform(new Vector2(-1e3,-1e3))

const shade=new Uint8Array(S*S)
let ledges
// Attached epiphytes in the grove have no ground-level frond controller.
// Still include the upper leaves in the same 12.5 cm shelter grid.
export function setLedges(batches,U){
  const patches=[]
  for(const g of batches){
    if(!g?.p?.length)continue
    let xmin=Infinity,zmin=Infinity,xmax=-Infinity,zmax=-Infinity
    for(let i=0;i<g.p.length;i+=3){
      xmin=Math.min(xmin,g.p[i]);xmax=Math.max(xmax,g.p[i])
      zmin=Math.min(zmin,g.p[i+2]);zmax=Math.max(zmax,g.p[i+2])
    }
    patches.push({xmin,xmax,zmin,zmax,ceiling:ceilingGrid(g.p)})
  }
  ledges={patches,U}
}
export const extraCover=()=>import.meta.env?.AW_WALDLABOR&&!!ledges?.U.hainStudy
export function updateShelter(x,z,groups){
  const x0=Math.floor(x*scale)-S/2,z0=Math.floor(z*scale)-S/2
  shade.fill(0)
  function write(p){
    if(!p||p.xmin>x+22||p.xmax<x-22||p.zmin>z+22||p.zmax<z-22)return
    if(!p.ceiling)p.ceiling=ceilingGrid(p.leaf?.array,p.stem?.array)
    for(const v of p.ceiling){
      const i=(v&4095)-x0,j=(v>>>12&4095)-z0
      if(i<1||j<1||i>=S-1||j>=S-1)continue
      const k=i+j*S,h=v>>>24
      const lip=Math.max(0,h-4)
      if(h<=shade[k])continue
      shade[k]=h
      if(lip>shade[k-1])shade[k-1]=lip
      if(lip>shade[k+1])shade[k+1]=lip
      if(lip>shade[k-S])shade[k-S]=lip
      if(lip>shade[k+S])shade[k+S]=lip
    }
  }
  if(extraCover())for(const p of ledges.patches)write(p)
  for(const p of rootedFronds())write(p)
  for(const g of groups.values())write(g.userData.fronds)
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){
    const k=j*S+i
    const h=Math.round((sample(ground,(x0+i)/scale,(z0+j)/scale)+32)*256)
    data[k*4]=h>>8;data[k*4+1]=h&255
    data[k*4+2]=shade[k]
    data[k*4+3]=i&&j&&i<S-1&&j<S-1?
      (shade[k]*4+shade[k-1]+shade[k+1]+shade[k-S]+shade[k+S])>>3:0
  }
  origin.value.set((x0-.5)/scale,(z0-.5)/scale)
  tops.needsUpdate=true
}
export function moonWindow(sun,P=positionWorld){
  const st=P.xz.sub(origin).mul(scale/S)
  const edge=abs(st.sub(.5))
  const fade=smooth(.294,.467,max(edge.x,edge.y))
  const layer=texture(tops,st)
  const above=texture(tops,st.add(sun.xz.mul(.375*scale/S)))
  const height=a=>a.rg.dot(vec2(255,255/256)).sub(32)
  const h=P.y.sub(height(layer))
  const rim=layer.a.mul(255/44).sub(h)
  const ray=height(above).add(above.b.mul(255/44)).sub(P.y).sub(sun.y.mul(.375))
  const sky=smooth(.113,.617,max(rim,ray)).mul(-.938).add(1)
  const exposed=smooth(.092,1.31,h).mul(.944).add(.056)
  return mix(exposed.mul(sky),.64,fade)
}
