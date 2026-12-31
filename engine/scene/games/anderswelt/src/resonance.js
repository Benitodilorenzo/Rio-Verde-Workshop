import {cameraPosition as __signalEye} from 'three/tsl'
import * as T from 'three/webgpu'
import {texture3D,positionWorld as point,vec3,vec2,sin,cos,smoothstep as s,floor,fract,dot,abs,max} from 'three/tsl'

// Twenty-five small baked irradiance volumes and a world-space lookup map in
// one linear-filtered texture. The index slice selects the volume belonging to
// the nearest host, even if a different plant or the loam receives its light.
// Stored quadratures of the pulse re-create a moving contribution without a
// texture upload each frame. We accumulate red and blue-green sources separately.
const count=256,width=50,height=46,D=48, stride=width*width, slab=count*count
const {round,min,max:hi,cos:cs,sin:sn,hypot}=Math
const pick=new Float32Array(slab).fill(1e8)
const packed=new Uint8Array(slab*D*4)
let tiles=0
const field=new T.Data3DTexture(packed,count,count,D)
field.name='Licht unter der Rinde'
field.format=T.RGBAFormat
field.type=T.UnsignedByteType
field.minFilter=field.magFilter=T.LinearFilter
field.unpackAlignment=1
const center=v=>floor(v).add(.5)

export function reflectedSap(U,n){
  const pt=point.add(n.mul(.117))
  const key=texture3D(field,vec3(center(pt.xz.mul(.5)).div(256),.5/D)).mul(255)
  const id=floor(key.r.add(.5))
  const offset=vec2(fract(id.div(5)).mul(5),floor(id.div(5))).mul(width)
  const local=pt.xz.sub(key.gb.mul(2)).mul(1.75)
  const h=pt.y.sub(key.a.div(8)).mul(1.65).add(5.5)
  const uv=vec3(local.add(width/2).add(offset).div(count),h.add(1).div(D))
  const edge=max(max(abs(local.x),abs(local.y)),abs(h.sub(height/2)).add(2))
  const source=key.gb.mul(2).sub(__signalEye.xz)
  const detail=s(64,400,dot(source,source)).oneMinus()
  const vis=s(0,1,id).mul(detail).mul(0.357).mul(s(19.15,23.91,edge).oneMinus()).mul(U.energy.mul(U.breath).add(U.vision).min(1.32))
  const rgba=texture3D(field,uv)
  const phi=U.t.mul(.867).mul(U.pulse)
  const shine=dot(rgba.gb.sub(.5),vec2(cos(phi),sin(phi)))
  const warm=vec3(.063,.018,.0027).mul(rgba.r)
  const cold=vec3(.012,.063,.052).mul(rgba.a)
  return warm.add(cold).mul(shine.mul(1.09).add(.88).max(.32)).mul(vis).mul(U.innerSap.oneMinus())
}

export function storeBounce(mesh,tree=null){
  const id=++tiles
  if(id>24)throw new Error('Too many light volumes')
  const surfaces=Array.isArray(mesh)?mesh:[mesh]
  const g=surfaces[0].geometry.attributes
  const p=g.position.array,t=g.uv.array
  const home=p.slice(0,3)
  // Centre on the upper part of the stem rather than the root tip.
  let x=0,z=0,n=0,base=home[1]
  for(let i=0;i<g.position.count;i+=2){
    if(i>2&&t[2*i+1]<t[2*i-3])break
    base=min(base,p[i*3+1])
    if(p[i*3+1]<home[1]+4)continue
    x+=p[i*3];z+=p[i*3+2];n++
  }
  x=round((tree?.x??(x/n||home[0]))*.5)
  z=round((tree?.z??(z/n||home[2]))*.5)
  base=hi(0,round((tree?.y??base)*8))
  for(let a=z-8;a<=z+8;a++)for(let b=x-8;b<=x+8;b++){
    const j=a*count+b
    const d=(a+.5-z)**2+(b+.5-x)**2
    if(d>=pick[j])continue
    pick[j]=d
    packed.set([id,x,z,base],j*4)
  }
  const bank=new Float32Array(stride*height*4)
  const startX=id%5*width, startY=Math.floor(id/5)*width
  for(const surface of surfaces){
  const g=surface.geometry.attributes
  const p=g.position.array,f=g.strandInfo.array,t=g.uv.array
  for(let i=2;i<g.position.count;i+=2){
    const Y=(p[i*3+1]-base/8)*1.65+5
    if(Y<0||Y>=height)continue
    const X=(p[i*3]-2*x)*1.75+24.5,Z=(p[i*3+2]-2*z)*1.75+24.5
    if(X<0||X>=width||Z<0||Z>=width)continue
    const arc=t[2*i+1]
    const len=arc-t[2*i-3]
    if(len<=0||len>4)continue
    if(tree&&g.treeState.array[2*i]===0)continue
    const energy=f[4*i+2]*len*(1-.45*(tree?+(tree.seed===487):f[4*i+3]))*(tree?.spill??1)
    const c=f[4*i+1]
    const phase=arc*.832+f[4*i]
    const u=cs(phase)*energy, v=sn(phase)*energy
    const cx=round(X),cy=round(Y),cz=round(Z)
    for(let b=hi(0,cy-3);b<=min(height-1,cy+3);b++){
      const delta=(b-Y)*(b-Y)
      for(let d=hi(0,cz-3);d<=min(width-1,cz+3);d++){
        const w=delta+(d-Z)*(d-Z)
        if(w>=10.3) continue
        let j=(b*stride+d*width+hi(0,cx-3))*4
        const end=min(width-1,cx+3)
        for(let a=hi(0,cx-3);a<=end;a++,j+=4){
          const dr=w+(a-X)*(a-X)
          const axis=hi(0,1-dr/11)
          const gain=axis*axis/(1+1.173*dr)
          bank[j]+=gain*energy*(1-c)
          bank[j+1]+=gain*u
          bank[j+2]+=gain*v
          bank[j+3]+=gain*energy*c
        }
      }
    }
  }
  }
  for(let k=0;k<height;k++)for(let j=0;j<width;j++)for(let i=0;i<width;i++){
    const a=4*(k*stride+j*width+i), b=4*((k+1)*slab+(startY+j)*count+i+startX)
    const power=bank[a]+bank[a+3],gain=250/(.478+power)
    packed[b]=round(bank[a]*gain)
    packed[b+1]=round(127.5+bank[a+1]*gain*.388)
    packed[b+2]=round(127.5+bank[a+2]*gain*.388)
    packed[b+3]=round(bank[a+3]*gain)
  }
  field.needsUpdate=true
}
