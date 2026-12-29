// PIXEL SPRITES -> VOXEL VOLUMES
// ---------------------------------------------------------------------------
//   node tools/three/voxelize.cjs public/scatter src/voxels.json
//
// Takes the pixel objects exactly as they were drawn and gives each pixel a
// depth, so the sprite becomes a solid you can turn and light. The art is not
// redrawn and not re-coloured: the silhouette, the palette and the hand
// shading are the ones already approved, and this only answers "how far back
// does this pixel go".
//
// Why not model the objects in 3D instead: that was tried, and smooth lathed
// and bevelled solids do not read as the same family as the pixel set, they
// read as clay. Extruding keeps the drawing and adds the dimension.
//
// THE DEPTH PROFILE is the whole trick. A flat extrusion is a rubber stamp:
// turn it ten degrees and it is obviously a sheet standing on edge. So each
// pixel's depth comes from how far it sits from the silhouette's edge, which
// gives the object a rounded cross-section and a real volume, built out of
// square columns. Edge pixels stay shallow, which also keeps the hand-drawn
// outline reading as an outline rather than a wall.

const fs = require('fs')
const path = require('path')
const { P } = require('../room/kit.cjs')

const srcdir = process.argv[2] || 'public/scatter'
const outfile = process.argv[3] || 'src/voxels.json'

// Depth in pixel units. DMAX is the thickest point; RAMP is how many pixels
// in from the edge it takes to get there.
const DMIN = 2
const DMAX = 11
const RAMP = 7

// Chebyshev distance from every opaque pixel to the nearest hole or edge,
// by two passes over the grid. Cheap, and exact enough at this size.
function edgeDistance(solid, w, h) {
  const BIG = 1e6
  const d = new Int32Array(w * h).fill(BIG)
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (!solid[i]) { d[i] = 0; continue }
      let best = BIG
      for (const [dx, dy] of [[-1, 0], [0, -1], [-1, -1], [1, -1]]) {
        const j = at(x + dx, y + dy)
        best = Math.min(best, j < 0 ? 0 : d[j] + 1)
      }
      d[i] = best
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x
      if (!solid[i]) continue
      let best = d[i]
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
        const j = at(x + dx, y + dy)
        best = Math.min(best, j < 0 ? 0 : d[j] + 1)
      }
      d[i] = best
    }
  }
  return d
}

function voxelize(file) {
  const img = P.load(file)
  const { w, h } = img

  const solid = new Uint8Array(w * h)
  const hex = new Array(w * h).fill(null)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = img.get(x, y)
      if (!v) continue
      const a = (v >>> 24) & 0xff
      if (a < 128) continue
      const r = v & 0xff, g = (v >>> 8) & 0xff, b = (v >>> 16) & 0xff
      const i = y * w + x
      solid[i] = 1
      hex[i] = '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')
    }
  }

  const dist = edgeDistance(solid, w, h)

  // index 0 is "nothing here", so the palette starts at 1
  const palette = []
  const index = new Map()
  const cells = Buffer.alloc(w * h)
  const depth = Buffer.alloc(w * h)
  let count = 0

  for (let i = 0; i < w * h; i++) {
    if (!solid[i]) continue
    let k = index.get(hex[i])
    if (k === undefined) {
      palette.push(hex[i])
      k = palette.length            // 1-based
      index.set(hex[i], k)
    }
    if (k > 255) throw new Error(`${file}: more than 255 colours`)
    cells[i] = k
    const t = Math.min(1, dist[i] / RAMP)
    depth[i] = Math.max(1, Math.round(DMIN + (DMAX - DMIN) * Math.sqrt(t)))
    count++
  }

  return {
    w, h, count,
    palette,
    cells: cells.toString('base64'),
    depth: depth.toString('base64'),
  }
}

const out = {}
const files = fs.readdirSync(srcdir).filter((f) => f.endsWith('.png')).sort()
for (const f of files) {
  const name = path.basename(f, '.png')
  out[name] = voxelize(path.join(srcdir, f))
}

fs.mkdirSync(path.dirname(outfile), { recursive: true })
fs.writeFileSync(outfile, JSON.stringify(out))

const total = Object.values(out).reduce((n, o) => n + o.count, 0)
console.log(`${files.length} objects, ${total} voxels, ${(fs.statSync(outfile).size / 1024).toFixed(0)}kB`)
for (const [n, o] of Object.entries(out)) {
  console.log(`  ${n.padEnd(18)} ${String(o.w).padStart(3)}x${String(o.h).padStart(3)}  ${String(o.count).padStart(5)} voxels  ${o.palette.length} colours`)
}
