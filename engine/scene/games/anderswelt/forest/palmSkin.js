// Poly Haven palm_tree_bark, CC0. Native radiometry expects sRGB colour data.
import * as T from 'three/webgpu'
import {palmResponse as p} from '../adapters/materials/library.ts'
import {normalize,texture,smoothstep as s,mix,vec3,sin,positionWorld as P} from 'three/tsl'
import palmColour from './maps/palm_tree_bark_diff_1k.jpg'
import palmNormal from './maps/palm_tree_bark_nor_gl_1k.jpg'
import palmRough from './maps/palm_tree_bark_rough_1k.jpg'
export async function palmMaps(loader) {
 const maps=await Promise.all([palmColour,palmNormal,palmRough].map(src=>loader.loadAsync(src)))
 for(const map of maps){
  map.colorSpace=T.NoColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=p.anisotropy
 }
 return maps
}
export async function palmSkin({soilSheet,loader,lit,surface,q,tint,N,tangent,bitangent,normScale,nearBark,humidity,woodSky,tendrils}){
 const [skin,fibre,matte]=await palmMaps(loader)
 const xy=texture(fibre,q).rg.mul(2).sub(1)
 const basis=tangent.mul(xy.x).add(bitangent.mul(xy.y)).div(normScale)
 const grain=texture(matte,q).r
 let slope=basis.mul(p.normalScale).mul(nearBark)
 const roughness=grain.mul(p.grainScale).add(p.offset).sub(humidity.mul(p.wetDrop)).clamp(p.min,p.max)
 // Preserve the main world's near-field light and filament signal.
 let colour=texture(skin,q).rgb.mul(tint.pow(.5))
 let occlusion=grain.mul(p.occlusionScale).add(p.occlusionBase)
 if(soilSheet){
   // Keep the annular leaf scars. Damp fibres below each scar gather
   // liverworts in short patches, never a hardwood projection on a palm.
   const {above,scope,damp,outer}=soilSheet
   const age=scope.mul(outer)
   const tip=sin(P.x.mul(4.21).add(P.y.mul(2.71)).add(P.z.mul(1.913))).mul(.114)
   const humid=s(.42,.77,grain.mul(.41).add(xy.y.mul(.18)).add(damp.mul(.45)).add(tip))
   const cuff=s(.124,2.38,above).oneMinus().mul(humid).mul(age)
   const stain=s(.005,.253,above.add(xy.y.mul(.108)).add(tip.mul(.57))).oneMinus().mul(age)
   const fiber=grain.sub(.48).mul(.291).add(xy.x.mul(.124)).add(xy.y.mul(.203))
   slope=slope.mul(age.mul(.48).add(1))
   colour=mix(colour.mul(fiber.mul(age).add(1)),
     vec3(.164,.232,.078).mul(grain.mul(.761).add(.654)),cuff.mul(.731))
   colour=mix(colour,vec3(.201,.139,.074).mul(grain.add(.471)),stain.mul(.737))
   occlusion=occlusion.mul(xy.y.mul(.19).sub(stain.mul(.223)).mul(age).add(1))
 }
 const facing=normalize(N.add(slope))
 const material=surface('Palmenhaut',lit(colour,facing,roughness,
   occlusion,0,p.specular,woodSky).add(tendrils))
 return {material,colour}
}
