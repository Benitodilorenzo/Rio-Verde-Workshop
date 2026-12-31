import {vec2,vec3,float,mix,normalize,dot,smoothstep as s,max} from 'three/tsl'
import {clayUV,occlusionAt,bankAt,scanPair} from './deposit.js'

// The footpath cuts through a red mineral bed. Silt accumulates at the
// bottom of cuts and a thin green crust climbs their shaded rim. Use
// back-to-front height comparisons: a stone protrudes through a film of
// silt, but very little comes through a deep bed of decomposing leaves.
export function rainforestFloor({atlas,site,P,N,d,surface,uv,bed,point,gravel,humus,curl,
  gravelN,leafN,curlN,dirt,grain,humidity,rain,retained=rain}){
  const active=surface.g.negate().clamp()
  const area=active.mul(s(12.5,31,d).oneMinus())
  const bank=surface.g.negate().sub(1).clamp()
  const tread=surface.r,crest=uv.x,trough=uv.y
  const local=bankAt(atlas)
  const base={trap:mix(bed.z,local.trap,local.area),channel:mix(bed.y,local.channel,local.area)}
  const root=max(bed.x,base.trap.mul(.63)),stream=max(bed.y,base.channel.mul(.759))
  // Independent, non-harmonic scales. Rotate the vector field back to
  // world axes with the inverse rotation of the corresponding scan.
  function scan(layer,c,h,f,phase){
    const p=point.sub(vec2(176,347))
    const local=layer===2?clayUV(p,grain):vec2(p.x.mul(c).sub(p.y.mul(h)),p.x.mul(h).add(p.y.mul(c)))
      .mul(f).add(phase).add(grain.gr.sub(.5).mul(.042))
    const plain=local.sub(vec2(point.x.sub(P.x).mul(c).sub(point.y.sub(P.z).mul(h)),
      point.x.sub(P.x).mul(h).add(point.y.sub(P.z).mul(c))).mul(f))
    const {tone:v,relief:n}=scanPair(atlas,layer,plain,local,area.greaterThan(.0001))
    const a=n.r.sub(.5),b=n.g.sub(.5)
    const slope=vec2(a.mul(c).add(b.mul(h)),b.mul(c).sub(a.mul(h)))
    return {col:v.rgb,level:v.a,n:slope,occlusion:n.b,uv:local}
  }
  const mud=scan(0,.708,-.706,.621,vec2(.131,.742))
  const clay=scan(2,.897,.442,.456,vec2(.732,.436))
  const moss=scan(4,.326,-.945,.794,vec2(.75,.134))
  const granules=dirt.g.sub(.5).mul(.389).add(grain.b.sub(.5).mul(.41))
  const cuts=clay.level.sub(.324).mul(-.41).add(mud.level.sub(.513).mul(.297))
  const channel=trough.mul(.59).add(stream.mul(.32)).add(granules)
  const pressed=s(.273,.914,channel.add(cuts).add(tread.mul(.073)).sub(crest.mul(.389)))
  const close=area.mul(s(2.93,6.83,d).oneMinus())
  const facets=(material,tile,weight,c,h)=>{
    const oc=occlusionAt(atlas,material.uv,tile,close.mul(weight))
    const a=oc.r.mul(255/127).sub(1),b=oc.g.mul(255/127).sub(1)
    return {direction:vec2(a.mul(c).add(b.mul(h)),b.mul(c).sub(a.mul(h))),open:oc.b.mul(.68).add(oc.a.mul(.32))}
  }
  const clayCut=facets(clay,vec2(.5,0),pressed.oneMinus(),.897,.442)
  const mudCut=facets(mud,vec2(0),pressed,.708,-.706)
  const slit=clayCut.open.mul(mudCut.open).oneMinus()
  const exposed=clay.level.sub(.36).mul(1.63).add(1).clamp(.65,1.34)
  const warm=clay.col.mul(vec3(.853,.965,1.134)).add(vec3(.012,.017,.024)).mul(exposed)
  const wet=mud.col.mul(vec3(1.01,.883,.741)).mul(mud.level.mul(.336).add(.772))
  // Compacted, washed trail centres expose grey chips. The warm clay is
  // still visible through them. Damp footings keep a cooler, humic skin.
  const outer=site.outer.mul(site.scope)
  const wetBank=site.damp
  const spread=tread.mul(.72).add(crest.mul(.281)).sub(trough.mul(.199))
  const sweep=grain.g.sub(.5).mul(.82).add(dirt.r.sub(.47).mul(.607))
    .add(gravel.a.sub(.49).mul(.43)).add(spread).sub(bank.mul(.52))
  // Gravel is uncovered in patches along the walking line. The chips
  // brighten the raised side. Silt and the wet ditch keep a matt finish.
  const strip=grain.g.sub(.544).mul(.91).add(dirt.b.sub(.49).mul(.49))
    .add(gravel.a.sub(.476).mul(.374)).add(crest.mul(.24)).sub(trough.mul(.183))
  const grit=s(.152,.827,sweep.add(strip.mul(.31))).mul(outer).mul(.898).mul(pressed.mul(-.416).add(1))
  const gravelCover=grit.max(s(.573,.932,grain.r.mul(.423).add(dirt.b.mul(.294)).add(crest.mul(.217))
    .add(gravel.a.sub(.5).mul(.113)).add(clay.level.sub(.33).mul(.27))
    .add(tread.mul(.134)).sub(pressed.mul(.389))).mul(.71))
  const stones=gravel.rgb.mul(vec3(.775,.731,.632)).mul(gravel.a.mul(.32).add(.772))
  // Pale chips in the source scan are freshly broken and chalk white.
  // Where exposed to the forest floor they take up rusty iron oxides.
  const raw=mix(mix(warm,wet,pressed),stones,gravelCover)
  const ochre=s(.325,.624,raw.r.max(raw.g).max(raw.b))
  const tone=mix(vec3(1.021,1.021,.979),vec3(.779,.967,1.193),wetBank)
  const chips=grit.mul(s(-.23,.17,strip))
  const mineral=raw.mul(mix(vec3(1),vec3(.62,.498,.403),ochre))
    .mul(chips.mul(.295).add(1))
    .mul(mix(vec3(1),tone,outer))
  const mineralN=mix(mix(clay.n.mul(2.46),mud.n.mul(1.97),pressed),gravelN.mul(2.36),gravelCover)
  const mineralAO=mix(mix(clay.occlusion,mud.occlusion,pressed),gravel.a.mul(.68).add(.603),gravelCover)
  const green=s(.246,.556,root.mul(.332).add(crest.mul(.49)).add(moss.level.mul(.87))
    .add(granules).add(dirt.r.mul(.214)).sub(tread.mul(.633)).sub(stream.mul(.42)))
  const isMoss=s(-.045,.067,moss.col.g.sub(moss.col.r))
  const crust=mix(moss.col.mul(vec3(.863,.929,.786)),moss.col.mul(vec3(.872,.714,.642)),isMoss)
    .mul(vec3(1).add(vec3(-.049,.196,.073).mul(outer).mul(wetBank)))
  const pad=mix(mineral,crust,green)
  const padN=mix(mineralN,moss.n.mul(2.78),green)
  const padAO=mix(mineralAO,moss.occlusion,green)
  // Two sizes of leaf litter. Heavier, ochre leaf piles are caught by roots;
  // the smaller black and brown fragments wash into shallow depressions.
  const teeth=curl.a.sub(.517).mul(.52).add(curl.g.sub(.253).mul(.62))
  const elder=s(.34,.66,bank.add(base.trap.mul(.218)).add(teeth).add(dirt.g.sub(.5).mul(.56)).sub(moss.level.mul(.42)))
  const scatter=humus.a.sub(.5).mul(.949).add(humus.g.sub(.3).mul(.874))
  const debris=s(.123,.512,bank.mul(.837).add(base.trap.mul(.211)).add(float(1).sub(tread).mul(.256))
    .add(mix(scatter,teeth,elder)).add(granules).sub(green.mul(.212)))
  const fallen=mix(humus.rgb.mul(vec3(.935,.926,.796)),curl.rgb.mul(vec3(1.084,.923,.712)),elder)
  const occlusion=mix(padAO,mix(humus.a,curl.a,elder).mul(.783).add(.489),debris)
  const pocket=slit.mul(green.oneMinus()).mul(debris.oneMinus())
  const store=stream.mul(.66).add(pressed.mul(.64)).add(green.mul(.51)).add(pocket).add(.13).clamp()
  const splashed=max(pressed.mul(.562),trough.mul(.541)).add(max(rain,retained.mul(store)).mul(.48))
    .add(humidity.mul(.067)).add(pocket.mul(.61)).add(stream.mul(.176)).sub(crest.mul(.185)).clamp()
  const wash=mix(vec3(1.068,1.038,.969),vec3(.668,.632,.663),splashed)
    .mul(crest.mul(.221).add(.946))
  const albedo=mix(pad,fallen,debris).mul(wash).mul(grain.r.mul(.425).add(.841))
    .mul(mix(vec3(1.055,1.016,.944),vec3(.867,.806,.81),pocket))
  const slopes=mix(padN,mix(leafN,curlN,elder).mul(3.92),debris)
  const tangent=vec3(slopes.x,0,slopes.y).mul(1.7)
  const normal=normalize(N.add(tangent.sub(N.mul(dot(N,tangent))).mul(s(3.4,11,d).oneMinus())))
  const bend=clayCut.direction.add(mudCut.direction).mul(green.oneMinus()).mul(debris.oneMinus()).mul(.398)
  const diffuse=normalize(normal.add(vec3(bend.x,0,bend.y)))
  const ao=occlusion.mul(.70).add(.32).mul(trough.mul(-.17).add(1)).mul(pocket.mul(-.72).add(1)).clamp(.21,1.23)
  const sheen=splashed.mul(debris.mul(-.59).add(1)).mul(gravelCover.mul(-.556).add(1))
  const roughness=clay.level.mul(.179).add(.825).sub(sheen.mul(.559)).sub(pocket.mul(.067)).clamp(.342,.956)
  return {area,albedo,normal,diffuse,ao,roughness,sheen,debris,pressed,gravelCover,pocket}
}
