import {float,texture,smoothstep as s,mix,vec2,sin,cos,dot,length} from 'three/tsl'
import {inkColour} from '../../src/nightInk.js'

// Direction along the sampled arc, not a wave sliding across world XZ.
// Both taps use the existing scan array. The spare alphas are filtered
// together with the other material layers once at load time.
export function underground(U,atlas,uv,field,region,old,soil,rootAO,moisture,plate){
  const area=soil.area.mul(U.grove.w).mul(U.localBio.w)
  const lookup=layer=>texture(atlas,uv).depth(layer).a.mul(255/127).sub(128/127)
  const path=vec2(lookup(8),lookup(9))
  const strength=length(path)
  const flow=path.div(strength.max(.058))
  // Time is constant over a frame. Quiet mode holds a subdued trace.
  const clock=U.t.mul(.881)
  const phase=clock.add(sin(clock.mul(.437)).mul(.27))
  const cursor=vec2(cos(phase),sin(phase))
  const head=dot(flow,cursor).clamp()
  const back=dot(flow,vec2(cursor.x.mul(.82).add(cursor.y.mul(.57)),
    cursor.y.mul(.82).sub(cursor.x.mul(.57)))).clamp()
  const crest=head.mul(head)
  const pulse=crest.mul(crest).mul(crest).mul(crest)
  const breath=old.crest.mul(old.crest).mul(float(2.6).sub(old.crest.mul(1.6)))
  const level=mix(U.localBio.z,float(1),breath)
  const glow=pulse.mul(breath.mul(.62).add(.68)).add(back.mul(back).mul(back).mul(.245))
  const hue=inkColour(region,{crest:mix(breath,pulse,U.pulse.mul(.75)),gain:float(1)})
  const gain=mix(float(.36),level.mul(1.071).add(glow.mul(2.07)),U.pulse)
  // Leaves and raised chips interrupt the fine core. The soft foot can
  // still be seen in a damp crevice on the other side of a chip.
  const covered=soil.debris.mul(.869).max(soil.gravelCover.mul(1.21)).clamp()
  const aperture=covered.mul(-.69).add(1).mul(rootAO.mul(.61).add(.39).clamp())
  // Keep the full resolution distance field as the line. The lower
  // resolution phase map only modulates it, never widens the strand.
  const core=field.mul(aperture).mul(gain.mul(.84).add(.21))
  const film=soil.sheen.mul(.62).add(soil.pocket.mul(.71)).add(moisture.mul(.41))
  const edge=strength.mul(.046).mul(film.add(.681)).mul(gain)
    .mul(covered.mul(-.69).add(1))
  // The actual integrated coverage one to two centimetres away. Light
  // catches damp soil and the lip of a cavity before the core is visible.
  const blur=texture(plate,uv).level(2.84)
  const scatter=blur.r.add(blur.g.mul(.84)).mul(film.add(.185))
    .mul(gain.mul(.106)).mul(covered.mul(-.41).add(1)).mul(rootAO)
  const buried=hue.mul(core.add(edge).add(scatter))
  return mix(inkColour(region,old).mul(field),buried,area)
}
