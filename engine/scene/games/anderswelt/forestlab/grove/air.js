import {vec2,vec3,float,dot,max,mix,sqrt,exp,sin,atan,normalize,texture,Fn,If,
  smoothstep as s,positionLocal} from 'three/tsl'

// Diffuse sky, direct light and air come from the island's shared probes
// and canopy shadows. Only a well that has been awakened emits local light.
export function wellGlow(U,P,N,base,cover,leaf){
  return Fn(()=>{
    const light=vec3(0).toVar()
    If(U.grove.z.greaterThan(.0001),()=>{
      const centre=P.xz.sub(vec2(169,348.4)),radius2=dot(centre,centre)
      If(radius2.lessThan(16).and(P.y.lessThan(7.5)),()=>{
        const iris=exp(radius2.mul(-.326))
        const to=vec3(169,4.456,348.4).sub(P)
        const key=dot(N,normalize(to)).max(0)
        const depth=s(3.75,4.51,P.y)
        const upper=depth.mul(iris).mul(.218)
        const cavity=key.mul(2.173).add(.417).mul(s(.46,1.35,radius2).oneMinus())
        const wave=sin(P.y.mul(6.6).sub(U.t.mul(U.pulse).mul(1.84))).mul(.092).add(.98)
        const wash=wave.mul(upper.add(cavity)).mul(U.grove.z)
          .mul(s(5.18,7.5,P.y).oneMinus()).mul(s(6.4,16,radius2).oneMinus())
        const emitted=mix(vec3(1,.528,.126),vec3(.084,.851,.674),s(3.84,4.79,P.y).oneMinus())
        light.assign(base.mul(leaf?.937:1.438).add(.015).mul(emitted).mul(wash).mul(cover))
      })
    })
    return light
  })()
}

// In a narrow shaft the relevant reflector is the inner stone wall.
// Intersect it analytically, including the missing courses on the path side.
// The two moving normals below affect the reflected masonry and the view
// down into the shaft. Only pixels that see the water do any of this work.
export function shaftSurface(surface,U,noise,P,dir,tint,rock){
  const p=P.xz.sub(vec2(169,348.4)),u=U.t.mul(U.pulse),awake=U.grove.z
  const n=texture(noise,p.mul(1.48).add(u.mul(vec2(.0193,-.011)))).rg.sub(.5)
  const q=texture(noise,p.mul(.832).add(u.mul(vec2(-.011,.023)))).gb.sub(.5)
  const r=p.length(),side=s(.529,.663,r)
  const ripple=drop=>{
    const rel=p.sub(drop.xy),distance=rel.length(),t=drop.z
    const trail=distance.sub(t.mul(.893))
    const wave=sin(trail.mul(89)).mul(exp(trail.mul(trail).mul(-36)))
      .mul(s(.01,.12,t)).mul(s(.37,1.31,t).oneMinus())
    return rel.div(distance.max(.001)).mul(wave.mul(.106))
  }
  const rings=ripple(U.dripA).add(ripple(U.dripB))
  const gradient=n.mul(.088).add(q.mul(.084)).add(rings.mul(.786)).add(p.mul(side.mul(.074)))
    .mul(U.rain.mul(1.261).add(.82))
  const N=normalize(vec3(gradient.x,1,gradient.y))
  const ray=dir.sub(N.mul(dot(dir,N).mul(2)))
  const half=dot(p,ray.xz),a=dot(ray.xz,ray.xz).max(.0001)
  const c=dot(p,p).sub(.441)
  const hit=half.negate().add(sqrt(half.mul(half).sub(a.mul(c)).max(0))).div(a)
  const rim=p.add(ray.xz.mul(hit)),height=P.y.add(ray.y.mul(hit))
  const angle=atan(rim.y,rim.x.add(.000001))
  const unroll=angle.div(6.283185)
  const arch=vec2(unroll.mul(3),height.mul(.628))
  const mason=texture(rock,arch).rgb
  const breaks=s(-.39,.594,rim.x.add(rim.y.mul(.28))).mul(.63)
  const limit=float(5.11).sub(breaks).add(sin(angle.mul(11)).mul(.052))
  const upper=s(-.014,.016,height.sub(limit))
  const near=height.sub(4.27).mul(5.784)
  const seams=near.fract().sub(.5).abs().max(unroll.mul(12).add(near.floor().mul(.372)).fract().sub(.5).abs())
  const joints=s(.411,.49,seams).mul(.761).oneMinus()
  const hanging=s(.627,.762,texture(noise,arch.add(vec2(.037,.418))).g)
  const source=mix(vec3(.042,.083,.162),vec3(.474,.685,.842),U.day)
  const stone=mason.mul(mason).mul(1.48).add(.032)
    .mul(joints).mul(hanging.mul(.82).oneMinus())
  const branch=texture(noise,ray.xz.mul(.59).add(p.mul(.081))).rg
  const filtered=s(.36,.673,branch.r.mul(.53).add(branch.g.mul(.61)))
  const reflected=mix(stone.mul(s(3.77,4.87,height).mul(.764).add(.21)),
    filtered.mul(.939).add(.098),upper)
  const sheen=dot(ray,N).clamp().oneMinus().pow(3).mul(.674).add(.359)
  const water=vec3(.0051,.0146,.0139).mul(U.day.add(.22))
    .add(reflected.mul(source).mul(sheen).mul(U.rain.mul(-.53).add(.786)))
  // The golden strands are seen through the refracting surface. Parallax
  // shifts them relative to the rim as the player walks around it.
  const along=p.add(dir.xz.mul(.183)).add(gradient.mul(.394)).add(q.mul(.043))
  const R=along.length(),phi=atan(along.y,along.x.add(.000001))
  const curl=phi.mul(7).add(R.max(.048).log().mul(4.27)).add(n.x.mul(1.31)).sub(u.mul(.47))
  const thread=sin(curl).abs().mul(.747).add(sin(curl.mul(2).add(phi.mul(5)).add(u.mul(1.03))).abs().mul(.253))
  const flare=s(.012,.153,thread).oneMinus().mul(s(.018,.18,R)).mul(s(.18,.551,R).oneMinus())
  const tone=sin(R.mul(51).add(q.x.mul(3.13)).sub(u.mul(1.886))).mul(.061).add(.459)
  const abyss=exp(R.mul(R).mul(-12))
  const waterLight=vec3(.021,.481,.379).mul(tone).mul(abyss.mul(.82).add(.281))
  const fibres=vec3(1,.574,.127).mul(flare.mul(1.589).add(exp(R.mul(R).mul(-101)).mul(.984)))
  const gold=vec3(1,.532,.194).mul(stone).mul(upper.oneMinus()).mul(.363)
    .mul(s(3.77,4.87,height).mul(.81).add(.16))
  const light=waterLight.add(fibres).mul(tint.r.mul(.743).add(.193)).add(gold)
  const drop=tint.g.add(tint.b)
  const bead=vec3(.692,.813,.842).mul(tint.r).mul(U.day.add(awake).mul(.818).add(.096))
  const material=surface('Wasserspiegel im Schacht',mix(water.add(light.mul(awake)).mul(side.mul(-.5).add(1)),bead,drop))
  const offset=mix(awake.mul(.683),U.dripA.w.mul(tint.g).add(U.dripB.w.mul(tint.b)),drop)
  material.positionNode=positionLocal.add(vec3(0,offset,0))
  return material
}
