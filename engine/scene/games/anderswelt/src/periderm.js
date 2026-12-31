import {Fn,If,struct,dFdx,dFdy,vec2,vec3,float,positionWorld as P, texture, mix, dot, max, min, normalize,abs, pow, smoothstep as s} from 'three/tsl'

// A cambium UV line travels up to 8 m across a sail before it straightens
// into the stem. Below the bark scale the grain should stay measured in mm.
// Project the relief with the wood fibres still vertical on each bank, and
// lay it back down on the horizontal faces. Blend gradients in world space.
export function periderm(N,range,stain,rough,coarse,wood,normal,rand,vein,legacy=null){
  const w=pow(abs(N),vec3(4))
  const a=w.div(max(.0001,w.x.add(w.y).add(w.z)))
  const c=P.mul(vec3(1.066,.938,1.17)).add(rough.rgb.sub(.5).mul(.032))
  const north=vec2(c.x.add(stain.mul(.033)),c.y)
  const east=vec2(c.z.sub(stain.mul(.041)),c.y)
  const bed=vec2(c.x.mul(.78).add(c.z.mul(.46)),c.z.mul(.8).sub(c.x.mul(.47)))
  // Each projection shares coordinates for colour and normal. Keep their
  // gradients outside the material transition so mips agree on its rim.
  function project(sample){
    const n=sample(north),e=sample(east),b=sample(bed)
    const front=n(normal).rg.sub(.5),side=e(normal).rg.sub(.5),top=b(normal).rg.sub(.5)
    const grad=vec3(front,0).mul(a.z).add(vec3(0,side.y,side.x).mul(a.x))
      .add(vec3(top.x.mul(.78).sub(top.y.mul(.47)),0,top.y.mul(.8).add(top.x.mul(.46))).mul(a.y))
    const colour=k=>n(wood,k).rgb.mul(a.z).add(e(wood,k).rgb.mul(a.x)).add(b(wood,k).rgb.mul(a.y))
    return {grad,rind:colour(1),close:colour(4.82)}
  }
  function channelSet(){
    if(!legacy)return project(uv=>(map,k)=>texture(map,k?uv.mul(k):uv))
    const trio=struct({g:'vec3',r:'vec3',c:'vec3'})
    const channels=Fn(()=>{
      const sample=coord=>{
        const dx=dFdx(coord).toVar(),dy=dFdy(coord).toVar()
        return (map,k=1)=>texture(map,coord.mul(k)).grad(dx.mul(k),dy.mul(k))
      }
      const fields=project(sample)
      const g=vec3(0).toVar(),r=vec3(0).toVar(),c=vec3(0).toVar()
      If(legacy,()=>{
        g.assign(fields.grad)
        r.assign(fields.rind)
        c.assign(fields.close)
      })
      return trio(g,r,c)
    })()
    return {grad:channels.get('g'),rind:channels.get('r'),close:channels.get('c')}
  }
  const {grad,rind,close}=channelSet()
  // Lenticels in pale irregular groups on ridges. Keep only sub-centimetre
  // variation at this scale so the broad features follow the control mesh.
  const grain=texture(rand,P.xz.mul(5.631).add(P.y.mul(vec2(-2.379,6.721))))
  const grainB=texture(rand,P.xy.add(P.z.mul(vec2(.77,-.48))).mul(vec2(11.631,26.266)))
  const near=s(.026,1.5,range).oneMinus()
  const drySpot=grain.r.mul(.714).add(grainB.g.mul(.286))
  const trace=s(.683,.821,drySpot).mul(s(.405,.77,coarse.g.add(rough.g.mul(.32))))
  const tooth=grain.rgb.sub(.5).mul(.239).add(grainB.rgb.sub(.5).mul(.219)).mul(near)
  const grit=grad.mul(2.85).add(tooth)
  const wrinkles=normalize(N.add(grit.sub(N.mul(dot(grit,N)))))
  const cavities=s(.114,.463,close.g.mul(.351).add(rind.g.mul(.727)))
  const islands=s(.273,.681,rough.r.mul(.63).add(rind.g.mul(.85)).add(coarse.b.mul(.27)).sub(.164))
  const albedo=mix(rind.mul(vec3(.672,.614,.53)),rind.mul(vec3(.965,.976,.947)),islands)
    .mul(close.g.mul(.676).add(.794)).mul(cavities.mul(.243).add(.799))
    .mul(mix(float(1),drySpot.mul(.571).add(.719),near))
    .add(trace.mul(vec3(.121,.107,.069)).mul(near))
  // Some unbroken fibres must survive the blend, especially up the ridge.
  const woodMix=mix(vein,albedo,s(.0,6.9,range).oneMinus().mul(.56).add(.27))
  return {woodMix,wrinkles,cavities,trace}
}
