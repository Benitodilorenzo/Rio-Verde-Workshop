import { U } from './light.js'
import { springLevel, hill, dice, clamp, smooth, hypot, tau } from './terrain.ts'
import { Geometry, rgb, times } from './mesh.js'
let count = 0
export {surfaceAt} from './island/water/depth.ts'
export function waveAt(x, z, t) {
  U.wake[count++ % U.wake.length].value.set(x, z, t)
}
export function rippleAt(x, z, t) {
  let a = 0
  for (const w of [U.ripple, U.fish, ...U.wake]) {
    const e = w.value,
      phase = t - e.z - hypot(e.x - x, e.y - z) / 0.6
    if (phase > 0 && phase < 2) a += Math.sin(phase * 7) * 0.053 * Math.exp(-phase * 1.65)
  }
  return a
}
export function fishLife(scene, m) {
  const rnd = dice(987),
    schools = []
  const mesh = new Geometry()
  for (let i = 0; i <= 24; i++) {
    const u = i / 24,
      f = 0.18 + 0.82 * Math.sin(Math.PI * u) ** 0.58
    for (let j = 0; j <= 12; j++) {
      const a = (tau * j) / 12,
        y = Math.cos(a),
        r = 0.053 * f
      const color = y < -0.35 ? [0.81, 0.764, 0.598] : y < 0.16 ? [0.24, 0.66, 0.695] : [0.121, 0.262, 0.248]
      const v = mesh.v(
        [r * 0.49 * Math.sin(a), r * y, 0.335 * (u - 0.5)],
        times(color, 0.83 + 0.17 * Math.sin(73 * u + 3 * a)),
        u,
        j / 12,
      )
      if (j < 12 && i < 24) mesh.grid(v, 13)
    }
  }
  for (const dir of [-1, 1]) {
    mesh.sphere([dir * 0.017, 0.011, 0.118], 0.008, 0.009, 0.009, rgb(0.03), 7, 4)
    mesh.sphere([dir * 0.023, 0.014, 0.12], 0.003, 0.003, 0.003, rgb(0.95), 6, 4)
    mesh.quad(
      [0, dir * 0.008, -0.146],
      [0.002, 0, -0.17],
      [0, dir * 0.049, -0.224],
      [0, dir * 0.014, -0.203],
      [0.72, 0.321, 0.095],
    )
    mesh.quad(
      [dir * 0.017, 0, 0.048],
      [dir * 0.016, -0.016, 0.031],
      [dir * 0.062, -0.031, -0.018],
      [dir * 0.044, -0.04, -0.029],
      [0.486, 0.437, 0.269],
    )
  }
  mesh.quad(
    [0, 0.034, -0.082],
    [0, 0.044, 0.024],
    [0, 0.076, -0.073],
    [0, 0.074, -0.039],
    [0.21, 0.304, 0.241],
  )
  const base = mesh.mesh(m.scales)
  for (const [x, z, r, k] of [
    [259.3, 295.5, 2.1, 10],
    [252, 286, 4.6, 8],
    [265, 274, 4.7, 11],
    [259.8, 229, 2.8, 7],
    [214.6, 293, 2.5, 6],
    [284, 273, 6, 6],
    [238, 251, 7, 9],
    [310, 264, 3, 7],
    [192, 261, 4, 8],
    [193, 360, 2.1, 9],
    [191.1, 364.8, 1.31, 5],
  ]) {
    const group = []
    for (let i = 0; i < k; i++) {
      const o = base.clone()
      o.scale.setScalar(0.45 + rnd() * 0.71)
      scene.add(o)
      group.push({
        o,
        offset: rnd() * 1.32,
        dx: 1.75 * (rnd() - 0.5),
        dz: 1.25 * (rnd() - 0.5),
        d: 0.1 + rnd() * 0.5,
      })
    }
    schools.push({ x, z, r, group, phase: rnd() * tau })
  }
  return (time, observer, dt, trail) => {
    for (const { x, z, r, group, phase } of schools) {
      const top = z > 350 ? springLevel : 0
      const inRange = hypot(observer.x - x, observer.z - z) < 24
      for (const [i, f] of group.entries()) {
        const { o } = f
        if (!inRange) {
          o.visible = false
          continue
        }
        const a = phase + time * (0.79 / r) + f.offset + 0.14 * Math.sin(0.62 * time + i * 0.08)
        let px = x + f.dx + r * Math.cos(a),
          pz = z + f.dz + r * 0.64 * Math.sin(a * 1.48)
        const gap = hypot(px - observer.x, pz - observer.z),
          push = 1.28 * (1 - smooth(0.22, 2.31, gap))
        px += ((px - observer.x) * push) / (gap + 0.14)
        pz += ((pz - observer.z) * push) / (gap + 0.14)
        let bottom = hill(px, pz)
        if (bottom > top - 0.19) {
          px = (px + x) * 0.5
          pz = (pz + z) * 0.5
          bottom = hill(px, pz)
        }
        const surf = i === 0 && Math.cos(0.65 * time + phase) > 0.87
        const y = Math.min(
          top - 0.058,
          Math.max(
            bottom + 0.089,
            top - (surf ? 0.068 : f.d) - push * 0.16 + 0.043 * Math.sin(time * 1.46 + i),
          ),
        )
        const old = o.position.clone(),
          snap = !o.visible || old.distanceToSquared({ x: px, y, z: pz }) > 2.6
        o.visible = bottom < top - 0.13
        if (snap) o.position.set(px, y, pz)
        else o.position.lerp({ x: px, y, z: pz }, 1 - Math.exp(-dt * 5.5))
        const dir = snap
          ? Math.atan2(-Math.sin(a), Math.cos(1.48 * a))
          : Math.atan2(o.position.x - old.x, o.position.z - old.z)
        const delta = dir - o.rotation.y
        o.rotation.y += snap ? delta : Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 8))
        o.rotation.z = 0.094 * Math.cos(time * 3 + i)
        if (surf && time - U.fish.value.z > 2.11) U.fish.value.set(px, pz, time)
        if (trail && o.visible && gap < 10) trail(o, o.position, 0.016, [0.11, 0.39, 0.45])
      }
    }
  }
}
