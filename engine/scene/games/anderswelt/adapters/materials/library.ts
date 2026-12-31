// W14 feeds encoded RGB to radiometry.shade. That function already
// applies pow(2.2). Numeric masks and tangent vectors are raw throughout.
// This is an inventory of actual inputs, not a promise of missing scans.
export type MapRole='colour'|'colour-alpha'|'normal-gl'|'roughness'|'packed'
export type ImageSource=Readonly<{
 path:string;role:MapRole;source:string;rights:string
 generated?:readonly [width:number,height:number]
}>
export type Coating=Readonly<{
 kind:'bark'|'soil'|'leaf'|'skin'|'cloth'
 inputs:readonly ImageSource[]
 coordinates:string; repeatM:readonly [number,number]|null
 normal:string;roughness:string;transmission:number|null
 geometry:string;missing:readonly string[];implementation:string
}>
export const palmResponse=Object.freeze({
 normalScale:1.23,grainScale:.74,offset:.223,wetDrop:.184,min:.27,max:.97,
 occlusionScale:.18,occlusionBase:.81,specular:.027,anisotropy:4
})
export function palmRoughness(grain:number,humidity:number){
 if(![grain,humidity].every(n=>Number.isFinite(n)&&n>=0&&n<=1))throw Error('Invalid palm channel')
 const p=palmResponse
 return Math.max(p.min,Math.min(p.max,grain*p.grainScale+p.offset-humidity*p.wetDrop))
}
// The periods are the UV construction in palmStudy, independent of LOD.
// Horizontal scale varies with the actual circumference, taper and flare.
export function palmPeriod(arch:boolean,stilts:boolean){
 return {turns:arch?3:2,verticalM:arch?1.86:stilts?1.644:1.475}
}
function photo(path:string,role:MapRole,source:string):ImageSource{
 return {path,role,source:'Poly Haven / '+source,rights:'CC0 (W14 source record)'}
}
function generated(path:string,role:MapRole,width:number,height:number):ImageSource{
 return {path,role,source:'Procedural W14 shader input',rights:'Project source, no separate licence asserted',generated:[width,height]}
}
const atlas=(key:string):ImageSource=>({path:'assets/'+key+'.png',role:'colour-alpha',source:'W14 generated atlas / QUELLEN.md',rights:'Project asset, no separate licence asserted'})
const palm=(suffix:string,role:MapRole)=>photo('src/Waldlabor/maps/palm_tree_bark_'+suffix+'_1k.jpg',role,'palm_tree_bark')
const original=(name:string,role:MapRole,source=name)=>photo('assets/'+name+'.jpg',role,source)
export const coatings={
 palm:{
  kind:'bark',inputs:[palm('diff','colour'),palm('nor_gl','normal-gl'),palm('rough','roughness')],
  coordinates:'palmPeriod. UVs follow the trunk, including lift and spiral.',repeatM:null,
  normal:'GL tangent +Y. XY recovered from RG in the geometric derivative basis.',
  roughness:'palmResponse / linear red channel',transmission:0,
  geometry:'Authored W14 mesh. No displacement from the normal map.',missing:['height map','constant horizontal period'],
  implementation:'Waldlabor/palmSkin.js, Waldlabor/palmStudy.js'
 },
 bark:{
  kind:'bark',inputs:[original('bark_brown_02','colour'),original('bark_brown_02_nor_gl','normal-gl','bark_brown_02'),
   original('tree_bark_03_diff','colour','tree_bark_03'),original('tree_bark_03_nor_gl','normal-gl','tree_bark_03')],
  coordinates:'Trunk UV and world-space blends at 0.51 and 0.485 cycles/m',repeatM:null,
  normal:'GL tangent +Y. Additional fissure and fibre layers.',roughness:'lichenRough / weather and cover',
  transmission:0,geometry:'Authored wood and roots',missing:['measured roughness map','fixed UV scale'],
  implementation:'light.js / hardwood and runner'
 },
 soil:{
  kind:'soil',inputs:[original('forest_ground_04','colour'),original('forest_leaves_03','colour'),
   original('forest_leaves_03_nor_gl','normal-gl','forest_leaves_03'),original('rocky_trail_diff','colour','rocky_trail'),
   original('rocky_trail_nor_gl','normal-gl','rocky_trail'),original('mud_forest_diff','colour','mud_forest'),
   generated('src/nightFibres.js#soilFibres','packed',2048,2048)],
  coordinates:'World XZ, dirt. Litter 2.5 m, gravel 1/0.563 m, mud 1/0.38 m',repeatM:[1/.47,1/.47],
  normal:'GL relief samples packed into RG and BA, mixed in ground space',roughness:'finish, mudSheen, loam.finish and rill',
  transmission:0,geometry:'terrain.ts plus soil.ts height samples',missing:['measured roughness map','mud normal'],
  implementation:'light.js / floorC and soil.ts'
 },
 lamina:{
  kind:'leaf',inputs:[],coordinates:'Blade UV. Procedural vein masks',repeatM:null,
  normal:'Mesh normals and procedural veins',roughness:'0.581 - 0.231 humidity + 0.124 leafGrain',
  transmission:.682,geometry:'W14 sheet and fold',missing:['measured transmission','fixed UV scale','roughness map'],
  implementation:'light.js / shoot'
 },
 herb:{
  kind:'leaf',inputs:[generated('src/veins.js#veinPlates','packed',1536,1536),
   generated('src/nightFibres.js#leafFibres','packed',3072,3072)],
  coordinates:'Plate UV',repeatM:null,normal:'Plate GB gradients on explicit geometric basis',
  roughness:'waxLayer',transmission:.773,geometry:'W14 sheet and fold',
  missing:['measured transmission','fixed UV scale','roughness map'],implementation:'light.js / transp'
 },
 canopy:{
  kind:'leaf',inputs:[atlas('canopy'),atlas('flora'),generated('src/spray.js#leafPrints','colour-alpha',2304,1536)],
  coordinates:'Individual atlas cells',repeatM:null,normal:'Card normal and authored derivatives',
  roughness:'Spray 0.766 - 0.09 leafTip - 0.163 humidity',transmission:null,geometry:'W14 atlas cards and foliage',
  missing:['measured transmission','fixed UV scale'],implementation:'light.js / canopy, flora and shootAtlas'
 },
 skin:{
  kind:'skin',inputs:[generated('src/dermis.js#skinPlate','packed',768,768),generated('src/pores.js#vellum','packed',512,1024),
   generated('src/handprint.js#handprint','packed',536,1332)],
  coordinates:'Body UVs and procedural pores',repeatM:null,normal:'Geometry plus skinInk.gb and local detail',
  roughness:'0.862 base, -0.257 skin, -0.092 soak, local masks',transmission:.0178,
  geometry:'Rigged body surface. No relief displacement.',missing:['measured scattering','physical texture scale'],
  implementation:'dye.js / gloss, dermis.js, pores.js'
 },
 cloth:{
  kind:'cloth',inputs:[generated('src/textile.js#fabric','colour',2048,896),generated('src/dye.js#band','packed',192,96)],
  coordinates:'Object UVs, parametric woven repeat',repeatM:null,
  normal:'Thread relief from shared procedural noise',roughness:'0.91 sling and 0.93 linen',transmission:.118,
  geometry:'W14 sling bow and garment mesh',missing:['measured weave period','normal and roughness maps'],
  implementation:'textile.js / wool and dye.js / band'
 }
} as const satisfies Record<string,Coating>
export function binding(image:ImageSource){
 const encoded=image.role==='colour'||image.role==='colour-alpha'
 return {rawUpload:true,decode:encoded?'radiometry.pow2.2':image.role==='packed'?'by-channel':'none',
  tangentY:image.role==='normal-gl'?1:null}
}
