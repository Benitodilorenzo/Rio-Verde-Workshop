import {deck as hallDeck,posts,transplant,sentinels} from './hallPlan.js'
import {boards,houseBlock,prepareHomes} from './settlement/plan.ts'
import {prepareSite,resetSite,siteBlock,siteLens} from './chapel/site.js'
import {shelfHeight,steps} from './chapel/land.js'
import {relocate,elderFootings} from './chapel/grove.js'
let housesReady=false
import {blocks as bodyBlocks} from '../actors/crowd.js'
import {treeForm} from '../forest/trial.js'
import {ridgeHeight,clearWood,hasWood} from './windfall.ts'
import {clearSolids,surfaceHeight,treadY,touches,obscures,data,scanBatch} from './solids.ts'
import {soilGrid,terrainLift} from './soil.ts'
import survey from '../assets/island.json' with { type: 'json' }
// Paths are recorded separately from the surveyed corridor used for
// planting. The small detours follow the bank around large pieces of
// windfall, the source rocks, and the exposed arches on Root Island.
const via:Record<string,number[][]>={
  '1-3-1':[[209.17,305.56],[207.81,306.18],[205.8,305.88],[204,304.68]],
  '1-5-1':[[209.17,305.56],[207.81,306.18],[205.8,305.88],[204,306.35]],
  '3-6-5':[[149.466,154.252]],
  '6-4-1':[[144.78,140.78],[157.952,140.424],[158.664,139.89],[159.554,139.712]],
  '8-9-5':[[368.372,261.282],[368.016,261.994]],
  '4-9-6':[[354.68,262.78]],
  '9-10-1':[[369.916,273.696]],
  '9-12-1':[[363.152,267.11],[361.728,266.932],[352.65,268],[352.294,268.356]]
}
export const plan={...survey,paths:survey.paths.map(p=>{
  const xz=p.xz.flatMap((v,i)=>[...(via[p.start+'-'+p.end+'-'+i]??[]),v])
  const metres=xz.slice(1).reduce((d,[x,z],i)=>d+Math.hypot(x-xz[i][0],z-xz[i][1]),0)
  return {...p,xz,metres:Number(metres.toFixed(3))}
})}
export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export function dice(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export const hypot = (x: number, z: number) => Math.sqrt(x * x + z * z)
export const N = 501,
  ix = (x: number, z: number) => x + z * N,
  pi = Math.PI,
  tau = 2 * pi
export const deck = (u: number, v: number) => [
  210 + 0.87758 * u + 0.47943 * v,
  304 + 0.47943 * u - 0.87758 * v,
]
export function deckUV(x: number, z: number) {
  return [(x - 210) * 0.87758 + (z - 304) * 0.47943, (x - 210) * 0.47943 - (z - 304) * 0.87758]
}
export const FIELD = () => new Float32Array(N * N)
export const ground = FIELD(),
  shore = FIELD().fill(42),
  path = FIELD().fill(19),
  creek = FIELD().fill(12),
  channel = FIELD(),
  slope = FIELD()
export const cells = new Map<number, Array<{ x: number; z: number; r: number; walkOnly?: boolean }>>()
export const trees: Array<{
  woodlandGarden?:boolean
  habit?:string
  palmType?:string
  x: number
  z: number
  y: number
  r: number
  h: number
  kind: number
  seed: number
}> = []
function inside(poly: number[][], x: number, z: number) {
  let mask = false
  for (let a = poly.length - 1, b = 0; b < poly.length; a = b++) {
    const p = poly[a],
      q = poly[b]
    if (p[1] > z !== q[1] > z && x < p[0] + ((z - p[1]) * (q[0] - p[0])) / (q[1] - p[1])) mask = !mask
  }
  return mask
}
function nearLine(a: Float32Array, line: number[][], limit: number, closed = false) {
  for (let j = 0; j < line.length - (closed ? 0 : 1); j++) {
    const [x0, z0] = line[j],
      [x1, z1] = line[(j + 1) % line.length],
      u = x1 - x0,
      v = z1 - z0
    for (
      let z = Math.max(0, Math.floor(Math.min(z0, z1) - limit));
      z <= Math.min(500, Math.max(z0, z1) + limit);
      z++
    )
      for (
        let x = Math.max(0, Math.floor(Math.min(x0, x1) - limit));
        x <= Math.min(500, Math.max(x0, x1) + limit);
        x++
      ) {
        const i = ix(x, z),
          t = clamp(((x - x0) * u + (z - z0) * v) / (u * u + v * v))
        a[i] = Math.min(a[i], hypot(x - x0 - u * t, z - z0 - v * t))
      }
  }
}
export function sample(a: Float32Array, x: number, z: number) {
  x = clamp(x, 0, 499.999)
  z = clamp(z, 0, 499.999)
  const u = x | 0,
    v = z | 0,
    i = ix(u, v),
    dx = x - u,
    dz = z - v
  // Identical diagonal as rendered geometry.
  return dx + dz < 1
    ? a[i] + (a[i + 1] - a[i]) * dx + (a[i + N] - a[i]) * dz
    : a[i + N + 1] + (a[i + N] - a[i + N + 1]) * (1 - dx) + (a[i + 1] - a[i + N + 1]) * (1 - dz)
}
export const hill = (x: number, z: number) => sample(ground, x, z)+terrainLift(x,z)
// The same spline is used by the walker, the fallen tree and the forest cat.
export const timber = [
  [145, 246, 11, 0.16],
  [356, 271, 8, -0.4],
  [332, 262, 6, 0.47],
  [102.45, 72.8, 4, 1.91],
  [145, 140, 5, -0.51],
  [312, 148, 5, 1.1],
  [400, 347, 5, 1.72],
  [165.6, 347.4, 8.31, 1.18],
  [204.8, 359, 5.2, 1.87],
  [230.6, 306.5, 5.71, -0.37],
  [132, 273, 7.3, 0.39],
]
export function trunkAt([x, z, len, angle]: number[], t: number) {
  const u = Math.cos(angle) * len,
    v = Math.sin(angle) * len,
    bow = Math.sin(t * Math.PI)
  const X = x + u * t - v * 0.023 * bow,
    Z = z + v * t + u * 0.023 * bow
  const y = mix(hill(x, z) + 0.166, hill(x + u, z + v) + 0.139, t) + bow * 0.087
  return { x: X, z: Z, y, r: 0.386 - 0.146 * t + 0.021 * Math.sin(t * 7) }
}
// Closest point on the curved, tapered spine. Resolve the perpendicular
// in the local frame rather than treating a bent log like a box.
export function crossingAt(x:number,z:number,range=1.6){
  for(const log of timber){
    const cx=x-log[0],cz=z-log[1],length=log[2]
    if(Math.abs(cx)+Math.abs(cz)>length*1.42+range*1.42)continue
    const u=Math.cos(log[3]),v=Math.sin(log[3])
    const axial=cx*u+cz*v,across=cz*u-cx*v
    if(axial< -range||axial>length+range||Math.abs(across)>range+.023*length)continue
    let a=clamp(axial/length)
    for(let j=0;j<2;j++){
      const m=.023*Math.PI*Math.cos(a*Math.PI)
      a=clamp((axial+(across-.023*length*Math.sin(a*Math.PI))*m+length*a*m*m)/(length*(1+m*m)))
    }
    const p=trunkAt(log,a)
    const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
    if(d>range)continue
    const k=.023*Math.PI*Math.cos(a*Math.PI),scale=Math.sqrt(1+k*k)
    const tx=(u-k*v)/scale,tz=(v+k*u)/scale
    const sign=(dz*tx-dx*tz)<0?-1:1
    const nx=d>.001?dx/d:-tz*sign,nz=d>.001?dz/d:tx*sign
    const y=Math.max(p.y+p.r-.024,ridgeHeight(p.x,p.z))
    return {...p,y,nx,nz,tx,tz,sign,d,a,log}
  }
}
const toeHolds = new Map<number, Array<{ x: number; z: number; r: number; h: number }>>()
export function registerToe(x: number, z: number, r: number, h: number) {
  for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++)
    for (let j = Math.floor(z - r); j <= Math.floor(z + r); j++) {
      const key = ix(i, j)
      if (!toeHolds.has(key)) toeHolds.set(key, [])
      toeHolds.get(key)!.push({ x, z, r, h })
    }
}
export function bed(x: number,z:number) {
  if(steps(x,z))return Math.max(hill(x,z),shelfHeight(x,z))
  const deckTop=hallDeck(x,z)||(housesReady&&boards(x,z));if(deckTop)return deckTop
  if (x > 500) return dreamFloor(x, z)
  if (Math.abs(x - 210) + Math.abs(z - 304) < 10.4) {
    const [u, v] = deckUV(x, z)
    const k = Math.max(Math.abs(u) - 3, Math.abs(v) - 2.65)
    if (k <= 0) return 1.76
    const tread = Math.ceil(k / .32)
    // Continue the lake-facing side across the final drop into the shallows.
    if(v>5.21&&v<=6.49&&Math.abs(u)<5.55)return Math.max(1.76-.211*Math.ceil((v-2.65)/.32),hill(x,z))
    if (tread <= 8) return Math.max(1.76 - .211 * tread, hill(x, z))
  }
  return hill(x,z)
}
// Use the floor as seen by a standing walker. A swimmer's shoulders
// never drop to the lake bed even in the middle of the basin.
export function footing(x:number,z:number){
  const y=bed(x,z)
  return Math.max(y,waterline(x,z)-1.24)
}
type Batch={a:Record<string,{p:ArrayLike<number>,i:ArrayLike<number>}>}
export function solids(b:Batch,names=b.a.palm?['bole','bark','palm']:['bole','bark']){
  scanBatch(b,footing,names)
}
export function trailFloor(x:number,z:number){
  let y=bed(x,z)
  if(data.patches||hasWood()){
    const support=surfaceHeight(x,z)
    return support?Math.max(y,treadY(x,z,footing,support)):y
  }
  if(x>500)return y
  const roots = toeHolds.get(ix(Math.floor(x), Math.floor(z)))
  if (roots) {
    const base = y
    for (const o of roots) {
      const d = hypot(x - o.x, z - o.z)
      if (d < o.r) y = Math.max(y, base + o.h * (1 - smooth(0.065, o.r, d)))
    }
  }
  if (hypot(x - 282, z - 365) < 1.01) return y + 0.3 * (1 - smooth(0.09, 1.01, hypot(x - 282, z - 365)))
  for (const log of timber) {
    if (Math.abs(x - log[0]) + Math.abs(z - log[1]) > log[2] * 1.45 + 1) continue
    const a = log[3],
      u = ((x - log[0]) * Math.cos(a) + (z - log[1]) * Math.sin(a)) / log[2]
    const p = trunkAt(log, clamp(u)),
      d = hypot(x - p.x, z - p.z)
    if (d < p.r + 0.31) return mix(y, Math.max(y, p.y + p.r), 1 - smooth(0.09, p.r + 0.31, d))
  }
  return y
}
export function floor(x:number,z:number){
  return Math.max(trailFloor(x,z),ridgeHeight(x,z)||-1e4)
}
export function obstacle(x: number, z: number, r: number, walkOnly = false) {
  const p = { x, z, r: r + 0.295, walkOnly }
  for (let i = Math.floor((x - p.r) / 4); i <= Math.floor((x + p.r) / 4); i++)
    for (let j = Math.floor((z - p.r) / 4); j <= Math.floor((z + p.r) / 4); j++) {
      const key = i + 128 * j
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key)!.push(p)
    }
}
const inWorld=(x:number,z:number)=>x>=1&&z>=1&&x<499&&z<499
export function basin(x: number, z: number) {
  return inWorld(x,z)&&bed(x,z)<0
}
// Queries only look at the current footprint. Only an attempted step
// with an elapsed time can transfer momentum to a movable object.
type LooseBody={
  contains:(x:number,z:number,r:number,y?:number)=>boolean
  press:(x:number,z:number,vx:number,vz:number)=>void
}
const loose:LooseBody[]=[]
export function movable(body:LooseBody){
  if(!loose.includes(body))loose.push(body)
}
export const furnishings=()=>loose as readonly LooseBody[]
export function blocked(x: number, z: number,staticOnly=false) { if(!staticOnly&&bodyBlocks(x,z))return true
  if(x<122&&siteBlock(x,z,hill))return true
  for(const item of loose)if(item.contains(x,z,.354))return true
  if(touches(x,z)||housesReady&&houseBlock(x,z))return true
  const nearby = cells.get(((x / 4) | 0) + 128 * ((z / 4) | 0))
  return !!nearby?.some((o) => (x - o.x) ** 2 + (z - o.z) ** 2 < o.r * o.r)
}
export function open(x: number, z: number,staticOnly=false) {
  if (x > 500) return hypot(x - 600, z - 250) < 46 + 2 * Math.cos((z - 250) * 0.29) && !blocked(x, z)
  if (!inWorld(x,z))return false
  // The mapped shoreline is a planting and shading guide. A change of
  // depth on the submerged shelf must not act as a wall on the surface.
  if (sample(slope,x,z)>.79&&sample(path,x,z)>1.05&&bed(x,z)>=waterline(x,z))return false
  return !blocked(x,z,staticOnly)
}
export function obscured(x:number,y:number,z:number){
  if(x<122&&siteLens(x,y,z,hill))return true
  if(housesReady&&houseBlock(x,z,y))return true
  for(const item of loose)if(item.contains(x,z,.116,y))return true
  if(obscures(x,y,z,footing)||y<ridgeHeight(x,z)+.107)return true
  const nearby=cells.get(((x/4)|0)+128*((z/4)|0))
  return !!nearby?.some(o=>!o.walkOnly&&(x-o.x)**2+(z-o.z)**2<(o.r-.178)**2)
}
// Old checkpoints may predate a buttress, furnishing, or a wider crown.
// Resume as close as possible on the same side of the waterline.
export function safePlace(x:number,z:number) {
  if(open(x,z))return [x,z]
  const dry=bed(x,z)>waterline(x,z)-.69
  for(let i=1;i<=86;i++) {
    const d=.087*i
    for(let j=0;j<12+5*i;j++) {
      const a=j*tau/(12+5*i)
      const u=x+d*Math.cos(a),v=z+d*Math.sin(a)
      if(open(u,v)&&(bed(u,v)>waterline(u,v)-.69)===dry)return [u,v]
    }
  }
  return null
}
export function step(x: number, z: number, dx: number, dz: number, dt=0) {
  const n = Math.max(1, Math.ceil(hypot(dx, dz) / .046))
  dx /= n
  dz /= n
  for (let j = 0; j < n; j++) {
    if (open(x + dx, z + dz)) {
      x += dx
      z += dz
    } else {
      if(dt>0)for(const item of loose){
        if(item.contains(x+dx,z+dz,.354))item.press(x,z,dx*n/dt,dz*n/dt)
      }
      // Travel along the tangent only. The attempted displacement is
      // projected onto the local boundary, never amplified at a corner.
      let nx=0,nz=0
      for(let i=0;i<16;i++){
        const a=i*pi/8,ex=Math.cos(a),ez=Math.sin(a)
        if(!open(x+ex*.077,z+ez*.077)){nx+=ex;nz+=ez}
      }
      const len=hypot(nx,nz)
      if(len<.1)continue
      nx/=len; nz/=len
      const push=Math.max(0,dx*nx+dz*nz)
      const u=dx-nx*push,v=dz-nz*push
      if(u*u+v*v<(dx*dx+dz*dz)*.027)continue
      for(const inset of [0,.072,.191,.357]){
        const slip=hypot(u,v)*inset
        const a=x+u*.927-nx*slip,b=z+v*.927-nz*slip
        if(open(a,b)){x=a;z=b;break}
      }
    }
  }
  return [x, z]
}
export const ceiba = [254.5, 220.6]
export const hollow = [99.7, 76]
// A spring on a separate water table in the southern forest. The edge is
// the signed distance to a crooked, variable-width bed, in metres.
export const springLevel = 4.27
export function springEdge(x: number, z: number) {
  const b = z - 360,
    a = x - 193 + 0.39 * b - 1.09 * Math.sin(b * 0.49)
  return (
    hypot(a, b * 0.47) -
    4.82 +
    0.47 * Math.sin(z * 1.14 + x * 0.41) +
    0.36 * Math.cos(x * 1.66 - z * 0.63) +
    0.22 * Math.sin(x * 2.39 + z)
  )
}
// Test all four corners, including the shallow lip reached by the waves.
// A single-corner expansion would spill onto the lower ground in the north.
export function springCell(x: number, z: number) {
  return (
    Math.min(springEdge(x, z), springEdge(x + 1, z), springEdge(x, z + 1), springEdge(x + 1, z + 1)) < 0.61
  )
}
export function streamCell(x:number,z:number){
  const i=ix(x,z)
  return creek[i]<2.6&&shore[i]>.2&&!(x>=178&&x<208&&z>=343&&z<=377)
}
export const streamVertex=(i:number)=>creek[i]<2.45?channel[i]-.052:ground[i]-.05
// Mean water levels used for locomotion. Use the same triangle and the
// same fallback vertices as the visible stream, including its mouths.
export function waterline(x:number,z:number){
  if(x>500)return 1
  const a=Math.floor(x),b=Math.floor(z)
  if(a>=182&&a<204&&b>=347&&b<373&&springCell(a,b))return springLevel
  if(!streamCell(a,b)||sample(creek,x,z)>=1.68)return 0
  const i=ix(a,b),u=x-a,v=z-b
  const r=streamVertex(i+1),s=streamVertex(i+N)
  return Math.max(0,u+v<1?streamVertex(i)*(1-u-v)+r*u+s*v:
    streamVertex(i+N+1)*(u+v-1)+r*(1-v)+s*(1-u))
}
export function canSwim(x:number,z:number,standingY:number,wasSwimming:boolean){
  if(!inWorld(x,z))return false
  const top=waterline(x,z)
  return (top===0||top===springLevel)&&top-standingY>(wasSwimming?1.05:1.24)
}
export function glade(x: number, z: number) {
  return hypot((x - 166.9) * 0.95, (z - 350.3) * 0.84) - 6.01 + 0.56 * Math.cos(x * 0.93 + z * 0.44)
}
export const bends = [
  { name: 'Helikonienkurve', x: 263.694, z: 153.479, angle: .7, look: -.067 },
]
export const woods = [
  { name: 'Mooswurzeln', x: 217.2, z: 312.1, angle: 1.91, look: -0.196 },
  { name: 'Der hohe Hain', x: 177, z: 349, angle: 0.004, look: 0.081 },
  { name: 'Lichtung am Totholz', x: 175.61, z: 352.73, angle: -1.23, look: 0.077 },
  { name: 'Blaue Lagune', x: 188, z: 369.8, angle: 0.46, look: -0.194 },
]
// The canopy ends at two clearings, connected to the existing trails.
// All distances, including the shallow mirror basin, are in metres.
export const circle = [257, 3, 336],
  shrine = [270, 4.14, 359.5]
