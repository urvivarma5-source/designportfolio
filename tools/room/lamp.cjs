const { P, K, box, disc } = require('./kit.cjs')
const INK = K.tan[0]
const G = K.grey, A = K.amber

// ---------------------------------------------------------------------------
// The pendant lamp, swinging very slightly on its cord.
//
// The whole fitting is a pendulum hinged at the ceiling, so every frame draws
// the cord and the shade along one tilted axis rather than rotating a finished
// sprite. Rotating a drawn sprite by two degrees is exactly the case that
// shreds pixel art: the lines break and the edges crawl. Drawing along the
// axis keeps every frame clean.
//
// The swing is small on purpose. A pendant lamp in a closed room barely moves.
// ---------------------------------------------------------------------------
const DROP = 160          // default cord length, ceiling to the middle of the shade
const SHADE = 34          // how tall the shade itself is, measured up from DROP
const SWING = 0.030       // radians either side, about 1.7 degrees
const PAD = 10            // room for the shade to travel into

const W = 27 * 2 + PAD * 2 + 4
const H = DROP + 26
const AX = Math.round(W / 2)          // the ceiling anchor, in sprite space

// One frame. `t` runs 0 to 1 over the loop. `drop` is the cord length: the
// room hangs it from a real ceiling at 160, the shelf strip has no ceiling
// and hangs it short so the cord runs off the top of the plate.
const lamp = (t, drop = DROP) => {
  const top = drop - SHADE
  const b = new P.Buf(W, drop + 26)
  const a = Math.sin(t * Math.PI * 2) * SWING
  // where a point `d` down the cord sits once the whole thing has tilted
  const at = (d) => [AX + Math.sin(a) * d, Math.cos(a) * d]

  const [bx, by] = at(drop)           // middle of the shade, and the bulb

  disc(b, bx, by, 11, 11, A, [3, 4, 5])             // bulb, under the shade

  // the shade, swept along the tilted axis so it leans with the cord
  for (let d = top; d <= drop; d++) {
    const u = (d - top) / SHADE
    const hw = Math.round(27 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - u, 2))))
    const [cx, cy] = at(d)
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const n = (x - cx) / Math.max(1, hw)
      b.pset(x, Math.round(cy), G[n < -0.35 ? 6 : n > 0.45 ? 3 : 5])
    }
  }
  const [rx, ry] = at(drop - 1)       // the rim
  box(b, Math.round(rx) - 28, Math.round(ry) - 2, Math.round(rx) + 28, Math.round(ry), G[2])
  const [gx, gy] = at(drop + 10)      // the lit gap under the rim
  box(b, Math.round(gx) - 7, Math.round(gy) - 1, Math.round(gx) + 7, Math.round(gy) + 1, A[5])

  // The cord goes on after the outline. Outlined, a three pixel cord is mostly
  // outline and reads warm brown instead of dark grey.
  const o = P.outline(P.smoothEdge(b), INK)
  const [cx2, cy2] = at(top + 1)
  o.line(AX + 1, 0, cx2 + 1, cy2 + 1, G[2], 3)
  o.line(AX + 1, 0, cx2 + 1, cy2 + 1, G[3], 1)
  return o
}

const LAMP_N = 24

module.exports = { lamp, LAMP_N, LAMP_W: W + 2, LAMP_H: H + 2, LAMP_ANCHOR: AX + 1, LAMP_SHADE: SHADE }

if (require.main === module) {
  const out = process.argv[2] || '.'
  const frames = []
  for (let i = 0; i < LAMP_N; i++) frames.push(lamp(i / LAMP_N))
  const sizes = new Set(frames.map((f) => `${f.w}x${f.h}`))
  console.log('lamp', [...sizes].join(' '), sizes.size === 1 ? '' : '<- SIZES DIFFER')
  P.save(P.sheet(frames.filter((_, i) => i % 3 === 0).map((buf, i) => ({ buf, label: String(i * 3), scale: 1 })),
    { cols: 8, gap: 8 }), `${out}/lamp-frames.png`)
  require('fs').writeFileSync(`${out}/lamp.gif`,
    Buffer.from(P.gif(frames, { delay: 110, scale: 1, loop: 0 })))
}
