import * as T from 'three/webgpu'
import {collectRoof,columnField,printColumns,rainRoof,rainGrid} from '../forestlab/grove/rainGrid.js'
import {leafGrid,leafSources,paintFlux} from '../forestlab/grove/leafFlux.js'
import { texture3D, positionWorld, vec3, vec2, float, dot, smoothstep as s, floor, Fn, If } from 'three/tsl'
import { trees, hill, deckUV, clamp } from './terrain.ts'
import {side,startX,startZ,sideField} from '../forestlab/grove/bounce.js'

// A low-frequency island-space field. One texel = 2m. The channels describe sky
// visibility, irradiance returned by loam and by foliage, and the light arriving
// through the upper canopy. The floor is sampled above the ground, not inside it.
// Local contact, high frequency visibility and moving light are solved separately.
const dim=250, slab=dim*dim, layers=22, count=slab*layers
const directional=typeof import.meta.env!=='undefined'&&import.meta.env.AW_WALDLABOR
const width=dim+(directional?side:0)
const field=new T.Data3DTexture(new Uint8Array(width*dim*layers*4),width,dim,layers)
field.name='Licht im Blätterdach'
field.format=T.RGBAFormat
field.type=T.UnsignedByteType
field.minFilter=field.magFilter=T.LinearFilter
field.unpackAlignment=1
export const probe=(normal,pt=positionWorld)=>{
  const p=pt.add(normal.mul(.54)).add(vec3(0,.31,0))
  const u=directional?p.x.mul(.5).min(dim-.5).div(width):p.x.mul(.002)
  return texture3D(field,vec3(u,p.z.mul(.002),p.y.add(4).mul(1/44)))
}
export function skyOpening(normal,pt=positionWorld){
  const p=pt.add(normal.mul(.54)).add(vec3(0,.31,0))
  const x=p.x.mul(.5).sub(startX).clamp(.5,side-.5).add(dim).div(width)
  const z=p.z.mul(.5).sub(startZ).clamp(.5,side-.5).div(dim)
  return texture3D(field,vec3(x,z,p.y.add(4).mul(1/44))).level(0)
}

export function imprintRoof(groups,high,extra,atlas){
  if(!directional)return
  const {density,records,area}=collectRoof(groups,high,extra)
  const {width:w,data:d}=atlas.image
  const columns=columnField(density,(x,z)=>{
    const a=Math.floor(x*w/500),b=Math.floor(z*w/500)
    return d[4*(b*w+a)+3]/255
  })
  rainRoof(columns)
  printColumns(field.image.data,width,columns)
  field.needsUpdate=true
}
// R,G,B correspond to vertical, light and strong wind. The slope
// uses the very same interpolation as runoff and audio on the CPU.
export function rainWindow(U,p,fallback=1){
  if(!directional)return float(fallback)
  const g=rainGrid
  const a=p.x.sub(g.x),b=p.z.sub(g.z),h=p.y.sub(g.y).div(g.step).max(0)
  const edge=a.min(b).min(float(g.dx-1).sub(a)).min(float(g.dz-1).sub(b)).min(float(g.dy-1).sub(h))
  const uv=vec3(a.add(dim+.5).div(width),b.add(g.j+.5).div(dim),h.add(.5).div(layers))
  const signal=texture3D(field,uv).level(0)
  const t=U.drizzle.x
  const direct=signal.r.add(signal.g.sub(signal.r).mul(t.clamp())).add(signal.b.sub(signal.g).mul(t.sub(1).clamp()))
  return float(fallback).add(direct.sub(fallback).mul(s(0,2.4,edge)).mul(U.grove.w))
}

export function imprintLeaves(groups){
  if(!directional)return
  paintFlux(leafSources(groups),field.image.data,dim)
  field.needsUpdate=true
}
// Sampled only in the illuminated receivers, at night. Do not fetch
// beyond a band edge. Leave enough room to interpolate across the seam.
export function bladeReturn(U,normal,pt=positionWorld){
  const grid=leafGrid
  return Fn(()=>{
    const z=float(0).toVar()
    const p=pt.sub(vec3(grid.x,grid.y,grid.z)).mul(grid.scale)
    const margin=p.min(vec3(grid.nx-1,grid.ny-1,grid.nz-1).sub(p))
    const fade=s(0,2,margin.x.min(margin.y).min(margin.z)).mul(U.grove.w).mul(U.localBio.x)
    If(fade.greaterThan(0),()=>{
      const band=floor(p.xz.div(grid.tile))
      const q=p.xz.sub(band.mul(grid.tile)).add(1.5)
      const row=band.y.mul(3).add(band.x).add(1).mul(side)
      const beam=texture3D(field,vec3(q.add(vec2(dim,row)).div(vec2(width,dim)),p.y.add(.5).div(layers))).level(0)
      const face=dot(normal,beam.rgb.mul(255/126).sub(128/126))
      z.assign(beam.a.mul(.56).add(face.mul(.68)).max(0).mul(fade))
    })
    return z
  })()
}

