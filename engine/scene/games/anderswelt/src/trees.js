import {shoreRows,shoreSails} from './tidalwood.js'
import { rootForms } from './island/flora/veterans.ts'
import { furrow } from '@forest/engine/growth/rootProfile.ts'
import { oldTree } from './ancients.js'
import { veterans } from './terrain.ts'
import * as T from 'three/webgpu'
import { dice, hill, hypot, sample, path, smooth, clamp, tau, plan } from './terrain.ts'
import { drift, off, mid, times, rgb } from './mesh.js'

// Four channels of ground illumination in island space. Two different solar
// directions, fine root occlusion and light transmission through the canopy.
const N = 2048,
  ratio = N / 500,
  pixels = new Uint8Array(N * N * 4)
export const shadows = new T.DataTexture(pixels, N, N, T.RGBAFormat)
shadows.minFilter = T.LinearMipmapLinearFilter
shadows.magFilter = T.LinearFilter
shadows.generateMipmaps = true
pixels.fill(255)
// A worker may return its stamps to the world atlas in the original site order.
let shadowReport=null
export function reportShadows(list){shadowReport=list}
export function shadowStamp(x, z, r, density, channel = 2, rz = r, angle = 0) {
  if(shadowReport){shadowReport.push([x,z,r,density,channel,rz,angle]);return}
  const u = x * ratio - 0.5,
    v = z * ratio - 0.5,
    rx = Math.max(0.68, r * ratio),
    ry = Math.max(0.68, rz * ratio),
    h = Math.max(rx, ry)
  const c = Math.cos(angle),
    s = Math.sin(angle)
  for (let b = Math.max(0, Math.ceil(v - h)); b <= Math.min(N - 1, v + h); b++)
    for (let a = Math.max(0, Math.ceil(u - h)); a <= Math.min(N - 1, u + h); a++) {
      const dx = a - u,
        dz = b - v,
        d = ((dx * c + dz * s) / rx) ** 2 + ((dz * c - dx * s) / ry) ** 2
      if (d < 1) {
        const i = (b * N + a) * 4 + channel
        pixels[i] = Math.round(pixels[i] * (1 - density * (channel === 2 ? (1 - d) ** 2 : 1 - d * d)))
      }
    }
}
export function shadowTree({ x, z, r, h, kind }) {
  const span = kind === 2 ? 5 : kind === 1 ? 2.45 : 2.85
  shadowStamp(x, z, r * 1.65 + 0.54, 0.92)
  shadowStamp(x, z, span * 1.38, 0.42, 3)
  for (let j = 0; j < 2; j++) {
    const dx = j ? -0.72 : 1.04,
      dz = j ? 0.91 : 0.58
    const l = h * 0.45
    shadowStamp(
      x + dx * l,
      z + dz * l,
      l * 1.37,
      r > 0.48 ? 0.93 : 0.83,
      j,
      r * 0.94 + 0.12,
      Math.atan2(dz, dx),
    )
    shadowStamp(x + dx * h, z + dz * h, span * 1.35, 0.67, j, span * 1.02, Math.atan2(dz, dx))
  }
}
function clear(x, z, w) {
  return sample(path, x, z) > 1.18 + w && !plan.sites.some((s) => hypot(s.x - x, s.z - z) < 2.05 + w)
}

export const braces = new Map()
export const climbers = new Map()

