import {abs, cos, exp2, float, fwidth, max, mix, sin, smoothstep as s, sqrt, texture, vec3, vec4} from 'three/tsl'

// Intensity, capillary contribution, colour travel and light under the cuticle.
export const nightInk = vec4(1,.75,.66,.048)

// Seconds, metres and linear emission. A single time envelope per surface
// keeps the trough independent of the sky, fireflies and bark animations.
export const nightRhythm=Object.freeze({
  leaves:{period:6.4,minimum:.35,toTip:2.05,toEdge:1.36},
  floor:{period:19.2,minimum:.79},
})

export function forestPulse(U,P){
  const {leaves,floor}=nightRhythm
  const front=P.x.mul(.318).add(P.z.mul(.201)).add(P.y.mul(.077))
    .add(sin(P.z.mul(.17).sub(P.x.mul(.093))).mul(.48))
  const omega=2*Math.PI/leaves.period
  const phase=U.t.mul(omega).sub(front)
  function leaf(across=0,along=0){
    // The local delay is added to the world wave, never multiplied by it.
    // At a fork both surfaces share exactly the same phase.
    const v=float(along)
    const delay=v.mul(v.mul(.22).add(.78)).mul(leaves.toTip*omega)
      .add(float(across).mul(leaves.toEdge*omega))
    const theta=phase.sub(delay)
    // Slow the receding front down without a reset at the cycle boundary.
    // The broad part of the wave keeps changing between two passing crests.
    const h=cos(theta.sub(cos(theta).oneMinus().mul(.36))).mul(.5).add(.5).clamp()
    const h2=h.mul(h),h4=h2.mul(h2),h8=h4.mul(h4)
    const crest=mix(float(.24),mix(h,h8.mul(h8),.58),U.pulse)
    return {crest,gain:crest.mul(1-leaves.minimum).add(leaves.minimum)}
  }
  const slow=cos(U.t.mul(2*Math.PI/floor.period).sub(front.mul(.48)))
    .mul(U.pulse).mul(.5).add(.5).clamp()
  return {leaf,soil:{crest:slow,gain:slow.mul(1-floor.minimum).add(floor.minimum)}}
}

// A linear-light signal. The main and secondary width profiles live in
// separate coverage channels, so the thinnest strands fade without popping.
export function inkMask(map,uv){
  const field=texture(map,uv)
  const span=fwidth(uv).mul(map.image.width)
  const footprint=max(span.x,span.y)
  const fine=field.g.mul(nightInk.y).mul(s(3,14,footprint).oneMinus())
  const area=max(field.r,fine)
  const edge=field.b.sub(128/255).mul(255/63)
  const aa=footprint.mul(.59).clamp(.73,1.08)
  const core=s(aa.negate(),aa,edge)
  const skirt=s(-1.85,.15,edge)
  // A strand narrower than a texel can fall between all four sample centres.
  // Keep its integrated coverage there. Use the distance only on resolved ribs.
  const resolved=s(.024,.23,field.r)
  const lit=mix(fine,core.mul(field.a),resolved).add(skirt.mul(nightInk.w).mul(field.a))
  return mix(lit,area,s(.56,1.46,footprint)).min(1)
}

// Keep the same linear luminance when the pigment changes colour. Thus the
// pulse alone controls the amplitude. Compute the endpoints once on the CPU.
function hue(rgb,r,b){
  const [red,green,blue]=rgb
  return vec3(r,green+((red-r)*.2126+(blue-b)*.0722)/.7152,b)
}
const jade=[.008,.84,.57],honey=[1,.264,.021]
const icy=hue(jade,.49,1.12),pearl=hue(honey,.75,.33)
export function inkColour(region,pulse){
  const colour=nightInk.z.mul(pulse.crest)
  const mint=mix(vec3(...jade),icy,colour)
  const gold=mix(vec3(...honey),pearl,colour)
  return mix(mint,gold,region).mul(pulse.gain).mul(nightInk.x)
}

// Grow both the stem and the attached forks in the same leaf coordinates.
// The drift stays within the physical ridge and falls off before the margin.
export function ribGrowth(offset,along,seed){
  const y=float(along),phase=seed.mul(23)
  const growth=sin(y.mul(19).add(phase))
  const curl=sin(y.mul(43).add(growth.mul(1.24)).sub(phase))
  const tissue=sin(y.mul(83).add(phase).add(curl.mul(1.73)))
  const shift=growth.mul(.0024).add(curl.mul(.0011)).add(tissue.mul(.00032))
    .mul(s(.01,.18,abs(offset)).oneMinus()).mul(y.mul(-.53).add(1))
  const density=growth.mul(.27).add(curl.mul(.19)).add(tissue.mul(.095)).add(.71).min(1)
  return {axis:offset.sub(shift),density,shift}
}

// One soft light distribution. Its centre and shoulders breathe together,
// with no additive highlight on top of a line. Each scale is filtered
// against the screen pixel's footprint before combining the weights.
export function midrib({axis,density},span,sigma){
  const pixel2=span.mul(span).mul(1/12)
  const d2=axis.mul(axis).mul(-.5/Math.LN2)
  function line(width){
    const variance=width.mul(width).add(pixel2)
    return exp2(d2.div(variance)).mul(width.div(sqrt(variance)))
  }
  const width=sigma.mul(density.mul(.55).add(.64))
  return line(width).mul(.235).add(line(width.mul(4.5)).mul(.118))
    .add(line(width.mul(10)).mul(.022)).mul(density)
}

// A band integrates both sides of the line even when projected below a pixel.
export function inkBand(offset,radius,span){
  const half=span.mul(.56).max(.00012)
  const v=abs(offset)
  const r=float(radius)
  return s(abs(half.sub(r)),half.add(r),v).oneMinus().mul(r.div(half).min(1))
}
