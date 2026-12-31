import {initializeMesh} from '@forest/engine/render/staticMesh.ts'
import {attachVeinFrame} from './island/flora/leafNormals.js'
import { bindFronds } from './parting.js'
import { attachLevels } from './resolution.js'
import * as T from 'three/webgpu'
import { tau } from './terrain.ts'
export const rgb = (a, b = a, c = a) => [a, b, c]
export const times = (v, k) => [v[0] * k, v[1] * k, v[2] * k]
export const off = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z]
export const drift = (p, a, l, h = 0) => off(p, Math.cos(a) * l, h, Math.sin(a) * l)
export const mid = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t)
export const axis = (p) => {
  const d = Math.hypot(...p) || 1
  return times(p, 1 / d)
}
export const cross = (p, q) => [
  p[1] * q[2] - p[2] * q[1],
  p[2] * q[0] - p[0] * q[2],
  p[0] * q[1] - p[1] * q[0],
]
import {leafFold} from './fold.js'
export class Geometry {
  constructor() {
    this.seams = []
    this.pieces = []
    this.strands = []
    this.patina = []
    this.p = []
    this.c = []
    this.uv = []
    this.f = []
    this.i = []
  }
  v(p, c, u = 0, v = 0, f = 0) {
    this.p.push(...p)
    this.c.push(...c)
    this.uv.push(u, v)
    this.f.push(f)
    return this.f.length - 1
  }
  reduce(seg, sides, size, kind, each = 0, keep = null, step = 0) {
    this.pieces.push([this.i.length,this.f.length,seg,sides,size,kind,each,keep,step])
  }
  grid(i, k = 2) {
    this.i.push(i, i + 1, i + k, i + k, i + 1, i + k + 1)
  }
  quad(a, b, c, d, col, us = 1, vs = 1) {
    const i = this.v(a, col, 0, 0)
    this.v(b, col, us, 0)
    this.v(c, col, 0, vs)
    this.v(d, col, us, vs)
    this.grid(i)
  }
  // Arbitrarily oriented tapered wood or vine, cylindrical UVs, per-vertex ridges.
  tube(p, q, r, s, col, k = 6, tex = 1, base = 0) {
    this.reduce(k, 1, Math.max(r,s), 'tube')
    const axisY = axis(q.map((v, i) => v - p[i]))
    const u = axis(cross(axisY, Math.abs(axisY[1]) > 0.86 ? [1, 0, 0] : [0, 1, 0]))
    const v = cross(axisY, u)
    const span = Math.hypot(...q.map((v, i) => v - p[i])) / tex
    for (let j = 0; j <= k; j++) {
      const a = (tau * j) / k,
        cos = Math.cos(a),
        sin = Math.sin(a)
      const x = u[0] * cos + v[0] * sin,
        y = u[1] * cos + v[1] * sin,
        z = u[2] * cos + v[2] * sin
      const c = times(col, 0.74 + 0.27 * (-x * 0.72 + y * 0.4 - z * 0.4) + 0.04 * Math.sin(5 * a))
      const i = this.v(off(p, x * r, y * r, z * r), c, (j / k) * Math.max(0.23, (tau * r) / tex), base)
      this.v(off(q, x * s, y * s, z * s), c, (j / k) * Math.max(0.23, (tau * r) / tex), base + span)
      if (j < k) this.grid(i)
    }
  }
  branch(poly, radii, c, segments = 12, sides = 8, scale = 1) {
    this.reduce(segments,sides,Math.max(...radii),'branch')
    const curve = new T.CatmullRomCurve3(poly.map((v) => new T.Vector3(...v)))
    const pts = curve.getPoints(segments)
    const up = new T.Vector3(0, 1, 0),
      ax = new T.Vector3(),
      v = new T.Vector3()
    let h = 0
    for (let i = 0; i <= segments; i++) {
      const span = (i / segments) * (radii.length - 1)
      const id = Math.min(radii.length - 2, Math.floor(span)),
        r = radii[id] + (radii[id + 1] - radii[id]) * (span - id)
      const p = pts[i],
        t = ax.subVectors(pts[Math.min(segments, i + 1)], pts[Math.max(0, i - 1)]).normalize()
      if (i) h += p.distanceTo(pts[i - 1])
      if (Math.abs(up.dot(t)) > 0.999) up.set(1, 0, 0)
      up.addScaledVector(t, -up.dot(t)).normalize()
      v.crossVectors(t, up)
      for (let j = 0; j <= sides; j++) {
        const a = (tau * j) / sides,
          x = Math.cos(a) * r,
          y = Math.sin(a) * r
        const base = this.v(
          [p.x + x * up.x + y * v.x, p.y + x * up.y + y * v.y, p.z + x * up.z + y * v.z],
          c,
          ((j / sides) * tau * radii[0]) / scale,
          h / scale,
        )
        if (i < segments && j < sides) this.grid(base, sides + 1)
        if (j === 0) this.seams.push([base, base + sides])
      }
    }
  }
  // Atlas strips follow a curved spine. The first point is fixed, the tip responds to wind.
  frond(p, a, w, l, h, bend, id, col, n = 3, tilt = 0, flex = 1) {
    const ox = (id % 2) * 0.5,
      oy = id >= 2 ? 0 : 0.5
    const ca = Math.cos(a),
      sa = Math.sin(a),
      dx = -sa * w * 0.5,
      dz = ca * w * 0.5
    const creased = w > .56 && id >= 2 && n >= 3
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        m = Math.sin(t * Math.PI),
        v = oy + 0.006 + 0.488 * t
      const x = p[0] + t * ca * l,
        y = p[1] + h * t + bend * m,
        z = p[2] + t * sa * l
      const c = times(col, 0.59 + 0.48 * t + 0.16 * m)
      if (creased) {
        // Wide skirt ferns keep both sides of their arch when viewed
        // edge-on. Narrow sprouts retain the original two-column strip.
        const depth = w * (.06 + .083 * m)
        const roll = tilt + w * .081 * Math.sin(4.5*t + a)
        const i = this.v([x-dx,y-roll-depth,z-dz],times(c,.89),ox+.006,v,flex*t)
        this.v([x,y,z],c,ox+.25,v,flex*t)
        this.v([x+dx,y+roll-depth,z+dz],times(c,.94),ox+.494,v,flex*t)
        if (j < n) { this.grid(i,3); this.grid(i+1,3) }
        continue
      }
      const i = this.v([x - dx, y - tilt, z - dz], c, ox + 0.006, v, flex * t)
      this.v([x + dx, y + tilt, z + dz], c, ox + 0.494, v, flex * t)
      if (j < n) this.grid(i)
    }
  }
  sphere(p, r, h, b, col, k = 12, m = 7) {
    this.reduce(m,k,Math.max(r,h,b),'sphere')
    for (let i = 0; i <= m; i++) {
      const a = Math.PI * (i / m - 0.5),
        f = Math.cos(a)
      for (let j = 0; j <= k; j++) {
        const u = (tau * j) / k
        const l = this.v(
          off(p, f * Math.cos(u) * r, Math.sin(a) * h, f * Math.sin(u) * b),
          times(col, 0.81 + 0.19 * Math.sin(a) - 0.18 * f * Math.cos(u)),
          j / k,
          i / m,
        )
        if (i < m && j < k) this.grid(l, k + 1)
      }
    }
  }
  mesh(material, attr = 'tint', remoteOnly=false) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute(attr, new T.Float32BufferAttribute(this.c, 3))
    g.setAttribute('flex', new T.Float32BufferAttribute(this.f, 1))
    if (this.strands.length) {
      if (this.f.length !== this.strands.length) throw Error('Missing root coordinate')
      if (this.elevation && this.f.length !== this.elevation.length) throw Error('Incorrect vertex elevations')
      const mask = new Float32Array(this.f.length)
      for (const i of Object.keys(this.patina)) mask[i] = this.patina[i]
      g.setAttribute('patina', new T.BufferAttribute(mask, 1))
      g.setAttribute('strand', new T.Float32BufferAttribute(this.strands, 1))
      g.setAttribute('rise', new T.Float32BufferAttribute(this.elevation||this.f, 1))
    }
    g.setIndex(this.i)
    const fast=import.meta.env?.VITE_AW13_MESH!=='off'&&initializeMesh(g,remoteOnly&&!this.refinedNormals)
    if(!fast)g.computeVertexNormals()
    const n = g.getAttribute('normal')
    for (const [a, b] of this.seams) {
      const x = (n.getX(a) + n.getX(b)) * 0.5,
        y = (n.getY(a) + n.getY(b)) * 0.5,
        z = (n.getZ(a) + n.getZ(b)) * 0.5
      n.setXYZ(a, x, y, z)
      n.setXYZ(b, x, y, z)
    }
    if(this.refinedNormals)this.refinedNormals(g,this)
    const fold=this.fold=material.userData?.fold||this.fold
    if(fold){
      g.userData.fold=fold
      const corners=fold==='spray'?new Int8Array(4*this.f.length):null
      g.setAttribute('fold',new T.BufferAttribute(leafFold(this,fold,corners,n.array),4,true))
      if(corners)g.setAttribute('crownCorner',new T.BufferAttribute(corners,4,true))
    }
    if(fold==='herb')attachVeinFrame(g)
    if(this.levels) attachLevels(g,this,undefined,remoteOnly)
    if(this.stems)g.userData.stems=this.stems
    if(this.ancient)g.userData.ancient={...this.ancient,elevation:new Float32Array(this.elevation)}
    if(!fast)g.computeBoundingSphere()
    const o = new T.Mesh(g, material)
    o.name = material.name
    return o
  }
}
export class Batch {
  constructor() {
    this.a = {}
  }
  get(k) {
    return (this.a[k] ??= new Geometry())
  }
  add(parent, m, levels=false) {
    const foliage={}
    for (const [k, g] of Object.entries(this.a)) {
      if(!g.i.length)continue
      g.levels=levels
      const o=g.mesh(m[k],k==='ground'?'surface':'tint')
      if(this.hinges)foliage[k]=o.geometry
      o.userData.surface=k
      parent.add(o)
    }
    if(this.hinges){
      bindFronds(this.hinges,foliage.herb,foliage.lamina,true)
      this.hinges=null
    }
    this.a = {}
  }
}
