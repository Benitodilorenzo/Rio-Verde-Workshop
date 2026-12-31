import { Geometry } from './mesh.js'
import { dice,tau,shore,hill,sample,smooth } from './terrain.ts'
import { positionLocal as L, vec3,vec2,texture,positionWorld as P,cameraPosition as eye,attribute,uv,mix,clamp,smoothstep as s,pow,exp,max,dot,sin,float,normalize,length } from 'three/tsl'
import * as T from 'three/webgpu'

const ridges=[
  [335,8.7,9.1,5.62],
  [373,17.1,8.3,5.7],
  [434,19.7,28,5.6],
  [488,26.8,43.2,0]
]
const {sin:sine,cos}=Math
function contour(a,j){
  const u=a+1.418*j
  const h=sine(3*u+.26)*.55+sine(7*u+1.359)*.296+cos(14*u+.119)*.133
  const fx=sine(21*u+1.313)*.24+sine(u*47+.851)*.104+cos(89*u+3.86)*.096+sine(257*u-.705)*.039
  const wave=h+fx+.88
  return ridges[j][1]+wave*ridges[j][2]*.86
}
// A continuous alluvial bank with separate overlapping stands and a deep
// wooded ridge. Occluding layers stay in place as the player changes position.
export function meanders(scene,m){
  const r=dice(710218)
  const slices=10
  for(let sector=0;sector<slices;sector++){
    const g=new Geometry(),p=new Geometry()
    for(let j=0;j<4;j++) {
      const [radius,,height,leaves]=ridges[j]
      const count=[343,287,156,127][j]
      let top=0,lo=0,sz=0
      for(let i=0;i<=count;i++){
        const a=tau*(sector+i/count)/slices
        const dx=sine(a),dz=cos(a)
        const rad=radius+cos(a*13+j)*8+sine(6*a+j*2)*9+cos(a*35+j)*2.46
        const x=243+dx*rad,z=225+dz*rad
        const u=(i+sector*count)*.565
        const h=contour(a,j)
        if(--lo<0){lo=Math.floor(r()*19)+13;sz=lo;top=r()}
        const leaf=Math.min(1,Math.sqrt(Math.max(0,1-(2*lo/sz-1)**2)))
        const edge=i===count||i===0?0:1
        const crown=edge*(.38+top*.515)*leaves*leaf+edge*leaves*.153*sine(a*217)
        const w=edge*(r()-.47)
        const y=h+edge*(.84*top+.61)*crown*.857+w*1.087
        if(j<2 && i%5===1) {
          const width=1.6+r()*3.3,dir=(r()-.5)*1.956
          const c=cos(a+dir)*width,b=-sine(a+dir)*width
          const jx=x-dx*1.33,jz=z-dz*1.33
          const y1=y+.15+1.043*r(),y2=y1+r()*2.55
          p.quad([jx-c,y1-4,jz-b],[jx+c,y1-3,jz+b],[jx-c,y2,jz-b],[jx+c,y2-.456,jz+b],[.52+r()*.77,.437,j])
        }
        const b=1-.18*j
        const v=g.v([x-dx*5,-3.6,z-dz*5],[.38,.35,j],u,0)
        g.v([x-dx*3,.11,z-dz*3],[.662,.214,j],u,.13)
        g.v([x*.998,y*.61,z*.998],[.568+w*.18,.175+.22*b,j],u,.527)
        g.v([x,y-2.37,z],[.76+b*.284,.26+.36*b,j],u,.83)
        g.v([x+dx*.74,y+.36,z+dz*.74],[1+w*.317,.546,j],u,1)
        if(i<count)for(let k=0;k<4;k++)g.grid(v+k,5)
      }
    }
    const strand=p.mesh(m.silva)
    strand.renderOrder=2
    scene.add(strand)
    const o=g.mesh(m.horizon)
    o.name='Selva'
    o.renderOrder=1
    scene.add(o)
  }
  // A low-resolution, seamless bed continues under all simplified cells.
  // Its green hills can only rise well beyond the detailed forest.
  const skirt=new Geometry()
  const step=5
  for(let z=0;z<=500;z+=step)for(let x=0;x<=500;x+=step){
    const w=sample(shore,x,z)
    const v=smooth(.6,9,w)
    const y=hill(x,z)-1.4
    const index=skirt.v([x,y,z],[.34+r()*.26,v*(.974+r()*.714),-1],x*.1,z*.1)
    if(z<500&&x<500)skirt.grid(index,101)
  }
  const base=skirt.mesh(m.hinterland)
  base.renderOrder=2
  scene.add(base)
}
export function ridgeLight(U,random,leaf,m){
  const q=uv(),t=attribute('tint','vec3')
  const d=length(P.sub(eye)),dir=normalize(P.sub(eye))
  const p=vec2(P.x.add(P.z.mul(.69)).mul(.021),P.y.mul(.028).sub(P.z.mul(.0035)))
  const shade=texture(random,p).g
  const brush=texture(random,p.mul(4.94)).g
  const leaves=texture(random,p.mul(11)).b
  const grain=brush.mul(.489).add(shade.mul(.293)).add(leaves.mul(.218))
  const ground=vec3(.029,.023,.013)
  const colour=mix(vec3(.009,.031,.028),vec3(.066,.099,.063),s(.216,.792,grain))
  const canopy=mix(ground,colour,s(.03,.14,q.y)).mul(t.r)
  const edge=pow(max(0,dot(dir,U.sun)),9)
  const sun=mix(vec3(.543,.526,.414),vec3(.793,.387,.096),U.sunset)
  const bright=canopy.mul(shade.mul(1.412).add(.176)).mul(U.day.add(.041))
    .add(sun.mul(U.day).mul(edge).mul(.055))
  const aerial=mix(vec3(.151,.234,.293),vec3(.219,.314,.391),U.rain)
    .add(sun.mul(edge).mul(.23))
  const air=mix(vec3(.0046,.0094,.0149),aerial,U.day).add(vec3(.102,.062,.141).mul(U.sunset))
  const haze=float(1).sub(exp(d.add(t.b.mul(21)).mul(U.rain.mul(-.0173).sub(.00306))))
  const low=s(.25,7.36,P.y)
  const blur=mix(haze,s(.06,.92,haze).mul(.29).add(.41),float(1).sub(low).mul(.357))
  const fill=mix(bright,air,clamp(blur.mul(1.05).add(t.b.mul(.029)))).mul(U.nightAmbient)
  const out=new T.NodeMaterial()
  out.fog=false
  out.side=T.DoubleSide
  out.name='Fernes Ufer'
  out.alphaTest=.486
  out.opacityNode=s(.24,.56,grain.add(float(.987).sub(q.y).mul(1.59)))
  out.colorNode=fill
  const crown=texture(leaf,q)
  const silva=m.silva=new T.NodeMaterial()
  silva.name='Waldsaum'
  silva.side=T.DoubleSide
  silva.colorNode=fill.mul(crown.g.mul(.48).add(.834))
  silva.opacityNode=crown.a
  silva.alphaTest=.434
  const base=m.hinterland=new T.NodeMaterial()
  base.name='Auwald'
  base.side=T.DoubleSide
  const range=length(eye.xz.sub(L.xz))
  base.positionNode=L.add(vec3(0,t.g.mul(s(55,98,range)),0))
  const occluded=vec3(.017,.041,.035).mul(grain.mul(.96).add(.327))
  const bank=mix(vec3(.015,.058,.068),occluded,s(-.79,.01,P.y))
  base.colorNode=mix(bank.mul(U.day.add(.045)),air,clamp(blur.mul(1.16))).mul(U.nightAmbient)
  return out
}
