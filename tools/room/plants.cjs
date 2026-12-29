const { P, K, box } = require('./kit.cjs')
const INK = K.tan[0]
const G = K.green, T = K.tan

// ---------------------------------------------------------------------------
// Tall plants whose fronds move in a breeze.
//
// Each frond is drawn once, straight and upright, then warped onto a posed
// spine with P.bend. The spine carries both the frond's resting arc and the
// travelling sine P.wave puts along it, so one bend does the shape and the
// motion together. Drawing a frond per frame instead would make every frame an
// independent picture, and independent pictures never animate cleanly.
//
// P.wave's `from` holds the base still and builds to full travel at the tip,
// which is how a leaf behaves: the stem barely moves, the end whips.
// ---------------------------------------------------------------------------

// A straight tapered leaf pointing up, with a darker midrib down its centre.
const frondSprite = (len, w) => {
  const b = new P.Buf(w * 2 + 3, len + 2)
  const cx = w + 1
  for (let i = 0; i < len; i++) {
    const u = i / (len - 1)                       // 0 at the base, 1 at the tip
    // widest a third of the way up, tapering to a point
    const hw = w * (u < 0.3 ? 0.45 + (u / 0.3) * 0.55 : Math.pow(1 - (u - 0.3) / 0.7, 0.75))
    const y = len - i
    const n = Math.round(hw)
    if (n < 1 && u > 0.1) { b.pset(cx, y, G[2]); continue }
    for (let dx = -n; dx <= n; dx++) {
      const t = dx / Math.max(1, n)
      b.pset(cx + dx, y, t < -0.45 ? G[4] : t > 0.5 ? G[1] : G[3])
    }
    b.pset(cx, y, G[2])                           // midrib
  }
  return b
}

// A broad leaf on a slim stem: stem for the first third, then a blade that
// swells and tapers to a point. Thin blades read as grass, and a clump of
// grass on a living-room floor reads as a dead bush.
const leafSprite = (len, w) => {
  const b = new P.Buf(w * 2 + 3, len + 2)
  const cx = w + 1
  for (let i = 0; i < len; i++) {
    const u = i / (len - 1)
    const y = len - i
    let hw = 1.2
    if (u >= 0.34) {
      const v = (u - 0.34) / 0.66
      hw = Math.max(1.2, w * Math.sin(Math.pow(v, 0.72) * Math.PI))
    }
    const n = Math.round(hw)
    for (let dx = -n; dx <= n; dx++) {
      const t = dx / Math.max(1, n)
      b.pset(cx + dx, y, t < -0.5 ? G[4] : t > 0.55 ? G[1] : G[3])
    }
    if (u >= 0.34) b.pset(cx, y, G[2])            // midrib
  }
  return b
}

// Where a frond's spine sits at rest: straight up the middle of its sprite.
const restSpine = (sp, len) => {
  const cx = Math.floor(sp.w / 2), pts = []
  for (let i = 0; i <= 8; i++) pts.push([cx, len + 1 - (len * i) / 8])
  return pts
}

// The same spine arced over to one side and drooping at the tip.
const posedSpine = (x, y, len, lean, droop) => {
  const pts = []
  for (let i = 0; i <= 8; i++) {
    const u = i / 8
    pts.push([
      x + lean * Math.pow(u, 1.5),
      y - len * Math.sin((u * Math.PI) / 2) * (1 - droop * u * u),
    ])
  }
  return pts
}

// lean, length, width, phase, and where the frond leaves the pot
const FRONDS = [
  [-30, 56, 4, 0.00, -6], [-19, 68, 4, 0.22, -3], [-7, 76, 5, 0.47, -1],
  [8, 74, 5, 0.68, 1], [20, 64, 4, 0.11, 3], [31, 50, 3, 0.83, 6],
  [-13, 40, 3, 0.55, -4], [14, 36, 3, 0.31, 4],
]

