import {vec2,vec3,float,pow,max,mix,smoothstep as s,normalize,texture,dot,abs,length,
  dFdx,dFdy,log2,Fn,If,positionWorld as P,cameraPosition as eye} from 'three/tsl'

import {occlusionAt,scanPair} from './deposit.js'

// March the displacement field in world units. The same point is then
// used by all three projects. Preserve the pre-march derivativees so
// the edge of a deep fissure doesn't select the coarsest texture mip.
function reliefRay(atlas,coords,slope,angle,near,footprint){
  const lod=log2(footprint.mul(1024).max(1)).clamp(0,5).toVar()
  return Fn(()=>{
    const travel=float(0).toVar()
    If(near.greaterThan(.015).and(angle.greaterThan(.064)),()=>{
      // Bracket the first crossing and use the two heights on either
      // side. Strongly compressed texels are not reprojected.
      const level=(uv)=>texture(atlas,uv).depth(6).level(lod).a
      const ray=slope.mul(near).toVar()
      const origin=coords.sub(ray.mul(.414)).toVar()
      const last=float(1).sub(level(origin)).toVar()
      const t=float(0).toVar()
      const hit=float(1).toVar()
      for(let i=1;i<=6;i++){
        const f=i/6
        const delta=float(1-f).sub(level(origin.add(ray.mul(f)))).toVar()
        If(last.greaterThan(0).and(delta.lessThanEqual(0)).and(hit.greaterThan(.9)),()=>{
          t.assign(last.div(last.sub(delta).max(.0001)).clamp().add(i-1).mul(1/6))
          hit.assign(0)
        })
        last.assign(delta)
      }
      travel.assign(t.sub(.414).mul(near))
    })
    return travel
  })()
}

export function flutedArea(d,palm,soil){
  const place=P.xz.sub(vec2(178,344.6))
  const original=s(7.7,14.4,length(place)).oneMinus().mul(s(6.89,10.64,d).oneMinus())
    .mul(s(14.5,20,P.y).oneMinus())
  const forest=s(7.6,15.2,d).oneMinus().mul(s(10,15.3,soil.above).oneMinus())
    .mul(soil.scope).mul(s(5.2,10.2,length(place)))
  return max(original,forest).mul(palm.oneMinus())
}

