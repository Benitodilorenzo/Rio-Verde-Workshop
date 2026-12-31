import {vec3,vec4,abs,fract,smoothstep as s,mix,normalize,texture,positionWorld as P,
  Fn,If,dFdx,dFdy} from 'three/tsl'

// Use the Hain's small rosettes at a fixed size even on vertical wood.
// The front and the side of a buttress can face almost opposite ways.
// Sample only on occupied shelves, with gradients from outside the branch.
function rosettes(sprig,w,cover){
  return Fn(()=>{
    const q=P.mul(1.63).toVar()
    const dx=dFdx(q).toVar(),dy=dFdy(q).toVar()
    const field=vec4(0,0,0,.4).toVar()
    If(cover.greaterThan(.002),()=>{
      const sample=plane=>texture(sprig,q[plane]).grad(dx[plane],dy[plane])
      const a=sample('zy').toVar(),b=sample('xz').toVar(),c=sample('xy').toVar()
      const x=vec4(0,a.g.sub(.5),a.r.sub(.5),a.b)
      const y=vec4(b.r.sub(.5),0,b.g.sub(.5),b.b)
      const z=vec4(c.rg.sub(.5),0,c.b)
      field.assign(x.mul(w.x).add(y.mul(w.y)).add(z.mul(w.z)))
    })
    return field
  })()
}

// Keep 44c1a07 as the entire substrate. Only widen existing moist beds,
// mostly along the sheltered sides of the buttresses and near the soil.
export function wetButtress({b,base,course,N,height,grit,sprig,weather,speckle,level,fleece,thick,wear}){
  const across=abs(fract(course.add(.5)).sub(.5))
  const side=s(.072,.29,across)
  const low=s(.42,3.54,height).oneMinus()
  const shelf=weather.r.mul(.43).add(speckle.r.mul(.36)).add(N.y.mul(.126))
    .add(side.mul(.082)).add(low.mul(.127)).add(grit.r.sub(.5).mul(.094))
  const bed=s(.48,.631,shelf).mul(s(.116,.47,b.coat.add(shelf.sub(.5).mul(.243))))
    .mul(s(.04,.31,height)).mul(s(2.05,4.27,height).oneMinus())
  const fresh=fleece.mul(s(.367,.628,shelf)).mul(s(.02,.23,height))
  const clump=bed.mul(level).mul(thick.add(.55)).max(fresh.mul(.73))
  const tips=rosettes(sprig,b.weights,clump.mul(b.area))
  const velvet=b.colony.mul(.48).add(vec3(.133,.201,.055))
    .mul(tips.a.mul(.465).add(.839)).mul(b.light.mul(.19).add(.849))
  // Model broad folds with the tree's actual rib coordinate. Increase
  // the existing scan's slope and self-shadow only in exposed fissures.
  const exposed=b.coat.mul(.78).oneMinus().mul(clump.oneMinus())
  const lift=side.mul(-.164).add(.091).mul(level)
  // Polish just the upward faces of a low toe. Broken contact with
  // the soil leaves the protected flanks green and the underside dark.
  const tread=wear.mul(s(.018,.089,height)).mul(s(.18,.47,height).oneMinus())
  const rub=tread.mul(s(.31,.77,N.y.add(grit.g.sub(.5).mul(.43))))
  const bare=vec3(.39,.267,.148).mul(b.light.mul(.58).add(.713))
    .mul(weather.r.mul(.43).add(.796))
  const tone=mix(mix(base,velvet,clump).mul(lift.add(1)),bare,rub.mul(.68))
  const fissure=s(.29,.877,b.ao).oneMinus().mul(exposed)
  const shade=fissure.mul(.145).add(s(.03,.54,height).oneMinus().mul(.083))
  const ao=b.ao.mul(shade.mul(level).oneMinus()).mul(tread.mul(s(-.29,.17,N.y).oneMinus()).mul(-.16).add(1))
  const slope=exposed.mul(level).mul(.134).sub(clump.mul(.74))
  const relief=b.normal.sub(N).mul(slope).add(tips.rgb.mul(clump).mul(.79))
  return {tone,ao,normal:b.normal.add(relief),diffuse:b.diffuse.add(relief),
    roughness:b.roughness.add(clump.mul(.054)).min(.99)}
}
