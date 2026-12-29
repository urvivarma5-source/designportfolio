const { P, K, box, disc } = require('./kit.cjs')
const INK = K.tan[0]
const A = K.amber, T = K.tan, G = K.grey

// ---------------------------------------------------------------------------
// The puppy. Side on, facing right; the page flips him with scaleX to send him
// back the other way, so only one direction is drawn.
//
// Frames are built from one body plus posed legs and tail, for the same reason
// the figure's arm is: every frame has to be the same animal somewhere else,
// not an independently drawn picture.
//
// Two states. WALK is a four-beat cycle. SIT is him down on his haunches with
// the tail going. The page decides which to play and when.
// ---------------------------------------------------------------------------
const W = 58, H = 40
const GROUND = H - 3

// A leg is a two-part limb like the figure's arm: hip, knee, paw.
const leg = (b, hx, hy, thigh, shin, a1, a2, col, shade) => {
  const kx = hx + Math.cos(a1) * thigh, ky = hy + Math.sin(a1) * thigh
  const px = kx + Math.cos(a2) * shin, py = ky + Math.sin(a2) * shin
  b.line(hx, hy, kx, ky, col, 5)
  b.line(kx, ky, px, py, col, 4)
  b.line(hx, hy - 1, kx, ky - 1, shade, 2)
  box(b, Math.round(px) - 2, Math.round(py) - 1, Math.round(px) + 2, Math.round(py) + 1, T[2])
  return [px, py]
}

// The head, placed by its centre. Split out of the body because a sitting dog
// and a walking dog share a head but not a torso: the walk's barrel is a long
// horizontal oval, and reusing it for the sit made him read as lying flat.
const head = (b, hx, hy, earLift) => {
  disc(b, hx, hy, 7.5, 7, A, [3, 4, 5])
  disc(b, hx + 7, hy + 4, 5.5, 4, A, [4, 5, 5])            // snout
  box(b, hx + 10, hy + 2, hx + 13, hy + 4, T[0])           // nose
  b.pset(hx + 10, hy + 2, T[1])
  box(b, hx + 5, hy + 7, hx + 10, hy + 7, T[1])            // mouth
  disc(b, hx - 4, hy + 2 - earLift, 3.5, 7, A, [1, 2, 3])  // floppy ear
  box(b, hx + 3, hy - 2, hx + 4, hy, G[1])                 // eye
  b.pset(hx + 3, hy - 2, T[5])
}

// A tapered mass between two points, for a torso that is not axis aligned.
const blob = (b, x0, y0, x1, y1, r0, r1, tones) => {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2))
  for (let i = 0; i <= n; i++) {
    const t = i / n
    disc(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t,
      r0 + (r1 - r0) * t, r0 + (r1 - r0) * t, A, tones)
  }
}

// Up and behind him, so negative x. An angle near -0.9 curled it forwards
// into the barrel, where it was invisible.
const tail = (b, bx, by, a) => {
  const x1 = bx, y1 = by
  const mx = x1 + Math.cos(a) * 6, my = y1 + Math.sin(a) * 6
  const x2 = mx + Math.cos(a - 0.5) * 6, y2 = my + Math.sin(a - 0.5) * 6
  b.line(x1, y1, mx, my, A[3], 5)
  b.line(mx, my, x2, y2, A[3], 4)
  disc(b, x2, y2, 2.5, 2.5, A, [4, 5, 5])
}

// One frame of the walk. `t` runs 0 to 1 over the cycle.
const walk = (t) => {
  const b = new P.Buf(W, H)
  const ph = t * Math.PI * 2
  const BX = 22
  // the body rises and falls twice per cycle, which is what sells a walk
  const bob = Math.round(Math.sin(ph * 2) * 1.2)
  const BY = GROUND - 15 + bob

  // far pair first, darker, so the near pair reads in front
  for (const [hx, off] of [[BX - 8, Math.PI], [BX + 8, 0]]) {
    const s2 = Math.sin(ph + off)
    leg(b, hx, BY + 6, 8, 7, 1.571 + s2 * 0.52, 1.571 - s2 * 0.30, A[2], A[2])
  }
  tail(b, BX - 11, BY - 3, -2.35 + Math.sin(ph * 2) * 0.30)
  disc(b, BX, BY, 13, 8.5, A, [3, 4, 5])                   // barrel
  disc(b, BX + 6, BY + 4, 7, 3.5, A, [4, 5, 5])            // paler belly
  head(b, BX + 14, BY - 6, Math.max(0, Math.sin(ph * 2)) * 1.5)
  for (const [hx, off] of [[BX - 7, 0], [BX + 9, Math.PI]]) {
    const s2 = Math.sin(ph + off)
    leg(b, hx, BY + 6, 8, 7, 1.571 + s2 * 0.52, 1.571 - s2 * 0.30, A[3], A[4])
  }
  return P.outline(P.smoothEdge(b), INK)
}

// Standing still, breathing, tail going.
//
// This replaced a sitting pose. A side-on sit needs the rump on the floor and
// the chest well above it, and every attempt at that merged the haunch, the
// torso and the head into one mass at this size. A pause that reuses the walk
// body is both legible and honest; a bad sit is neither.
const stand = (t) => {
  const b = new P.Buf(W, H)
  const ph = t * Math.PI * 2
  const BX = 22
  const bob = Math.round(Math.sin(ph) * 0.7)             // breathing
  const BY = GROUND - 15 + bob

  for (const hx of [BX - 8, BX + 8]) leg(b, hx, BY + 6, 8, 7, 1.571, 1.571, A[2], A[2])
  tail(b, BX - 11, BY - 3, -2.35 + Math.sin(ph * 2) * 0.55)   // a proper wag
  disc(b, BX, BY, 13, 8.5, A, [3, 4, 5])
  disc(b, BX + 6, BY + 4, 7, 3.5, A, [4, 5, 5])
  head(b, BX + 14, BY - 6, 0)
  for (const hx of [BX - 7, BX + 9]) leg(b, hx, BY + 6, 8, 7, 1.571, 1.571, A[3], A[4])
  return P.outline(P.smoothEdge(b), INK)
}

const WALK_N = 8, STAND_N = 8

module.exports = { walk, stand, WALK_N, STAND_N }

if (require.main === module) {
  const out = process.argv[2] || '.'
  for (const [name, fn, n, ms] of [['walk', walk, WALK_N, 90], ['stand', stand, STAND_N, 150]]) {
    const frames = []
    for (let i = 0; i < n; i++) frames.push(fn(i / n))
    const sizes = new Set(frames.map((f) => `${f.w}x${f.h}`))
    let bad = 0
    frames.forEach((f) => { const e = P.edgeCheck(f); if (e.nubs.length || e.strips.length) bad++ })
    console.log(name.padEnd(5), [...sizes].join(' '), sizes.size === 1 ? '' : '<- SIZES DIFFER', `${bad} with edge faults`)
    P.save(P.sheet(frames.map((buf, i) => ({ buf, label: String(i), scale: 3 })), { cols: 4, gap: 10 }),
      `${out}/puppy-${name}.png`)
    require('fs').writeFileSync(`${out}/puppy-${name}.gif`,
      Buffer.from(P.gif(frames, { delay: ms, scale: 3, loop: 0 })))
  }
}
