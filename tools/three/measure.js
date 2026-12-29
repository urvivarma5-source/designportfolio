// Paste into the console on /lab/field (dev only; needs window.__field, which
// Field.jsx installs behind import.meta.env.DEV).
//
// Projects every object's bounding box to screen pixels and reports anything
// that leaves the canvas or overlaps a neighbour. Looking at a screenshot
// cannot settle either question: a 2px clip and a 20px clip look the same at
// the size the pane renders, and two objects that touch look deliberate.
(() => {
  const { scene, camera, size } = window.__field
  const THREE = window.__THREE
  const toScreen = (v) => {
    const p = v.clone().project(camera)
    return [(p.x * 0.5 + 0.5) * size.width, (-p.y * 0.5 + 0.5) * size.height]
  }
  const out = []
  scene.traverse((o) => {
    if (!o.userData.fieldName) return
    const box = new THREE.Box3().setFromObject(o)
    const xs = [], ys = []
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) {
          const [sx, sy] = toScreen(new THREE.Vector3(x, y, z))
          xs.push(sx); ys.push(sy)
        }
    out.push({
      name: o.userData.fieldName,
      l: Math.round(Math.min(...xs)), r: Math.round(Math.max(...xs)),
      t: Math.round(Math.min(...ys)), b: Math.round(Math.max(...ys)),
      w: Math.round(Math.max(...xs) - Math.min(...xs)),
      h: Math.round(Math.max(...ys) - Math.min(...ys)),
    })
  })
  const clipped = out.filter((o) => o.l < 0 || o.t < 0 || o.r > size.width || o.b > size.height)
  const overlaps = []
  for (let i = 0; i < out.length; i++)
    for (let j = i + 1; j < out.length; j++) {
      const a = out[i], b = out[j]
      const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l)
      const oy = Math.min(a.b, b.b) - Math.max(a.t, b.t)
      if (ox > 0 && oy > 0) overlaps.push(`${a.name} / ${b.name}  ${Math.round(ox)}x${Math.round(oy)}px`)
    }
  return { canvas: [size.width, size.height], boxes: out, clipped, overlaps }
})()