// Prevent the stretched UVs of the triangular buttresses from dictating
// the size of the bark. The Cambium UVs are still used by the living tree
// lights. The three physical projections below have a common world scale.
export function flutedWood({atlas,N,d,elevation,patina,grit,weather,cushion,stain,tint,carpet,clad,area,soil,strong}){
  const near=area.mul(s(2.3,5.04,d).oneMinus())
  const p=P.sub(vec3(176,4,345)).mul(strong.mul(-.164).add(1))
  const view=normalize(P.sub(eye)),incidence=abs(dot(N,view))
  const walk=view.sub(N.mul(dot(N,view))).mul(.064).div(incidence.max(.37))
  const w=pow(abs(N),vec3(5.2))
  const weights=w.div(w.x.add(w.y).add(w.z).max(.0001))
  const phase=weather.rb.sub(.5).mul(soil.outer.mul(-.061).add(.087)).add(stain.mul(vec2(.019,.007)))
  const split=P.xz.sub(vec2(179.78,348.63))
  const distance=length(split)
  const bank=s(.42,3.8,elevation).oneMinus().mul(s(2.36,4.14,distance).oneMinus())
  const root=split.mul(bank.mul(-.164))
  const bend=distance.mul(bank).mul(.198)
  // A cool, damper face splits into long plates, a dry one into shorter flakes.
  const region=soil.damp.sub(.43).mul(soil.outer)
  const stream=vec3(p.x.add(root.x),p.y.sub(bend),p.z.add(root.y))
  // Vary the pitch, without sliding an entere world-space project around a tree.
  const flake=region.mul(.134).add(patina.clamp().mul(.038).mul(soil.outer))
  const west=u=>u.zy.mul(vec2(.576,.469))
  const high=u=>vec2(u.z.mul(.373).add(u.x.mul(.453)),u.z.mul(.441).sub(u.x.mul(.336)))
  const north=u=>u.xy.mul(vec2(.533,.423))
  const choose=(x,y,z)=>w.y.greaterThan(w.x.max(w.z)).select(y,w.x.greaterThan(w.z).select(x,z))
  const turn=phase.add(vec2(flake.mul(.347),flake.mul(.192)))
  const X=west(stream).add(turn),Y=high(stream).add(turn),Z=north(stream).add(turn)
  const width=q=>max(length(dFdx(q)),length(dFdy(q)))
  const single=s(.498,.875,weights.x.max(weights.z).max(weights.y))
  const slopeRay=choose(west(walk),high(walk),north(walk))
  const primary=choose(X,Y,Z)
  const shift=reliefRay(atlas,primary,slopeRay,incidence,
    near.mul(s(.105,.358,incidence)).mul(single),choose(width(X),width(Y),width(Z)))
  const cut=occlusionAt(atlas,primary.add(slopeRay.mul(shift)),vec2(0,.5),near.mul(single))
  function face(coords,offset,weight){
    return scanPair(atlas,6,coords,coords.add(offset.mul(shift)),area.mul(weight).greaterThan(.0001))
  }
  const x=face(X,west(walk),weights.x),y=face(Y,high(walk),weights.y),z=face(Z,north(walk),weights.z)
  const blend=(a,b,c)=>a.mul(weights.x).add(b.mul(weights.y)).add(c.mul(weights.z))
  const rind=blend(x.tone,y.tone,z.tone)
  const groove=blend(x.relief,y.relief,z.relief)
  const cross=(r)=>r.rg.mul(2).sub(1)
  const a=cross(x.relief),b=cross(y.relief),c=cross(z.relief)
  const field=blend(vec3(0,a.y,a.x),vec3(b.x.mul(.773).sub(b.y.mul(.634)),0,b.x.mul(.634).add(b.y.mul(.773))),vec3(c,0))
  const incidenceN=field.sub(N.mul(dot(field,N)))
  const light=s(.32,.731,rind.a.mul(.68).add(groove.b.mul(.32)))
  // Crustose islands follow the same piece of wood. The deeper fissures
  // break up each colony. The colour never imports a second grain pattern.
  const ledge=s(.27,.58,rind.a).mul(s(.32,.75,groove.b))
  const grain=grit.g.mul(.297).add(cushion.a.mul(.214)).add(rind.a.mul(.25))
  const climate=weather.g.mul(.66).add(weather.b.mul(.32)).add(patina.clamp().mul(.058))
  // Along the shaded eastern shoulder cushions climb the bark between
  // rain channels. Preserve the small sage lichen in the drier west.
  const bankShade=s(1.38,4.75,length(p.xz.sub(vec2(5.41,-3.93)))).oneMinus()
    .mul(s(7.6,12.4,P.y).oneMinus())
  const damp=weather.r.mul(.492).add(weather.g.mul(.178)).add(grit.r.mul(.241))
    .add(N.y.mul(.196)).add(grain.mul(.087)).add(patina.clamp().mul(.063))
  const moisture=soil.damp.mul(.72).add(patina.clamp().mul(.221)).add(weather.r.sub(.49).mul(.351))
  const skirtMask=s(.146,.619,moisture).mul(s(.39,4.91,soil.above).oneMinus()).mul(soil.outer)
  const ledges=s(.451,.677,damp).mul(max(bankShade,skirtMask.mul(.867)))
  const skirt=s(.34,.48,damp).mul(s(.49,.65,damp).oneMinus()).mul(bankShade)
  const island=s(.559,.751,climate.add(grain.sub(.335).mul(.67)).add(skirt.mul(.136)))
  // Broken rims of pale lichen sit on raised bark above the moss skirt.
  // Local dampness rather than a second high contrast bark texture.
  const skirtHeight=s(.13,2.52,elevation).oneMinus().mul(max(s(4.66,8.15,P.y).oneMinus(),soil.outer))
  const exposure=climate.add(grain.sub(.36).mul(.417)).add(grit.r.sub(.48).mul(.213))
  const crust=s(.466,.558,exposure).mul(s(.614,.706,exposure).oneMinus())
    .mul(skirtHeight).mul(s(.12,.59,groove.b)).mul(s(.275,.52,rind.a))
  const ash=island.mul(ledge).mul(s(.086,.46,grain)).mul(.7).max(crust.mul(.572))
  const age=tint.g.mul(.426).add(.629).clamp(.65,1.22)
  const tintShift=region.mul(.64).add(tint.r.sub(.71).mul(soil.outer).mul(.46))
  const tintDry=vec3(.856,.673,.502).add(vec3(-.138,.061,.142).mul(tintShift))
    .add(vec3(-.055,.046,.054).mul(soil.outer))
  const dried=rind.rgb.mul(tintDry).mul(light.mul(.49).add(.692)).mul(age)
  const lime=dried.mul(vec3(.64,.756,.64)).add(vec3(.102,.133,.085)
    .mul(grain.mul(.971).add(.685)))
  const live=mix(dried,lime,ash).add(vec3(.065,.092,.057).mul(crust))
  // Moss grows on the lips where water lodges. Allow the darker and
  // deeper bark fissures to continue between adjacent cushions.
  const bud=weather.r.mul(.29).add(grit.b.mul(.21)).add(carpet.mul(.431)).add(N.y.mul(.32))
    .add(s(.12,1.32,elevation).oneMinus().mul(.149)).add(patina.clamp().mul(.13))
    .add(cushion.a.sub(.5).mul(.25)).add(light.mul(.134))
  const breach=weather.b.mul(.571).add(grit.g.mul(.311)).add(cushion.a.mul(.528)).sub(.715)
  const tuft=ledges.mul(s(.475,.717,damp.add(cushion.a.sub(.5).mul(.114))
    .add(breach.mul(.085)))).mul(s(.085,.405,groove.b)).mul(.927)
  const laid=max(tuft,s(.727,1.046,bud.add(breach.mul(.574)).add(ledges.mul(.246)))
    .mul(s(.201,.703,groove.b)).mul(light.mul(.22).add(.78)))
  // The foot-polished ridge remains bare towards the trail. Restrict
  // the wear to the two low runners, leaving their socket in the moss.
  const wear=s(178.15,178.548,P.x.add(grit.g.sub(.5).mul(.16))).oneMinus()
    .mul(s(176.51,176.987,P.x)).mul(s(.328,.608,abs(P.z.sub(347.38))).oneMinus())
    .mul(s(.238,.353,elevation).oneMinus()).mul(s(-.47,.412,N.y).mul(.25).add(.75))
  // Use the colonisation already painted into each tree. With the new
  // relief it must still read as the same mossy or bare face at a distance.
  const ledgeBed=s(.16,2.52,soil.above).oneMinus()
  const cool=N.z.mul(-.114).add(N.x.mul(-.059)).add(N.y.mul(.103))
  const stainBand=s(.17,4.6,soil.above).oneMinus().mul(.143)
  const spores=carpet.mul(.386).add(damp.mul(.359)).add(soil.damp.mul(.241))
    .add(ledgeBed.mul(.087)).add(stainBand).add(cool)
    .add(grit.b.sub(.49).mul(.206)).add(breach.mul(.255)).add(weather.g.mul(.183))
  const shelf=carpet.mul(.47).add(patina.clamp().mul(.183)).add(soil.damp.mul(.31))
  const clumps=weather.g.sub(.5).mul(.362).add(breach.mul(.38)).sub(.062)
  const mat=s(.361,.767,spores.add(clumps)).mul(light.mul(.16).add(.84))
    .mul(s(.069,.46,groove.b).mul(.278).add(.722))
  const coat=max(laid.mul(region.mul(.427).add(1)),mat.mul(soil.outer).mul(s(.141,.61,shelf).mul(.29).add(.71)))
    .mul(crust.mul(-.69).add(1)).mul(wear.mul(-.993).add(1)).clamp()
  const velvet=mix(vec3(.153,.229,.072),vec3(.433,.512,.129),
    grit.g.mul(.411).add(cushion.a.mul(.601)).add(breach.mul(.213)).clamp())
    .mul(cushion.b.mul(.677).add(.674))
    .mul(vec3(1).add(vec3(.035,.124,.144).mul(ledges)))
  const mapped=clad.mul(tint.mul(.58).add(.584)).mul(vec3(1.26,1.344,.951))
  const colony=mix(velvet,mapped,soil.outer.mul(.58))
  const valley=cut.b.mul(.637).add(cut.a.mul(.363)).oneMinus().mul(coat.mul(-.65).add(1))
  const worn=dried.mul(vec3(1.515,1.08,.786)).add(vec3(.082,.036,.009).mul(light))
  const albedo=mix(mix(live,worn,wear),colony,coat).mul(valley.mul(-.239).add(1))
    .mul(rind.a.sub(.54).mul(.441).mul(near).add(1))
  const crevice=light.mul(.25).add(groove.b.mul(.773)).add(.12).mul(valley.mul(-.684).add(1)).clamp(.206,1.137)
  const slope=incidenceN.mul(ash.mul(-.073).add(1))
  const variance=groove.a.mul(2).sub(1).add(dot(field,field).mul(.5)).oneMinus().clamp()
  const teeth=slope.mul(mix(float(1.674),float(.94),coat)).add(cushion.rgr.sub(.5).mul(coat).mul(.649))
  const normal=normalize(N.add(teeth.mul(variance.mul(-.57).add(1))))
  const tilt=cut.rg.mul(255/127).sub(1)
  const bent=choose(vec3(0,tilt.y,tilt.x),vec3(tilt.x.mul(.773).sub(tilt.y.mul(.634)),0,
    tilt.x.mul(.634).add(tilt.y.mul(.773))),vec3(tilt,0))
  const diffuse=normalize(normal.add(bent.mul(.371)))
  const roughness=coat.mul(.169).add(.706).add(variance.mul(.43)).sub(light.mul(.079)).clamp(.46,.969)
  return {area,albedo,normal,diffuse,roughness,ao:crevice,coat,valley,wear,light,colony,weights}
}
