import {screenSize as screenSize33} from 'three/tsl'
import {forestLight} from '../render/aesthetics.js'
import {shaftSurface} from '../forestlab/grove/air.js'
import {scanLayers} from '../forestlab/grove/scans.js'
import {routePlate} from '../forestlab/grove/routePlate.js'
import {underground} from '../forestlab/grove/underground.js'
import {rainforestFloor} from '../forestlab/grove/tread.js'
import {reliefPoint,washedEdge,forestBed} from '../forestlab/grove/deposit.js'
import {flutedWood,flutedArea} from '../forestlab/grove/cambium.js'
import {ribFamily,finish as treeFinish} from '../forestlab/forest/regenrinne.js'
import {wetButtress} from '../forestlab/forest/wetButtress.js'
import {foldStart,foldEnd} from './fold.js'
import {rimFadeEnd} from './rimLeaves.js'
import {palmTrial,elders} from '../forest/trial.js'
import {palmSkin} from '../forest/palmSkin.js'
import {sheetFrequency} from './island/flora/leafAir.js'
import {lightMirror} from './brook.js'
import {firelight} from './firelight.js'
import { waterways } from './floodplain.js'
import { bastPlate } from './bast.js'
import { periderm } from './periderm.js'
import { corkPlate } from './island/flora/cork.js'
import { filamentMaterial } from './filigree.js'
import { wovenMaterials } from './textile.js'
import { earthenware } from './clay.js'
import { porchMaterials } from './porch.js'
import {homeMaterials,shelterSample,loadScans} from './settlement/materials.js'
import {noiseField,lagoonRipples,lagoonMix} from './island/water/lagoon.js'
import { victoriaLight, swell as lakeSwell } from './victoria.js'
import {localWave} from './island/water/pressureNode.js'
import { ridgeLight } from './selva.js'
import nebula from '../assets/band.png'
import hearthFlow from '../assets/hearth-flow.png'
import { heavens } from './heavens.js'
import { leafPrints } from './spray.js'
import {skylineMaterial} from './skyline.js'
import {lensMaterial} from './dewdrops.js'
import { moonWindow } from './shelter.js'
import { localOcclusion } from './contact.js'
import {loamPlate,loamSurface} from './island/flora/loam.js'
import { featherMoss } from './down.js'
import barkNormal from '../assets/bark_brown_02_nor_gl.jpg'
import furrow from '../assets/tree_bark_03_diff.jpg'
import furrowNormal from '../assets/tree_bark_03_nor_gl.jpg'
import mossPile from '../assets/moss_wood_diff.jpg'
import boulder from '../assets/mossy_rock_diff.jpg'
import earthWet from '../assets/mud_forest_diff.jpg'
import gravel from '../assets/rocky_trail_diff.jpg'
import gravelNormal from '../assets/rocky_trail_nor_gl.jpg'
import humusNormal from '../assets/forest_leaves_03_nor_gl.jpg'
import { springLevel } from './terrain.ts'
import { radiometry } from './radiometry.js'
import {botanicalBlade,crownBlade,greenBlade} from './leafLight.js'
import { veinPlates } from './veins.js'
import { soilFibres } from './nightFibres.js'
import {nightSetting} from '../forestlab/grove/firmament.js'
import { bladeReturn, rainWindow } from './probes.js'
import { inkMask, inkColour, inkBand, ribGrowth, midrib, forestPulse, nightInk as fibreLight } from './nightInk.js'
import { sunCache, occlusion } from './sundial.js'
import {poolShower} from './rainfall.js'
import { shadows } from './trees.js'
import {bodyShade} from './sundial.js'
import {fireLines,fireShade} from './fireShade.js'
import {bodies} from '../actors/crowd.js'
import {dyer,contactShadow} from './dye.js'
import * as T from 'three/webgpu'
import {
  uniform,
  cameraNear,cameraFar,perspectiveDepthToViewZ,viewportDepthTexture,viewportTexture,screenUV,positionView,
  varying,
  fwidth,
  screenCoordinate,
  cross,
  dFdx,
  dFdy,
  Fn,If,
  normalLocal,
  normalWorldGeometry,
  faceDirection,
  vec2,
  vec3,
  vec4,
  positionWorld as P,
  positionGeometry, positionLocal as L,
  cameraPosition as eye,
  uv,
  attribute,
  texture,
  mix,
  smoothstep,
  abs,
  sin,
  sqrt,
  cos,
  max,
  min,
  float,
  normalize,
  dot,
  length,
  reflector,
  fract,
  floor,
  exp,
  pow,
  clamp,
} from 'three/tsl'
import canopy from '../assets/canopy.png'
import life from '../assets/waterlife.png'
import flora from '../assets/flora.png'
import earth from '../assets/forest_ground_04.jpg'
import litter from '../assets/forest_leaves_03.jpg'
import bark from '../assets/bark_brown_02.jpg'
import timber from '../assets/wood_floor_deck.jpg'
import { dice } from './terrain.ts'

// TSL expressions compile to WGSL or GLSL. Colours are composed perceptually,
// then converted to linear RGB for rendering and reflection.
export const U = {
  ...(import.meta.env.AW_WALDLABOR?{
    grove:uniform(new T.Vector4(0,0,0,0)),
    grovePlane:uniform(new T.Vector4(0,0,0,0)),
    groveGlass:uniform(new T.Vector4(0,0,0,0)),
    groveNight:uniform(new T.Vector4(1,0,0,1)),
    drizzle:uniform(new T.Vector4()),
    localBio:uniform(new T.Vector4(1,2,.4,1)),
    starChart:uniform(new T.Matrix3()),starlight:{value:new T.Vector3()},
    nightBudget:1,
    dripA:uniform(new T.Vector4()),dripB:uniform(new T.Vector4())
  }:{}),
  innerSap: uniform(0),
  innerGold: uniform(0),
  bonfire: uniform(new T.Vector3(257, 3.83, 336)),
  fireLines:fireLines(bodies.length),
  ember: uniform(1),
  gesture:uniform(0),
  flicker:uniform(new T.Vector3(1,1,1)),
  recline:uniform(0),
  swing:uniform(0),
  beyond: uniform(0),
  vision: uniform(0),
  t: uniform(0),
  day: uniform(1),
  clearing: uniform(0),
  nightDepth: uniform(new T.Vector4(8.5,54,0,0)),
  nightAmbient: uniform(1),
  treeView: uniform(new T.Vector4()),
  sunset: uniform(0),
  keyHeight: uniform(1),
  sidereal: uniform(0),
  energy: uniform(0),
  plane: uniform(0),
  gap: uniform(new T.Vector4()),
  bursts: Array.from({ length: 4 }, () => uniform(new T.Vector3(-40, -40, -60))),
  soak: uniform(0),
  swimDir: uniform(new T.Vector3()),
  opt36:uniform(new T.Vector3()),wave36:uniform(0),shower36:uniform(0),
  swells36:Array.from({length:6},()=>uniform(new T.Vector4(0,0,-100,0))),
  catch:uniform(new T.Vector3()),
  paddles:[uniform(new T.Vector3()),uniform(new T.Vector3())],
  brush: uniform(new T.Vector3()),
  pelvis: uniform(new T.Vector3(-40,-40,-40)),
  leftFoot: uniform(new T.Vector4(-40,-40,-40,0)),
  rightFoot: uniform(new T.Vector4(-40,-40,-40,0)),
  walker: uniform(new T.Vector3()),
  first: uniform(1),
  glint: uniform(0),
  rain: uniform(1),strata14:uniform(0),colour14:uniform(0),
  humidity: uniform(.87),
  mist: uniform(.3),
  reflection: uniform(1),
  outlook: uniform(0),
  fog: uniform(1),
  lite: uniform(0),
  volumeScale: 1,
  forestShare: 1,
  shadowPeriod: 2.6,
  wind: uniform(1),
  ripple: uniform(new T.Vector3(260, 296, -20)),
  fish: uniform(new T.Vector3(260, 296, -20)),
  sun: uniform(new T.Vector3(-0.75, 0.34, -0.5)),
  lamp: uniform(new T.Vector3(208.6, 2.1, 302.8)),
  pulse: uniform(1),
  breath: uniform(.762),
  treeRange: uniform(100),
  woods: uniform(0), nightRadius: uniform(46), forestRange: uniform(100),
  wild: uniform(0),
  ford: uniform(0),
  cat: uniform(new T.Vector3()),
  pads: Array.from({length:4},()=>uniform(new T.Vector4())),
  star: uniform(new T.Vector2()),
  torch: uniform(new T.Vector3()),
  bowlWick: uniform(new T.Vector4(0,0,0,0)),
  hallBounce: uniform(new T.Vector4(0,0,0,0)),
  votives: Array.from({length:6},()=>uniform(new T.Vector4())),
  candles: uniform(new T.Vector3()),
  gutter: uniform(new T.Vector3()),
  urnA: uniform(new T.Vector4(-10,-10,-10,-10)),
  urnB: uniform(new T.Vector4(-10,-10,-10,-10)),
  wake: Array.from({ length: 6 }, () => uniform(new T.Vector3(-40, -40, -60))),
}
const s = (low, hi, v) => smoothstep(float(low), float(hi), v)
const one = (v) => float(1).sub(v)
const lin = (v) => pow(max(vec3(0.00001), v), vec3(2.2))
const { t, day, sunset, energy, rain } = U
const dir = normalize(P.sub(eye)),
  d = length(P.sub(eye))
const sunGlow = pow(max(0, dot(dir, U.sun)), 10)
const warm = vec3(1, 0.54, 0.22),
  blue = vec3(0.18, 0.92, 1)
const horizon = mix(
  mix(vec3(0.052, 0.105, 0.206), vec3(0.755, 0.843, 0.84), day),
  vec3(0.945, 0.502, 0.396),
  sunset.mul(0.74),
)
const fogCol = mix(vec3(0.097, 0.173, 0.284), vec3(0.633, 0.77, 0.796), day)
  .add(sunset.mul(vec3(0.089, 0.12, 0.243)))
  .add(sunGlow.mul(vec3(0.43, 0.29, 0.12)).mul(day.add(sunset)))
  .add(energy.mul(vec3(0.132, 0.073, 0.147)))
// Intersect the actual camera ray with a patch of sunlit humid air.
// Both the incident light and the integrated shaft project onto the same
// opening, so its highlights stay on the wood while the camera turns.
const shaftAxis = normalize(vec3(U.sun.x.sub(0.22), max(0.48, U.sun.y), U.sun.z))
const rel = eye.sub(U.gap.xyz)
const acrossRay = dir.sub(shaftAxis.mul(dot(dir, shaftAxis)))
const crossEye = rel.sub(shaftAxis.mul(dot(rel, shaftAxis)))
const rayT = dot(crossEye, acrossRay).negate().div(dot(acrossRay, acrossRay).add(0.009))
const shortest = crossEye.add(acrossRay.mul(rayT))
const through = exp(dot(shortest, shortest).mul(-0.49))
const sunGap = day.mul(U.gap.w).mul(one(rain.mul(0.82)))
const airBeam = sunGap
  .mul(through)
  .mul(s(0.4, 4.2, rayT))
  .mul(s(-1.3, 1.72, d.sub(rayT)))
  .mul(one(s(10, 21, rayT)))
  .mul(one(s(9, 15, eye.y.add(dir.y.mul(rayT)).sub(U.gap.y))))
  .mul(sunGlow.mul(0.181).add(0.117))