// The two exits in the star realm share a landing point on the island.
// The landing point has no arch, collision or transit trigger.
export const returnTrail={x:257,z:329.2,out:1}
export const gates = [{x:600,z:280,y:1.04},{x:600,z:220,y:1.04}]
export const visitors = [
  [-2.26, 1.05],
  [-2.81, -0.47],
  [-1.85, -1.89],
  [-1.01, -3.12],
  [1.27, -2.65],
  [2.48, -1.58],
  [2.62, 0.32],
  [1.99, 1.94],
].map(([x, z]) => [x + 257, z + 336])
export const sanctuaries = [
  { name: 'Feuerkreis', x: 257, z: 341.24, angle: 0, look: -0.143 },
  { name: 'Am Rand der Glut', x: 256.28, z: 337.9, angle: -1.07, look: -0.412 },
  { name: 'Tempel der Kerzen', x: 270, z: 366.15, angle: 0, look: -0.106 },
  { name: 'Waldweg am Feuerplatz', x: 257, z: 332.65, angle: 0, look: -0.063 },
  { name: 'Sternenmeer', x: 600, z: 276.4, angle: 0, look: 0.164 },
  { name: 'Garten der Augen', x: 600, z: 223.4, angle: Math.PI, look: 0.021 },
]
export const ritualGap = (x: number, z: number) =>
  Math.min(hypot(x - 257, z - 336) - 7.4, hypot(x - 257, z - 329.2) - 3.4, hypot(x - 270, z - 359.5) - 12.35)
