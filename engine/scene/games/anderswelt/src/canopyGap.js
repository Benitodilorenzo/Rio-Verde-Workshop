import {vec2,vec3,float,smoothstep as s,max,min,dot,sin,abs,exp,sqrt,normalize,texture,Fn,If} from 'three/tsl'
const one=x=>float(1).sub(x)
const origin=vec3(147.48,2.132,246.132)
const slant=vec2(1.09,-.843)
const axe=normalize(vec3(1.09,1,-.843))
const active=U=>one(U.day).mul(one(U.rain.mul(.914))).mul(U.ford)
const project=d=>d.xz.sub(slant.mul(d.y))

// In the opening above the windfall the moon reaches the wet bank.
// Project the same canopy edges onto the airborne mist and the wood.
export function bankLight(U,noise,P,N,view,rough,base,ao,leaf){
  return Fn(()=>{
    const colour=vec3(0).toVar()
    const rel=P.sub(origin)
    If(active(U).greaterThan(.0001).and(dot(rel,rel).lessThan(112)),()=>{
      const u=project(rel)
      const gobo=texture(noise,u.mul(.123).add(U.t.mul(.00073))).level(.9)
      const reach=one(s(19,111,dot(rel,rel)))
      const mottled=s(.27,.75,gobo.g.mul(.616).add(gobo.r.mul(.471)))
      const spot=exp(dot(u,u).mul(-.201)).mul(.697)
      const bank=P.xz.sub(vec2(145.23,248.79))
      const rake=exp(dot(bank,bank).mul(-.393)).mul(.859)
      const blue=vec3(.132,.314,.731).mul(reach).mul(spot.add(.166).add(rake)).mul(mottled.mul(.872).add(.194)).mul(U.nightAmbient)
      const half=normalize(axe.add(view))
      const shine=dot(N,half).clamp().pow(float(92).sub(rough.mul(63)))
      const key=dot(N,axe)
      const facing=leaf?max(key,key.mul(-.326)):key.max(0)
      const wash=base.mul(facing.mul(1.16).add(.277)).add(shine.mul(leaf?.133:.092))
      const lamp=U.cat.add(vec3(.135,.507,0)).sub(P)
      const radius=dot(lamp,lamp)
      const power=one(s(.01,7.91,radius)).div(radius.add(.073)).mul(.243).mul(U.wild)
      const amber=vec3(1,.304,.061).mul(power).mul(dot(N,normalize(lamp)).clamp().add(.123))
      colour.assign(blue.mul(wash).add(amber.mul(base)).mul(ao).mul(active(U)))
    })
    return colour
  })()
}

// Integrate a tapered cross section along the visible part of the ray.
// A narrow ray can be much thinner than a volume step. Analytic endpoints
// prevent flicker when the observer moves around the clearing.
export function moonShafts(U,noise,eye,march,depth){
  return Fn(()=>{
    const light=vec3(0).toVar()
    If(active(U).greaterThan(.0001),()=>{
      const initial=eye.sub(origin)
      const from=project(initial),through=project(march)
      const k=dot(through,through).max(.0017)
      const inv=float(1).div(k)
      const r=sqrt(inv)
      // The spirit writes depth to hide its own far limbs. It transmits
      // some of the shaft behind the spine. Extend the ray only inside
      // the wet clearing, close to the moving upper body.
      const surface=eye.add(march.mul(depth)).sub(U.cat)
      const along=surface.x.mul(.986).add(surface.z.mul(.167))
      const across=surface.z.mul(.986).sub(surface.x.mul(.167))
      const mist=one(s(.18,.37,abs(across))).mul(one(s(.674,.831,abs(along))))
        .mul(s(.148,.493,surface.y)).mul(one(s(.701,.87,surface.y)))
        .mul(one(s(-.61,.426,along)).mul(.803).add(.124))
      const end=min(depth.add(mist.mul(2.91).mul(U.wild)),28)
      const arm=(x,z,width)=>{
        const start=from.sub(vec2(x,z))
        const near=dot(start,through).negate().mul(inv)
        const offset=start.add(through.mul(near))
        const at=initial.add(march.mul(near.clamp(0,end)))
        const span=r.mul(width*1.382)
        const segment=s(span.negate(),span,end.sub(near)).sub(s(span.negate(),span,near.negate())).max(0)
        const energy=exp(dot(offset,offset).mul(-1.215/(width*width)))
        const rise=s(-1.26,3.83,at.y).mul(.927).add(.073)
        return segment.mul(energy).mul(rise).mul(one(s(23,87,dot(at,at))))
      }
      const glimmers=arm(.943,-.27,.046).mul(.108).add(arm(.575,-.53,.042).mul(.132))
        .add(arm(-.94,-.196,.037).mul(.122)).add(arm(-.814,-.732,.041).mul(.138))
      const main=arm(.081,-.43,.492).mul(.49).add(arm(.74,-.08,.136).mul(.426))
        .add(arm(-.724,-.342,.201).mul(.344)).add(arm(-1.238,-.471,.071).mul(.239))
        .add(arm(.39,-.73,.079).mul(.336)).add(arm(1.2,-.54,.339).mul(.255))
      const cloud=arm(0,0,2.123).mul(.327).add(arm(-3.611,1.53,.825).mul(.159))
      const nearest=dot(from,through).negate().mul(inv).clamp(0,end)
      const p=initial.add(march.mul(nearest))
      const w=U.t.mul(vec2(.0037,-.0028))
      const vapour=texture(noise,p.xy.mul(.08).sub(w).add(p.z.mul(.029))).level(.622).r
      const curl=texture(noise,p.yz.mul(.184).add(w).add(p.x.mul(.034))).level(.84)
      const breaks=s(.252,.75,curl.r.mul(.43).add(vapour.mul(.843)))
      const wind=sin(p.x.mul(1.686).add(p.z.mul(.921)).add(U.t.mul(.27))).mul(.12)
      const haze=main.mul(breaks.mul(.588).add(.432).add(wind)).add(glimmers.mul(curl.g)).add(cloud)
        .mul(vapour.mul(.837).add(.558)).mul(r.clamp(.56,1.87))
      light.assign(vec3(.044,.109,.274).mul(haze).mul(active(U)))
    })
    return light
  })()
}