// The base has one continuous set of rings. Each sector expands into one
// buttress. Its ridge bends sideways as it spreads and buries itself in soil.
export function planBole(v,p,hero,create=false) {
  const { x, z, r, seed } = v,
    rnd = dice(seed + 3141)
  const giant = r > 1.8,
    big = r > 0.52 || hero,
    palm = v.kind === 1
  const k = giant ? 10 : palm ? 5 : big ? 5 + Math.floor(3 * rnd()) : 3 + Math.floor(rnd() * 2)
  const side = giant ? 32 : hero ? 23 : big ? 10 : palm ? 3 : 4
  const n = k * side,
    a0 = rnd() * tau
  const feet = []
  for (let i = 0; i < k; i++) {
    const a = a0 + ((i + 0.36 * (rnd() - 0.5)) * tau) / k
    let l = palm ? r * 0.52 : r * (giant ? 0.81 + rnd() * 1.69 : 0.56 + rnd() * 2.48)
    let curl = (rnd() - 0.5) * 0.42
    // Low, short eastern buttresses leave the lagoon landing free on both sides.
    if (giant && Math.cos(a + curl) > 0.53) l = Math.min(l, 0.83)
    // Long downstream toes spread along the waterline. Curve the one
    // to the right away from the eastern landing and back over the water.
    if(seed===487){
      if(i===5){l=6.26;curl=.169}
      if(i===6){l=5.62;curl=.218}
      if(i===7){l=7.87;curl=.17}
      if(i===8){l=7.04;curl=-.031}
    }
    const stem = r * (1.1 + 2.42 * rnd())
    const foot = (t) => drift(p, a + curl * t, r + l * t)
    for (let j = 0; j < 4; j++) {
      const f = foot(0.7)
      if (clear(f[0], f[2], 0.24) || l < 0.55) break
      l *= 0.68
    }
    feet.push({ a, l, curl, stem, foot })
    if (create && !palm) {
      const f = foot(0.4)
      shadowStamp(f[0], f[2], l * 0.91 + r * 0.48, 0.86, 2, 0.21 + r * 0.62, a + curl * 0.52)
    }
  }
  return {feet,giant,big,palm,k,side,n,rnd}
}
export function bole(b, v, p, m, q, c, hero = false, branched = false) {
  if(veterans.has(v.seed))return oldTree(b,v,p,m,q,c,shadowStamp,climbers)
  const {feet,giant,big,palm,k,side,n,rnd}=planBole(v,p,hero,true)
  const {x,z,r,seed}=v,wood=b?.get('bole')
  if (!wood) return
  const habit=hero?rootForms.get(seed):null
  const rings =
    giant || hero
      ? [-0.16, ...Array.from({ length: 19 }, (_, j) => j / 18), 1.12, 1.25, 1.42, 1.63, 1.84, 2, 2.4, 3]
      : palm ? [-.16,.06,.37,.77,1,1.52,2,2.34,2.69,2.88,2.96,3] : big
        ? [-0.13, 0.02, 0.13, 0.32, 0.61, 0.89, 1, 1.6, 2, 3]
        : [-0.16, 0.06, 0.37, 0.77, 1, 2, 3]
  if(seed===487){
    rings.splice(1,rings.length-1,
      ...Array.from({length:shoreRows},(_,i)=>i/(shoreRows-1)),
      ...Array.from({length:22},(_,i)=>1+(i+1)/22),
      ...Array.from({length:14},(_,i)=>2+(i+1)/14))
  }
  if(seed===883){
    // Extra longitudinal samples in the actual span of the two water-side
    // unions. Root and climber addresses below the saddle stay unchanged.
    rings.splice(20,rings.length-20,
      ...Array.from({length:42},(_,j)=>1+(j+1)/42),
      ...Array.from({length:14},(_,j)=>2+(j+1)/72),2.43,2.73,2.93,3)
  }
  // Pack the character of each ordinary stem in the unused whole
  // revolutions. Less than eleven root sectors. Old trees use band zero.
  const ringKey=(1+Math.abs(seed%31))*16
  const h0 = Math.min(r * (palm ? 1.15 : giant ? 2.52 : 3.75), (m[1] - p[1]) * 0.82)
  if(branched){
    const knot=.579*(q[1]-p[1])
    const scale=(knot-h0)/(m[1]-p[1]-h0)
    while(rings.at(-1)>2)rings.pop()
    for(let i=1;i<rings.length;i++)if(rings[i]>1)rings[i]=1+scale*(rings[i]-1)
  }
  const start = wood.f.length,
    unit = Math.max(1, Math.round((tau * r) / (giant ? 3.5 : 2.25)))
  ;(wood.stems??=[]).push({first:start,offset:wood.i.length,length:(rings.length-1)*n*6,
    seed,n,rows:rings.length,palm,x,z,r,branched})
  wood.reduce(rings.length-1, n, r, 'ring', side, seed===487?[0,1,4,8,12,16,19,22,25,28,32,35,37,41,46,52,56,59,64,69,73]:hero||giant?[0,5,12,19,24,26,27]:palm?[0,2,4,6,8,11]:big?[0,3,6,8,9]:[0,2,4,5,6])
  if(branched){
    const piece=wood.pieces.at(-1)
    piece[7]=piece[7].filter(i=>i<rings.length)
    if(piece[7].at(-1)!==rings.length-1)piece[7].push(rings.length-1)
    piece[9]=true
  }
  for (let j = 0; j < rings.length; j++) {
    const v = rings[j],
      t = clamp(v),
      h = v < 1 ? h0 * t : v < 2 ? h0 + (m[1] - p[1] - h0) * (v - 1) : m[1] - p[1] + (q[1] - m[1]) * (v - 2)
    const center = v < 2 ? mid(p, m, h / (m[1] - p[1])) : mid(m, q, v - 2)
    if(palm){
      const t=h/(q[1]-p[1]), f=(m[1]-p[1])/(q[1]-p[1]), bow=t*(1-t)/(f*(1-f))
      for(const i of [0,2])center[i]=p[i]+(q[i]-p[i])*t+(m[i]-p[i]-(q[i]-p[i])*f)*bow
    }
    const taper = palm ? 1-.39*h/(q[1]-p[1])+.27*Math.exp(-((v-2.95)**2)*165) : v < 2 ? 1 - (0.32 * h) / (m[1] - p[1]) : 0.68 - (v - 2) * (palm ? 0.03 : 0.38)
    for (let i = 0; i <= n; i++) {
      const id = Math.floor(i / side) % k,
        f = (i % side) / side
      const root = feet[id],
        next = feet[(id + 1) % k]
      const a = root.a + f * (next.a + (id === k - 1 ? tau : 0) - root.a)
      const phase = (1 - t) ** 1.68,
        lobe = f < 0.5 ? root : next,
        gap = Math.min(f, 1 - f)
      // The shore trees have their own crest paths. Preserve their join rows.
      const fan = habit ? 1+habit.breadth*(.71+.28*Math.sin(lobe.a*2.35))*phase : 1
      const width = gap / fan
      const weight = Math.exp(-width * width * (18 + 22 * phase)) * (1 - smooth(0.34, 0.5, gap))
      const flare =
        phase *
        lobe.l *
        weight *
        (1 + 0.085 * Math.sin(16 * t + 2 * a + seed) + 0.035 * Math.cos(23 * t + 3 * a))
      const lean = lobe.curl * weight * phase + 0.046 * Math.sin(a * 4 + h * 0.67) * Math.min(1, h)
      const fluting =
        0.062 * Math.cos(a * 5 + h * 0.48) +
        0.043 * Math.sin(3 * a - h * 0.8) +
        0.035 * Math.sin(a * 9 + seed + h * 0.24)
      const striae=hero?.022*Math.sin(12*a+h*1.29+Math.sin(a*5-h*.87))+
          .013*Math.cos(26*a-.78*h+.73*Math.sin(h*3+a))+.0081*Math.cos(43*a+2.4*h+Math.cos(a*9)):0
      const cut=habit&&v<1?furrow(habit,(i%n)/side,h-phase*lobe.l*weight):null
      const show=(1-smooth(.58,1,t))*smooth(0,.082,t)
      const rad = (cut?.height??0)*show+
        r * taper * (1 + fluting + striae + (0.13 + 0.15 * weight) * phase + 0.04 * Math.cos(a * 17 + t * 2)) + flare
      const X = center[0] + Math.cos(a + lean) * rad,
        Z = center[2] + Math.sin(a + lean) * rad
      const floor = hill(X, Z)
      let y = center[1]
      if (v < 1) {
        const lift =
          (0.38 * h0 + weight * 0.62 * Math.min(h0, lobe.stem)) *
          (0.72 + 0.21 * Math.sin(2 * a + seed + t * 7))
        const bed=giant?Math.max(-.24,floor):floor
        const crown=giant?.228*Math.sin(t*7+a*4.73)*Math.sin(Math.PI*t)*weight:0
        y = bed + (p[1] + h0 - bed) * t * t + lift * (t - t * t) + crown
        if (v < 0) y -= 0.45 + Math.min(2, r * 0.46)
        if (v === 0) y -= 0.025
      }
      const rootOffset = phase * (0.24 * r + weight * lobe.l)
      const light =
        (0.68 + weight * 0.22 + 0.13 * Math.cos(3 * a) + 0.11 * Math.sin(7 * a + t * 3)) *
        (0.3 + 0.7 * smooth(-0.11, 1.51, y - floor))
      const idx = wood.v(
        [X, y, Z],
        times(c, (light+.16)*(cut?1+(cut.shade-1)*show:1)),
        (i / n) * unit,
        (y - p[1] - rootOffset) / (giant ? 3.75 : 2.12),
        y - p[1] - rootOffset,
      )
      if (hero || big)
        wood.patina[idx] = (hero ? 0.32 : 0.12) + 0.43 * phase * weight + 0.18 * Math.sin(a * 4 + seed + t * 3)
      if(cut)wood.patina[idx]+=.17*cut.wet*show
      if(palm)wood.patina[idx]=-3.2-.34*Math.sin(seed)
      wood.strands.push(ringKey+i / side)
      ;(wood.elevation??=[]).push(y-floor)
      if (i < n && j < rings.length - 1) wood.grid(idx, n + 1)
    }
    wood.seams.push([start + j * (n + 1), start + j * (n + 1) + n])
  }
  if(seed===487)shoreSails(wood,wood.stems.at(-1),feet,n,side,p,m,r,h0,c)
  // Brace roots leave the truestem on an oblique bearing, even on a
  // strongly leaning palm. The elbow, like the foot, is anchored to it.
  if(x>324 && r>.22 && seed%7<4) {
    const pts=[], rng=dice(seed+501)
    const total=palm?7:4
    for(let j=0;j<total;j++){
      const u=Math.floor((j+rng()*.56)*n/total)
      const row=Math.min(rings.length-2,rings.findIndex(v=>v>=1)+Math.floor(2*rng()))
      const id=start+row*(n+1)+u
      const skin=wood.p.slice(id*3,id*3+3)
      const axis=mid(p,m,(skin[1]-p[1])/(m[1]-p[1]))
      if (skin[1]-hill(skin[0],skin[2])<.42||skin[1]-p[1]>4.7)continue
      const base=mid(skin,axis,.21)
      pts.push({skin,base,a:Math.atan2(skin[2]-axis[2],skin[0]-axis[0])})
    }
    braces.set(seed,pts)
  }
  if (palm) return
  if (hero || big || r>.24) {
    // Capture a handful of trails over real mesh vertices before the batch is
    // discarded. The close-range leaf meshes are generated only on approach.
    const trails = [],
      rng = dice(seed + 722)
    for (let j = 0; j < (giant ? 12 : hero ? 7 : big ? 3 : 1+seed%2); j++) {
      const points = []
      const at = n * rng()
      const climb = (rng() - 0.5) * (giant ? 1.18 : 0.74) * side
      const end = giant || hero ? (seed===487?shoreRows:19) + Math.floor(5 * rng()) : big ? 6 + Math.floor(2 * rng()) : 5
      const b0 = hero && j % 3 === 0 ? 1 : Math.floor(rng() * (hero ? 9 : 3))
      for (let row = b0; row <= end; row++) {
        const f = row / end
        const u = (at + f * climb + side * 0.083 * Math.cos(7 * f + j) + n) % n
        const i = start + row * (n + 1) + Math.floor(u)
        const pt = mid(wood.p.slice(3 * i, 3 * i + 3), wood.p.slice(3 * i + 3, 3 * i + 6), u % 1)
        if (pt[1]-p[1] > 8) break
        const outward = Math.atan2(pt[2] - z, pt[0] - x)
        points.push(drift(pt, outward, row === b0 || row === end ? -0.037 : 0.006 + 0.005 * Math.sin(row + j)))
      }
      if (points.length >= 4) trails.push(points)
    }
    climbers.set(seed, trails)
  }
  if (big || seed % 3 === 0) {
    for (let j = 0; j < (giant ? 23 : hero ? 16 : big ? 5 : 1); j++) {
      const foot = feet[(j * 3 + 1) % k]
      const root = foot.foot(0.29 + 0.29 * rnd())
      const turn = foot.a + (rnd() - 0.5) * 1.44
      const len = (0.4 + r * 0.95) * (0.56 + rnd())
      const R = Math.min(0.23, r * (0.082 + rnd() * 0.12))
      const pt = off(root, 0, hill(root[0], root[2]) - root[1] + R * 0.36, 0)
      const pts = [drift(pt, turn, -0.27, -R * 2.35), pt],
        radii = [R * 0.73, R * 1.12]
      for (let f = 1; f <= 6; f++) {
        const nxt = drift(root, turn + 0.23 * Math.sin(f * 1.21 + j), (len * f) / 6)
        nxt[1] = hill(nxt[0], nxt[2]) + R * (0.71 - f * 0.18 + 0.33 * Math.sin(f + seed))
        pts.push(nxt)
        radii.push(R * (1.03 - f * 0.16))
        shadowStamp(nxt[0], nxt[2], R * 2.7, 0.48)
      }
      const begin = wood.f.length,
        sides = hero || giant ? 11 : 7
      wood.branch(pts, radii, times(c, 0.733), hero || giant ? 24 : 13, sides, 1.12)
      for (let k = begin; k < wood.f.length; k++) {
        wood.elevation.push(wood.p[k*3+1]-hill(wood.p[k*3],wood.p[k*3+2]))
        wood.strands.push(ringKey+((k - begin) % (sides + 1)) / sides)
        wood.f[k] = -wood.uv[k * 2 + 1] * 1.12 - hypot(pt[0] - x, pt[2] - z) + r
      }
    }
  }
}