export function dreamFloor(x: number, z: number) {
  const dx = x - 600,
    dz = z - 250,
    d = hypot(dx, dz)
  const island = (r: number) => 1 - smooth(2.8, 6.8, r)
  const stone = Math.max(island(hypot(dx, Math.abs(dz) - 30)), 1 - smooth(3.2, 8.2, d))
  return mix(
    0.885 + 0.012 * Math.sin(1.13 * dx + dz * 0.4) + 0.007 * Math.cos(dz * 1.1 - 0.7 * dx),
    1.04,
    stone,
  )
}
function sanctumCollisions() {
  obstacle(257,336,.96)
  for(const g of gates)for(const side of [-1,1])obstacle(g.x+1.42*side,g.z,.37)
  for(const [x,,z] of posts)obstacle(x,z,.16)
  for(const {base:[x,,z],width} of sentinels)obstacle(x,z,width)
  obstacle(600, 250, 2.1)
  for (let j = 0; j < 12; j++) {
    const a = (tau * (j + 0.5)) / 12
    obstacle(600 + 15 * Math.sin(a), 250 + 15 * Math.cos(a), 0.51)
  }
}
const clearings = [
  [
    [241, 316],
    [246.1, 318.7],
    [246, 325.7],
    [249.6, 329.4],
    [250.3, 335],
    [253.3, 339.7],
    [257, 341.24],
  ],
  [
    [257, 341.24],
    [259.8, 346.2],
    [264.7, 349.7],
    [261.3, 356.3],
    [261.8, 365.5],
    [266.3, 371],
    [270, 370],
    [270, 363.2],
  ],
  [
    [270, 370],
    [267.5, 376.5],
    [262, 378],
    [255, 387],
    [252, 393],
  ],
  [
    [257, 341.24],
    [257, 337.9],
    [255.3, 336],
    [256.15, 334.7],
    [257.03, 333.78],
    [257.06, 332.36],
    [257, 329.1],
  ],

  [
    [176, 348],
    [173, 350],
    [170, 350.6],
    [166.6, 352.8],
    [163.7, 351.5],
  ],
  [
    [181, 366],
    [183.5, 367.1],
    [185.5, 369.6],
    [188, 369.8],
    [189, 368.2],
  ],
]
export const sidePaths=clearings.map((line,i)=>i!==4?line:
  [...line.slice(0,3),[169.822,354.16],[169.466,355.228],[169.11,355.584],[168.576,355.762],
    [167.33,354.516],...line.slice(3)])