// One frame of a tall planted palm. `t` runs 0 to 1 over the loop.
const tallPlant = (t) => {
  const W = 104, H = 150, FLOOR = H - 2
  const b = new P.Buf(W, H)
  const cx = Math.round(W / 2)

  for (const [lean, len, w, phase, dx] of FRONDS) {
    const sp = frondSprite(len, w)
    const rest = restSpine(sp, len)
    const base = posedSpine(cx + dx, FLOOR - 30, len, lean, 0.22)
    // amp scales with the frond's length so short ones do not thrash
    const pose = P.wave(base, t + phase, 1.1 + len * 0.022, len * 2.6, { from: 0.18 })
    P.bend(b, sp, rest, pose)
  }

  // the planter, drawn last so the fronds come out of it rather than over it
  for (let y = FLOOR - 32; y <= FLOOR; y++) {
    const u = (y - (FLOOR - 32)) / 32
    const hw = Math.round(19 - u * 5)
    for (let x = cx - hw; x <= cx + hw; x++) {
      const n = (x - cx) / hw
      b.pset(x, y, T[n < -0.42 ? 5 : n > 0.5 ? 3 : 4])
    }
  }
  box(b, cx - 20, FLOOR - 34, cx + 20, FLOOR - 29, T[4])   // rim
  box(b, cx - 20, FLOOR - 34, cx + 20, FLOOR - 33, T[5])
  box(b, cx - 17, FLOOR - 30, cx + 17, FLOOR - 29, T[2])   // soil in shadow
  // NOT trimmed. P.trim crops to content, so a swaying frond would change the
  // frame's size and the plant would jump around its own box on the page.
  // The fixed buffer is the anchor.
  return P.outline(P.smoothEdge(b), INK)
}

// A broad-leafed floor plant: fewer, wider leaves on long arcing stems.
// lean, length, blade half-width, phase, and where the stem leaves the pot
const LEAVES = [
  [-34, 64, 9, 0.00, -6], [-20, 80, 11, 0.26, -3], [-6, 92, 12, 0.52, -1],
  [9, 86, 11, 0.70, 1], [23, 72, 10, 0.14, 4], [34, 56, 8, 0.86, 7],
  [-12, 48, 8, 0.40, -4],
]

const broadPlant = (t) => {
  const W = 128, H = 168, FLOOR = H - 2
  const b = new P.Buf(W, H)
  const cx = Math.round(W / 2)
  for (const [lean, len, w, phase, dx] of LEAVES) {
    const sp = leafSprite(len, w)
    const rest = restSpine(sp, len)
    const base = posedSpine(cx + dx, FLOOR - 26, len, lean, 0.30)
    const pose = P.wave(base, t + phase, 1.0 + len * 0.020, len * 2.8, { from: 0.22 })
    P.bend(b, sp, rest, pose)
  }
  for (let y = FLOOR - 28; y <= FLOOR; y++) {              // the pot
    const u = (y - (FLOOR - 28)) / 28
    const hw = Math.round(17 - u * 4)
    for (let x = cx - hw; x <= cx + hw; x++) {
      const n = (x - cx) / hw
      b.pset(x, y, T[n < -0.42 ? 5 : n > 0.5 ? 3 : 4])
    }
  }
  box(b, cx - 18, FLOOR - 30, cx + 18, FLOOR - 25, T[4])
  box(b, cx - 18, FLOOR - 30, cx + 18, FLOOR - 29, T[5])
  box(b, cx - 15, FLOOR - 26, cx + 15, FLOOR - 25, T[2])
  return P.outline(P.smoothEdge(b), INK)
}

module.exports = { tallPlant, broadPlant }

if (require.main === module) {
  const out = process.argv[2] || '.'
  const N = 14
  for (const [name, fn] of [['tall', tallPlant], ['broad', broadPlant]]) {
    const frames = []
    for (let i = 0; i < N; i++) frames.push(fn(i / N))
    const sizes = new Set(frames.map((f) => `${f.w}x${f.h}`))
    console.log(name.padEnd(9), [...sizes].join(' '), sizes.size === 1 ? '' : '<- frames differ in size')
    P.save(P.sheet(frames.map((buf, i) => ({ buf, label: String(i), scale: 2 })), { cols: 7, gap: 10 }),
      `${out}/${name}-frames.png`)
    require('fs').writeFileSync(`${out}/${name}.gif`,
      Buffer.from(P.gif(frames, { delay: 150, scale: 2, loop: 0 })))
  }
}