export function prepareIrradiance(){
  const occupancy=new Float32Array(count), wood=new Float32Array(count)
  const a=new Float32Array(count), sun=new Float32Array(count)
  const earth=new Float32Array(count), leaves=new Float32Array(count)
  const tmp=new Float32Array(count)
  for(let z=0;z<dim;z++)for(let x=0;x<dim;x++){
    const bx=2*x+1,bz=2*z+1, h=hill(bx,bz)
    const deck=bx>198&&bx<220&&bz>292&&bz<316?deckUV(bx,bz):null
    for(let k=0;k<layers;k++){
      const i=k*slab+z*dim+x
      const surface=clamp((h+4-k*2)*.5)
      occupancy[i]=surface;wood[i]=surface
      if(deck&&k===4&&Math.abs(deck[0])<4.2&&Math.abs(deck[1])<3.6)
        occupancy[i]=wood[i]=.87
    }
  }
  for(const tree of [...trees,{x:254.5,z:220.6,h:24,y:1,r:3.1,kind:2}]){
    const {x,z,h,y,r,kind}=tree
    const width=r>2.9?17:kind===2?5+r:kind===1?2.54:2.86+r*1.04
    const top=(h+y+4)*.5, deep=h*.174+.57
    const base=Math.max(0,Math.floor((y+4)*.5))
    const b0=Math.max(0,Math.floor((x-width)*.5)),b1=Math.min(dim-1,Math.floor((x+width)*.5))
    const c0=Math.max(0,Math.floor((z-width)*.5)),c1=Math.min(dim-1,Math.floor((z+width)*.5))
    for(let q=c0;q<=c1;q++)for(let p=b0;p<=b1;p++){
      const dx=p*2+1-x,dz=q*2+1-z
      const d2=dx*dx+dz*dz, f=d2/(width*width)
      if(f>1)continue
      const core=clamp((r+.77-Math.sqrt(d2))*.78)*clamp(r*1.66)
      const trunk=core*core
      for(let k=base;k<Math.min(layers,top+1);k++){
        const u=(k+.5-top+.45*deep)/(.63*deep)
        const i=k*slab+q*dim+p
        const dense=clamp(1-f-u*u)*(kind===1?.37:.56)
        const alpha=1-(1-dense)*(1-trunk)
        wood[i]+=trunk*(1-occupancy[i])
        occupancy[i]+=alpha*(1-occupancy[i])
      }
    }
  }
  // Diffuse sky from five upward directions plus an oblique, broad daylight cone.
  for(let k=layers-1;k>=0;k--)for(let z=0;z<dim;z++)for(let x=0;x<dim;x++){
    const i=k*slab+z*dim+x,b=i+slab
    const open=k===layers-1||x===0||x===dim-1||z===0||z===dim-1
    const sky=open?1:a[b]*.42+.145*(a[b-1]+a[b+1]+a[b+dim]+a[b-dim])
    const ray=open?1:sun[b-dim]*.61+.15*(sun[b-dim+1]+sun[b-dim-1])+.09*sun[b]
    const occ=occupancy[i]
    a[i]=sky*(1-occ)
    sun[i]=ray*(1-occ)
    const flux=sky*.29+ray*.71
    earth[i]=flux*wood[i]
    leaves[i]=flux*(occ-wood[i])
  }
  // Diffuse propagation on a six-neighbour stencil, absorbing radiance in the
  // solid volume. Keep soil and leaf spectra separate for dawn and night.
  function propagate(channel){
    for(let step=0;step<4;step++) {
      const src=step%2?tmp:channel, dst=step%2?channel:tmp
      for(let i=slab;i<count-slab;i++){
        const back=src[i-1]+src[i+1]+src[i-dim]+src[i+dim]+src[i-slab]+src[i+slab]
        const occ=occupancy[i]
        dst[i]=src[i]*(.258+occ*.693)+back*(1-occ*.91)*.104
      }
    }
  }
  propagate(earth)
  propagate(leaves)
  const d=field.image.data
  for(let i=0;i<count;i++){
    const base=4*(directional?i+Math.floor(i/dim)*side:i)
    d[base]=Math.round(255*clamp(a[i]))
    d[base+1]=Math.round(255*clamp(earth[i]*2.75))
    d[base+2]=Math.round(255*clamp(leaves[i]*4.65))
    d[base+3]=Math.round(255*clamp(sun[i]))
  }
  if(directional)sideField(d,dim,layers,occupancy,a)
  field.needsUpdate=true
}