// Use persistent tree seeds so an existing site keeps its silhouette.
export const veterans = new Map<number, [number, number]>(
  [
    // archetype (sinuous, columnar, fluted), trunk radius
    [4964, [0, 1.58]],
    [8421, [1, 2.1]],
    [559, [2, 1.43]],
    [287, [1, 1.75]],
    [1462, [0, 1.34]],
    [949, [1, 1.95]],
    [3108, [0, 1.58]],
    [3563, [2, 1.45]],
    [3271, [1, 1.48]],
    [5104, [0, 1.37]],
    [7647, [2, 1.23]],
    [9375, [0, 1.6]],
    [9510, [2, 1.48]],
    [6557, [2, 1.1]],
    [6429, [0, 1.38]],
    [10554, [1, 1.51]],
  ].map(([n, settings]) => [Number(n) * 4589 + 882, settings as [number, number]]),
)
// The root fan on the west bank frames the fallen tree. Add it after
// the seeded census so that all existing trees keep their positions.
export const fordTree={seed:91704,x:144.21,z:248.87,r:1.04,h:22.31,kind:2}
veterans.set(fordTree.seed,[0,fordTree.r])
// Signed contribution in metres, also sampled by the two ground materials.
// Apply only after tree selection. The same triangulated surface then feeds
// the walkers, roots, plant workers, contact floor and shadow casters.
export const forestRelief=FIELD()
function undulate(releaseSeed:number){
  const {sin,cos,min,max}=Math
  const root=FIELD(),keep=FIELD().fill(1)
  const footprint=(cx:number,cz:number,r:number,stamp:(i:number,d:number,u:number,v:number)=>void)=>{
    for(let z=max(0,Math.floor(cz-r));z<=min(500,cz+r);z++)
      for(let x=max(0,Math.floor(cx-r));x<=min(500,cx+r);x++){
        const d=hypot(x-cx,z-cz)
        if(d<=r)stamp(ix(x,z),d,x-cx,z-cz)
      }
  }
  for(const [x,z,len,angle] of timber){
    for(let k=0;k<=len;k++)footprint(x+k*cos(angle),z+k*sin(angle),4,
      (i,d)=>{keep[i]=min(keep[i],smooth(2.15,4,d))})
  }
  for(const [x,z,r] of [[210,304,10],[254.5,220.6,21],[255.97,298.08,13],[99.7,76,6],[230,48.5,5],
                         [126,402,4],[282.84,366.71,3.8]]){
    footprint(x,z,r+3,(i,d)=>{keep[i]=min(keep[i],smooth(r,r+3,d))})
  }
  // Keep the original survey outside a selected earthwork. For a rebuilt
  // plate, geometry and light filaments will use the new ground together.
  for(const {x,z,seed} of trees)if(veterans.has(seed)&&seed!==releaseSeed)
    footprint(x,z,17,(i,d)=>{keep[i]=min(keep[i],smooth(13,17,d))})
  for(const {x,z,r,h,seed} of trees){
    const size=smooth(.32,1.21,r)*(.74+.26*smooth(12,27,h))
    if(!size)continue
    const radius=1.75+min(r,2)*1.61,angle=seed*2.39996,u=cos(angle),v=sin(angle)
    footprint(x,z,radius,(i,d,a,b)=>{
      const flank=(a*u+b*v)/radius
      const rise=size*(1-smooth(.22,1,d/radius))*(1+.33*flank)
      root[i]=max(root[i],rise)
    })
  }
  elderFootings(root,footprint)
  forestRelief.fill(0)
  for(let i=0;i<ground.length;i++){
    const x=i%N,z=(i/N)|0
    if(shore[i]<=2.6||creek[i]<=2.9||ground[i]<.36||!keep[i])continue
    const free=keep[i]*smooth(2.6,6.8,shore[i])*smooth(2.9,5.1,creek[i])*
      smooth(.36,.89,ground[i])*smooth(.35,3.6,min(glade(x,z),ritualGap(x,z),springEdge(x,z)))*
      (1-smooth(.26,.65,slope[i]))
    if(!free)continue
    const u=x+.61*sin(.54*z+.17*x),v=z+.68*cos(.33*x-.27*z)
    const swell=.107*sin(.56*u-.33*v)*cos(.42*v+.18*u)+.06*cos(.73*v+.37*u)+.038*sin(1.37*u-.81*v)
    const lane=.24+.76*smooth(.28,2.7,path[i])
    const offset=free*lane*(swell*(1-.91*smooth(.018,.53,root[i]))+.246*root[i])
    forestRelief[i]=offset
    ground[i]+=offset
  }
  for(const t of trees)t.y=hill(t.x,t.z)
}
export function initTerrain(releaseSeed=0) {
  // Survey trees with the original open ground even on a second reset.
  housesReady=false
  resetSite()
  soilGrid.clear()
  trees.length = 0
  toeHolds.clear()
  clearSolids()
  loose.length=0
  clearWood()
  path.fill(19)
  creek.fill(12)
  shore.fill(42)
  channel.fill(0)
  cells.clear()
  for (const p of survey.paths) nearLine(path, p.xz, 18)
  for (const p of plan.shallowCreeksXZ) nearLine(creek, p, 11)
  for (const poly of [plan.coastXZ, ...plan.openWaterXZ]) nearLine(shore, poly, 42, true)
  const h = plan.height_grid.values
  for (let z = 0; z < N; z++)
    for (let x = 0; x < N; x++) {
      const i = ix(x, z),
        dry = inside(plan.coastXZ, x, z) && !plan.openWaterXZ.some((w) => inside(w, x, z))
      if (!dry) shore[i] *= -1
      if (Math.abs(shore[i]) < 6) {
        const edge = shore[i],
          bump = (cx: number, cz: number, r: number) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / r ** 2)
        const rough =
          0.43 * Math.sin(0.67 * x + 0.17 * z) +
          0.27 * Math.sin(1.34 * z - 0.81 * x) +
          0.12 * Math.cos(2.42 * x + 1.85 * z) +
          0.58 * Math.sin(0.27 * z + 0.32 * x)
        const carve =
          -1.52 * bump(252, 297, 3.8) -
          1.24 * bump(266, 298, 3.25) +
          0.97 * bump(258, 299, 2.1) +
          1.15 * bump(256, 298, 1.9)
        shore[i] +=
          (rough * (0.35 + 0.65 * smooth(1, 3, path[i])) + carve) * (1 - smooth(1, 6, Math.abs(edge)))
      }
      const w = shore[i],
        a = x >> 1,
        b = z >> 1
      let value = 0,
        weight = 0
      for (let j = b; j <= Math.min(250, b + (z % 2)); j++)
        for (let k = a; k <= Math.min(250, a + (x % 2)); k++) {
          if (h[j][k] != null) {
            value += Number(h[j][k])
            weight++
          }
        }
      const height = value / (Math.max(1, weight) * 100)
      let y =
        w <= 0
          ? -Math.min(
              3.55 + 0.28 * Math.sin(0.16 * x + 0.18 * z),
              -w * (0.183 + 0.086 * smooth(0, 7, -w) + 0.026 * Math.cos(x * 0.74 - z * 0.55)),
            ) - 0.012
          : mix(w * 0.185, Math.max(0.09, height), smooth(0.32, 3.25, w))
      // Low shelves on the southern banks. Shallow streams wind down to the lagoon.
      if (z > 380 && x > 291 && x < 370) y *= 1 - 0.62 * smooth(0, 14, 14 - w)
      if (creek[i] < 3.2 && w > 0) {
        channel[i] = Math.max(0.025, y - 0.018)
        y -= 0.2 * (1 - smooth(0.5, 2.1, creek[i]))
      }
      // Open up the sightline to the main channel on the west bank.
      if (x < 85 && z > 279 && z < 328)
        y -=
          Math.min(y * 0.49, 5.5, (85 - x) * 0.47) *
          (1 - smooth(5, 22, Math.abs(z - 305))) *
          smooth(0, 7, shore[i])
      const [u, v] = deckUV(x, z)
      if (Math.abs(u) < 4.4 && Math.abs(v) < 4.1) y = Math.min(1.65, y)
      // Same bathymetry in the walkable grid, surface optics and dive physics.
      // Keep wading banks, tributaries and the deck on the surveyed shelf.
      if(w < -8 && y < -1.92){
       const trough=17.8+1.6*Math.cos(.091*x-.074*z)+1.2*Math.sin(.165*z+.05*x)
       y-=smooth(8,38,-w)*trough
      }
      ground[i] = y
    }
  for (let z = 1; z < N - 1; z++)
    for (let x = 1; x < N - 1; x++) {
      const i = ix(x, z)
      slope[i] = hypot(ground[i + 1] - ground[i - 1], ground[i + N] - ground[i - N]) * 0.5
    }
  const fixed = () => {
    for (const u of [-2.7, 2.7])
      for (const v of [-2.53, 2.28]) {
        const [x, z] = deck(u, v)
        obstacle(x, z, 0.13)
      }
    obstacle(ceiba[0], ceiba[1], 3.31)
    obstacle(255.97, 298.08, 0.76)
    obstacle(...(hollow as [number, number]), 0.9)
  }
  fixed()
  const rand = dice(72104)
  for (let n = 0; n < 11500; n++) {
    const x = 20 + rand() * 452,
      z = 13 + rand() * 440,
      y = hill(x, z),
      w = sample(shore, x, z)
    if (w < 1.2 || y < 0 || sample(creek, x, z) < 1.9 || hypot(x - 210, z - 304) < 6) continue
    if (x > 284 && x < 369 && z > 375 && w < 22) continue
    const palm = (z < 150 && x > 188) || x > 360 || rand() < 0.13
    const old = rand() < 0.13 && !palm
    let r = palm ? 0.115 + rand() * 0.16 : old ? 0.56 + rand() * 0.63 : 0.13 + rand() * 0.36
    if (
      sample(path, x, z) < 1.55 + r ||
      !open(x, z) ||
      !open(x + r, z) ||
      !open(x - r, z) ||
      !open(x, z - r) ||
      !open(x, z + r)
    )
      continue
    if (
      plan.sites.some((s) => hypot(s.x - x, s.z - z) < 4.5 + r) ||
      plan.discoveries.some((s) => hypot(s.x - x, s.z - z) < 2.7 + r)
    )
      continue
    if (
      (z >= 216 && z < 310 && Math.abs(x - (257 - (z - 217) * 0.54)) < 5.4) ||
      (z >= 221 && z < 304 && Math.abs(x - 258) < 5.4) ||
      (x < 87 && Math.abs(z - 305) < 12)
    )
      continue
    if (hypot(x - 257, z - 217) < 9) continue
    const bank = smooth(172, 216, z) * (1 - smooth(224, 234, z)) * (1 - smooth(32, 100, Math.abs(x - 254)))
    const ht =
      (1 - 0.59 * bank) *
      (old ? 19 + rand() * 9 : palm ? 8 + rand() * 14 : 5 + rand() * 13) *
      (0.67 + 0.33 * smooth(0, 16, w))
    trees.push({ x, y, z, r, h: ht, kind: palm ? 1 : old ? 2 : 0, seed: n * 4589 + 882 })
    obstacle(x, z, r)
  }
  // Carve the two small backwaters after tree placement to preserve the established forest.
  const pools = FIELD().fill(42)
  for (const line of [
    [
      [224, 44],
      [226, 47],
      [229, 47.5],
      [231, 47],
      [234, 48],
      [236, 46],
    ],
    [
      [395, 342],
      [398, 341.8],
      [400, 343],
      [399, 345],
      [400, 347],
      [397, 350],
    ],
    [
      [404, 340],
      [404, 343],
      [403, 346],
      [404, 349],
      [406, 351],
    ],
  ])
    nearLine(pools, line, 4)
  for (let i = 0; i < pools.length; i++) {
    const gap = pools[i]
    if (gap > 3.32) continue
    const x = i % N,
      z = (i / N) | 0
    const level = x < 300 ? 5.485 : 1.88
    const amount = 1 - smooth(1.48, 3.32, gap)
    creek[i] = gap
    const bank = level + 0.101 + 0.014 * Math.sin(x * 5.87 + z * 2.7)
    channel[i] = mix(ground[i], level + 0.046, amount)
    ground[i] = mix(ground[i], bank - 0.309 * (1 - smooth(0.4, 2, gap)), amount)
  }
  for (const line of clearings) nearLine(path, line, 9)
  for (let z = 344; z <= 376; z++)
    for (let x = 179; x <= 207; x++) {
      const d = springEdge(x, z),
        i = ix(x, z)
      if (d > 5.1) continue
      const gravel = 0.044 * Math.sin(x * 1.81 + z * 0.75) + 0.031 * Math.sin(z * 2.14 - x * 0.64)
      const bottom = 1.16 + 0.16 * Math.cos(z * 0.8 + x * 0.4)
      ground[i] = mix(
        springLevel + gravel + 0.17 * d - bottom * (1 - smooth(-2.87, 0.18, d)) * 0.66,
        ground[i],
        smooth(1, 5.1, d),
      )
      if (d < 2.8) {
        creek[i] = Math.max(0, d + 0.84)
        channel[i] = springLevel + 0.049
      }
      pools[i] = 0
    }
  for (let z = 322; z < 376; z++)
    for (let x = 244; x < 287; x++) {
      const i = ix(x, z)
      const a = hypot(x - 257, z - 336),
        b = hypot(x - 270, z - 359.5)
      if (ritualGap(x, z) < 3) {
        const wetland=smooth(1.05,2.1,hypot(x-282.84,z-366.71))
        if(!wetland)continue
        ground[i] = mix(ground[i], a < b ? 3 : 3.8, wetland*(1 - smooth(-0.2, 3, ritualGap(x, z))))
        pools[i] = 0
      }
    }
  // Carve the glade after distribution, then rebuild the exact collision grid.
  // Removing a sapling here never moves trees elsewhere on the island.
  for(const tree of trees){
    const landing=transplant.get(tree.seed)
    if(landing){tree.x=landing[0];tree.z=landing[1]}
  }
  const selected = trees.filter((v) => veterans.has(v.seed))
  const kept = trees.filter(
    (v) =>
      veterans.has(v.seed) ||
      (ritualGap(v.x, v.z) > v.r + 0.4 &&
        hypot(v.x - 221, v.z - 312.5) > 1.1 &&
        glade(v.x, v.z) > v.r + 0.55 &&
        springEdge(v.x, v.z) > v.r + 0.81 &&
        sample(path, v.x, v.z) > v.r + 1.26 &&
        !selected.some((w) => hypot(w.x - v.x, w.z - v.z) < v.r + veterans.get(w.seed)![1] * 1.96 + 1.1)),
  )
  cells.clear()
  fixed()
  // The spread of the suspended cloth narrows towards the knots.
  // Keep the landing along its right edge clear for the boarding action.
  for(let i=0;i<13;i++){
    const t=.112+.8*i/12
    const [x,z]=deck(-1.32-1.266*t,-2.433+4.648*t)
    // Reserve room to board without enclosing the reclining observer
    // in a solid column. The actual posts and beams still stop the lens.
    obstacle(x,z,.133+.389*Math.sin(Math.PI*t),true)
  }
  sanctumCollisions()
  obstacle(165.6, 347.4, 0.74)
  for (const [x, z] of [
    [185.53, 364.24],
    [197.75, 364.51],
    [190, 352.61],
    [201.9, 357.26],
  ])
    obstacle(x, z, 0.56)
  trees.length = 0
  kept.push({...fordTree,y:hill(fordTree.x,fordTree.z)})
  for (const tree of kept) {
    const s = veterans.get(tree.seed)
    if (s) {
      tree.r = s[1]
      tree.h = Math.max(tree.h, s[0] === 1 ? 28 : 22)
    }
    if (!s && tree.kind !== 1) {
      // In wet, protected stands a few emergents outgrow their cohort.
      // Keep the original feet and every established trail clear. A broader
      // specimen gets both a broader shadow and a real collision radius.
      const {x,z,seed}=tree
      const rng=dice(seed+8167751)
      const old=tree.kind===2
      const sheltered=smooth(1.16,6.6,sample(shore,x,z))*smooth(.7,4.95,ritualGap(x,z))*
        smooth(2.1,6.8,glade(x,z))*smooth(1.9,4.01,springEdge(x,z))
      const t=clamp(.18+.4*Math.sin(.235*x-.173*z)+.34*Math.sin(.51*z+.275*x)+rng()*.76)*sheltered
      const thick=old||rng()<.131*t
      const room=Math.min(1.795,sample(path,x,z)-1.68,glade(x,z)-.69,
        ritualGap(x,z)-.71,springEdge(x,z)-1.13,sample(creek,x,z)-1.42)
      const radius=old?tree.r*(1+.711*t):thick?tree.r+.61*t:tree.r*(1+.379*t)
      tree.r=Math.max(tree.r,Math.min(room,radius))
      tree.h*=old?1+.237*t:thick?1+.379*t:1
    }
    if(!s)treeForm(tree,Math.min(sample(shore,tree.x,tree.z),sample(creek,tree.x,tree.z)),sample(path,tree.x,tree.z))
    tree.y = hill(tree.x, tree.z)
    trees.push(tree)
  }
  undulate(releaseSeed)
  relocate(trees)
  for(const tree of trees)obstacle(tree.x,tree.z,tree.r)
  prepareSite(hill,ground,N)
  for(const tree of trees)tree.y=hill(tree.x,tree.z)
  prepareHomes(hill)
  housesReady=true
  for (let i = N + 1; i < ground.length - N - 1; i++)
    slope[i] = hypot(ground[i + 1] - ground[i - 1], ground[i + N] - ground[i - N]) * 0.5
}
export function lighting(clock: number, depth: number, quiet: boolean) {
  const t = ((clock % 2160) + 2160) % 2160
  const dusk = smooth(798, 974, t) * (1 - smooth(1024, 1080, t))
  const dawn = smooth(1910, 2050, t) * (1 - smooth(2050, 2160, t))
  const day = 1 - smooth(801, 1064, t) + smooth(1920, 2160, t)
  const night = t >= 1080 && t < 1920
  const strength = depth < 0 ? 0.29 * smooth(1135, 1225, t) + 0.71 * smooth(1225, 1405, t) : depth * smooth(1080, 1104, t)
  const energy = night ? strength : t >= 1920 ? (depth < 0 ? 1 : depth) * (1 - smooth(1920, 2040, t)) : 0
  const blink = (c: number) => Math.max(0, 1 - Math.abs(t - c) / 0.92) ** 1.45
  return { day, dusk, dawn, energy, glint: quiet ? 0 : blink(928) + blink(1031) }
}
