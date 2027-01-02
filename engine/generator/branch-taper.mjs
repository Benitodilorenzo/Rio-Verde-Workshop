// The same scaffold drives the wood mesher, the crown and the wind rig.
// Each axis starts with a few buried samples used only for the wood union.
// Those are not part of the exposed taper. No random draws are needed.
export function taperBranches(F, B) {
  const paths = new Map()
  for (const node of B.N) {
    if (node.strang == null) continue
    if (!paths.has(node.strang)) paths.set(node.strang, [])
    paths.get(node.strang).push(node)
  }
  // The generator inserts each parent before its children. The parent
  // radius at a lateral's seat has therefore already been corrected.
  for (const [id, nodes] of paths) {
    const axis = F.S[id]
    if (!axis.ast || nodes.length < 2) continue
    const path = axis.a.slice(-nodes.length)
    const last = path.length - 1
    const radii = path.map(p => p[3])
    const root = radii[0], tip = radii[last]
    const parent = F.S[axis.elter]
    let start = root
    if (parent?.ast) {
      const [x,y,z] = path[0]
      const distance = q => Math.hypot(q[0]-x, q[1]-y, q[2]-z)
      const seat = parent.a.reduce((a,b) => distance(a) < distance(b) ? a : b)
      start = Math.min(root, .79 * seat[3])
    }

    // Smooth only the local variation. Keep a separate collar flare so
    // a single narrow ring cannot starve the whole branch downstream.
    const base = radii[Math.min(3,last)] * .95 + root * .05
    let previous = start
    for (let i=0; i<=last; i++) {
      let sum = 0, total = 0
      for (let j=Math.max(0,i-3); j<=Math.min(last,i+3); j++) {
        const weight = 4 - Math.abs(j-i)
        total += weight
        sum += weight * radii[j]
      }
      const profile = base + (tip-base)*(i/last) + (root-base)*Math.exp(-.4*i)
      const target = (.58*sum/total + .42*profile) * start/root
      const r = i ? Math.min(previous*.997, Math.max(previous*.865, target)) : start
      nodes[i].r = path[i][3] = previous = r
    }
    // Preserve shallow bark relief without letting it pinch the mesh.
    axis.wulst = .034
    axis.furche = Math.min(axis.furche, root*.085)
  }
}