const relSun = P.sub(U.gap.xyz)
const disc = relSun.sub(shaftAxis.mul(dot(shaftAxis, relSun)))
const clearing = sunGap.mul(exp(dot(disc, disc).mul(-0.21)))
function haze(c) {
  const mist = one(s(0, 8, P.y))
    .mul(0.5)
    .add(0.71)
  const factor = one(exp(d.mul(-0.0056).mul(U.fog).mul(mist).mul(rain.mul(0.58).add(1).sub(U.strata14.mul(.78)))))
  const bank = one(s(0.05, 3.8, P.y))
    .mul(s(12, 75, d))
    .mul(float(0.19).add(rain.mul(0.19)).mul(one(U.strata14.mul(.78))))
  return mix(mix(c, fogCol, s(0, 14, d).mul(factor)), fogCol.add(vec3(0.055, 0.063, 0.041)), bank)
}
function material(name, c, alpha = null) {
  const mat = new T.NodeMaterial()
  mat.name = name
  mat.side = T.DoubleSide
  mat.fog = false
  mat.colorNode = alpha ? vec4(lin(c), alpha) : lin(c)
  return mat
}
function band(p, n) {
  return one(s(0.016, 0.052, abs(fract(p.mul(n)).sub(0.5))))
}
// Both tangent fields were RGBA textures with only XY in use. Share
// four channels, retaining both original UV sets and their mip gradients.
// A little CPU work at load time saves a sampler and a full mip pyramid.
function reliefPair(a,b) {
  const panel=document.createElement('canvas')
  const w=panel.width=Math.max(a.image.width,b.image.width)
  const h=panel.height=Math.max(a.image.height,b.image.height)
  const ctx=panel.getContext('2d',{alpha:false,willReadFrequently:true})
  const read=t=>{
    ctx.drawImage(t.image,0,0,w,h)
    return ctx.getImageData(0,0,w,h).data
  }
  const p=read(a),q=read(b)
  for(let i=0;i<p.length;i+=4){p[i+2]=q[i];p[i+3]=q[i+1]}
  panel.width=panel.height=1
  const normal=new T.DataTexture(new Uint8Array(p.buffer),w,h)
  normal.name='Weg und Laubstreu'
  normal.flipY=true
  normal.wrapS=normal.wrapT=T.RepeatWrapping
  normal.anisotropy=4
  normal.magFilter=T.LinearFilter
  normal.minFilter=T.LinearMipmapLinearFilter
  normal.generateMipmaps=true
  normal.needsUpdate=true
  a.dispose()
  b.dispose()
  return normal
}
export async function makeMaterials(fast) {
  const loader = new T.TextureLoader()
  const scans=loadScans(loader)
  const [
    leaf,
    bush,
    dirt,
    humus,
    wood,
    flooring,
    creatures,
    barkN,
    rib,
    ribN,
    cushion,
    rock,
    mudSource,
    grit,
    gritN,
    leavesN,
    galactic,
    gas,
  ] = await Promise.all(
    [
      canopy,
      flora,
      earth,
      litter,
      bark,
      timber,
      life,
      barkNormal,
      furrow,
      furrowNormal,
      mossPile,
      boulder,
      earthWet,
      gravel,
      gravelNormal,
      humusNormal,
      nebula,
      hearthFlow,
    ].map(async (url, i) => {
      const tex = await loader.loadAsync(url)
      tex.anisotropy = i < 2 ? 2 : 4
      if (i >= 2) tex.wrapS = tex.wrapT = T.RepeatWrapping
      return tex
    }),
  )
  const rand = noiseField()
  const n = (coords) => texture(rand, coords)
  const drift = vec2(t.mul(0.0025), t.mul(0.001))
  const macro = n(
    P.xz
      .add(P.y.mul(vec2(0.82, 0.31)))
      .mul(0.029)
      .add(drift),
  ).g
  const fine = n(P.xz.add(P.y.mul(0.54)).mul(0.13).sub(drift)).b
  const lightPatch = s(0.535, 0.861, macro.mul(0.68).add(fine.mul(0.32)))
  const isOpen = s(2, 23, P.y).mul(0.056)
  const sunlight = day.mul(vec3(2.077, 1.684, 1.04)).add(sunset.mul(vec3(0.47, 0.229, 0.108)))
  const amb = mix(vec3(0.154, 0.219, 0.323), vec3(0.427, 0.503, 0.573), day)
  const shadeUV = P.xz.mul(0.002)
  const shadow = texture(shadows, shadeUV)
  const N = normalWorldGeometry.mul(faceDirection)
  const exposure = sqrt(dot(N, U.sun).mul(.93).add(.07).clamp())
  const daymix = s(-0.61, 0.64, U.sun.x)
  const cast = mix(shadow.r, shadow.g, daymix)
  const overhead = mix(shadow.a, float(1), s(2, 18, P.y))
  const broken = lightPatch
    .mul(0.77)
    .add(0.28)
    .mul(0.48)
    .add(s(0.435, 0.65, macro.mul(0.72).add(fine.mul(0.28))).mul(0.57))
  const opening = max(
    one(s(2.4, 8.4, length(P.xz.sub(vec2(166.9, 350.3))))),
    one(s(3.1, 10.8, length(P.xz.sub(vec2(193, 360)).mul(vec2(1, 0.58))))),
  )
  const roughSun = broken
    .mul(
      mix(cast, float(1), s(0, 12, P.y))
        .mul(0.86)
        .add(0.14),
    )
    .add(opening.mul(0.29).mul(fine.mul(0.69).add(0.56)))
    .add(
      clearing.mul(
        s(0.32, 0.68, fine.mul(0.58).add(macro.mul(0.42)))
          .mul(0.79)
          .add(0.28),
      ),
    )
    .clamp()
  const occluder=occlusion(P,N,roughSun.mul(.73),true,false,true)
  const sourceKey=import.meta.env.AW_WALDLABOR?
    U.keyHeight.mul(mix(float(1),U.groveNight.x,one(day).mul(U.grove.w))):U.keyHeight
  const sunFactor=occluder.mul(sourceKey).mul(one(rain.mul(.82))).mul(day.mul(.8).add(.2))
  const ambient = amb
    .mul(0.83)
    .mul(overhead.mul(0.44).add(0.81))
    .add(vec3(0.017, 0.035, 0.037))
  const shade = ambient.add(sunlight.mul(sunFactor.mul(0.86).add(isOpen)).mul(exposure))
  const rainSheen = pow(max(0, dot(N, normalize(U.sun.sub(dir)))), 17)
    .mul(rain.mul(0.18).add(0.055))
    .mul(sunFactor.add(0.22))
    .mul(day.add(0.22))

  const light=(source,watt,extent,variable)=>{
    const v=source.sub(P)
    return variable.mul(watt).div(dot(v,v).add(extent))
  }
  const post = vec2(208.723, 300.706).sub(U.lamp.xz)
  const towards = P.xz.sub(U.lamp.xz)
  const along = dot(post, towards).div(dot(towards, towards).add(0.0001)).clamp()
  const litByLamp = s(0.098, 0.185, length(towards.mul(along).sub(post)))
    .mul(0.79)
    .add(0.21)
  const fromFire = P.sub(U.bonfire)
  const radius2 = dot(fromFire, fromFire)
  const flames = U.ember
    .mul(4.3)
    .div(radius2.add(2.31))
    .mul(one(s(38, 125, radius2)))
  const votives=Fn(()=>{
    const power=float(0).toVar()
    const offset=P.xz.sub(vec2(270,359.5)),d2=dot(offset,offset)
    If(d2.lessThan(144),()=>{
      const light=U.votives.reduce((sum,c)=>{
        const v=c.xyz.sub(P)
        return sum.add(c.w.mul(.265).div(dot(v,v).add(.54)))
      },float(0))
      power.assign(light.mul(one(s(9.1,12,sqrt(d2)))))
    })
    return power
  })()
  const localFire = vec3(1, 0.477, 0.168)
    .mul(flames.add(votives))
    .mul(one(day.mul(0.56)))
  const oil=light(U.lamp,.532,.284,U.flicker.x).mul(litByLamp)
  const torch=light(U.torch,1.064,.608,U.flicker.y)
  const wicks=light(U.candles,.208,.139,U.flicker.z)
  const lamp=vec3(1,.558,.196).mul(oil.add(torch).add(wicks))
    .mul(one(day.mul(.56))).add(localFire)
  const glowDir=U.lamp.sub(P).mul(oil.mul(oil))
    .add(U.torch.sub(P).mul(torch.mul(torch)))
    .add(U.candles.sub(P).mul(wicks.mul(wicks)))
    .add(U.bonfire.sub(P).mul(flames.mul(flames))).add(vec3(0,.0001,0))
  const {shade:lit, scatter, humidity, lights, matte,air:airLoss} = radiometry(U,rand,N,occluder,lamp,glowDir,true,flames)
  // Reuse the column texture in the vertex stage. A trough drains slowly,
  // wax dries rapidly, and the exposed ridges catch the next shower first.
  const catchment=import.meta.env.AW_WALDLABOR?varying(Fn(()=>{
    const reach=float(1).toVar()
    If(U.grove.w.greaterThan(0).and(U.drizzle.z.max(rain).greaterThan(.001)),()=>{
      reach.assign(rainWindow(U,L))
    })
    return reach
  })()):null
  const drops=catchment?mix(rain,max(U.drizzle.y,rain.mul(.64)).mul(catchment.mul(.77).add(.23)),U.grove.w):rain
  const heldRain=catchment?mix(rain,U.drizzle.z.mul(catchment.mul(.56).add(.44)),U.grove.w):rain
  const soilRain=catchment?max(drops,heldRain.mul(.72)):rain
  function surface(name, linear, alpha=null) {
    const mat=new T.NodeMaterial()
    mat.name=name
    mat.side=T.DoubleSide
    mat.fog=false
    const c=scatter(linear)
    mat.colorNode=alpha?vec4(c,alpha):c
    mat.userData.alpha29=!!alpha
    return mat
  }
  const tint = attribute('tint', 'vec3')
  const spec = pow(max(dot(dir, vec3(-0.7, -0.4, -0.54)), 0), 5)
  const shootAtlas=leafPrints()
  const {plates,capillaries}=veinPlates()
  const bast=bastPlate()
  const will=energy.max(U.vision)
  // These contributions have a common, uniform zero. Do not fetch
  // night-ink atlases or evaluate their pulses in full daylight.
  const withInk=(base,...effects)=>{
    if(!import.meta.env.AW_WALDLABOR)return effects.reduce((x,e)=>x.add(e),base)
    return Fn(()=>{
      const colour=base.toVar()
      If(will.greaterThan(0),()=>{ for(const light of effects)colour.addAssign(light) })
      return colour
    })()
  }
  const waveLight=forestPulse(U,P)
  // Midrib delay and pigment are shared with the visible blade. Soft
  // illumination only reaches receivers next to a real leaf cluster.
  const region = n(P.xz.add(P.y.mul(vec2(.51,-.47))).mul(.022)).r
  const leafHalo=(face,base,ao)=>{
    if(!import.meta.env.AW_WALDLABOR)return vec3(0)
    const hue=inkColour(s(.505,.729,region),waveLight.leaf(.18,.47))
    return hue.mul(bladeReturn(U,face)).mul(will).mul(base).mul(float(ao).clamp()).mul(.036)
  }
  const clock=t.mul(U.pulse)
  // A single slowly propagating wave passes through this reach of forest.
  // Residual flashes and colour, in contrast, belong to the individual stem.
  const terrainPhase=P.x.mul(.267).add(P.z.mul(.352)).add(n(P.xz.mul(.0073)).r.mul(2.9))
  const inhale=sin(clock.mul(.67).sub(terrainPhase).add(cos(clock.mul(.187)))).mul(.5).add(.5)
  const currentGain=will.mul(will.mul(.64).add(.36)).mul(U.breath).add(U.vision.mul(.78))
  const m = {brook:lightMirror(new T.Vector3(148.74,1.278,247),new T.Vector3(.025,1,.038)),
    current:filamentMaterial(U),padShadows:[],sunCache:sunCache(U,leaf,bush,shootAtlas,plates)}
  // Shore, footpaths and ground cover share one uninterrupted surface.
  const path = attribute('surface', 'vec3')
  // Unroll the steep west bank along its fall line. Use the same
  // coordinates for colour and normals, without another texture lookup.
  const westSlope=varying(one(s(4.6,14,length(L.xz.sub(vec2(62.49,312.51)))))
    .mul(L.y.max(0)).mul(.72))
  const basePoint=P.xz.add(vec2(.634,-.773).mul(westSlope))
  const forestPlates=import.meta.env.AW_WALDLABOR?await scanLayers(loader,dirt,cushion,m):null
  const mycelium=soilFibres(dice(825017),forestPlates?routePlate(forestPlates):null)
  const wayNoise = n(P.xz.mul(0.061))
  const soilPoint=forestPlates?reliefPoint(forestPlates,basePoint,N,d,path.g.negate().clamp(),wayNoise):basePoint
  const dirtMap = forestPlates?texture(forestPlates,basePoint.mul(.47)).depth(8).rgb:texture(dirt, soilPoint.mul(0.47)).rgb
  const reliefUV=uv()
  const mound=s(.045,.79,reliefUV.x),swale=s(.038,.84,reliefUV.y)
  // Coarse continuous offsets, shared by albedo and normal. The two
  // materials drift independently so their motifs no longer tile together.
  const driftUV=vec2(reliefUV.x.mul(.23).sub(reliefUV.y.mul(.18)),reliefUV.y.mul(.26).add(reliefUV.x.mul(.16)))
    .mul(forestPlates?path.g.negate().clamp().oneMinus():1)
  const litterUV=soilPoint.mul(.4).add(driftUV).add(wayNoise.rg.sub(.5).mul(.094))
  const litterPlate=loamPlate(humus,leavesN)
  const leafSample=texture(litterPlate,litterUV)
  const leaves=leafSample.rgb
  const bedUV = soilPoint.mul(0.563).add(vec2(0.12, 0.47)).sub(driftUV.yx.mul(.83))
  const dirtBreak = n(P.xz.mul(0.38))
  const erosion = wayNoise.g.mul(0.39).add(wayNoise.b.mul(0.32)).add(dirtBreak.g.mul(0.29))
  const earthPatch=s(.35,.68,wayNoise.r.mul(.46).add(wayNoise.g.mul(.38)).add(dirtBreak.r.mul(.16)))
  const pathAmt = s(0.04, 0.91, path.r.add(erosion.sub(0.5).mul(1.33)).add(leaves.r.sub(0.35).mul(-0.37))
    .sub(earthPatch.mul(.19)).add(.03))
  const gravelAmt = s(0.37, 0.73, erosion.add(pathAmt.mul(0.17)).sub(0.089).add(mound.mul(.19)).sub(swale.mul(.18)))
  const roadSample=texture(loamPlate(grit,gritN),bedUV)
  const mud=loamPlate(mudSource)
  const mudSample=texture(mud,soilPoint.mul(.38).sub(driftUV.mul(.67)))
  const road=roadSample.rgb,wetSoil=mudSample.rgb
  const silt = mix(wetSoil.mul(vec3(1.31, 1.37, 1.38)), road.mul(vec3(0.83, 0.82, 0.77)), gravelAmt)
  const groundRelief=reliefPair(gritN,leavesN)
  const stoneNorm = texture(groundRelief, bedUV).xy.sub(0.5).mul(gravelAmt.add(0.35))
  const leafNorm = texture(groundRelief, litterUV).zw.sub(0.5)
  const leafAmt=s(.18,.7,wayNoise.r.add(erosion.mul(.12)).add(mound.mul(.19)).sub(swale.mul(.34)))
  const sand = s(0.04, 0.9, path.g)
  const rootTint=mix(vec3(1),vec3(.95,1.12,.84),mound.mul(dirtBreak.g.mul(.49).add(.53)))
  const mineralTint=mix(vec3(1.11,1.015,.885),vec3(.72,.68,.62),earthPatch)
  const loamTint=mix(rootTint,vec3(.59,.54,.51),swale)
    .mul(mix(vec3(1),mineralTint,s(.36,1.15,P.y).mul(one(import.meta.env.AW_WALDLABOR?path.g.max(0):path.g))))
  let raw = mix(
    mix(
      mix(
        wetSoil.mul(vec3(1.14, 1.24, 1.09)),
        leaves.mul(vec3(0.87, 0.968, 0.79)),
        leafAmt,
      ),
      silt.mul(1.02),
      pathAmt,
    ),
    dirtMap.mul(vec3(1.54, 1.34, 1.15)),
    sand,
  ).mul(loamTint)
  const deposit=attribute('bed','vec3')
  const soilSheet=forestPlates?forestBed(forestPlates):null
  let gardenFloor
  if(forestPlates){
    const coarse=vec2(soilPoint.x.mul(.265).add(soilPoint.y.mul(.179)),soilPoint.y.mul(.265).sub(soilPoint.x.mul(.179)))
    const curlN=texture(groundRelief,coarse).zw.sub(.5)
    gardenFloor=rainforestFloor({atlas:forestPlates,site:soilSheet,P,N,d,surface:path,uv:reliefUV,bed:deposit,point:soilPoint,
      gravel:roadSample,humus:leafSample,curl:texture(litterPlate,coarse),gravelN:stoneNorm,leafN:leafNorm,
      curlN:vec2(dot(curlN,vec2(.829,-.559)),dot(curlN,vec2(.559,.829))),
      dirt:dirtBreak,grain:wayNoise,humidity,rain:drops,retained:heldRain})
    raw=mix(raw,gardenFloor.albedo,gardenFloor.area)
  }
  const wet = soilRain
    .mul(0.6)
    .add(one(s(0.0, 1.1, P.y)))
    .clamp()
  const glisten = wet
    .mul(s(0.59, 0.87, n(P.xz.mul(0.25)).g))
    .mul(vec3(0.11, 0.14, 0.16))
    .mul(spec.add(day.mul(0.36)).add(0.08))
  const sediment = s(-0.07, 0.23, P.y)
  const pool = s(-3.2, -0.12, P.y)
  const sandWave = n(P.xz.mul(vec2(.814,1.255)).add(t.mul(.021))).g
  const glintBand = n(P.xz.mul(.524).add(sandWave.mul(.127)).sub(vec2(t.mul(.018),0))).b
  const net39=sandWave.sub(glintBand)
  const width39=fwidth(net39).mul(.57).min(.19)
  const refraction = one(s(.021,.094,width39.mul(-.17).add(abs(net39)))).mul(day).mul(sunFactor)
    .mul(float(.089).div(width39.add(.105)))
  const sub = mix(
    vec3(0.019, 0.084, 0.093),
    mix(dirtMap.mul(vec3(.738,.831,.821)),stoneNorm.xxx.mul(.29).add(vec3(.403,.41,.353)),.36)
      .add(refraction.mul(vec3(.086,.112,.115))),
    pool,
  )
  const nearSpring = one(s(6.6, 8.4, length(P.xz.sub(vec2(193, 360)).mul(vec2(0.8, 0.45)))))
  const springDepth = nearSpring.mul(one(s(springLevel - 0.51, springLevel + 0.19, P.y)))
  const sunNet = n(P.xz.mul(0.154).add(t.mul(0.008))).b.sub(n(P.xz.mul(0.198).sub(t.mul(0.011))).g)
  const lightNet = one(s(0.006, 0.092, abs(sunNet)))
    .mul(day)
    .mul(sunFactor.add(0.29))
  const allSoils = mix(
    mix(sub, raw, sediment),
    road
      .mul(vec3(0.46, 0.79, 0.78))
      .add(vec3(0.017, 0.041, 0.067))
      .add(lightNet.mul(0.155)),
    springDepth,
  )
  // Don't sample the river caustics or their shadows on high dry ground.
  // Both contributions are exactly zero across the entire dry plateau.
  const soil=forestPlates?Fn(()=>{
    const colour=raw.toVar()
    If(sediment.lessThan(1).or(springDepth.greaterThan(0)),()=>{colour.assign(allSoils)})
    return colour
  })():allSoils
  const behind = P.xz.sub(U.walker.xz)
  const soleShade=contactShadow(U)
  const shadeBody=bodyShade(P,N)
  const blob=one(soleShade)
  const splay=s(.16,.88,deposit.r.add(dirtBreak.g.sub(.5).mul(.34)))
  const rill=s(.19,.83,deposit.g.add(erosion.sub(.5).mul(.37)))
  const snag=deposit.b.mul(one(rill))
  const clay=mix(wetSoil.mul(vec3(.885,.774,.692)),road.mul(vec3(.46,.51,.493)),dirtBreak.g.mul(.26).add(rill.mul(.49)))
  const sandbank=mix(soil,clay,clamp(splay.add(rill)))
  const churned=mix(sandbank,leaves.mul(vec3(.78,.764,.648)),snag.mul(.61))
  const dampSoil=max(wet,humidity.mul(.79).max(swale.mul(.57)))
  const compaction=s(.405,.796,wayNoise.g.mul(.47).add(dirtBreak.g.mul(.25)).add(pathAmt.mul(.29)))
  const mudSheen=dampSoil.mul(compaction.mul(.61).add(.34)).mul(one(sand.mul(.87)))
  const loam=loamSurface({d,N,stone:stoneNorm,leaf:leafNorm,road:roadSample,leaves:leafSample,
    mud:mudSample,gravelAmt,pathAmt,leafAmt,sand,sediment,springDepth})
  // Soil collecting between the stones runs into the same wet seams as
  // the bank. Use the existing two scales of erosion to break up the road.
  const wash=s(.49,.715,wayNoise.a.mul(.412).add(dirtBreak.b.mul(.307)).add(erosion.mul(.281)))
    .mul(loam.near).mul(pathAmt).mul(.42)
  let tread=mix(churned,clay.mul(vec3(1.23,1.18,1.11)),wash)
  const finish=float(.88).sub(mudSheen.mul(.78)).add(loam.finish)
  const floorAO=path.b.mul(.49).add(.55).mul(shadow.b.mul(.79).add(.21))
  const seal=localOcclusion()
  const hearthMask=fireShade(U.fireLines,fromFire.xz,radius2,day)
  let soilNormal=loam.normal,coating=mix(finish,float(.146),rill.mul(humidity).mul(.82))
  let rootAO=one(splay.mul(.55)).mul(loam.cover),f0=.026
  if(gardenFloor){
    const {area,albedo,normal,ao,roughness,sheen}=gardenFloor
    tread=mix(tread,albedo,area)
    soilNormal=normalize(mix(soilNormal,normal,area))
    rootAO=mix(rootAO,ao,area)
    coating=mix(coating,roughness,area)
    f0=sheen.mul(.036).mul(area).add(.026)
  }
  const bankDiffuse=gardenFloor?mix(soilNormal,gardenFloor.diffuse,gardenFloor.area):soilNormal
  const floorC=lit(tread.mul(one(dampSoil.mul(.144))).mul(1.09),soilNormal,
    coating,floorAO.mul(rootAO),0,f0,1,shadeBody,hearthMask,bankDiffuse).mul(one(seal.mul(.747)))
  const chapel = one(s(10, 12, length(P.xz.sub(vec2(270, 359.5)))))
  const earthFire = raw
    .mul(vec3(1, 0.51, 0.19))
    .mul(flames.mul(1.26))
    .mul(shadow.b)
  const caul=n(P.xz.mul(.0239))
  const soilUV=P.xz.mul(.127).add(caul.rg.mul(.137)).add(wayNoise.gb.mul(.025))
    .add(dirtBreak.rg.mul(.0011))
  const veil=s(.237,.68,caul.r.mul(.48).add(caul.g.mul(.27)).add(splay.mul(.29)).add(rill.mul(.23)).sub(sand.mul(.27)))
  const pattern=inkMask(mycelium,soilUV),soilPigment=s(.39,.60,caul.b)
  const loamColour=forestPlates?
    underground(U,forestPlates,soilUV,pattern,soilPigment,waveLight.soil,gardenFloor,rootAO,soilRain,mycelium):
    inkColour(soilPigment,waveLight.soil).mul(pattern)
  const exposedSoil=s(.59,1.04,loam.cover).mul(.78).add(.22)
  const floorLight=exposedSoil.mul(soleShade)
    .mul(will).mul(veil).mul(one(seal.mul(.731))).mul(erosion.mul(.51).add(.685))
    .mul(s(.103,.533,P.y)).mul(.188).mul(loamColour).mul(one(s(6.5,12,d)))
  // Sample on the terrain lattice, keeping the fragment stage at 16 textures.
  const homes=varying(shelterSample(P).gb)
  const spill=lin(raw.mul(vec3(1,.54,.22))).mul(homes.x.mul(.88)).mul(one(day))
  const inkOnSoil=floorLight.mul(one(homes.y))
  m.ground=surface('Waldboden',floorC.mul(one(chapel.mul(.92))).mul(soleShade).mul(one(homes.y.mul(.68)))
    .add(spill).add(forestPlates?withInk(vec3(0),inkOnSoil,leafHalo(bankDiffuse,tread,rootAO).mul(soleShade)):inkOnSoil).add(lin(earthFire).mul(.79).mul(hearthMask)).add(lin(raw.mul(votives).mul(vec3(1,.47,.136)))))
  const q = uv()
  const noisy = n(P.xz.add(P.y.mul(vec2(0.51, 0.28))).mul(0.17)).b.sub(0.5)
  const planar = mix(
    texture(wood, P.xy.mul(0.51).add(noisy.mul(0.051))).rgb,
    texture(wood, P.zy.mul(0.485).add(noisy.mul(0.04))).rgb,
    abs(N.x),
  )
  const barkColor = mix(texture(wood, q).rgb, planar, 0.58)
  const barkFibre = texture(wood, q.mul(vec2(2.84, 1.67))).rgb
  const fissure = s(0.1, 0.45, barkFibre.g.mul(0.6).add(barkColor.g.mul(0.54)))
  const barkLight = shade
    .mul(tint)
    .mul(vec3(1.21, 1.144, 1.11))
    .mul(fissure.mul(0.29).add(0.81))
  const ceibaGlow = one(s(4.4, 8, length(P.xz.sub(vec2(254.5, 220.6)))))
    .add(s(19, 24, P.y).mul(one(s(22, 31, length(P.xz.sub(vec2(254.5, 220.6)))))))
    .clamp()
  const cambium = n(vec2(q.x.mul(0.36), q.y.mul(0.125))).g
  const rough = n(P.xz.add(P.y.mul(vec2(0.34, 0.7))).mul(0.344))
  const moss = s(
    0.32,
    0.68,
    rough.r
      .mul(0.43)
      .add(rough.b.mul(0.33))
      .add(barkFibre.g.mul(0.21))
      .add(N.y.mul(0.17))
      .add(cambium.mul(0.24))
      .sub(0.068),
  )
  const trunk = mix(
    barkColor.mul(0.81).add(barkFibre.mul(0.26)),
    vec3(0.17, 0.254, 0.116).mul(rough.b.mul(0.85).add(barkColor.g.mul(1.5))),
    moss.mul(0.66),
  )
    // Growth is a continuous coordinate from the tip of a buttress to the crown.
  // Macro veins are periodic at the UV seam. World-space grain bends the
  // capillaries without letting a highlight slide across the wood.
  const growth = attribute('flex', 'float')
  const space = P.xz.add(P.y.mul(vec2(0.51, -0.47)))
  const thin = (p, width) => {
    const w = fwidth(p).mul(0.56).clamp(0.004, 0.34)
    const dist = abs(fract(p).sub(0.5))
    return one(smoothstep(float(width).sub(w), float(width).add(w), dist)).mul(
      float(width * 1.35)
        .div(w)
        .clamp(),
    )
  }
  const tuft = sin(q.x.mul(6.283185).add(growth.mul(0.94))).mul(0.092)
  const turn = n(space.mul(0.076)).g.sub(0.5)
  const grain = n(space.mul(0.092)).b.sub(0.5).mul(0.052).add(noisy.mul(0.021))
  const offset = turn.mul(0.51).add(tuft).add(grain)
  const bandIndex=attribute('strand','float')
  const band=floor(bandIndex.add(.5).div(16))
  // The comparison marker must not change the veteran's night signature.
  const profile=forestPlates?floor(band.div(ribFamily)):float(0)
  const family=forestPlates?band.sub(profile.mul(ribFamily)):band
  const elder=one(s(.2,.8,family))
  const course=bandIndex.sub(band.mul(16))
  const grip = s(-0.17, 2.4, growth)
  const barkLine = course
    .add(0.5)
    .add(offset.mul(grip.mul(0.63).add(0.31)))
    .add(
      sin(q.x.mul(18.849556).add(region.mul(5.1)))
        .mul(0.053)
        .mul(grip),
    )
  const fork = s(0.38, 0.82, n(space.mul(0.113)).r)
  const twig = barkLine.add(fork.mul(0.37)).sub(turn.mul(fork).mul(0.28))
  const thread = thin(barkLine, 0.007)
    .mul(0.62)
    .add(thin(barkLine, 0.026).mul(0.21))
    .add(thin(twig, 0.005).mul(fork).mul(0.41))
    .add(thin(barkLine.mul(2).add(turn.mul(0.49)), 0.013).mul(0.36))
  const amber = mix(vec3(0.615, 0.362, 0.165), vec3(0.99, 0.614, 0.257), region)
  const localPhase = P.x.mul(0.183).add(P.z.mul(0.149)).add(region.mul(4.21))
  const breath = sin(clock.mul(0.293).sub(localPhase.mul(0.437)))
    .mul(0.5)
    .add(0.5)
  const pulseAt = (h) => {
    const ripple = clock.mul(0.862).sub(localPhase).sub(h.mul(0.927)).add(breath.mul(1.47))
    const rise = sin(ripple).mul(0.5).add(0.5)
    const overtone = sin(ripple.mul(0.571).sub(localPhase.mul(0.412)).add(clock.mul(0.194)))
      .mul(0.5)
      .add(0.5)
    return rise.mul(rise).mul(0.54).add(overtone.mul(0.26)).add(0.197).mul(breath.mul(0.47).add(0.68))
  }
  const beat = mix(float(0.57), pulseAt(P.y), U.pulse)
  const surge = mix(float(0.72), pulseAt(growth), U.pulse)
  const live = energy.mul(U.breath).max(U.vision).mul(one(s(31, 124, d).mul(0.55).mul(one(ceibaGlow))))
  const voice=fract(family.mul(.6180339).add(.0793))
  const timbre=fract(family.mul(.2217).add(.561))
  const presence=mix(voice.mul(voice).mul(.789).add(.094),float(.897),elder)
  const urge=sin(growth.mul(-1.06).add(clock.mul(.892)).add(voice.mul(6.283))
    .add(terrainPhase.mul(.463)).add(turn.mul(.87))).mul(.5).add(.5)
  const flare=urge.mul(urge).mul(.51).add(surge.mul(.45)).add(inhale.mul(.22))
  const flareFall=flare.mul(flare).add(.082)
  const pulse=flareFall.mul(presence).mul(currentGain)
  const warp=turn.mul(.024).add(grain.mul(.104)).add(sin(growth.mul(2.15).add(timbre.mul(11))).mul(.017))
  const route=vec2(q.x.add(warp).add(voice),growth.mul(.166).add(rough.g.mul(.014)).add(timbre)
    .add(sin(q.x.mul(6.28318)).mul(.027)).add(warp.mul(.162)))
  const ink=texture(bast,route).rgb
  const amberInk=mix(vec3(1,.198,.017),vec3(1,.392,.076),s(.31,.75,region.add(timbre.mul(.19))))
  const nightInk=mix(vec3(.004,.356,.603),vec3(.039,.712,.457),s(.28,.83,rough.r))
  const greenPath=one(s(.145,.263,timbre.add(ceibaGlow))).mul(.93)
  const major=mix(amberInk,nightInk,greenPath)
  const minor=mix(nightInk,amberInk,greenPath.mul(.81).add(ceibaGlow))
  // The secondary network should just catch the light in recesses. Let it
  // emerge from below the grain only as the larger pulse passes through.
  const engrave=inhale.mul(.45).add(.319).mul(s(.29,.88,beat).mul(.68).add(.293))
    .add(U.vision.mul(.93))
  const network=ink.r.mul(major).mul(.397).add(ink.g.mul(minor).mul(.183))
    .add(ink.b.mul(major).mul(.011)).add(thread.mul(major).mul(.019)).mul(engrave)
  const film=one(s(5.6,34,d).mul(.823)).mul(one(s(37,73,d).mul(.944)))
  const faint = amber.mul(live).mul(beat.add(0.139)).mul(ceibaGlow.mul(.119).add(.145))
  // Incandescent contact fades in a much smaller radius than the halo.
  // Positions include the real tilt of each foot on the log.
  const pawLight=Fn(()=>{
    const lum=vec3(0).toVar()
    const rel=P.sub(U.cat)
    const reach=dot(rel,rel)
    If(U.wild.greaterThan(.0001).and(reach.lessThan(3.43)),()=>{
      const k=vec3(.014,.0038,.00054).mul(pow(one(s(0,2.76,reach)),3)).mul(s(-.58,.59,N.y))
      lum.assign(k)
      for(const pad of U.pads){
        const p=pad.xyz.sub(P)
        const r2=dot(p,p)
        const normal=s(-.076,.103,dot(p,N))
        const flash=vec3(1,.268,.044).mul(.000743).div(r2.add(.002))
        const contact=pow(one(s(.00027,.034,r2)),4.86).mul(vec3(.363,.107,.017))
        const scale=normal.mul(.92).add(.08).mul(pad.w)
        lum.addAssign(flash.add(contact).mul(scale))
      }
      lum.mulAssign(U.wild)
    })
    return lum
  })()
  // Cotangent frame follows the UVs around curved flanges and onto the stem.
  // Normal maps are sampled as data and attenuated at distance.
  const patina = attribute('patina', 'float')
  const nearBark = one(s(7, 28, d))
  const nx = cross(dFdy(P), N),
    ny = cross(N, dFdx(P))
  const ux = dFdx(q),
    uy = dFdy(q)
  const tangent = nx.mul(ux.x).add(ny.mul(uy.x))
  const bitangent = nx.mul(ux.y).add(ny.mul(uy.y))
  const normScale = sqrt(max(max(dot(tangent, tangent), dot(bitangent, bitangent)), 1e-16))
  const alter = s(0.24, 0.76, n(P.xz.mul(0.042)).r.add(rough.g.mul(0.28)).sub(0.08))
  const fissUV = q.mul(vec2(1.03, 1.24)).add(noisy.mul(0.008))
  const back = texture(rib, fissUV).rgb.mul(vec3(0.782, 0.721, 0.63))
  const cork=corkPlate(ribN,rib)
  const relief = mix(texture(barkN, q).rg, texture(cork, fissUV).rg, alter).mul(2).sub(1)
  const basis = tangent.mul(relief.x).add(bitangent.mul(relief.y)).div(normScale)
  const facing = normalize(N.add(basis.mul(1.78).mul(nearBark)))
  // A bark furrow only sees a sliver of sky. Normal-map fibres must not
  // turn the whole side of a wet trunk into a grazing-angle mirror.
  const exposedWood=s(-.27,.79,N.y).mul(lights.r.mul(.774).add(.226))
  const rainFilm=rough.r.mul(.51).add(fissure.mul(.35)).add(rough.b.mul(.2))
  const woodSky=exposedWood.mul(.154).add(.041)
    .mul(s(.24,.764,rainFilm).mul(.726).add(.363))
    .mul(one(abs(dot(N,dir)).mul(.431)))
  const lichenRough=float(.812).sub(humidity.mul(.231))
    .add(rough.g.sub(.516).mul(.226))
  const limbTint=mix(trunk,back,.24).mul(tint).mul(vec3(1.278,1.203,1.114))
  const lumen=vec3(.048,.0158,.0024).mul(ceibaGlow).mul(live).mul(tint.g)
    .mul(N.y.mul(.236).add(.435)).mul(beat.mul(.631).add(.39))
    .mul(texture(wood,q).rgb.mul(2.42).add(.26))
  const localInk=one(s(7,21,d)).mul(0.21)
  const innerFlame=lumen.mul(s(4,28,d).mul(.295)).mul(localInk)
  const limbInk=texture(bast,vec2(q.x.add(turn.mul(.036)).add(grain.mul(.137)),q.y.mul(.231).add(rough.g.mul(.028))))
  const tendrils=localInk.mul(limbInk.r.add(limbInk.b.mul(.022)).mul(mix(vec3(1,.207,.028),vec3(1,.384,.054),region))
    .add(limbInk.g.mul(nightInk).mul(.34)).mul(beat.mul(beat).add(.039)).mul(currentGain)
    .mul(one(s(3.17,13,d))).mul(rough.r.mul(.092).add(.073)).mul(fissure.mul(.758).add(.39)))
  const palmSurface=palmTrial?await palmSkin({soilSheet,loader,lit,surface,q,tint,N,tangent,bitangent,normScale,nearBark,humidity,woodSky,tendrils}):null
  if(palmSurface)m.palm=palmSurface.material
  const hardwood=lit(limbTint,facing,lichenRough,fissure.mul(.33).add(.73),0,.026,woodSky,1,1,facing,true)
  m.bark=surface('Äste',withInk(hardwood,innerFlame,tendrils))
  const runnerDry=texture(wood,q.mul(vec2(1.62,2.68))).rgb
  const runnerFibre=mix(runnerDry.mul(vec3(.94,1.11,1.17)),mix(planar,trunk,rough.b),.569)
    .mul(tint).mul(vec3(1.007,1.178,1.163))
    .mul(rough.r.mul(.369).add(.829))
  const rootSkin=lit(runnerFibre,facing,lichenRough.sub(.023),.865,0,.025,woodSky)
  m.runner=surface('Feinwurzeln',withInk(rootSkin,tendrils.mul(1.29)))
  const ridged = dot(facing, U.sun).sub(dot(N, U.sun)).mul(0.65).add(1).clamp(0.42, 1.67)
  const dampGlint = pow(max(0, dot(facing, normalize(U.sun.sub(dir)))), 28)
    .mul(rain.mul(0.105).add(0.026))
    .mul(day)
  const crustUV = P.xz.add(P.y.mul(vec2(0.39, -0.617))).mul(0.73)
  const mineral = texture(rock, crustUV.mul(0.57)).rgb
  const speckle = n(crustUV.mul(0.91))
    .add(n(P.xy.add(P.z.mul(vec2(-0.73, 0.41))).mul(0.78)))
    .mul(0.5)
  // Use only the uninterrupted green area between wood joints.
  const mossUV = vec2(
    sin(crustUV.x.mul(4.5).add(rough.b)).mul(0.073).add(0.341),
    crustUV.y.add(noisy.mul(0.02)),
  )
  const tuftUV = vec2(
    sin(P.z.mul(1.84).add(P.x.mul(4.37)))
      .mul(0.083)
      .add(0.351),
    P.y.mul(0.81).add(noisy.mul(0.05)),
  )
  const oldMoss=q=>forestPlates?texture(forestPlates,q).depth(9).rgb:texture(cushion,q).rgb
  const fluff = mix(oldMoss(mossUV),oldMoss(tuftUV), one(abs(N.y)).mul(0.77))
  const sprig=featherMoss()
  const moire=texture(sprig,P.xz.add(P.y.mul(vec2(.632,-.726))).mul(2.1))
  const gritFuzz=n(P.xz.add(P.y.mul(vec2(-.931,.174))).mul(2.033))
  const down=vec3(moire.r.sub(.5),moire.g.sub(.5),gritFuzz.b.sub(.5))
  const matting = s(
    0.45,
    0.81,
    patina
      .mul(0.64)
      .add(rough.r.mul(0.26))
      .add(speckle.g.mul(0.34))
      .add(N.y.mul(0.18))
      .add(rough.b.mul(0.29))
      .sub(0.179),
  )
  const scurf=texture(rib,crustUV.mul(.73)).rgb.mul(vec3(.876,.924,.826)).add(speckle.b.mul(.157))
  const bloom = s(0.61, 0.74, scurf.g.mul(0.61).add(rough.b.mul(0.28)).add(speckle.b.mul(0.43)))
  const stock=mix(mix(texture(wood,q).rgb,back,alter),trunk,.41)
  const palm=one(s(-2.51,-1.23,patina))
  const rainMix=uniform(1)
  const forTree=(kind,gain=1)=>profile.equal(kind).select(float(gain),float(0))
  // Fade the laboratory plates out at the source. This re-enables all
  // channels of the original bark, including its cavities and normal.
  const original=forTree(treeFinish.original).add(forTree(treeFinish.pale,.69))
    .add(forTree(treeFinish.knuckle,.84)).mul(day)
  const inset=forestPlates?flutedArea(d,palm,soilSheet).mul(one(original)):null
  const legacy=inset?inset.lessThan(1).or(day.lessThan(1)).or(will.greaterThan(0)):null
  const {woodMix,wrinkles,cavities,trace}=periderm(N,d,noisy,rough,gritFuzz,wood,barkN,rand,stock,legacy)
  const colonies=s(.376,.772,patina.mul(.46).add(N.y.mul(.354)).add(rough.g.mul(.46))
    .add(speckle.g.mul(.479)).sub(.196).add(moire.g.sub(.5).mul(.151)))
  const garland=fluff.mul(vec3(.458,.638,.407)).mul(speckle.a.mul(.621).add(.618))
    .mul(moire.a.mul(1.21).add(.491))
  const clad=mix(garland,garland.mul(vec3(1.43,1.2,.71)),s(.37,.743,rough.r.mul(.573).add(moire.g.mul(.49))))
  const carpet=max(matting,colonies.mul(.831)).mul(moire.b.mul(.57).add(.731)).clamp()
  // Fibres of a nurse log follow the spiral of its broken trunk. The
  // shoulders are alive with moss. Its weathered underside is almost black.
  const rollWood=attribute('flex','float')
  const seamUV=vec2(q.x.add(rough.b.mul(.021)),q.y.mul(.795))
  const splits=texture(rib,seamUV).rgb
  const splitsN=texture(cork,seamUV).rg.sub(.5)
  const lichen=s(.59,.87,rollWood.add(rough.g.mul(.249)).add(moire.a.mul(.324)).sub(.082))
  const lumber=mix(splits.mul(vec3(.863,.767,.694)),texture(wood,q.mul(vec2(1.63,.93))).rgb,.327)
    .mul(tint).mul(gritFuzz.g.mul(.514).add(.66))
  const felt=mix(lumber,clad.mul(vec3(.812,.948,.642)),lichen)
  const veinSlope=tangent.mul(splitsN.x).add(bitangent.mul(splitsN.y)).div(normScale)
  const cut=normalize(N.add(veinSlope.mul(2.84)).add(down.mul(lichen.mul(1.17))))
  const crack=s(.134,.497,splits.r.mul(.43).add(tint.r.mul(.279)).add(gritFuzz.r.mul(.312)))
  // Resolve the phase before wrapping it. At a grazing angle a whole
  // bark furrow can be narrower than one pixel, including in the mirror.
  const veinPhase=seamUV.x.mul(9.4).add(sin(q.y.mul(2.37)).mul(.168))
    .add(rough.b.mul(.336)).add(sin(q.y.mul(5.58)).mul(.078))
  const veinWidth=fwidth(veinPhase).mul(.609).add(.014)
  const veinStrength=one(s(0,veinWidth,abs(fract(veinPhase).sub(.5))))
    .mul(float(.019).div(veinWidth).min(1.02)).mul(one(s(.28,.64,veinWidth)))
  const awake=one(s(0,2.31,length(U.cat.sub(P)))).mul(U.wild)
  const scarLight=pawLight.mul(felt.mul(3.19).add(.094)).mul(crack.mul(.799).add(.241))
    .mul(s(-.56,.63,cut.y).mul(1.032).add(.119))
  const logSpark=veinStrength.mul(s(.13,.74,rough.g)).mul(one(lichen.mul(.93)))
    .mul(awake.mul(.745).add(energy.mul(.036))).mul(vec3(1,.217,.022))
  const wetEnd=lit(felt,cut,clamp(lichenRough.sub(.169).add(lichen.mul(.223)).add(splits.r.mul(.129)),.405,.89),
    crack.mul(.71).add(.291),0,.032,s(.28,.92,N.y).mul(.426).add(.184))
  m.log=surface('Totholz',wetEnd.add(scarLight).add(logSpark))
  const skin = mix(
    mix(woodMix, scurf.mul(vec3(0.76, 0.87, 0.79)), bloom.mul(0.49)),
    clad,carpet)
  const roughness=clamp(lichenRough.add(speckle.g.sub(.56).mul(.164)).add(carpet.mul(.24))
    .sub(bloom.mul(.048)).add(trace.mul(.068)),.395,.94)
  const barkAO=fissure.mul(.228).add(.601).add(cavities.mul(.218))
  const elevation=attribute('rise','float')
  const contactClay=one(s(.031,.292,elevation.add(speckle.g.sub(.5).mul(.521)).add(noisy.mul(.19)).add(gritFuzz.g.sub(.5).mul(.196))))
  const washing=one(s(.075,.58,elevation.add(rough.b.sub(.53).mul(.46))))
  const dirtCoat=texture(mud,P.xz.mul(.421).add(P.y.mul(vec2(.309,.444)))).rgb.mul(vec3(.81,.727,.59))
  const azimuth=course.mul(1.25663706)
  const scars=growth.mul(4.85).add(sin(growth.mul(1.77).sub(patina.mul(5.119))).mul(.22))
    .add(sin(azimuth.mul(2).sub(patina.mul(5.119)).add(growth.mul(.97))).mul(.118))
    .add(cos(azimuth.mul(6).sub(growth.mul(2.8))).mul(.037)).add(gritFuzz.g.sub(.5).mul(.091))
  const scarEdge=one(s(.02,.155,abs(fract(scars).sub(.5))))
  const torn=one(s(.01,.094,abs(fract(scars).sub(.682))))
  const sheath=mix(vec3(.278,.315,.184),vec3(.417,.327,.218),smoothstep(.2,.82,rough.g))
    .mul(scarEdge.mul(.37).sub(torn.mul(.463)).add(.86))
    .mul(gritFuzz.a.mul(.637).add(.576)).mul(barkFibre.r.mul(.815).add(.68))
  const rind=mix(skin,sheath,palm.mul(.82))
  // The foot has already received a baked darkening in the wood. In
  // the hollow, let diffuse skylight reach the raised ridges as well.
  const groveRise=import.meta.env.AW_WALDLABOR?one(s(3.12,6.21,length(P.xz.sub(vec2(179.67,348.15)))))
    .mul(one(s(.6,2.4,elevation))).mul(day):float(0)
  const exposedTint=import.meta.env.AW_WALDLABOR?tint.add(vec3(.472,.407,.323).mul(groveRise)):tint
  const washTint=import.meta.env.AW_WALDLABOR?mix(dirtCoat,
    woodMix.mul(vec3(.911,.845,.711)).mul(moire.a.mul(.416).add(.739)),
    groveRise.mul(one(s(.32,.85,abs(N.y))).mul(.74).add(.16)))
    .mul(groveRise.mul(.184).add(1)):dirtCoat
  const weathered=mix(rind.mul(exposedTint).mul(vec3(1.22,1.16,1.05)).mul(one(humidity.mul(.102))),washTint,contactClay)
  // Follow the same growth lines from the foot onto the trunk, including
  // the seam. Moss rounds the high edges without burying the flutes.
  const scales=texture(cork,vec2(q.x.add(turn.mul(.037)).add(rough.b.mul(.021)).add(noisy.mul(.009)),
    q.y.mul(.573).add(rough.g.mul(.029)))).sub(.5)
  const exposed=one(palm).mul(one(s(7.81,15.91,d)))
  const grainDepth=exposed.mul(one(carpet.mul(.28))).mul(one(contactClay.mul(.623)))
    .mul(rough.r.mul(.742).add(.606))
  const cleavage=scales.b.mul(.527).add(scales.a.mul(.473))
  const flute=tangent.mul(scales.r).add(bitangent.mul(scales.g.mul(.57)))
    .div(normScale)
  const coarse=normalize(mix(mix(facing,wrinkles,nearBark.mul(.676)),N,palm.mul(.361))
    .add(down.mul(carpet.mul(.706).add(contactClay.mul(.45)))).add(flute.mul(grainDepth.mul(2.49))))
  // Preserve the directional grain under grazing light. Cool recesses and
  // scattered lift on the weathered ridges without a proximity lamp.
  const nightGullies=s(.216,.802,fissure.mul(.312).add(cavities.mul(.51))
    .add(gritFuzz.r.mul(.223)).add(wrinkles.y.mul(.241)).add(noisy.mul(.109)))
  const awayXZ=length(P.xz.sub(U.walker.xz))
  const darkGrain=nightGullies.mul(.478).add(.073)
  const shadeWood=mix(import.meta.env.AW_WALDLABOR?
    mix(darkGrain,nightGullies.mul(.548).add(.163),U.grove.w.mul(one(s(9,27,awayXZ)))):darkGrain,float(1),day)
  const flakes=grainDepth.mul(cleavage.mul(.567).add(.007)).add(.999)
  const alcove=min(0,cleavage).mul(grainDepth)
  // The darkest clefts break through the velvet. Retain the clay deposit
  // at the foot and let only exposed faces catch the low sun.
  const splitsOpen=carpet.mul(one(contactClay)).mul(grainDepth.mul(.137).sub(alcove.mul(.872)))
  const surfaceGrain=mix(weathered,woodMix.mul(tint),splitsOpen)
  const barkHorizon=one(s(-.189,.251,dot(N,U.sun))).mul(exposed.mul(.739))
  const access=barkAO.mul(one(washing.mul(import.meta.env.AW_WALDLABOR?float(.68).sub(groveRise.mul(.369)):.68)))
    .mul(cleavage.mul(1.26).add(.417).mul(grainDepth).add(1))
  let grainTone=surfaceGrain.mul(flakes),grainN=coarse,grainDiffuse=coarse
  let grainRough=mix(roughness.add(grainDepth.mul(.043)),float(.696),contactClay),grainAO=access
  if(forestPlates){
    // The Hain surface carries larger undisturbed plates. Keep the
    // exposed upper area dry while the foot shares the local patina.
    const strong=forTree(treeFinish.grove)
    const upright=strong.mul(s(.35,2.1,soilSheet.above)).mul(day)
    const hostSoil={...soilSheet,outer:soilSheet.outer.mul(one(upright))}
    const b=flutedWood({atlas:forestPlates,N,d,elevation,patina,grit:gritFuzz,weather:rough,
      cushion:moire,stain:noisy,tint,carpet,clad,area:inset,soil:hostSoil,strong})
    const lip=washedEdge(forestPlates,N,gritFuzz,soilRain,soilSheet)
    // Keep the host's own pale, ochre or red colour beneath the new
    // weathering. Smooth trunk patches retain more of their local tone.
    // 'periderm' intentionally skips its samples under a complete plate.
    // Its albedo can't be used to tint the new bark at that boundary.
    // Use the always-resident host pigment and actual moss cover instead.
    const hostSkin=mix(mix(stock,scurf.mul(vec3(.76,.87,.79)),bloom.mul(.49)),clad,carpet)
    const hostTone=hostSkin.mul(tint).mul(flakes).mul(one(humidity.mul(.102)))
    const hostWeight=hostSoil.outer.mul(b.coat.mul(-.108).add(.359)
      .add(carpet.mul(.216)).add(bloom.mul(.104))).mul(one(b.wear))
    const low=one(s(.19,2.72,soilSheet.above))
    const shoulder=s(-.34,.53,N.y.add(rough.b.sub(.49).mul(.4)))
    const sheltered=one(s(-.58,.65,N.x))
    const side=forTree(treeFinish.shade).mul(sheltered.mul(.64).add(.47))
      .add(forTree(treeFinish.curve).mul(shoulder.mul(.49).add(.69)))
      .add(forTree(treeFinish.crossing).mul(shoulder.mul(.46).add(.51)))
    const rainStudy=forTree(treeFinish.rain).mul(rainMix).add(forTree(treeFinish.crescent,.84))
      .add(forTree(treeFinish.wetRock,1.08)).add(forTree(treeFinish.northEast,.95))
      .add(forTree(treeFinish.northWest,1.06)).add(side)
    const level=rainStudy.mul(day).mul(one(s(4.5,7.3,soilSheet.above)))
    const fleece=forTree(treeFinish.neck).mul(low).mul(day)
    const thick=forTree(treeFinish.northWest,.15).add(forTree(treeFinish.wetRock,.13))
      .sub(forTree(treeFinish.crescent,.18))
    const base=mix(b.albedo,hostTone,hostWeight)
    const patch=wetButtress({b,base,course,N,height:soilSheet.above,grit:gritFuzz,
      sprig,weather:rough,speckle,level,fleece,thick,wear:forTree(treeFinish.rubbed).mul(day)})
    const pigmented=patch.tone
    const clayEdge=mix(lip.tone,pigmented,.24)
    grainTone=mix(grainTone,mix(pigmented,clayEdge,lip.rim.mul(one(b.wear))),b.area)
    grainN=normalize(mix(grainN,patch.normal,b.area))
    grainDiffuse=mix(grainDiffuse,patch.diffuse,b.area)
    const moisture=max(drops,heldRain.mul(carpet.mul(.68).add(.19))).mul(.136)
      .add(humidity.mul(.059)).add(lip.wet.mul(.162))
    grainRough=mix(grainRough,patch.roughness.sub(moisture.mul(b.valley.add(.724))),b.area)
    grainAO=mix(grainAO,patch.ao.mul(1.094).mul(one(lip.rim.mul(.27))),b.area)
  }
  const raised=lit(grainTone,grainN,grainRough,grainAO,
    0,.026,woodSky.mul(one(carpet.mul(.57))).mul(trace.mul(.62).add(.61))
      .mul(one(exposed.mul(.412))),alcove.mul(.87).add(1).mul(one(barkHorizon)),1,grainDiffuse)
    .mul(shadeWood)
    .add(withInk(vec3(0),leafHalo(grainDiffuse,grainTone,grainAO).mul(shadeWood)))
  const gate=s(.216,.593,rough.g.mul(.282).add(rough.b.mul(.271)).add(region.mul(.279))
    .add(fissure.mul(.134)).add(elder.mul(.056)).add(beat.mul(.153)))
  const shield=one(carpet.mul(.872)).mul(one(contactClay.mul(.87)))
  const oldWood=mix(float(1),s(.244,.672,wrinkles.y.mul(.218).add(speckle.b.mul(.426))
    .add(gritFuzz.g.mul(.305)).add(cavities.mul(.341)).sub(.081)).mul(.84).add(.243),one(s(1.88,8,d)))
  const emission=network.mul(localInk).mul(film).mul(pulse).mul(gate.mul(.972).add(.071))
    .mul(shield).mul(oldWood).mul(trace.mul(.49).add(.833))
  // Even an unremarkable stem has a quiet residual thread. Keep this
  // on the existing bark coordinate, including in the distant material.
  const rootPhase=voice.mul(6.283).add(growth.mul(.74)).add(terrainPhase.mul(.47))
  const heart=cos(rootPhase.sub(clock.mul(.791))).mul(.5).add(.5)
  const bud=heart.mul(heart)
  const liveTip=bud.mul(bud).mul(bud).mul(U.breath)
  const residual=will.mul(will.mul(.486).add(.514))
    .mul(one(ceibaGlow)).mul(one(elder.mul(.761)))
    .mul(voice.mul(.78).add(.464)).mul(s(-.21,.837,growth))
    .mul(one(s(8,38,d))).mul(palm.mul(-.366).add(1))
  const signature=thin(barkLine,.0081).mul(.692).add(thin(barkLine,.035).mul(.108))
  const afterglow=signature.mul(localInk).mul(major).mul(residual).mul(liveTip.mul(.131).add(heart.mul(.032)).add(.0377))
  m.bole=surface('Brettwurzeln',withInk(raised,innerFlame,emission,afterglow.mul(shield)))
  m.collar=m.bole
  // The nineteen B10.1 trees own the new, spatially attached light paths.
  // Keep the normal maps, age, wetness, ambient light, fog and reflection.
  // Do not blend old wood emissions into these separate recipients.
  const timberMask=one(will.mul(.27)).mul(one(will.mul(washing).mul(.28)))
  if(elders){
    m.elder=surface('Altbaum',raised.mul(timberMask))
    if(forestPlates)m.elder.rainMix=rainMix
    m.elderBark=surface('Altäste',hardwood.mul(one(will.mul(.27))))
    m.elderRunner=surface('Wurzelfasern',rootSkin.mul(one(will.mul(.27))))
  }
  // The fragment edge breaks at the scale of a colony. Its normal follows
  // the exposed tips instead of reflecting a continuous sheet of green.
  const bits=n(P.xz.add(P.y.mul(vec2(.736,-.93))).mul(1.2)).g
  const spears=max(q.x,abs(q.y.sub(1)))
  const finishPad=tint.mul(moire.a.mul(1.52).add(.26)).mul(gritFuzz.r.mul(.96).add(.57))
  const fray=spears.add(moire.b.mul(.71)).add(bits.mul(.92)).sub(.717)
  // Keep the wet cushion readable in the shadow of the buttress. The
  // soft fill follows sky exposure, so the pad still goes dark at night.
  const groveMoss=import.meta.env.AW_WALDLABOR?one(s(6.6,9.74,length(P.xz.sub(vec2(172.59,345.12))))):null
  const shoots=groveMoss?mix(finishPad,
    finishPad.mul(.914).add(tint.mul(.439)).add(vec3(.052,.069,.021).mul(gritFuzz.g.add(.56))),groveMoss):finishPad
  m.moss=surface('Mooswedel',lit(shoots,normalize(N.add(down.mul(1.29))),float(.718),
    moire.b.mul(.69).add(.49),.22,.012,groveMoss?groveMoss.mul(.49).add(.22):.22).add(lin(faint.mul(.17)))
      .add(pawLight.mul(finishPad.mul(4.63).add(.181))),fray.clamp())
  m.moss.alphaTest=.376
  const detailGrain=n(P.xz.add(P.y.mul(vec2(-.357,.581))).mul(3.21))
  const grains=normalize(N.add(vec3(gritFuzz.b.sub(.5),detailGrain.r.sub(.5),detailGrain.g.sub(.5)).mul(.72)))
  const rockFinish=float(.93).sub(humidity.mul(.28)).add(rough.b.sub(.5).mul(.29))
  m.rock=surface('Moosstein',lit(mineral.mul(tint).mul(rough.b.mul(.44).add(.88)),grains,rockFinish))
  // Three projections keep the forest outcrops in scale across the tilted
  // top, fracture faces and vertical edges. q holds burial and rockMoisture.
  const strataP=P.mul(.643)
  const facetNormal=normalize(cross(dFdx(P),dFdy(P)))
  const faceStone=facetNormal.mul(mix(float(-1),float(1),s(-.02,.02,dot(facetNormal,N))))
  const ledgeNormal=normalize(mix(N,faceStone,.67))
  const axisWeights=pow(abs(ledgeNormal),vec3(4))
  const blendRock=axisWeights.div(axisWeights.x.add(axisWeights.y).add(axisWeights.z).max(.001))
  const rockFaceSample=texture(rock,strataP.zy).rgb.mul(blendRock.x)
    .add(texture(rock,strataP.xz).rgb.mul(blendRock.y))
    .add(texture(rock,strataP.xy).rgb.mul(blendRock.z))
  const valueRock=dot(rockFaceSample,vec3(.26,.55,.19))
  const rockVein=n(P.xz.add(P.y.mul(vec2(.73,-.84))).mul(7.21))
  const rockStratum=P.y.mul(3.21).add(P.x.mul(.42)).sub(P.z.mul(.37)).add(rough.g.mul(.67))
  const delamination=abs(fract(rockStratum.add(gritFuzz.r.mul(.28)).add(rockVein.b.mul(.076))).sub(.5))
  const fissured=one(s(.006,.057,delamination)).mul(s(.24,.76,rough.b)).mul(one(s(3.5,12,d)))
  const stoneBed=mix(vec3(valueRock),rockFaceSample,.23).mul(.77).add(vec3(.033,.029,.021))
    .mul(tint).mul(gritFuzz.g.mul(.29).add(.84)).mul(one(fissured.mul(.49)))
  const rainLine=s(.026,.26,P.y.add(gritFuzz.b.mul(.115)).sub(.051))
  const clump=n(P.zy.add(P.x.mul(vec2(.38,.57))).mul(1.195))
  const humidityRock=q.y.add(ledgeNormal.y.mul(.315))
    .add(rough.r.sub(.5).mul(.64)).add(clump.r.sub(.5).mul(.91))
    .add(gritFuzz.b.sub(.5).mul(.54)).add(rockVein.g.sub(.5).mul(.43))
    .add(rockFaceSample.g.sub(rockFaceSample.r).mul(.43))
  const velvetPatch=s(.407,.558,humidityRock).mul(s(-.59,-.19,ledgeNormal.y)).mul(rainLine)
  const mossStone=mix(vec3(.086,.157,.052),vec3(.297,.401,.118),
    s(.26,.71,rough.g.mul(.55).add(gritFuzz.r.mul(.45))))
  const stemGrain=texture(sprig,strataP.zy.mul(2.6)).b.mul(blendRock.x)
    .add(texture(sprig,strataP.xz.mul(2.6)).b.mul(blendRock.y))
    .add(texture(sprig,strataP.xy.mul(2.6)).b.mul(blendRock.z))
  const velvetStone=mossStone.mul(rockFaceSample.g.mul(.72).add(.63)).mul(stemGrain.mul(.82).add(.62))
    .mul(clump.b.mul(.63).add(.69)).mul(rockVein.g.mul(.41).add(.79))
  const stoneLight=mix(stoneBed,velvetStone,velvetPatch).mul(mix(.62,1,q.x)).mul(rainLine.mul(.35).add(.65))
  const mineralBump=gritFuzz.r.mul(.012).add(valueRock.mul(.016))
    .add(rockVein.b.mul(.0048)).add(velvetPatch.mul(.024)).sub(fissured.mul(.005))
  const axisRockX=cross(dFdy(P),ledgeNormal),axisRockY=cross(ledgeNormal,dFdx(P))
  const detRock=dot(axisRockX,dFdx(P))
  const derivRock=axisRockX.mul(dFdx(mineralBump)).add(axisRockY.mul(dFdy(mineralBump)))
    .mul(detRock.div(detRock.mul(detRock).add(1e-12)))
  // The cut stone at the well has a very different scale from a boulder.
  // Keep the lichen pattern, reduce the relief of its granules at arm's length.
  const reliefRock=import.meta.env.AW_WALDLABOR?
    mix(.374,1,s(1.18,1.77,length(P.xz.sub(vec2(169,348.4))))):1
  const outcropNormal=normalize(ledgeNormal.sub(derivRock.div(max(1,derivRock.length().mul(1.48))).mul(reliefRock)
    .mul(one(s(4,17,d)))).add(vec3(clump.b.sub(.5),rockVein.r.sub(.5),stemGrain.sub(.5)).mul(velvetPatch.mul(.67))))
  const depositRock=forestPlates?washedEdge(forestPlates,ledgeNormal,rockVein,rain,soilSheet):null
  const mineralFinish=mix(mix(.29,rockFinish,rainLine),float(.94),velvetPatch)
  const rockSkin=depositRock?mix(stoneLight,depositRock.tone,depositRock.rim.mul(.74)):stoneLight
  m.outcrop=surface('Bruchstein',lit(rockSkin,outcropNormal,
    depositRock?mineralFinish.sub(depositRock.wet.mul(.197)):mineralFinish,q.x.mul(.48).add(.52),0,.027,1,shadeBody).add(withInk(vec3(0),leafHalo(outcropNormal,rockSkin,q.x.mul(.48).add(.52)))))
  const clastic=texture(rock,P.xz.add(P.y.mul(vec2(.513,.749))).mul(2.22)).rgb
  const colouredStone=tint.mul(clastic.mul(1.51).add(.384)).mul(detailGrain.g.mul(.731).add(.663))
  m.stone=surface('Flusskiesel',lit(colouredStone,grains,rockFinish,.762,0,.019))
  const rachis = abs(q.x.sub(0.5))
  const bladeRib=ribGrowth(q.x.sub(.5),q.y,tint.g)
  const bladePulse=waveLight.leaf(abs(bladeRib.axis).mul(2),q.y)
  const blush=inkColour(s(.505,.729,region),bladePulse).mul(will)
  // Area-conserving widening under foreshortening. Use derivatives of
  // signed UV, before folding at the ridge and wrapping the lateral veins.
  const footprint36=fwidth(q.x).mul(.52).min(.16).mul(U.opt36.z)
  const spread36=max(.010,footprint36)
  const ribLine=one(s(max(0,float(.016).sub(spread36)),spread36.add(.016),rachis))
    .mul(min(1,float(.032).div(spread36.add(.016))))
  const veinAngle = abs(fract(q.y.sub(rachis.mul(0.51)).mul(15)).sub(0.5))
  const cross36=max(.055,fwidth(q.y.sub(rachis.mul(.51))).mul(7.5).min(.43).mul(U.opt36.z))
  const ridges = one(s(max(0,float(.065).sub(cross36)),cross36.add(.065),veinAngle)).mul(min(1,float(.13).div(cross36.add(.065)))).mul(one(s(0.28, 0.5, rachis)))
  const leafGrain = texture(rand, P.xz.mul(2.4).add(P.y)).b
  const bladeTint = tint
    .mul(leafGrain.mul(0.3).add(0.84))
    .add(tint.mul(ribLine.mul(0.54).add(ridges.mul(0.19))))
  const leafGreen=bladeTint.mul(vec3(1.03,.86,.61)).mul(leafGrain.mul(.21).add(.88))
  const crease=sin(q.x.mul(21.3).add(q.y.mul(1.8))).mul(.092)
  // A flexed patch already carries its area-weighted vertex normals.
  // Its proximity to a body must never select flat triangle lighting.
  const resolved=N
  const wax=normalize(resolved.add(vec3(crease,ridges.mul(.19).sub(.07),leafGrain.mul(.18).sub(.09))))
  // A leaf facing down sees the dark understory in its wax, not a
  // second bright sky. Sunlight transmitted through the leaf is separate.
  const waxDay=s(-.312,.741,N.y).mul(lights.r.mul(.751).add(.249)).mul(.868).add(.108)
  const moonGap=moonWindow(U.sun)
  const moonFilm=moonGap.mul(s(-.099,.768,resolved.y)).mul(s(.032,.853,lights.r).mul(.83).add(.17))
  const waxSky=mix(moonFilm.mul(.863).add(.027),waxDay,day)
  const leafWet=catchment?humidity.add(drops.sub(rain).mul(.52)).clamp():humidity
  const litBlade=(tissue,colour,normal,rough,cover,transmission,shine,sky)=>
    lit(colour,normal,rough,cover,transmission,shine,sky,1,1,normal,false,tissue)
  const pinna=greenBlade(tint,max(ribLine,ridges.mul(.59)),true)
  const shoot=litBlade(pinna,leafGreen,wax,float(.581).sub(leafWet.mul(.231)).add(leafGrain.mul(.124)),float(.894),.682,.023,waxSky)
  const pulseBlade=will.mul(bladePulse.gain).mul(fibreLight.x)
  const redGlow=s(.246,.481,tint.r.sub(tint.g.mul(.68))).mul(tint.r)
  const ribInk=midrib(bladeRib,fwidth(bladeRib.axis),mix(float(.00255),float(.00125),q.y.clamp()))
  const crossVein=q.y.sub(abs(bladeRib.axis).mul(.51)).mul(15)
  const sideInk=inkBand(fract(crossVein).sub(.5),.022,fwidth(crossVein))
    .mul(one(s(.26,.5,rachis)))
  const reliefLine=max(ribInk,sideInk.mul(.32))
  const gildedEdge=inkBand(rachis.sub(.5),.0042,fwidth(q.x)).mul(one(s(1.62,8,d)))
  const nectar=vec3(.213,.033,.004).mul(pulseBlade).mul(redGlow)
    .mul(reliefLine.mul(.25).add(gildedEdge.mul(.78)).add(.012))
  const moonRay=normalize(U.sun.sub(dir))
  const gleam=one(day).mul(moonFilm).mul(sourceKey).mul(one(rain.mul(.948)))
  const moonGloss=pow(dot(wax,moonRay).clamp(),42)
    .mul(gleam).mul(vec3(.0031,.0062,.0106)).mul(U.nightAmbient)
  const bladeLight=blush.mul(.124).mul(reliefLine)
  const rimInk=blush.mul(gildedEdge).mul(.012)
  m.lamina=surface('Blattadern',forestPlates?withInk(shoot,bladeLight,nectar,rimInk).add(moonGloss)
    :shoot.add(bladeLight).add(nectar).add(moonGloss).add(rimInk))
  const flex = attribute('flex', 'float')
  // A pressure front takes a few seconds to cross a clearing. In sheltered
  // air leaflets still flutter about their own veins. A bead released from
  // a leaf depresses the tip, followed by a shorter recoil. All coefficients
  // go to zero at a fixed petiole. The ambient "still" option scales both.
  function windField(frequency,pos=L,weight=flex){
    const windAxis=pos.x.mul(.913).add(pos.z.mul(.426))
    const crosswind=pos.z.mul(.822).sub(pos.x.mul(.571))
    const frontTime=windAxis.mul(.477).sub(t.mul(1.619))
    const pressure=sin(frontTime.add(sin(crosswind.mul(.318).add(t.mul(.812))).mul(.78)))
      .add(sin(windAxis.mul(.097).sub(t.mul(.544)).add(pos.y.mul(.255))).mul(.626))
    const drive=s(-.196,1.472,pressure)
    const breeze=sin(frontTime.mul(1.178).sub(pos.y.mul(.79)))
      .mul(.731).add(sin(pos.y.mul(1.45).add(t.mul(2.343)).sub(pos.z.mul(.56))).mul(.443))
    // Common gust speed. The short waves are spatially coherent across a
    // broad blade. The canopy and loose spray retain their original phase.
    const roll=windAxis.mul(2.64).add(crosswind.mul(.783)).add(pos.y.mul(3.019))
    const luff=sin(frequency?roll.mul(frequency).sub(t.mul(4.73))
      :windAxis.mul(2.64).sub(t.mul(4.73)).add(crosswind.mul(.783)).add(pos.y.mul(3.019)))
    // Articulated blades get rain impulses at their sockets. A separate
    // phase or rain gain per vertex would squeeze the blade a second time.
    const air=U.wind.mul(frequency?.739:float(.739).add(rain.mul(.717)))
    const lead=breeze.mul(.516).add(drive.mul(1.43)).add(luff.mul(drive.mul(.23).add(.113)))
    const windEddy=sin(crosswind.mul(.73).add(t.mul(1.427)).sub(pos.y.mul(.887)))
    const sail=weight.clamp(0,1.34).mul(.835).add(weight.mul(weight).mul(.165))
    const atTip=weight.mul(weight).mul(.603).add(weight.mul(.397))
    const pitch=lead.mul(.391).add(luff.mul(.347)).add(windEddy.mul(.14))
    const flutter=vec3(lead.mul(.057).mul(sail),pitch.mul(.047).mul(atTip),
      windEddy.mul(.029).add(lead.mul(.021)).mul(sail)).mul(air)
    const tipped=dir=>normalize(dir.add(vec3(lead.mul(-.079),luff.mul(.088),pitch.mul(.157)).mul(sail).mul(air)))
    // Carry the highlight with the blade while the vein normals add microfolds.
    const bendLeaf=delta=>Fn(()=>{
      normalLocal.assign(tipped(normalLocal))
      return L.add(delta)
    })()
    return {flutter,bendLeaf,tipped}
  }
  const {flutter,bendLeaf}=windField(0),sheet=windField(sheetFrequency)
  if(forestPlates){
    // Share the plant displacement only in the arch batch. Ordinary
    // runners elsewhere still use the rigid vertex program.
    m.trails=m.runner.clone()
    m.trails.positionNode=L.add(sheet.flutter)
  }
  // Only free canopy cards attenuate wind near the observer. Articulated
  // foliage changes ownership at contact. Its free wind must match
  // leafAir on both sides of that transition, independent of proximity.
  const elbowRoom=s(.31,.826,length(L.xz.sub(U.walker.xz)))
  const pressed=flutter.mul(mix(.17,1,elbowRoom))
  // Leaves without articulated stalks still part around the shoulders.
  // Only the non-articulated canopy cards use this short-range
  // correction. Never drag a card along the camera or a past gesture.
  const swept = U.walker.xz.sub(U.pelvis.xz)
  const nearby = L.xz.sub(U.pelvis.xz)
  const contact = one(s(0.156, 0.313, length(nearby)))
    .mul(one(s(1.37, 1.96, abs(L.y.sub(U.walker.y)))))
    .mul(flex.clamp())
  const away = nearby.mul(0.32).add(swept.mul(0.29)).mul(contact)
  const axis=L.xz.sub(U.pelvis.xz)
  const rail=normalize(axis.add(vec2(.001,.002)))
  const reach=one(s(.03,.336,length(axis))).mul(s(-.926,-.63,L.y.sub(U.pelvis.y)))
    .mul(one(s(.686,1.08,L.y.sub(U.pelvis.y)))).mul(flex.mul(4.1).clamp())
  const brush=vec3(away.x,contact.mul(-.032),away.y).add(vec3(rail.x,0,rail.y).mul(reach.mul(.207)))
  const fold=attribute('fold','vec4')
  const stepBack=length(positionGeometry.xz.sub(U.walker.xz))
  // One snapshot of the main view for all render passes. Detached
  // material tests without a forest still use their explicit walker.
  m.bladeEye=uniform(U.walker.value)
  const rollBack=s(foldStart,foldEnd,length(L.xz.sub(m.bladeEye.xz)))
  // Anchors, tips and stalks never travel in response to camera range.
  // Only redundant blade samples interpolate to a coarser triangle.
  const retreat=fold.xyz.mul(2).mul(rollBack)
  m.lamina.userData.bladeEye=m.bladeEye
  m.lamina.userData.fold='lamina'
  m.lamina.positionNode = sheet.bendLeaf(retreat.add(sheet.flutter))
  // Transfer coverage in the distance, well inside the worker overlap.
  // The paired per-pixel test keeps the depth buffer opaque without
  // double painting, blending, or ordering transparent leafy surfaces.
  const lattice=fract(fract(dot(screenCoordinate.xy,vec2(.06711056,.00583715))).mul(52.9824589))
  const brushFade=s(22.8,30.4,awayXZ)
  const release=mix(s(11.9,rimFadeEnd,awayXZ),mix(s(16.1,22.37,awayXZ),brushFade,
    s(.582,.68,fold.w)),s(.34,.45,fold.w)).mul(s(.04,.15,fold.w))
  // Only the two nursery representations use a negative category.
  // Permanently authored blades have category zero.
  const arriving=s(.25002,.3125,fold.w).mul(one(s(.313,.34,fold.w)))
  const held=fold.w.greaterThanEqual(0).and(lattice.greaterThanEqual(max(release,arriving)))
  m.lamina.maskNode=held
  // The cuticle stays on the leaf. The water has its own moving surface.
  m.dew=lensMaterial({U,plates,N,dir,lights,occluder,surface,lamp})
  const plate=texture(plates,q)
  const fibre=plate.gb.mul(2).sub(1)
  // Decode the two accumulated UV gradients with the original vertex
  // normal. Interpolate the vectors, not their per-vertex coordinates.
  const fN=attribute('normal','vec3')
  const sgn=fN.z.lessThan(-.5/32767).select(float(-1),float(1))
  const ft=float(-1).div(sgn.add(fN.z)),fab=fN.x.mul(fN.y).mul(ft)
  const ex=vec3(sgn.mul(fN.x).mul(fN.x).mul(ft).add(1),sgn.mul(fab),sgn.mul(fN.x).negate())
  const ey=vec3(fab,sgn.add(fN.y.mul(fN.y).mul(ft)),fN.y.negate())
  const axes=attribute('veinFrame','vec4')
  const bladeU=varying(ex.mul(axes.x).add(ey.mul(axes.y)))
  const bladeV=varying(ex.mul(axes.z).add(ey.mul(axes.w)))
  const reliefMove=bladeU.mul(fibre.x).add(bladeV.mul(fibre.y))
  const ribs=reliefMove.sub(resolved.mul(dot(reliefMove,resolved)))
  // A protruding vein at a grazing angle masks its opposite flank.
  // Limit only the component of the slope along the eye ray. The
  // pigment and the relief transverse to the eye remain unfiltered.
  const aspect=dot(resolved,dir)
  const tangentRay=dir.sub(resolved.mul(aspect))
  const hidden=one(s(.01,.38,abs(aspect)))
  const visibleVein=ribs.sub(tangentRay.mul(dot(tangentRay,ribs)).mul(hidden))
  const foldedVein=normalize(resolved.add(visibleVein.mul(.774)))
  const mottled=plate.r.sub(.465)
  const lobes=tint.mul(mottled.mul(2.24).add(1).clamp(.41,2.1)).mul(vec3(1,.913,.823))
    .mul(leafGrain.mul(.229).add(.894))
    .add(vec3(.073,.035,.008).mul(one(s(.193,.393,plate.r))))
  // A finite angular spread keeps the reflected canopy from flipping
  // across a ridge. The ground-facing cuticle stays sheltered.
  const waxR=float(.512).sub(leafWet.mul(.238)).add(leafGrain.sub(.45).mul(.156))
  const variance39=dot(fwidth(foldedVein),fwidth(foldedVein)).mul(.27).min(.14)
  const waxLayer=sqrt(waxR.mul(waxR).add(.042).add(variance39))
  // herbarium.js maps four botanical plates, each with a small UV gutter.
  const tileUV=fract(q.mul(2)),toTip=tileUV.y.sub(.008).div(.986).clamp()
  const broadBlade=botanicalBlade(tint,plate,tileUV)
  const transp=litBlade(broadBlade,lobes,foldedVein,waxLayer,float(.72).add(plate.r.mul(.336)),.773,.027,waxSky.mul(.793).add(day.mul(.121).add(.018)))
  const herbRib=ribGrowth(tileUV.x.sub(.5),toTip,tint.g)
  const herbPulse=waveLight.leaf(abs(herbRib.axis).div(.492),toTip)
  const ribWidth=mix(float(.00097),float(.00036),toTip).mul(one(s(.498,.502,q.y).mul(.32)))
  const forkUV=q.sub(vec2(herbRib.shift.mul(.5),0))
  const centre=midrib(herbRib,fwidth(forkUV.x).mul(2),ribWidth)
  const branch=inkMask(capillaries,forkUV).mul(.68)
  const flow=max(branch,centre).mul(one(s(1.74,10,d)))
  const pigment=n(P.xz.add(P.y.mul(vec2(.82,.31))).mul(.029)).g
  const leafSignal=s(.239,.676,sin(terrainPhase).mul(.27).add(.34).add(pigment.mul(.12)))
    .mul(.69).add(.31)
  const leafHue=inkColour(s(.446,.58,pigment),herbPulse)
  const rimGlow=leafHue.mul(flow).mul(will).mul(.68).mul(leafSignal)
  const skyRef=pow(max(float(0),abs(dot(foldedVein,dir)).oneMinus()),3)
  const waxing=pow(dot(foldedVein,moonRay).clamp(),39).mul(gleam)
  const sheen=skyRef.mul(mix(moonFilm.mul(.034),1,day)).mul(.014).mul(vec3(.84,.923,1.15))
    .add(vec3(.0034,.0061,.0113).mul(waxing)).mul(U.nightAmbient)
  m.herb=surface('Blattwerk',transp.add(rimGlow).add(sheen),plate.a)
  m.herb.alphaTest=.331
  // Move the long handoff across the blade, rather than punching a
  // high contrast repeating grid through the entire leaf at once.
  // Both representations share this UV chart and pigmentation.
  const acrossLeaf=tileUV.y.mul(.57).add(tileUV.x.mul(.12))
    .add(sin(tint.g.mul(37).add(tint.r.mul(17))).mul(.114)).add(.155)
  const leafCut=mix(lattice,acrossLeaf,.86)
  m.herb.maskNode=fold.w.greaterThanEqual(0).and(leafCut.greaterThanEqual(release))
  m.herb.userData.bladeEye=m.bladeEye
  m.herb.userData.fold='herb'
  m.herb.positionNode=m.lamina.positionNode
  // A boot-sized hollow reflects the nearby underside of the arch. No lake
  // mirror or full screen refraction pass for these few square centimetres.
  const spatter=poolShower(U,rand,P.xz,d)
  const trickle=tint.g
  const glint=n(P.xz.mul(2.83).add(t.mul(vec2(.016,-.025)))).r
  const curlN=normalize(vec3(spatter.x.mul(.49).add(glint.sub(.51).mul(.072)),
    1,spatter.y.mul(.49).add(trickle.mul(sin(P.z.mul(129).add(t.mul(34))).mul(.31)))))
  const slant=pow(one(abs(dot(dir,curlN))).clamp(0,1),2.6)
  const filmColour=vec3(.114,.205,.168).mul(glint.mul(.34).add(.89))
    .add(vec3(.149,.198,.232).mul(slant.mul(.661).add(.11))).add(trickle.mul(.078))
  const filmAlpha=s(.002,.112,tint.r).mul(slant.mul(.27).add(.51).add(tint.r.mul(.11)))
  const windowShade=day.mul(.39).add(.017).mul(float(1).sub(rain.mul(.29)))
  const skyImage=n(P.xz.add(curlN.xz.mul(.47)).mul(1.38)).g
  const poolSky=lin(vec3(.256,.383,.447)).mul(windowShade).mul(U.nightAmbient)
    .mul(glint.mul(.52).add(skyImage.mul(.84)).add(slant).add(trickle).add(.26))
  m.rootWater=surface('Wurzelmulde',lit(filmColour,curlN,.28,.84,.16,.022).add(poolSky),filmAlpha)
  m.rootWater.transparent=true
  m.rootWater.depthWrite=false
  m.rootWater.forceSinglePass=true
  if(import.meta.env.AW_WALDLABOR)m.well=shaftSurface(surface,U,rand,P,dir,tint,rock)
  const flecks=s(.399,.535,tint.r).mul(one(s(.291,.418,leafGrain.add(barkFibre.g.mul(.178)))))
  m.fallen=surface('Laubstreu',lit(tint.mul(one(flecks.mul(.6))).mul(leafGrain.mul(.66).add(.67)).mul(barkFibre.g.mul(.69).add(.77))
    .mul(ribLine.mul(.22).add(ridges.mul(.09)).add(.83)),wax,float(.76).sub(humidity.mul(.34)),
    shadow.b.mul(.51).add(.49),.22,.024,waxSky))
  porchMaterials(m,{U,N,surface,lit,flooring,wood,rand,blob,shadeBody})
  homeMaterials(m,{U,N,surface,lit,scans:await scans,rand,shadeBody})
  m.pottery=earthenware({surface,N,lit,rand,shadeBody})
  wovenMaterials(m,{U,N,lit,surface,rand,shadeBody})
  const weave = n(P.xz.add(P.y.mul(0.7)).mul(1.84)).a
  m.flat=surface('Fasern',lit(tint.mul(weave.mul(.259).add(.862)),N,float(.842).sub(humidity.mul(.117)),.968,0,.022,exposedWood.mul(.24).add(.046)))
  {
    const occluder=occlusion(P,N,roughSun.mul(.73),true,true,true)
    const shadeBody=bodyShade(P,N,true)
    // The floor already sees the six candle clusters. Carry their real
    // direction and flicker to the cast as well. Limit the bounce at a
    // wick and extinguish it at the eaves, leaving the forest untouched.
    const inside=one(s(8.65,9.74,length(P.xz.sub(vec2(270,359.5))))).mul(one(day))
    const candleDir=U.votives.reduce((sum,c)=>{
      const v=c.xyz.sub(P)
      const fall=c.w.div(dot(v,v).add(.54))
      return sum.add(v.mul(fall.mul(fall)))
    },vec3(0))
    const bounce=votives.mul(3.35).div(votives.mul(4.7).add(1)).mul(inside)
    // The small candle on the bowl lights the two nearby faces. Keep
    // this falloff out of the forest and the water shaders.
    const delta=U.bowlWick.xyz.sub(P)
    const power=U.bowlWick.w.div(dot(delta,delta).add(.39)).mul(inside)
    const reflected=U.hallBounce.xyz.sub(P)
    const cool=U.hallBounce.w.mul(inside).div(dot(reflected,reflected).add(2.4))
    const glow=candleDir.add(delta.mul(power.mul(power))).add(reflected.mul(cool.mul(.51)))
    const castLight=lamp.add(vec3(1,.59,.276).mul(bounce)).add(vec3(1,.52,.205).mul(power))
      .add(vec3(.156,.692,1.08).mul(cool))
    const lit=radiometry(U,rand,N,occluder,castLight,glowDir.add(glow.mul(inside)),false,flames).shade
    dyer(m,{U,N,lit,surface,rand,shadeBody})
    Object.defineProperty(m,"islandLight",{value:{U,N,lit,surface}})
  }
  firelight(m,{U,N,rand,surface,lit})
  m.cord = material('Knoten', haze(tint.mul(shade.add(lamp))))
  const tug = one(s(3.1, 4.59, L.y)).mul(
    sin(t.mul(2.6))
      .mul(0.021)
      .add(sin(t.mul(4.44)).mul(0.011)),
  )
  m.cord.positionNode = L.add(vec3(tug.mul(U.wind), 0, tug.mul(0.55)))
  const leafTissue={}
  for (const [key, tex] of [
    ['leaf', leaf],
    ['bush', bush],
  ]) {
    const blade = texture(tex, q)
    const detail = blade.g
    const chlorophyll = mix(vec3(0.69, 0.85, 0.96), vec3(0.943, 0.875, 0.652), s(0.21, 0.79, macro)).mul(tint)
    const veinF = pow(detail, 2.95).mul(1.84)
    const wetGlow = pow(detail, 4).mul(0.19).mul(rain).mul(day)
    const magic = mix(
      mix(vec3(0.056, 0.816, 0.827), vec3(0.923, 0.482, 0.149), s(0.58, 0.657, pigment)),
      vec3(1, 0.427, 0.105),
      ceibaGlow,
    )
      .mul(will)
      .mul(.397)
    const fineLine = abs(texture(tex, q.add(vec2(0.0016, -0.0012))).g.sub(detail)).mul(1.9)
    const distant = mix(float(0.99), float(0.69), s(7, 28, d))
    const albedo=blade.rgb.mul(chlorophyll).mul(vec3(1.09,.801,.61)).mul(distant.add(.09))
    const arch=normalize(N.add(vec3(fineLine.mul(.18),detail.sub(.27).mul(.585),fineLine.mul(.43))))
    const glaze=float(.72).sub(humidity.mul(.31)).sub(detail.mul(.28))
    leafTissue[key]=greenBlade(tint,s(.56,.82,detail).mul(.43))
    const refract=litBlade(leafTissue[key],albedo,arch,glaze,detail.mul(.49).add(.71),.81,.026,waxSky)
    const emission=magic.mul(fineLine.mul(detail).mul(1.03).add(veinF.mul(.154))
      .add(ceibaGlow.mul(veinF).mul(.67)))
    const mat=surface(key,refract.add(lin(emission).mul(waveLight.leaf(rachis.mul(2),q.y).gain).mul(fibreLight.x)),blade.a)
    mat.alphaTest = 0.49
    mat.positionNode = bendLeaf(pressed.mul(1.57).add(brush))
    m[key] = mat
  }
  // Evaluate the folded shoot in vertex space, including its response to
  // wind. Only the redundant grid points travel; corner UVs never move.
  const rest=attribute('crownCorner','vec4')
  const crownT=s(11.5,24.5,stepBack)
  const moving=abs(fold.w).greaterThan(.0001).select(crownT,float(0))
  const row=fold.w.greaterThan(0).select(crownT,float(0))
  const advect=windField(0,positionGeometry.add(fold.xyz.mul(4).mul(moving)),flex.mul(one(row)))
  const uvCrown=varying(q.add(vec2(rest.w.mul(.0618).mul(moving),row.mul(-.248))))
  const dye=varying(tint.mul(mix(float(1),abs(fold.w).mul(2),moving)))
  const needle=texture(shootAtlas,uvCrown)
  // The narrow crown tips share a mip with transparent black much sooner
  // than the solid palm strips. Partially restore the packed pigment and
  // normal there, while keeping the original coverage for depth and sun.
  const twigMask=uvCrown.x.greaterThan(.75).select(float(1),float(0))
  const twigInk=needle.rgb.mul(one(needle.a).mul(twigMask).mul(.69).add(1))
  const leafTip=twigInk.r
  const bladeAge=s(.226,.39,leafTip)
  const healthy=dye.mul(leafTip.mul(1.38).add(.39))
  const canopyTone=mix(vec3(.149,.113,.067),healthy,bladeAge)
  const folded=twigInk.gb.sub(.5)
  // Encode the bend in the actual frame of each compound leaf. A
  // constant upward bias turns the undersides into strips of silver.
  const du=dFdx(uvCrown),dv=dFdy(uvCrown)
  const cu=nx.mul(du.x).add(ny.mul(dv.x)),cv=nx.mul(du.y).add(ny.mul(dv.y))
  const laminaTilt=cu.mul(folded.x).add(cv.mul(folded.y))
    .mul(faceDirection.mul(1.47)).div(sqrt(max(max(dot(cu,cu),dot(cv,cv)),1e-16)))
  const leafFace=normalize(N.add(laminaTilt))
  const crownWax=one(s(6.6,17,d).mul(.593)).mul(waxDay).mul(.713).add(.012)
  const crownTissue=crownBlade(twigInk,bladeAge)
  const twigLit=litBlade(crownTissue,canopyTone,leafFace,float(.766).sub(leafTip.mul(.09)).sub(humidity.mul(.163)),
    leafTip.mul(.4).add(.653),.95,.016,crownWax)
  const crownPulse=waveLight.leaf().gain.mul(fibreLight.x)
  const crownLight=amber.mul(will).mul(ceibaGlow.mul(.119).add(.145))
  const spark=lin(crownLight.mul(leafTip).mul(ceibaGlow.add(.089))).mul(.29).mul(crownPulse)
  const openwork=needle.a.mul(s(11,38,d).mul(.43).add(1))
  m.spray=surface('Laubkrone',twigLit.add(spark),openwork)
  m.spray.alphaTest=.452
  m.spray.userData.fold='spray'
  m.spray.positionNode=Fn(()=>{
    normalLocal.assign(advect.tipped(mix(normalLocal,rest.xyz,moving)))
    return L.add(fold.xyz.mul(4).mul(crownT).add(advect.flutter.mul(vec3(2.23,1.51,1.83))).add(brush))
  })()
  // Use smaller programs on the muted middle and far planes. The first
  // level still samples the same colour, depth haze and canopy field.
  const second=(full,cheap,inner=5.1,outer=9.7)=>{
    let fade=s(inner,outer,length(P.xz.sub(eye.xz)))
    if(import.meta.env.AW_WALDLABOR&&full===m.bark){
      // A third-person camera may advance several steps after its owner.
      // Keep wood shade in the same frame of reference as the optical reach.
      const walk=length(P.xz.sub(U.brush.xz))
      const weight=U.grove.w.mul(one(day)).mul(one(U.innerGold))
      fade=mix(fade,s(nightSetting.woodNear,nightSetting.woodFar,walk),weight)
    }
    const nearValue=full.colorNode,farValue=cheap.colorNode
    full.colorNode=Fn(()=>{
      const rgb=(full.userData.alpha29?vec4(0):vec3(0)).toVar()
      if(import.meta.env.AW_WALDLABOR){
        // Keep only one copy of each lighting path in the fragment shader.
        // At full distance the right operand is selected with weight one.
        If(fade.lessThan(1),()=>{rgb.assign(nearValue)})
        If(fade.greaterThan(0),()=>{rgb.assign(mix(rgb,farValue,fade))})
        return rgb
      }
      If(fade.greaterThanEqual(1),()=>{
        rgb.assign(farValue)
      }).Else(()=>{
        rgb.assign(nearValue)
        If(fade.greaterThan(0),()=>{rgb.assign(mix(rgb,farValue,fade))})
      })
      return rgb
    })()
    // Apply the same filtered response on both sides of the actual LOD
    // switch. Keep derivatives out of non-uniform branches and preserve alpha.
    if(full===m.lamina || full===m.herb || full===m.leaf ||
       full===m.bush || full===m.spray || full===m.elderSpray){
      const herb=full===m.herb, crown=full===m.spray||full===m.elderSpray
      const blade=herb||full===m.lamina
      const alpha=herb?plate.a:crown?needle.a:blade?null:texture(full===m.leaf?leaf:bush,q).a
      const tissue=crown?crownTissue:herb?broadBlade:blade?pinna:leafTissue[full===m.leaf?'leaf':'bush']
      const litMargin=forestLight.leaf({U,dir,d,rand,visibility:sampled,normal:crown?leafFace:N,tissue,moisture:leafWet,
         uv:herb?tileUV:crown?uvCrown:q,alpha,blade}).mul(one(airLoss))
      // Stop outlining each hole in a distant spray as a separate gold
      // rim. Only the new fourth column of the atlas gets this falloff.
      const margin=crown?litMargin.mul(one(twigMask.mul(s(3,14,d).mul(.62).add(.24)))):litMargin
      const tintNode=full.userData.alpha29?vec4(margin,0):margin
      full.colorNode=full.colorNode.add(tintNode)
      cheap.colorNode=cheap.colorNode.add(tintNode)
    }
    full.farBy=outer
    cheap.name='Ferne · '+full.name
    cheap.canopyBase=full
    full.canopyFar=cheap
    cheap.positionNode=full.positionNode
    cheap.alphaTest=full.alphaTest
    cheap.maskNode=full.maskNode
  }
  const sampled=occlusion(P,N,roughSun.mul(.73),false,false,true)
  // Keep the indirect sky and the emissive veins. Only the directional
  // moonlight on distant wood retreats into the dark canopy.
  // Trunk faces can reappear well inside the last ring of full trees.
  // Ease the directional term out before that hand-off. Do not follow the
  // instantaneous view radius, as turning to water would brighten the wood.
  const moonReach=one(s(.05,.78,day)).mul(s(11,float(32).sub(U.clearing.mul(5)),awayXZ))
  const shadeFar=matte(sampled.mul(one(moonReach.mul(.954))),N)
  const landShade=matte(sampled,N)
  const plateCoating=forestPlates ? .46 : 0
  const bladeShade=matte(sampled,N,true,plateCoating,broadBlade)
  const frondShade=matte(sampled,N,true,plateCoating,pinna)
  const waxSpark=pow(abs(dot(N,normalize(U.sun.sub(dir)))).clamp(),26)
    .mul(sampled).mul(day.mul(.1834).add(.0006)).mul(one(rain.mul(.812))).mul(humidity).mul(U.nightAmbient)
  for(const [key,map] of [['leaf',leaf],['bush',bush]]){
    const sample=texture(map,q)
    const c=lin(sample.rgb.mul(tint).mul(vec3(.967,.761,.53))).mul(matte(sampled,N,true,0,leafTissue[key]))
    second(m[key],surface(key,c.add(lin(crownLight).mul(ceibaGlow).mul(sample.g).mul(.55).mul(crownPulse)),sample.a))
  }
  second(m.lamina,surface('Blattadern',lin(tint.mul(vec3(.97,.89,.67))).mul(frondShade).add(blush.mul(.00061)).add(waxSpark).add(nectar.mul(.682))))
  const patch=tint.mul(mottled.mul(1.91).add(1).clamp(.42,1.96)).mul(vec3(1,.917,.834))
  second(m.herb,surface('Blattwerk',lin(patch).mul(bladeShade).mul(.919).add(waxSpark),plate.a))
  const distantLeaves=matte(sampled,leafFace,true,0,crownTissue)
  second(m.spray,surface('Laubkrone',lin(canopyTone).mul(distantLeaves).add(spark),openwork))
  if(elders){
    m.innerCut=openwork
    m.elderSpray=surface('Altbaumkrone',twigLit,openwork)
    m.elderSpray.alphaTest=m.spray.alphaTest
    m.elderSpray.userData.fold='spray'
    m.elderSpray.positionNode=m.spray.positionNode
    second(m.elderSpray,surface('Altbaumkrone',lin(canopyTone).mul(distantLeaves),openwork))
  }
  const woody=forestPlates?matte(sampled.mul(one(moonReach.mul(.954))),N,false,.46):shadeFar
  const trunkFar=lin(texture(wood,q).rgb.mul(tint).mul(vec3(.96,.917,.79)))
    .mul(woody)
  const sourceWood=innerFlame
  second(m.bark,surface('Zweige',trunkFar.add(lin(faint).mul(.022).mul(localInk)).add(sourceWood)),7.3,12.9)
  if(palmSurface)second(m.palm,surface('Palmenhaut',lin(palmSurface.colour).mul(shadeFar).add(sourceWood)),10.7,17.2)
  const outerRind=mix(texture(wood,q).rgb.mul(tint).mul(vec3(1.09,1,.913)),sheath,palm.mul(.669))
  const outerWood=lin(outerRind).mul(shadeFar).mul(barkAO).mul(day.mul(.344).add(.656))
    .add(innerFlame).add(network.mul(localInk).mul(pulse).mul(film).mul(gate).mul(.573)).add(afterglow)
  second(m.bole,surface('Wald',outerWood),10.7,17.2)
  if(elders){
    second(m.elderBark,surface('Altäste',trunkFar.mul(one(will.mul(.27)))),7.3,12.9)
    second(m.elder,surface('Altbaum',lin(outerRind).mul(shadeFar).mul(barkAO).mul(day.mul(.344).add(.656))
      .mul(timberMask)),10.7,17.2)
  }
  // Detailed drunks have an exact parent triangle in their second control
  // net. Match silhouette, normals and albedo before retiring the extra faces.
  const amount=s(2.03,4.75,stepBack)
  const baseNormal=attribute('baseNormal','vec4')
  m.carved=m.bole.clone()
  m.carved.name='Lebendes Holz'
  m.carved.positionNode=Fn(()=>{
    normalLocal.assign(mix(normalLocal,baseNormal.xyz,amount))
    return L.add(attribute('rest','vec4').xyz.mul(amount))
  })()
  m.carved.colorNode=m.bole.colorNode.mul(baseNormal.w.mul(amount).add(1))
  if(elders){
    m.elderCarved=m.elder.clone()
    m.elderCarved.name='Altbaum · Rindenrelief'
    m.elderCarved.positionNode=m.carved.positionNode
    m.elderCarved.colorNode=m.elder.colorNode.mul(baseNormal.w.mul(amount).add(1))
  }
  const earthFar=lin(soil.mul(.957)).mul(landShade).mul(floorAO)
  second(m.ground,surface('Grund',earthFar),8.7,14.4)
  const thicket=texture(shootAtlas,q)
  const planting=matte(sampled,N,true,0,crownBlade(thicket,s(.226,.39,thicket.r)))
  const shadeBrush=lin(thicket.r.mul(1.37).add(.376).mul(tint)).mul(planting.mul(.81))
  m.grove=surface('Dickicht',shadeBrush,thicket.a)
  m.grove.alphaTest=.274
  m.grove.maskNode=lattice.lessThan(brushFade)
  m.low45=surface('Dickicht klein',shadeBrush,thicket.a)
  m.low45.alphaTest=.274
  const keep45=mix(float(1),s(.02,.35,day),uniform(0).onRenderUpdate(()=>3?1:0))
  m.low45.maskNode=lattice.lessThan(brushFade.mul(keep45))
  // The shoreline uses the same pigments, plate and diffuse lighting
  // as the actual foliage that approaches the player.
  for(const key of ['bankLeaf','bankLow']){
    const mat=m[key]=surface('Blätter am Seeufer',lin(patch).mul(bladeShade).mul(.919),plate.a)
    mat.alphaTest=.331
    mat.maskNode=leafCut.lessThan(key==='bankLow'?brushFade.mul(keep45):brushFade).and(plate.a.greaterThan(.33))
  }
  // No individual chunk should reveal a square of bright sky as it
  // enters or leaves the active forest. The illuminated world tree is
  // kept separately while the banks cross the back of the scene.
  const skyGap=awayXZ.sub(U.forestRange)
  const keeper=one(s(24,33,length(P.xz.sub(vec2(254.5,220.6)))))
  const fringe=s(-21,-7.2,skyGap).mul(one(keeper))
  // Replace the visible screen grid in the close night transition with
  // a material-space boundary. Leaves with a common normal fade together.
  const shape=N.y.mul(.29).add(N.x.mul(.18)).add(.50).clamp(.06,.94)
  const coverEdge=mix(lattice,shape,s(.015,.33,U.woods))
  const veilLeaves=coverEdge.greaterThanEqual(fringe)
  // A draw spans many trees. Its closest edge can change the program
  // while a different trunk at the back is still in the silhouette band.
  // The cut belongs to the world position, never to the program.
  for(const name of ['bole','bark','spray','leaf','bush','ground','palm']){
    const material=m[name]
    if(!material)continue
    material.canopyFar.maskNode=veilLeaves
    if(name==='ground')continue
    material.maskNode=veilLeaves
    material.userData.viewVeil=true
  }
  m.fringe=m.bush.clone()
  m.fringe.name='Saum'
  m.fringe.maskNode=lattice.greaterThanEqual(s(11.9,15.48,awayXZ))
  m.fringe.canopyFar=m.bush.canopyFar.clone()
  m.fringe.farBy=m.bush.farBy
  m.fringe.canopyFar.name='Ferne · Saum'
  m.fringe.canopyFar.maskNode=m.fringe.maskNode
  // NodeMaterial evaluates maskNode before lighting. Reject clear texels
  // before spending the full forest shader on them. Keep the final alpha
  // test (including coverage in the mip chain) and the caster contracts.
  for(const [mat,alpha] of [[m.spray,openwork],[m.grove,thicket.a],[m.low45,thicket.a],
      [m.leaf,texture(leaf,q).a],[m.bush,texture(bush,q).a],[m.fringe,texture(bush,q).a]]){
    const opaque=alpha.greaterThan(mat.alphaTest-.001)
    for(const level of [mat,mat.canopyFar])if(level?.maskNode)level.maskNode=level.maskNode.and(opaque)
  }
  m.fringe.canopyFar.canopyBase=m.fringe
  m.horizon=ridgeLight(U,rand,leaf,m)
  m.skyline=skylineMaterial(U,surface,lattice)
  const hillLeaves=forestPlates?texture(litterPlate,basePoint.mul(.4).add(wayNoise.rg.sub(.5).mul(.094))).rgb:leaves
  const hiddenLoam=lin(mix(dirtMap.mul(.677),hillLeaves.mul(.627),shadow.b))
    .mul(landShade.mul(.64)).mul(max(.21,shadow.a))
  m.hinterland.colorNode=scatter(mix(hiddenLoam.mul(.31),hiddenLoam,s(-.79,.01,P.y)))
  const {dome,rayBand}=heavens(U,galactic,rand)
  // A single star just above the Ceiba as seen from the southern shore.
  const north = normalize(vec3(-0.052, 0.509, -0.86))
  const spring = normalize(vec3(255.5, 26.8, 220.6).sub(eye))
  const pathY = dir.y
    .sub(spring.y)
    .div(max(0.02, north.y.sub(spring.y)))
    .clamp()
  const filament = normalize(
    mix(spring, north, pathY).add(vec3(sin(pathY.mul(12).add(t.mul(0.28))).mul(0.0023), 0, 0)),
  )
  const wisp = one(s(0.00027, 0.00182, length(dir.sub(filament))))
    .mul(U.star.x)
    .mul(s(0, 0.29, pathY))
    .mul(one(s(0.69, 1, pathY)))
  const answer = one(s(0.00049, 0.0031, length(dir.sub(north)))).mul(U.star.y)
  const exchange = wisp
    .mul(0.114)
    .add(answer.mul(0.32))
    .mul(one(s(19, 54, length(eye.xz.sub(vec2(260, 296))))))
  m.sky=new T.NodeMaterial()
  m.sky.name='Himmel'
  m.sky.fog=false
  m.sky.colorNode=dome(dir).add(exchange.mul(vec3(1,.714,.384)).mul(1.34))
  m.sky.side = T.BackSide
  m.sky.depthWrite = false
  const w1 = n(P.xz.mul(vec2(0.031, 0.28)).add(vec2(0.0, t.mul(0.039)))).g
  const w2 = n(P.xz.mul(vec2(0.091, 0.173)).sub(vec2(t.mul(0.016), t.mul(0.023)))).b
  function ring(v) {
    const age=t.sub(v.z),delta=P.xz.sub(v.xy)
    const radius=length(delta)
    const r=radius.sub(age.mul(.6))
    const mask=s(-.86,-.05,r).mul(one(s(-.023,.091,r))).mul(s(0,.226,age))
      .mul(one(s(.8,5.6,age))).div(age.clamp(0,6).mul(.744).add(.62))
    const wave=r.mul(32).sub(swellClock.mul(2.2)).sub(r.mul(r).mul(16))
    const slope=cos(wave).mul(mask).mul(exp(min(0,r.mul(3.29))))
    const trail=sin(wave).mul(.477).add(.493).mul(mask)
    return vec3(delta.div(max(radius,.008)).mul(slope),trail)
  }
  const swellClock=t.mul(.36)
  const disturbance=U.wake.reduce((v,w)=>v.add(ring(w).mul(.66)),ring(U.ripple).mul(.95).add(ring(U.fish).mul(.637)))
  const rings=disturbance.z
  const ringShift=disturbance.xy
  const swell = sin(P.x.mul(1.38).add(P.z.mul(0.82)).sub(t.mul(1.21)))
    .mul(0.44)
    .add(cos(P.z.mul(2.07).sub(P.x.mul(0.4)).add(t.mul(1.55))).mul(0.33))
  const rainlope=poolShower(U,rand,P.xz.add(vec2(w1,w2).mul(.036)),d)
  const shower=rainlope.z
  // Orient the ripples with the current glide. Only short portions of a
  // crest turn to foam as the hands part or the feet close.
  const forward = U.swimDir.xy
  const trail = dot(behind, forward).mul(-1)
  const across = abs(dot(behind, vec2(forward.y, forward.x.negate())))
  const aft = s(-.37,.17,trail).mul(one(s(.47,2.38,trail))).mul(U.swimDir.z)
  const spread=sqrt(max(.03,trail.add(.491))).mul(.446).add(.037)
  const wakeOffset = across.sub(spread).add(w2.sub(.5).mul(.231)).add(w1.sub(.5).mul(.167))
  const crest = one(s(.011,.09,abs(wakeOffset))).add(one(s(.008,.048,abs(wakeOffset.add(.217)))).mul(.46))
  const churn=n(P.xz.mul(vec2(1.47,1.19)).add(t.mul(.121))).g
  const lift=U.catch.x.sub(trail.mul(.361))
  const strokeTrail=s(.096,.376,fract(lift)).mul(one(s(.397,.648,fract(lift))))
  const paddle=s(.493,.928,churn.mul(.7).add(strokeTrail.mul(.3)))
  const kick=one(s(.02,.275,across)).mul(one(s(.16,.59,abs(trail.sub(1.33))))).mul(U.catch.z)
  // Two lateral ridges plus world-fixed pressure waves left along the stroke.
  const displaced=localWave(L.xz).mul(tint.g)
  const pressureWave=varying(displaced)
  const trail36=Fn(()=>{
   const v=vec3(pressureWave.yz.mul(vec2(22,17)),pressureWave.w.mul(.55)).toVar()
   If(U.wave36.greaterThan(.5).and(length(behind).lessThan(5.8)),()=>{
    const normal=vec2(forward.y,forward.x.negate())
    const side=dot(behind,normal)
    const w=abs(side).sub(sqrt(max(.01,trail.add(.76))).mul(.63)).add(churn.sub(.5).mul(.114))
    const damp=s(-.62,.02,trail).mul(one(s(.28,2.95,trail))).mul(U.swimDir.z)
    const band=damp.mul(one(s(.024,.27,abs(w))))
    const shoulder=sin(w.mul(23).sub(.53)).mul(band).mul(.56)
    v.xy.addAssign(normal.mul(shoulder.mul(side.div(max(.03,abs(side))))))
    const lip=one(s(.009,.058,abs(w))).mul(damp)
    const outer=one(s(.008,.045,abs(w.sub(.129)))).mul(damp)
    v.z.addAssign(lip.add(outer.mul(.48)).mul(s(.10,.82,churn).mul(.42).add(.09)))
    for(const entry of U.swells36){
     const age=t.sub(entry.z)
     const delta=P.xz.sub(entry.xy),r=max(.02,length(delta))
     const offset=r.sub(age.mul(1.26)).sub(.36)
     const envelope=s(0,.18,age).mul(one(s(.49,1.53,age))).mul(entry.w)
      .mul(one(s(.04,.65,abs(offset))))
     const slope=sin(offset.mul(11)).mul(envelope).mul(.72)
     v.xy.addAssign(delta.mul(slope.div(r)))
     const crests=one(s(.01,.058,abs(offset))).add(one(s(.008,.045,abs(offset.add(.163)))).mul(.57))
     v.z.addAssign(crests.mul(envelope).mul(.137))
    }
   })
   return v
  })()
  const foamLine=crest.mul(aft).add(kick).mul(paddle).mul(.218).add(trail36.z.mul(.075))
  const passing=one(s(.033,.624,abs(wakeOffset))).mul(aft).mul(strokeTrail.mul(.56).add(.317))
  const currentPalm=U.paddles.reduce((v,p)=>{
    const dst=length(P.xz.sub(p.xy))
    const falloff=one(s(.046,.291,dst)).mul(p.z)
    const r=sin(dst.mul(61).add(churn.mul(4.71)).sub(t.mul(7.21)))
    return v.add(vec2(falloff.mul(r),falloff.mul(s(.373,.78,churn)).mul(s(.24,.97,r))))
  },vec2(0))
  const wake=sin(wakeOffset.mul(34).sub(t.mul(3.9))).mul(passing).mul(.196).add(currentPalm.x.mul(.361))
    .add(foamLine.mul(.35)).add(kick.mul(churn.sub(.5)).mul(.51))
  const flickers = U.bursts.reduce((sum, v) => {
    const age = t.sub(v.z),
      r = length(P.xz.sub(v.xy)).sub(age.mul(0.386))
    const crest = one(s(0.002, 0.021, abs(r))).sub(one(s(0.007, 0.036, abs(r.add(0.03)))).mul(0.41))
    return sum.add(crest.mul(s(0, 0.086, age)).mul(one(s(0.21, 1.34, age))))
  }, float(0))
  const wave = w1
    .mul(0.55)
    .add(w2.mul(0.45))
    .sub(0.5)
    .add(rings.mul(0.43))
    .add(wake)
    .add(swell.mul(0.14))
    .add(shower.mul(0.47))
    .add(flickers.mul(0.29))
  {
  const {wind,seaBreeze,capillary,grain,distortion,glass,slant}=lagoonRipples({n,t,day,rain,d,dir,U,w1,w2,swell,churn,ringShift,wake,flickers,rainlope,trail36})
  // A low-frequency dark treeline for water seen in slivers through
  // trunks. Avoid a sudden strip of bright sky as the mirror switches off.
  const bankDetail=n(vec2(slant.x.mul(2.65).add(slant.z.mul(.69)),slant.z.mul(1.78).sub(slant.y.mul(2.28)))).r
  const skyline=bankDetail.mul(.179).add(.069)
  const lakeSky=s(skyline.sub(.06),skyline.add(.06),slant.y)
  const lakeFog=mix(vec3(.0026,.0062,.0101),vec3(.034,.051,.056),day)
    .add(vec3(.092,.077,.126).mul(sunset))
    .mul(bankDetail.mul(1.34).add(.29))
    .mul(grain.mul(.58).add(1))
  const skyReflection = mix(lakeFog.mul(U.nightAmbient),lin(fogCol.mul(.41).add(mix(vec3(.016,.043,.071),vec3(.034,.12,.157),day)))
    .add(rayBand(slant).col.mul(s(.0,.68,U.outlook)).mul(one(day))),lakeSky)
  let reflected = skyReflection
  if(!fast){
    // Read the oblique depth at precisely the perturbed lookup position.
    // Where the reflected ray escapes, resolve stars at output resolution.
    const mirror = reflector({resolutionScale:.53,bounces:false,depth:true})
    m.surfaceMirror=mirror
    // Project the live ray into the last reflected camera. Small turns and
    // breathing sway stay registered with the canopy between partial updates.
    // The capillary displacement and all contact ripples always run at full rate.
    const frameU=uniform(new T.Vector3(1,0,0))
    const frameV=uniform(new T.Vector3(0,1,0))
    const frameW=uniform(new T.Vector3(0,0,-1))
    m.waterBasis={frameU,frameV,frameW}
    const mirrored=vec2(.5).sub(vec2(dot(frameU,dir),dot(frameV,dir)).div(max(.001,dot(frameW,dir))))
    const tide=mirrored.add(glass).clamp(.0004,.9996)
    mirror.uvNode=tide
    const bottom=mirror.getDepthNode()
    bottom.uvNode=tide
    const open=s(.9997,.99999,bottom.r).mul(one(s(.0,.122,day.add(sunset)))).mul(one(rain))
    const firmament=rayBand(slant).col.add(mix(vec3(.0099,.016,.029),vec3(.00028,.000516,.00143),s(0,.39,slant.y)))
    const preserve=s(.004,.036,mirror.r.sub(mirror.b)).mul(U.innerGold)
    reflected=mix(mirror.rgb,firmament,open.mul(one(preserve)))
    m.mirror=mirror.target
  }
  const oblique = one(abs(dir.y).clamp())
  const fresnel=pow(oblique,4.52).mul(.956).add(.031)
  const skinRipple=vec2(1.64,.541).mul(capillary).mul(.101)
  const sunny=normalize(slant.add(vec3(skinRipple.x,skinRipple.y,skinRipple.x.mul(.47))))
  const facet=max(float(0),dot(sunny,U.sun))
  const shine=pow(facet,min(7416,float(1).div(fwidth(facet).mul(.64).add(.0001348)))).mul(.893).div(fwidth(facet).mul(4746).add(1)).add(pow(facet,314).mul(.044))
    .mul(one(rain.mul(.953))).mul(occluder).mul(seaBreeze.mul(.473).add(.57))
  const flick = one(s(0.01, 0.21, length(P.xz.sub(vec2(258, 293))))).mul(U.glint)
  const caustic = n(P.xz.mul(vec2(0.019, 0.046)).add(wave.mul(0.009)).add(drift)).g
  const lace = one(s(0.006, 0.035, abs(fract(caustic.mul(4)).sub(0.5))))
    .mul(energy)
    .mul(0.123)
  const depth = attribute('tint', 'vec3').r
  const source = one(tint.g)
  const body = mix(s(0, 2.68, depth), s(-0.02, 0.99, depth), source)
  const selfCone = one(s(0.12, 1.08, d.mul(length(dir.xz)))).mul(s(0.53, 1.12, eye.y.sub(U.plane)))
  // The opacity includes both Fresnel and transmission so transparent
  // shallows do not lose the entire specular lobe above a dark bottom.
  // In deep water a hand, a fish or a half-submerged rock can still be a
  // few centimetres below the surface. Recover the actual optical path to
  // the first opaque fragment. Copy depth once before the water draw.
  const submerge=one(s(6.6,17.4,d)).mul(s(.097,.302,abs(dir.y)))
  const currentGlass=vec2(.017,.032).mul(one(s(.42,6.3,d)).mul(1.37).add(1))
  const tumble=one(s(.012,1.31,length(behind))).mul(U.swimDir.z)
  const bent=distortion.add(vec2(w2,w1).sub(.5).mul(.276)).add(capillary.mul(tumble).mul(.31))
  const close39=one(s(.66,1.67,length(behind)))
  const refractionGain39=one(close39.mul(.77)).mul(s(.01,.52,depth).mul(.68).add(.32))
  const refractUV=screenUV.add(bent.mul(currentGlass).mul(submerge).mul(refractionGain39)).clamp(.0004,.9996)

  const source33=viewportDepthTexture(fast?screenUV:refractUV)
  const displacedZ=perspectiveDepthToViewZ(source33.r,cameraNear,cameraFar)
  const inv33=vec2(1).div(screenSize33)
  const origin33=refractUV.mul(screenSize33).sub(.5).floor().add(.5).mul(inv33)
  const sample33=(x,y)=>source33.sample(origin33.add(inv33.mul(vec2(x,y)))).r
  const closest33=min(min(sample33(0,0),sample33(1,0)),min(sample33(0,1),sample33(1,1)))
  const guard33=perspectiveDepthToViewZ(closest33,cameraNear,cameraFar)
  const protect33=float(1)
  
  const rim32=float(1)
  
  const risk33=fast?displacedZ:mix(displacedZ,guard33,protect33)
  const foreign=one(s(.0,.012,positionView.z.sub(risk33))).mul(rim32)
  const targetZ=fast?displacedZ:mix(displacedZ,perspectiveDepthToViewZ(source33.sample(screenUV).r,cameraNear,cameraFar),foreign)
  const gap=positionView.z.sub(targetZ)
  const waterPath=max(0,gap.mul(d.div(max(.05,abs(positionView.z)))))
  const {darkWater,reflectionWeight,opacity}=lagoonMix({waterPath,depth,oblique,d,source,day,rain,fresnel,selfCone,shower,foamLine,currentPalm,flick,flickers,shine})
  const poolCloud = s(
    0.28,
    0.764,
    macro.mul(0.36).add(caustic.mul(0.24)).add(fine.mul(0.266)).add(body.mul(0.31)),
  )
  const blueSpring = mix(
    vec3(0.016, 0.095, 0.154),
    mix(
      vec3(0.009, 0.129, 0.19),
      vec3(0.196, 0.597, 0.748),
      poolCloud.mul(sunFactor.mul(0.64).add(0.39)).clamp(),
    ),
    day,
  )
    .mul(sunFactor.mul(0.33).add(0.74))
    .add(wave.mul(0.047))
  const dayWater = mix(vec3(0.009, 0.042, 0.085), vec3(.029, 0.223, 0.199), day)
  const valid = one(s(0.05, 0.4, abs(source.mul(springLevel).sub(U.plane))))
  const localReflection=mix(skyReflection,reflected,valid.mul(U.reflection))
  const bodyColor=lin(mix(dayWater,blueSpring,source))
    .mul(mix(vec3(.097,.238,.243),vec3(.603,.793,.807),day))
    .mul(sunFactor.mul(.44).add(.68))
    .add(lin(vec3(.089,.179,.221)).mul(source).mul(clearing).mul(.218)).mul(U.nightAmbient)
  const poolMask=one(s(.002,.38,depth)).mul(one(source))
  const rimGlow=sin(depth.mul(18.9).add(swell.mul(1.43)).add(t.mul(1.3))).mul(.278).add(.56)
  const nearFoam=poolMask.mul(rimGlow).mul(s(.41,.672,churn)).mul(.064)
    .add(pressureWave.w.mul(.17).mul(s(.28,.65,churn)))
  const bubbles=s(.55,.883,churn).mul(foamLine)
  const wash=mix(vec3(.013,.029,.041),vec3(.301,.403,.471),day)
    .mul(bubbles.add(currentPalm.y.mul(.184)).add(foamLine.mul(.216)).add(passing.mul(churn.mul(.018))).add(nearFoam)).mul(U.nightAmbient)
  const drop=sunFactor.mul(pow(max(0,dot(slant,U.sun)),9)).mul(.324).add(.146)
  const flash=mix(vec3(.019,.052,.108),vec3(.316,.494,.526),day).mul(max(flickers,0).add(shower.mul(drop))).mul(U.nightAmbient)
  const dancing=vec3(.112,.48,.675).mul(energy)
    .mul(rings.mul(.017).add(max(.0,flickers).mul(.036)).add(lace.mul(.046)))
  const reflection=localReflection.mul(vec3(.942,.973,1))
    .mul(one(darkWater.mul(s(.131,.476,slant.y)).mul(.296)))
  const outflow=waterways(U,distortion,wave,churn,wind,source,behind)
  const transom=pow(max(.0,abs(dir.y)),.63)
    .mul(day).mul(one(rain.mul(.79))).mul(one(source)).mul(one(s(1.83,6.51,d)))
  const catspaw=mix(vec3(.051,.103,.119),vec3(.163,.237,.267),churn)
    .mul(transom).mul(abs(capillary.x).add(abs(capillary.y).mul(.508))).mul(.361)
  const fluid=mix(bodyColor,reflection,reflectionWeight.div(opacity)).add(outflow).add(catspaw)
    .add(warm.mul(shine).mul(day.add(sunset))).add(warm.mul(flick)).add(dancing).add(wash).add(flash)
  m.water = new T.NodeMaterial()
  m.water.name='Lagune'
  m.water.side=T.DoubleSide
  m.water.fog=false
  const lace36=mix(vec3(.001,.002,.003),vec3(.053,.073,.082),day)
    .mul(trail36.z.min(1)).mul(one(source)).mul(one(s(6.5,10,d)))
  const cast=mix(fluid.add(lace36),lin(fogCol),s(104,380,d).mul(.821))
  if(fast)m.water.colorNode=vec4(cast,opacity)
  else {
    // Match the half-float colour target. A refraction lookup that lands
    // above the surface must never pull a reflected face across the waterline.
    const bottomColour=new T.FramebufferTexture(1,1)
    bottomColour.type=T.HalfFloatType
    bottomColour.minFilter=bottomColour.magFilter=T.LinearFilter
    const underneath=viewportTexture(mix(refractUV,screenUV,foreign),null,bottomColour).rgb
    const replace=submerge.mul(s(-.003,.009,gap)).mul(one(opacity))
    const gain=opacity.add(replace)
    const shafts=s(.49,.886,churn).mul(U.day).mul(.17)
    const lightPath=waterPath.clamp(0,2.39)
    const transmittance=exp(lightPath.mul(vec3(-1.732,-.861,-.571)).mul(one(s(.47,1.26,lightPath).mul(.717))))
    const waterlit=underneath.mul(transmittance).mul(shafts.add(.948))
      .add(bodyColor.mul(vec3(.827,1.12,1.227)).mul(one(transmittance.g)))
    m.water.colorNode = vec4(cast.mul(opacity).add(waterlit.mul(replace)).div(gain),gain)
  }
  m.water.positionNode=L.add(vec3(0,lakeSwell(L.xz,t).mul(tint.b).add(displaced.x),0))
  m.water.transparent = true
  m.water.depthWrite = true
  m.water.forceSinglePass = true
  }

  const pearl = pow(one(abs(dot(N, dir))).clamp(), 2.1)
  m.pearl = material(
    'Quellblasen',
    mix(vec3(0.11, 0.41, 0.517), vec3(1, 0.983, 0.85), pearl)
      .mul(day.mul(0.8).add(0.27))
      .add(blue.mul(energy.mul(0.076))),
    pearl.mul(0.54).add(0.17),
  )
  m.pearl.transparent = true
  m.pearl.depthWrite = false
  m.pearl.forceSinglePass = true
  const current = P.xz.add(vec2(n(P.xz.mul(0.33)).b.sub(0.5).mul(0.17), 0))
  const eddy = n(current.mul(vec2(0.26, 0.13)).sub(vec2(t.mul(0.012), t.mul(0.078)))).g
  const fleck = n(
    P.xz
      .mul(0.43)
      .add(eddy.mul(0.067))
      .sub(vec2(0.0, t.mul(0.12))),
  ).a
  const foam = pow(max(0, eddy.mul(0.56).add(fleck.mul(0.44))), 6).mul(0.49)
  const bed = texture(dirt, P.xz.mul(0.73).add(fleck.mul(0.037)))
    .rgb.mul(vec3(0.44, 0.49, 0.43))
    .mul(shade)
  const skyReflection=fogCol.mul(.39).add(vec3(.016,.052,.059)).add(wave.mul(.096))
  const creekWater = bed.add(skyReflection.mul(fleck.mul(0.44).add(0.19))).add(foam.mul(day.add(0.18)))
  const inReach=s(6.7,12.4,length(P.xz.sub(vec2(149,247)))).oneMinus()
  const race=n(P.xz.mul(vec2(.716,1.889)).sub(vec2(.021,.307).mul(t)).add(fleck.mul(.196)))
  const laceWave=n(P.xz.mul(vec2(.157,.968)).sub(vec2(.014,.234).mul(t))
    .add(race.b.mul(.013)).add(eddy.mul(.026)))
  const comb=sin(P.z.mul(96.3).add(P.x.mul(5.8)).sub(t.mul(7.6))
    .add(eddy.mul(15)).add(laceWave.b.mul(4.15)))
  const streamCrest=pow(s(.236,.969,comb),2.76)
  const rippling=race.rg.add(race.ba.mul(.421)).sub(.71)
    .mul(vec2(.018,.022)).add(vec2(.016,.16).mul(laceWave.r.sub(.52)))
    .add(vec2(.004,.012).mul(comb)).add(vec2(.016,.036).mul(eddy.sub(.54)))
  const imageInStream=m.brook.lookup(P,rippling,race.b,dir).mul(inReach)
  const riverLight=lin(haze(
      creekWater
        .mul(shadow.b.mul(0.47).add(0.53))
        .add(lamp.mul(0.15))
        .add(blue.mul(energy.mul(foam.mul(0.29).add(eddy.mul(0.027)))))
        .add(rings.mul(0.084))
        .add(shower.mul(0.15))))
  const bank=one(s(.88,1.68,tint.r.add(fine.sub(.5).mul(.327))))
  const glimmerCreek=streamCrest.mul(s(.471,.897,race.g)).mul(laceWave.r)
    .mul(mix(vec3(.023,.061,.126),vec3(.169,.218,.221),day)).mul(inReach).mul(U.nightAmbient)
  const wetGlass=mix(riverLight,riverLight.mul(mix(vec3(.169,.31,.491),vec3(.427,.572,.466),day)),inReach)
    .add(imageInStream.mul(vec3(1.84,1.614,1.446)).mul(streamCrest.mul(.579).add(.742)))
    .add(glimmerCreek)
  m.stream=new T.NodeMaterial()
  m.stream.name='Bach'
  m.stream.side=T.DoubleSide
  m.stream.fog=false
  m.stream.colorNode=vec4(wetGlass,bank.mul(inReach.mul(.246).add(.57)))
  m.stream.transparent = true
  m.stream.depthWrite = false
  m.stream.forceSinglePass = true
  const tile = texture(creatures, q)
  const petalLight = mix(vec3(0.31, 0.36, 0.53), vec3(0.98, 0.95, 0.89), day)
  victoriaLight(m,U,lit,surface,rand,N,dir,waveLight.leaf(q.y).gain.mul(fibreLight.x))
  const basinCenter = length(P.xz.sub(vec2(282, 365)))
  const waveTime = fract(clock.mul(0.0588))
  const rare = one(s(0.009, 0.051, abs(basinCenter.sub(waveTime.mul(1.44)))))
    .mul(live)
    .mul(U.pulse)
  const twigUV = fract(dir.xz.mul(0.79).add(wave.mul(0.062)).add(rings.mul(0.026)))
    .mul(0.475)
    .add(vec2(0.012, 0.513))
  const crownReflect = texture(leaf, twigUV)
  const reflection = mix(
    vec3(0.027, 0.039, 0.037),
    mix(skyReflection, crownReflect.rgb.mul(ambient), crownReflect.a.mul(0.847)),
    0.92,
  )
  m.pool = material(
    'Regenwasser',
    haze(
      reflection
        .add(rainSheen)
        .add(blue.mul(rare.mul(0.162)))
        .add(rings.mul(0.139))
        .add(shower.mul(0.092)),
    ),
  )
  const beadGlint=pow(dot(N,normalize(vec3(.54,.91,-.22).sub(dir))).clamp(),33)
  const beadEdge=pow(dot(N,dir.negate()).clamp().oneMinus(),2)
  m.drop=surface('Perlen',tint.mul(mix(vec3(.005,.011,.019),vec3(.243,.363,.431),day))
    .mul(beadGlint.mul(1.546).add(beadEdge.mul(.41)).add(.091)).mul(lights.r.mul(.781).add(.219)).mul(U.nightAmbient)
    .add(lamp.mul(.31)))
  m.drop.opacityNode=beadGlint.mul(.488).add(beadEdge.mul(.375)).add(.197).clamp()
  m.drop.side=T.FrontSide
  m.drop.depthWrite=false
  m.drop.transparent=true
  if(import.meta.env.AW_WALDLABOR){
    // A small water bead catches a sliver of open sky and the broad, softer
    // inverted image of the surrounding foliage. Only the sun lobe uses
    // direct light. No screen grab or independent light is required.
    const facing=dot(N,dir.negate()).clamp()
    const reflectY=N.y.mul(facing).mul(2).add(dir.y)
    const glint=dot(N,normalize(U.sun.sub(dir))).clamp()
    const crown=s(-.17,.54,reflectY).mul(lights.r.mul(.73).add(.27))
    const sunlight=pow(glint,37).mul(occluder).mul(U.keyHeight)
      .mul(one(rain.mul(.82))).mul(2.49)
    const glaze=mix(vec3(.002,.003,.008),vec3(.56,.753,.877),day).mul(U.nightAmbient)
    const film=glaze.mul(crown.mul(.82).add(sunlight).add(beadEdge.mul(.41)))
      .add(vec3(.089,.172,.074).mul(day).mul(one(crown)).mul(lights.r))
    m.drop.colorNode=mix(m.drop.colorNode,scatter(film),U.grove.w)
    m.drop.opacityNode=mix(m.drop.opacityNode,crown.mul(.52).add(.288)
      .add(sunlight.mul(.54)).add(beadEdge.mul(.35)).clamp(),U.grove.w)
  }
  const fans = m.bush.clone()
  fans.name = 'Windfenster'
  const front = sin(L.z.mul(0.82).add(t.mul(1.34)).add(L.x.mul(0.119)))
  const lean = s(0.47, 1, front).mul(U.wind).mul(flex)
  fans.positionNode = m.bush.positionNode.add(vec3(lean.mul(0.11), lean.mul(-0.17), lean.mul(-0.43)))
  m.windFan = fans
  m.creature = material(
    'Blüten und Tiere',
    haze(tile.rgb.mul(petalLight.add(energy.mul(vec3(0.57, 0.34, 0.14)))).mul(tint)),
    tile.a,
  )
  m.creature.alphaTest = 0.33
  m.falter = material(
    'Morpho',
    haze(
      tile.rgb
        .mul(petalLight)
        .mul(float(0.78).add(abs(dot(dir, N)).mul(0.34)))
        .add(vec3(0.069, 0.396, 0.364).mul(tile.b).mul(live).mul(beat.add(0.4))),
    ),
    tile.a,
  )
  m.falter.alphaTest = 0.35
  m.glasswing = material('Libelle', haze(tint.mul(shade.add(rainSheen))), float(0.45))
  m.glasswing.transparent = true
  m.glasswing.depthWrite = false
  m.glasswing.forceSinglePass = true
  m.gnats = material('Mücken', haze(tint.mul(shade.add(lamp).add(day.mul(0.36)))))
  m.gnats.positionNode = L.add(
    vec3(
      sin(flex.mul(4).add(t.mul(3.2))).mul(0.16),
      sin(flex.mul(12).sub(t.mul(4.7))).mul(0.16),
      cos(flex.mul(26).add(t.mul(2.1))).mul(0.19),
    ),
  )
  m.trace = material(
    'Nachleuchten',
    tint,
    one(s(0.0, 1, abs(q.x)))
      .mul(q.y)
      .mul(live)
      .mul(0.169)
      .mul(s(0.24, 1.18, d)),
  )
  m.trace.transparent = true
  m.trace.depthWrite = false
  m.trace.forceSinglePass = true
  m.trace.blending = T.AdditiveBlending
  const heel = length(q.sub(vec2(0.5, 0.32)).mul(vec2(1.74, 2.4)))
  const toe = length(q.sub(vec2(0.5, 0.69)).mul(vec2(1.49, 2.53)))
  const fade = one(s(0.424, 0.59, min(heel, toe).add(noisy.mul(0.14))))
  m.step = material(
    'Abdruck',
    vec3(0.081, 0.055, 0.036).mul(day.add(0.22)),
    fade
      .mul(tint.y)
      .mul(one(s(1.8, 14, t.sub(tint.x))))
      .mul(0.58),
  )
  m.step.transparent = true
  m.step.depthWrite = false
  m.step.forceSinglePass = true
  m.fish = material(
    'Salmler',
    haze(tile.rgb.mul(vec3(0.85, 1.06, 1.14)).mul(energy.mul(0.41).add(day.mul(0.8)).add(0.19))),
    tile.a,
  )
  m.fish.alphaTest = 0.29
  const skinPattern=texture(rand,P.xz.mul(24).add(P.y.mul(vec2(7,12.48)))).rgb
  const flesh=normalize(N.add(skinPattern.sub(.5).mul(.22)))
  const pores=texture(rand,L.xz.mul(4.637).add(L.y.mul(vec2(4.714,3.813)))).g
  const colourBody=tint.mul(float(.664).add(skinPattern.g.mul(.34)).add(pores.mul(.323)))
  const spots=mix(colourBody,colourBody.mul(vec3(.451,.56,.628)),s(.624,.814,pores))
  m.amphibian=surface('Laubfrosch',lit(spots,flesh,float(.27).add(pores.mul(.17)),float(.966),.15,.027)
    .add(vec3(.0081,.055,.014).mul(energy).mul(s(.66,.814,pores))))
  m.irides=surface('Bernstein',lit(tint,N,float(.132),float(1),0,.068)
    .add(lin(tint).mul(energy.mul(.302).add(.116))).add(s(.91,.967,tint.z).mul(1.47)))
  m.scales = material(
    'Salmler',
    haze(tint.mul(shade.add(energy.mul(0.24).mul(beat.add(0.46)))).add(pow(abs(dot(N, dir)), 5).mul(0.094))),
  )
  m.scales.positionNode = L.add(
    vec3(
      sin(t.mul(13).add(L.z.mul(21)))
        .mul(one(s(-0.21, 0.044, L.z)))
        .mul(0.046),
      0,
      0,
    ),
  )
  m.noiseField = rand
  gas.flipY=false
  gas.colorSpace=T.NoColorSpace
  gas.anisotropy=1
  // Share the island's photographic maps and packed ground normals.
  m.hearthMaps = {gas,rock,wood,grit:roadSample.value,mud,humus:leafSample.value,groundRelief}
  return m
}
