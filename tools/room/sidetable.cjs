const { P, K, box, disc } = require('./kit.cjs')
const INK = K.tan[0]
const T = K.tan, G = K.grey, B = K.blue, Rd = K.red, Gn = K.green

// ---------------------------------------------------------------------------
// A side table with a mug on it, steaming.
//
// This replaced a plant in the right-hand corner. The room already had a
// plant on the left, and a second one made the two corners rhyme rather than
// furnish the room.
//
// The steam is the moving part. Each wisp is a sine column whose phase runs
// with the loop, thinning and lightening as it rises; the gaps are drawn in,
// not alpha, because a GIF and a flat sprite have no partial transparency and
// a solid steam column reads as a stripe.
// ---------------------------------------------------------------------------
const W = 104, H = 116
const TOP = 54                 // the table top
const RISE = 28                // how far the steam climbs
const FOOT = H - 2

const WISPS = [
  [34, 0.00, 2.6, 0.26], [38, 0.42, 3.4, 0.21], [42, 0.76, 2.2, 0.30],
]

// Drawn AFTER the outline, never before. Steam is isolated single pixels,
// which is precisely what P.smoothEdge exists to remove, and what P.outline
// would ring in dark ink. A first pass put it first and it vanished entirely.
const steam = (b, t) => {
  for (const [mx, phase, amp, freq] of WISPS) {
    for (let y = TOP - 12; y > TOP - 12 - RISE; y--) {
      const u = (TOP - 12 - y) / RISE                  // 0 at the mug, 1 at the top
      const keep = 1 - u * 0.86                        // thins out as it climbs
      if (((y * 7 + Math.round(mx)) % 10) / 10 > keep) continue
      const x = Math.round(mx + Math.sin(y * freq + phase * Math.PI * 2 + t * Math.PI * 2) * amp * (0.3 + u * 0.7))
      b.pset(x, y, u > 0.5 ? G[9] : G[8])
      if (u < 0.22) b.pset(x + 1, y, G[9])             // fuller just off the cup
    }
  }
}

const table = (t) => {
  const b = new P.Buf(W, H)

  for (const [lx, bx] of [[20, 10], [52, 52], [84, 94]]) {      // three legs
    b.line(lx, TOP + 6, bx, FOOT, T[2], 6)
    b.line(lx, TOP + 6, bx, FOOT, T[3], 3)
  }
  box(b, 14, TOP + 26, 90, TOP + 32, T[2])                      // a lower shelf
  box(b, 14, TOP + 26, 90, TOP + 27, T[4])

  disc(b, 52, TOP, 38, 8, T, [3, 4, 5])                         // the round top
  box(b, 15, TOP + 2, 89, TOP + 7, T[2])                        // its edge
  box(b, 15, TOP + 2, 89, TOP + 3, T[3])

  // a short stack of books, to the right
  for (const [y, w, ramp, tone] of [[TOP - 7, 25, B, 3], [TOP - 12, 22, Rd, 3], [TOP - 16, 18, Gn, 3]]) {
    box(b, 62, y, 62 + w, y + 4, ramp[tone])
    box(b, 62, y, 62 + w, y, ramp[tone + 1])
    box(b, 62, y + 4, 62 + w, y + 4, ramp[tone - 1])
    for (let x = 64; x < 62 + w; x += 4) b.pset(x, y + 2, ramp[tone - 1])
  }

  // the mug
  disc(b, 38, TOP - 10, 12, 4, G, [6, 7, 8])                    // the liquid, seen into
  disc(b, 38, TOP - 10, 9, 3, T, [1, 2, 3])
  box(b, 26, TOP - 10, 50, TOP - 1, G[8])
  box(b, 26, TOP - 10, 29, TOP - 1, G[9])
  box(b, 47, TOP - 10, 50, TOP - 1, G[7])
  for (let y = TOP - 1; y <= TOP + 1; y++) {                    // rounded base
    const i = y - (TOP - 1)
    box(b, 26 + i + 1, y, 50 - i - 1, y, G[8])
  }
  // the handle, an arc. Drawn as a ring of dots because there is no way to
  // punch a hole back out of a filled disc.
  for (let a = -1.25; a <= 1.25; a += 0.07)
    disc(b, 49 + Math.cos(a) * 6, TOP - 6 + Math.sin(a) * 5, 1.6, 1.6, G, [7, 8, 8])

  const o = P.outline(P.smoothEdge(b), INK)
  steam(o, t)
  return o
}

