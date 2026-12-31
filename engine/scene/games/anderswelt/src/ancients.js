import { rootForms } from './island/flora/veterans.ts'
import { rootSection, furrow } from '@forest/engine/growth/rootProfile.ts'
import {
  dice,
  hill,
  ground,
  sample,
  path,
  smooth,
  tau,
  veterans, fordTree,
  clamp,
  mix,
  registerToe,
} from './terrain.ts'
import { bough } from './bough.js'
import { plume,rememberBranch } from './arbor.js'
import { relief, bankLine, tracer } from './crevice.js'
import { drift, off, mid, times } from './mesh.js'

// Each azimuth through the bole continues over a particular buttress. The
// ring parameter runs along the crest, across its shoulder and up the tree.
// The two flanks share their actual vertices with the trunk and the floor.
const { sin, cos, PI } = Math
const lateralWave=(a,y,seed)=>.43*sin(3*a+y*.94+seed*.269)+.17*sin(a*7-y*1.27)
export const gardens = new Map()
export const oldRows = 75
export function rootPlan(v,p,stamp=null) {
  const { x, z, r, seed } = v,
    rnd = dice(seed + 107),
    style = veterans.get(seed)[0]
  const curl = style === 0,
    sail = style === 1
  const sides = curl ? 44 : 36,
    count = curl ? 7 : sail ? 8 : 11,
    n = count * sides
  const a0 = seed===fordTree.seed ? .091 : seed === 4964 * 4589 + 882 ? -0.39 : tau * rnd()
  const feet = []
  for (let j = 0; j < count; j++) {
    const special = seed === 4964 * 4589 + 882 && j === 4
    const a = a0 + ((j + 0.32 * (rnd() - 0.5)) * tau) / count
    const h = r * (sail ? 2.45 + rnd() * 2.16 : curl ? 1.54 + rnd() * 1.34 : 1.75 + rnd() * 1.56)
    let len = (curl ? 3.6 : sail ? 2.38 : 1.87) * (r * 0.57 + 0.38) * (0.87 + 0.83 * rnd())
    if (special) len = 8.57
    const phase = rnd() * tau
    const swing = (rnd() - 0.5) * (curl ? 0.36 : 0.28)
    const turns = (curl ? 7.3 : 4.7) + rnd() * 3
    const bend = (u) =>
      special
        ? (PI - a) * u + (1.32 * sin(u * 11 - 0.36) * smooth(0, 0.27, u)) / (r + len * u)
        : swing * u + (curl ? 0.229 : 0.097) * sin(turns * u + phase) * sin(2.44 * u)
    for (let f = 0; f < 10; f++) {
      let ok = true
      for (let i = 1; i <= 16; i++) {
        const u = i / 16,
          w = drift(p, a + bend(u), r + len * u)
        if (sample(path, w[0], w[2]) < 1.17 + 0.29 * (1 - u)) {
          ok = false
          break
        }
      }
      if (ok) break
      len *= 0.82
    }
    const crest = (u) => {
      const shoulder = h * (1 - u) ** (curl ? 4.7 : sail ? 2.28 : 3.26)
      const fin = r * (curl ? 0.44 : sail ? 0.31 : 0.25) * smooth(0, 0.29, u) * (1 - smooth(0.68, 1, u))
      return (
        (shoulder + fin * (special ? 1.23 : 1)) *
          (1 + 0.12 * sin(11 * u + phase) + 0.064 * cos(u * 21 + phase)) +
        0.13 * (1 - u)
      )
    }
    if(stamp)for (let i = 0; i < 32; i++) {
      const u = i / 32,
        w = drift(p, a + bend(u), r + len * u),
        width = (r * 0.29 + 0.08) * (1.02 - 0.62 * u)
      const ht = crest(u)
      if (ht > 0.036 && ht <= 1.10) registerToe(w[0], w[2], width + 0.22, ht)
      if (i % 2 === 0) stamp(w[0], w[2], width * 2.7, 0.73, 2, width * 1.95, a)
    }
    feet.push({ a, len, bend, crest, phase })
  }
  return {feet, count, sides, n, curl, sail, rnd}
}
export function oldTree(b,v,p,m,q,c,stamp,trails) {
  const {feet, count, sides, n, curl, sail, rnd}=rootPlan(v,p,stamp)
  const {x,z,r,seed}=v
  if(!b)return
  const g = b.get('bole'),
    start = g.f.length
  const habit = rootForms.get(seed)
  const shoulder = 51,
    trunk = 65,
    last = oldRows - 1
  const turns = Math.max(count,Math.round((tau * r) / 1.29))
  g.ancient={x,z,base:p[1],seed,count,n,sides,rows:oldRows}
  const height = Math.min(m[1] - p[1] - 1, r * (sail ? 4.71 : curl ? 2.74 : 3.32))
  g.reduce(last,n,r,'ring',sides,[0,3,9,16,24,33,40,47,51,56,60,65,last],3)
  for (let i = 0; i <= last; i++) {
    const u = clamp(1 - (i - 1) / (shoulder - 1))
    const rise = clamp((i - shoulder) / (trunk - shoulder)) ** 1.41
    const top = clamp((i - trunk) / (last - trunk))
    const blend = smooth(0.65, 1, 1 - u)
    for (let k = 0; k <= n; k++) {
      const j = Math.floor(k / sides) % count,
        f = (k % sides) / sides
      const root = feet[j],
        next = feet[(j + 1) % count],
        l = f <= 0.5 ? root : next
      const a = mix(root.a, next.a + (j === count - 1 ? tau : 0), f)
      const gap = Math.min(f, 1 - f) * 2
      // A short convex crown with near-vertical sides spreading into the soil.
      // Track distance in the longitudinal direction. Only the buried
      // hem returns toward the axis. This avoids long, folded triangles on bends.
      const round = 1 - smooth(0.03, 0.81, gap)
      const edge = 1 - smooth(0.08, 0.81, gap ** 1.51)
      const travel = u * smooth(0, 0.115, u) * (1 - smooth(0.78, 1, gap))
      const wave = l.bend(travel)
      const shelf = l.crest(u)
      const flank = f>.5?-1:1
      const breast=sin(gap*PI)
      const muscle=sin(14.74*u+l.phase+gap*4.31)
      const crest=sin(5.43*u+gap*3+l.a*7.97)
      const sharpen=1.43+.409*crest+.29*sail
      const profile=1-Math.pow(gap/.786,sharpen+.057*flank*muscle)
      const section = habit && i < shoulder ? rootSection(habit, f>.5?(j+1)%count:j, u, gap, flank, l.phase) : null
      const lift=shelf*(section?.cap ?? Math.max(0,profile))-.237*smooth(.65,.809,gap)
        +(.147*muscle+.059*crest)*breast*(.45+.53*edge)
      let ht = mix(lift, height, blend ** (1.05 + gap * 1.7))
      if (i >= shoulder) ht = mix(height, m[1] - p[1], rise) + top * (q[1] - m[1])
      const center =
        i < trunk ? mid(p, m, ((1 - smooth(0.03, 0.41, u)) * Math.max(0, ht)) / (m[1] - p[1])) : mid(m, q, top)
      const core = 1 - (0.32 * ht) / (m[1] - p[1]) + top * ((0.32 * (q[1] - m[1])) / (m[1] - p[1]) - 0.38)
      const lean = a + 0.055 * sin(ht * 0.58 + 3 * a) * smooth(0, 3, ht)
      const knot =
        .123 * cos(a*count + sin(ht*.63+a)+lateralWave(a,ht,seed))*(1-smooth(.6,height*1.6,ht))+
        0.096 * sin(a * 3 + ht * 0.37 + seed) +
        0.052 * cos(a * 8 - ht * 0.57) +
        0.029 * cos(a * 14 + ht * 0.51) +
        0.015 * sin(a * 27 + ht * 1.16 + sin(11 * a))
      const taper = 0.07 * edge * sin(PI * u)
      const width = mix(
        r * core * (1 + knot + taper + 0.067 * edge * (1 - smooth(1, height + 1, ht))),
        r,
        smooth(0.02, 0.39, u),
      )
      const span = l.len * travel
      const wing =
        (a - l.a - (l === feet[0] && j === count - 1 ? tau : 0)) *
        mix(
          1,
          (1.01 + 0.134 * sin(9 * travel + l.phase)) *
            (1.28+ .84*gap**3-.33*sin(gap*PI*1.48)+muscle*.113*breast) *
            (1 - 0.58 * travel) *
            (r / (r + span)),
          smooth(0.02, 0.27, travel),
        )
      const ridge = l.a + wave + wing*(section?.spread??1) + 0.012 * sin(13 * travel + gap * 3 + l.a) * sin(travel * PI)
      const along =
        sin(a * 35 + ht * 1.25 - span + cos(a * 7 + ht * 0.83)) * 0.011 +
        sin(a * 74 + ht * 2.62 + sin(ht * 2 + a * 13)) * 0.004
      // A low flared lip, alternating hollows, a rolled edge to the uphill
      // shoulder. Relief follows each longitudinal fibre around the bend.
      const riseAngle=sin(gap*16.1+1.23*crest+.98*sin(4*span+gap+l.a*2))
      const outside=flank*breast*smooth(0,.29,u)*(1-smooth(.73,.82,gap))
      const edgeFold=(.074*riseAngle+.035*muscle+.093*crest-.037*flank)*outside
      const knuckle=(.048*cos(13.13*a-.038*ht+2*cos(3*a+ht*.7))+.024*sin(24*a+ht*1.03+seed))
      const cut = habit && i < trunk ? furrow(habit, (k%n)/sides,ht-span-taper*r) : null
      const pressure = smooth(0, .28, ht)*(1-smooth(.02,.91,rise))
      const nick = (cut?.height??0)*pressure
      const radial = nick*(1-.74*u)+width + span + along + (.029 * sin(9 * a + span * 7 + ht * 3) * u) +knuckle*(1-smooth(.02,.31,u))
      const theta = mix(lean, ridge + (l === feet[0] && j === count - 1 ? tau : 0), smooth(0, 0.17, travel))
      const X = center[0] + cos(theta) * radial - sin(theta)*edgeFold,
        Z = center[2] + sin(theta) * radial + cos(theta)*edgeFold
      const floor = sample(ground,X,Z)
      let Y = ht + mix(floor, p[1], blend) + nick*u
      if (i === 0) Y = hill(X,Z) - 0.43
      if (i === 1) Y = hill(X,Z) - 0.036
      if (i > 1)
        Y +=
          (along * 1.23 + 0.039 * sin(6.6 * span + theta * 4) * edge + 0.018 * cos(11.37 * span + theta * 8)) *
          u
      const rel = Y - hill(X,Z),
        course = Y - p[1] - span - taper * r
      const patina =
        (curl ? 0.455 : sail ? 0.04 : 0.12) +
        0.39 * edge * (1 - blend) +
        0.17 * sin(4 * theta + rel * 0.78 + span * 0.71) -
        0.53 * smooth(0.52, height, rel)
      const highlight =
        (0.53 + 0.37 * round + 0.071 * cos(theta * 12 + course) + 3.6 * along) *
        (0.39 + 0.61 * smooth(-0.04, 0.81, rel))
      // Angular texture coordinates gain distance on the steep, growing
      // flanks. Fade to a whole-number wrap around the uninterrupted stem.
      const ratio=smooth(.008,.249,u)*(1-smooth(.701,.992,gap))
      const delta=.39*gap+.624*(shelf+0.12)*Math.min(1,gap**1.36)
      const stretch=k===n?turns:mix((k/n)*turns,(j+(f>.5?1:0))*turns/count+flank*delta,ratio)
      const idx = g.v(
        [X, Y, Z],
        times(c, highlight * (sail ? 1.55 : 1.39) * mix(1,cut?.shade??1,pressure) * (1-.24*(section?.cleft??0))),
        stretch + sin(f * tau) * .028 * u,
        course / 1.39,
        course,
      )
      g.strands.push(k / sides)
      ;(g.elevation??=[]).push(rel)
      g.patina[idx] = patina + .135*pressure*(cut?.wet??0)+.23*(section?.cleft??0)
      if (i < last && k < n) g.grid(idx, n + 1)
    }
    g.seams.push([start + i * (n + 1), start + i * (n + 1) + n])
  }
  const at = relief(g,start,n,oldRows)
  const cords = [],
    nursery = { epiphytes:[],trails:[], beds: [], ferns: [], brackets: [], vines: [], skirts: [], collars: [], banks: [], feeder: [] }
  const wood = b.get('bark')
  for (let j = 0; j < count; j++) {
    const foot = feet[j],
      a = foot.a
    const span = j * sides
    const roots=dice(seed+2231+j*961)
    for(const sign of [-1,1]) {
      for(let row=4;row<45;row+=1+Math.floor(roots()*3)) {
        const bank=bankLine(at,row+roots()*.61,span,sign,sides)
        if(!bank)continue
        const [p0,a0]=bank
        if(p0[1]<.04||sample(path,p0[0],p0[2])<1.07)continue
        nursery.banks.push(bank)
        if(roots() < (row<16?.41:.066)) {
          const base=off(p0,0,-.013,0)
          nursery.feeder.push([base,a0+sign*(roots()-.3),.021+.042*roots(),.39+1.23*roots()])
          stamp(p0[0],p0[2],.24,.65)
        }
      }
    }
    // Consume the same four draws per descending tributary, so that
    // the crown and each branch keep the original random stream.
    for(let b=0;b<(curl?16:12);b++)rnd()
    const under = dice(v.seed + j * 877 + 433)
    for (let i = 0; i < 9; i++) {
      const row = 7 + Math.floor(under() * 27),
        sign = i % 2 ? 1 : -1
      const foot = at(row, span + sign * Math.round(sides * 0.39))
      const pt = drift(foot, a + (sign * PI) / 2, 0.21 + under() * 0.51)
      pt[1] = hill(pt[0], pt[2]) - 0.032
      if (sample(path, pt[0], pt[2]) > 1.18 && pt[1] > 0.02) {
        nursery.skirts.push([pt, a + (sign * PI) / 2])
        stamp(pt[0], pt[2], 0.54, 0.41)
      }
    }
    for (let i = 0; i < 5; i++) {
      const row = 6 + Math.floor(under() * 27),
        sign = i % 2 ? 1 : -1
      const swing=1.6+under()*2.2
      const vine=tracer(at,row,row+swing,13,u=>span+sign*(1.71+u*sides*.33+1.05*sin(u*4.4+j)),.008)
      nursery.collars.push(vine)
    }
    const green = curl || rnd() < 0.6
    if (green)
      for (let k = 0; k < (curl ? 14 : 7); k++) {
        const row = 3 + Math.floor(31 * rnd()),
          f = span + (rnd() - 0.5) * 10
        const bed = []
        for (let h = 0; h < 6; h++) for (let i = -4; i <= 4; i++) bed.push(at(row+h,f+i,0,true))
        nursery.beds.push(bed)
      }
    if (green)
      for (let i = 0; i < (curl ? 3 : 2); i++) {
        const row = Math.floor(4 + rnd() * 30)
        const pt = at(row, span + (rnd() - 0.5) * 14)
        nursery.ferns.push([pt, 0.31 + 0.53 * rnd()])
      }
    if (j % 2 === 1) {
      const u = span + (j % 3 ? -5 : 6)
      for (let k = 0; k < 8; k++)
        nursery.brackets.push([at(11 + k, u + sin(k * 2) * 2), a + (j % 3 ? -1.27 : 1.27)])
    }
    for (let h = 0; h < 2; h++) {
      const row = 10 + Math.floor(rnd() * 26)
      if (h===1 && roots()>.38)continue
      const to = Math.round(41+roots()*21)
      const off0=3.1+roots()*10.7
      const off1=off0+.43*sides*(roots()-.4)
      const turns=roots()*7.2+6.9
      const thick=.006+.011*roots()
      const line=tracer(at,row,to,to-row,u=>span+(h?1:-1)*(
        mix(off0,off1,u)+1.4*cos(turns*u+j)+.48*sin(u*turns*2.35)),thick)
      line.radius=thick
      cords.push(line)
    }
    // Lower crown, visible branching, trailing lianas and a few small epiphytes.
    const {bow,tip,forks}=bough(b,v,j,span,sides,n,at,a,nursery)
    for (let l = 0; l<forks.length; l++) {
      const fork=forks[l]
      const style=(j+seed)%4
      plume(b.get('spray'),fork,2.13+under()*.88,2.4,under,7,[.9,.96,.78],style)
      if(l<2)rememberBranch(seed,fork,a+(l%2?1.09:-.83),2.52,style)
    }
    if (j % 3 !== 1) {
      const foot = drift(bow, a - 0.32, 0.45)
      foot[1] = hill(foot[0], foot[2]) + 2.82 + rnd() * 1.56
      const cable = [
        bow,
        off(bow, 0.37, -1.2, 0.26),
        off(foot, -0.33, 1.92, -0.34),
        foot,
        off(foot, 0.65, 0.27, 0.54),
        off(foot, 0.87, 2.31, 1.21),
        tip,
      ]
      wood.branch(cable, [0.055, 0.052, 0.045, 0.04, 0.034, 0.029, 0.02], [0.73, 0.67, 0.4], 63, 8, 0.91)
      nursery.vines.push(cable)
    }
  }
  trails.set(seed, cords)
  nursery.flank={p:Float32Array.from(g.p.slice(start*3,(start+oldRows*(n+1))*3)),n,count,sides,rows:oldRows}
  gardens.set(seed, nursery)
}