// ---------------------------------------------------------------------------
// The mug on its own, for the shelf strip.
//
// The strip has no floor furniture: the bench is the only ground, so a whole
// side table cannot stand beside it. The mug was the part that moved, so it
// is lifted out and stands on the bench instead. Same drawing, local coords.
// ---------------------------------------------------------------------------
const MUG_W = 36, MUG_H = 50
const MUG_LIP = MUG_H - 14          // the rim, measured up from the foot
const MUG_CX = 15

const mug = (t) => {
  const b = new P.Buf(MUG_W, MUG_H)
  const L = MUG_LIP

  disc(b, MUG_CX, L, 11, 4, G, [6, 7, 8])                 // the liquid, seen into
  disc(b, MUG_CX, L, 8, 3, T, [1, 2, 3])
  box(b, MUG_CX - 11, L, MUG_CX + 11, L + 10, G[8])
  box(b, MUG_CX - 11, L, MUG_CX - 8, L + 10, G[9])
  box(b, MUG_CX + 8, L, MUG_CX + 11, L + 10, G[7])
  for (let y = L + 10; y <= L + 12; y++) {                // rounded base
    const i = y - (L + 10)
    box(b, MUG_CX - 10 + i, y, MUG_CX + 10 - i, y, G[8])
  }
  for (let a = -1.25; a <= 1.25; a += 0.07)               // the handle, a ring of dots
    disc(b, MUG_CX + 10 + Math.cos(a) * 6, L + 4 + Math.sin(a) * 5, 1.6, 1.6, G, [7, 8, 8])

  // After the outline, as always: isolated pixels are what smoothEdge removes.
  const o = P.outline(P.smoothEdge(b), INK)
  for (const [mx, phase, amp, freq] of WISPS) {
    const cx = MUG_CX + (mx - 38) + 1                     // same wisps, re-based
    for (let y = L - 1; y > L - 1 - RISE; y--) {
      const u = (L - 1 - y) / RISE
      if (((y * 7 + Math.round(cx)) % 10) / 10 > 1 - u * 0.86) continue
      const x = Math.round(cx + Math.sin(y * freq + phase * Math.PI * 2 + t * Math.PI * 2) * amp * (0.3 + u * 0.7))
      o.pset(x + 1, y + 1, u > 0.5 ? G[9] : G[8])
      if (u < 0.22) o.pset(x + 2, y + 1, G[9])
    }
  }
  return o
}

const TABLE_N = 16

module.exports = { table, TABLE_N, mug, MUG_N: TABLE_N }

if (require.main === module) {
  const out = process.argv[2] || '.'
  const frames = []
  for (let i = 0; i < TABLE_N; i++) frames.push(table(i / TABLE_N))
  const sizes = new Set(frames.map((f) => `${f.w}x${f.h}`))
  console.log('table', [...sizes].join(' '), sizes.size === 1 ? '' : '<- SIZES DIFFER')
  P.save(P.sheet(frames.filter((_, i) => i % 2 === 0).map((buf, i) => ({ buf, label: String(i * 2), scale: 2 })),
    { cols: 8, gap: 8 }), `${out}/table-frames.png`)
  require('fs').writeFileSync(`${out}/table.gif`,
    Buffer.from(P.gif(frames, { delay: 130, scale: 2, loop: 0 })))
}
