const { P, K, box, disc } = require('./kit.cjs')
const INK = K.tan[0]
const WB = 180, HB = 200

// ---------------------------------------------------------------------------
// The waving arm.
//
// It used to be two hand-drawn pictures that the page swapped between, which
// is why it snapped: there was nothing in between because nothing connected
// them. It is now two bones posed by angle, so every frame is the same arm in
// a different position and the motion is continuous.
//
// Angles are radians. 0 points right and positive turns down the screen, so a
// raised arm is negative. Lengths are short because a seated figure only has
// about 38px between the shoulder and the lap.
// ---------------------------------------------------------------------------
const UL = 20, FL = 17                        // upper arm, forearm
const REST = { up: 1.35, fore: 2.10 }         // bent onto the lap, mirroring her left
const HIGH = { up: -0.65, fore: -1.45 }       // raised beside the head
const SWING = 0.62                            // forearm sweep either side

const RAISE = 4, CYCLE = 8
const POSES = [REST]
for (let i = 1; i <= RAISE; i++) {
  // ease.out: the arm shoots up and settles, the way a greeting actually goes
  // sine spreads the four raise frames evenly; io bunches two of them at the top
  const t = P.ease.sine(i / RAISE)
  POSES.push({
    up: REST.up + (HIGH.up - REST.up) * t,
    fore: REST.fore + (HIGH.fore - REST.fore) * t,
  })
}
for (let i = 0; i < CYCLE; i++) {
  // A sine puts the hand at full speed through the middle of the sweep and at
  // a standstill at each end, which is the shape of a real wave. Hand-picked
  // frames at even spacing are what make an animation look mechanical.
  const s = Math.sin((i / CYCLE) * Math.PI * 2)
  POSES.push({ up: HIGH.up - s * 0.07, fore: HIGH.fore + s * SWING })
}
const IDLE = 0, WAVE0 = 1 + RAISE

// the armchair, turned slightly so it faces screen left
const chair = () => {
  const b = new P.Buf(WB, HB), G = K.grey, T = K.tan
  const SCX = 77
  for (const [ax0, ax1] of [[10, 44], [110, 144]]) {      // arms
    const cx = (ax0 + ax1) / 2, r = (ax1 - ax0) / 2
    for (let y = 66; y <= 136; y++) for (let x = ax0; x <= ax1; x++) {
      const t = (y - 66) / 70
      const hw = t < 0.26 ? r * Math.sqrt(Math.max(0, 1 - Math.pow(1 - t / 0.26, 2))) : r
      if (Math.abs(x - cx) > hw) continue
      const n = (x - cx) / Math.max(1, hw)
      b.pset(x, y, G[n < -0.34 ? 7 : n > 0.44 ? 5 : 6])
    }
  }
  const sy0 = 4, sy1 = 124                                // shell
  for (let y = sy0; y <= sy1; y++) {
    const t = (y - sy0) / (sy1 - sy0)
    const hw = 47 * (t < 0.20 ? 0.72 + 0.28 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - t / 0.20, 2))) : 1)
    const cx = SCX
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const n = (x - cx) / hw
      b.pset(x, y, G[n < -0.52 ? 7 : n > 0.56 ? 5 : 6])
    }
  }
  box(b, 37, 13, 117, 17, G[8])                           // piping
  for (let y = 120; y <= 152; y++) {                      // seat
    const t = (y - 120) / 32, hw = 58 - Math.round(Math.pow(t, 2.4) * 6)
    for (let x = SCX - hw; x <= SCX + hw; x++) b.pset(x, y, G[6])
  }
  box(b, 19, 120, 135, 124, G[8]); box(b, 23, 148, 131, 152, G[4])
  for (const [tx, bx] of [[28, 12], [126, 142], [52, 44], [102, 110]]) {
    b.line(tx, 148, bx, 186, T[2], 6); b.line(tx, 148, bx, 186, T[3], 3)
  }
  return P.outline(P.smoothEdge(b), INK)
}

// A tapered capsule between two points: half-width runs from w0 to w1.
const limb = (b, x0, y0, x1, y1, w0, w1, c) => {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2))
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t
    const r = (w0 + (w1 - w0) * t) / 2, R = Math.ceil(r)
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++)
      if (dx * dx + dy * dy <= r * r) b.pset(Math.round(x + dx), Math.round(y + dy), c)
  }
}

// An open hand seen palm-on, fingers up, eight pixels across.
//
// The fingers are creases inside one solid mass, not gaps in the silhouette.
// At this size a gap is one pixel wide and P.smoothEdge fills it back in, so
// a hand drawn with real gaps comes out as a mitten. Shading survives where
// silhouette detail does not.
//
// Rows are [left, right] extents from the centre.
const HAND = [
  [-8, -2, 1], [-7, -3, 2], [-6, -4, 3], [-5, -4, 3], [-4, -4, 3],
  [-3, -4, 3], [-2, -4, 3], [-1, -4, 5], [0, -4, 5], [1, -4, 5],
  [2, -3, 3], [3, -2, 2],
]
// Resting on the lap the hand is a loose curl, which is also what her left
// hand is. The open palm below is only right when the arm is up.
const restHand = (b, cx, cy, T) => disc(b, cx, cy, 6, 6, T, [3, 4, 5])

const hand = (b, cx, cy, T) => {
  for (const [dy, x0, x1] of HAND)
    for (let x = x0; x <= x1; x++) b.pset(cx + x, cy + dy, T[4])
  for (const [dy, x0, x1] of HAND) {                   // light from the window
    b.pset(cx + x0, cy + dy, T[5])
    b.pset(cx + x1, cy + dy, T[3])
  }
  for (let y = -8; y <= -3; y++)                       // three fingers
    for (const x of [-2, 1]) b.pset(cx + x, cy + y, T[3])
  for (let y = -1; y <= 1; y++) b.pset(cx + 3, cy + y, T[3])   // thumb crease
}

// the girl. `pose` is one entry from POSES: the angles of her right arm.
const girl = (pose = REST) => {
  const turn = 1
  const b = new P.Buf(WB, HB), T = K.tan, Rd = K.red, G = K.grey
  const HL = T[2], HAIR = T[1], HAIRD = T[0]
  const hcol = (n) => n < -0.46 ? HL : n < 0.42 ? HAIR : HAIRD
  const bx = 77 + (1 - turn) * 7                          // body drifts with the turn
  const hx = 77 + (1 - turn) * 3
  const fcx = 77 - (1 - turn) * 4                      // the face sits left of the skull
  const fw = 13 - (1 - turn) * 2                       // and foreshortens                          // head drifts further
  const fx = 0                              // features slide across the face
  const half = 22 - (1 - turn) * 3                        // shoulders foreshorten
  const back = (1 - turn)                                 // more hair shows on the far side

  // 1. the hair behind the head and shoulders, drawn first so nothing wears it
  for (let y = 15; y <= 68; y++) for (let x = hx - 19; x <= hx + 19; x++) {
    const n = (x - hx) / 19
    if (y < 15 + 13 * (1 - Math.sqrt(Math.max(0, 1 - n * n)))) continue
    if (y > 66 - Math.pow(Math.abs(n), 3) * 9 + (n > 0 ? back * 4 : 0)) continue
    b.pset(x, y, hcol(n))
  }
  // 3. torso
  box(b, bx - half, 54, bx + half, 98, Rd[3])
  for (let y = 54; y <= 98; y++) for (let x = bx - half; x <= bx + half; x++) {
    if (b.get(x, y) !== Rd[3]) continue
    const n = (x - bx + half) / (half * 2)
    b.pset(x, y, Rd[n < 0.22 ? 4 : n > 0.78 ? 2 : 3])
  }
  box(b, bx - half, 93, bx + half, 98, Rd[2])
  box(b, bx - half + 7, 60, bx - half + 8, 92, Rd[1])
  box(b, bx + half - 8, 60, bx + half - 7, 92, Rd[1])
  b.line(bx - 19, 58, bx - 24, 80, Rd[3], 9)
  b.line(bx - 24, 80, bx - 15, 92, Rd[3], 8)
  disc(b, bx - 13, 94, 6, 6, T, [3, 4, 5])
  // 4. lap, shins, shoes
  for (let y = 96; y <= 118; y++) {
    const t = (y - 96) / 22, hw = 27 - Math.round(Math.pow(t, 2.2) * 5)
    for (let x = 77 - hw; x <= 77 + hw; x++) {
      const n = (x - 77) / hw
      b.pset(x, y, T[n < -0.30 ? 1 : n > 0.46 ? 0 : 1])
    }
  }
  box(b, 73, 98, 81, 118, T[0])
  for (const lx of [63, 91]) {
    for (let y = 116; y <= 152; y++) for (let x = lx - 9; x <= lx + 9; x++) {
      const n = (x - lx + 9) / 18
      b.pset(x, y, T[n < 0.26 ? 1 : 0])
    }
    box(b, lx - 10, 150, lx + 11, 162, G[2])
    box(b, lx - 10, 150, lx + 11, 152, G[4])
    box(b, lx - 10, 160, lx + 11, 162, G[1])
  }
  // 4b. her right arm, IN FRONT of the body.
  //     Drawn before the torso it disappeared behind her back and only the
  //     hand showed at the lap. An arm at the side is in front of the ribs.
  //    A limb is a tapered capsule, not a fixed-width line: an untapered arm
  //    reads as a sausage, which is most of what made the first wave look
  //    cheap. The hand is a drawn hand with fingers and a thumb, not a disc.
  {
    const sx = bx + 19, sy = 58
    const ex = sx + Math.cos(pose.up) * UL
    const ey = sy + Math.sin(pose.up) * UL
    const wx = ex + Math.cos(pose.fore) * FL
    const wy = ey + Math.sin(pose.fore) * FL
    limb(b, sx, sy, ex, ey, 10, 8, Rd[2])          // shoulder to elbow
    limb(b, sx - 1, sy - 1, ex - 1, ey - 1, 8, 6.4, Rd[3])
    limb(b, sx - 1, sy - 2, ex - 1, ey - 2, 4.4, 3.4, Rd[4])
    limb(b, ex, ey, wx, wy, 8, 6, Rd[2])           // elbow to wrist
    limb(b, ex - 1, ey - 1, wx - 1, wy - 1, 6.4, 4.6, Rd[3])
    limb(b, ex - 1, ey - 2, wx - 1, wy - 2, 3.4, 2.4, Rd[4])
    // the hand sits just past the wrist, along the forearm
    const hx = Math.round(wx + Math.cos(pose.fore) * 5)
    const hy = Math.round(wy + Math.sin(pose.fore) * 5)
    if (pose.fore <= 0.5)                          // cuff, on the raised arm
      box(b, Math.round(wx) - 4, Math.round(wy) - 1, Math.round(wx) + 3,
          Math.round(wy) + 2, Rd[1])
    // fingers are drawn pointing up, so that hand is only correct once the
    // forearm has swung above horizontal
    if (pose.fore > 0.5) restHand(b, hx, hy, T)
    else hand(b, hx, hy, T)
  }
  // 5. neck and face, over the hair
  box(b, fcx - 5, 44, fcx + 5, 56, T[3])                 // a slim neck
  const prof = (t) => t < 0.34 ? 0.80 + t * 0.59 : 1 - Math.pow((t - 0.34) / 0.66, 1.9) * 0.60
  const FY0 = 17, FY1 = 50
  for (let y = FY0; y <= FY1; y++) {                     // an egg-shaped face with a chin
    const hw = fw * prof((y - FY0) / (FY1 - FY0))
    for (let x = Math.round(fcx - hw); x <= Math.round(fcx + hw); x++)
      b.pset(x, y, (x - fcx) / hw > 0.56 ? T[3] : T[4])
  }
  // 6. the hairline and the centre parting
  for (let y = 12; y <= 32; y++) for (let x = hx - 18; x <= hx + 18; x++) {
    const n = (x - hx) / 18
    if (y > 20 + Math.pow(Math.abs(n), 1.4) * 10) continue // hairline, dropping at the temples
    const dx = (x - hx) / 19, dy = (y - 32) / 20
    if (dx * dx + dy * dy > 1.05) continue
    b.pset(x, y, hcol(n))
  }
  for (let y = 12; y <= 21; y++) {                         // the centre parting
    b.pset(hx, y, T[0]); b.pset(hx - 1, y, T[1])
  }
  // 7. strands falling in front of the shoulders
  for (const [s0, s1] of [[-19, -13], [13, 19]])
    for (let y = 24; y <= 64 + (s0 > 0 ? back * 5 : 0); y++) for (let x = hx + s0; x <= hx + s1; x++) {
      const n = (x - hx) / 19
      if (Math.abs(n) > 0.99) continue
      b.pset(x, y, hcol(n))
    }
  // 8. features.
  //    The first pass had none of the brows, eyes four pixels tall and almost
  //    black, and a five pixel mouth. It read as sad: a face with no brows
  //    reads blank, and an eye with no light in it reads as a hole.
  const ey = 32, es = Math.round(fw * 0.46)
  for (const sgn of [-1, 1]) {
    const cx = fcx + sgn * es
    box(b, cx - 1, ey - 5, cx + 1, ey - 5, HAIR)        // brow, arched up
    b.pset(cx, ey - 6, HAIR)
    box(b, cx - 1, ey, cx + 1, ey + 3, G[1])            // eye
    b.pset(cx - 1, ey, T[5])                            // catchlight
    b.pset(cx + 1, ey + 3, G[5])                        // light off the lower lid
    b.pset(cx, ey - 1, T[3])                            // lid crease
  }
  // a wider smile, corners lifted clear of the middle
  for (const [dx, dy] of [[-3, 41], [-2, 42], [-1, 43], [0, 43], [1, 43], [2, 42], [3, 41]])
    b.pset(fcx + dx, dy, T[1])
  for (const dx of [-1, 0, 1]) b.pset(fcx + dx, 44, T[4])   // lower lip catching light
  for (const d of [-es - 4, -es - 3, es + 3, es + 4])       // cheeks, below the eyes
    for (const dy of [ey + 6, ey + 7]) b.pset(fcx + d, dy, Rd[4])
  return P.outline(P.smoothEdge(b), INK)
}

const seated = (pose = REST, dy = 10) => {
  const c = chair(), g = girl(pose)
  const o = new P.Buf(c.w, c.h + dy)
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const v = c.get(x, y); if (v) o.pset(x, y, v) }
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const v = g.get(x, y); if (v) o.pset(x, y + dy, v) }
  return P.trim(o, 1)
}

module.exports = { chair, girl, seated, POSES, IDLE, WAVE0, RAISE, CYCLE }
if (require.main === module) {
  // A numbered sheet to check the frames one by one, and a GIF to check the
  // motion. Read only shows a GIF's first frame, so both are needed.
  const out = process.argv[2] || '.'
  const frames = POSES.map((p) => seated(p))
  const items = frames.map((buf, i) => ({
    buf,
    label: i === IDLE ? '0 idle' : i < WAVE0 ? `${i} raise` : `${i} wave ${i - WAVE0}`,
    scale: 2,
  }))
  let bad = 0
  frames.forEach((f, i) => {
    const e = P.edgeCheck(f)
    if (e.nubs.length || e.strips.length || e.holes.length) {
      bad++
      console.log(`frame ${i}: nubs ${e.nubs.length} strips ${e.strips.length} holes ${e.holes.length}`)
    }
  })
  console.log(`${frames.length} frames, ${frames[0].w}x${frames[0].h}, ${bad} with edge faults`)
  P.save(P.sheet(items, { cols: 4, gap: 14 }), `${out}/figure-frames.png`)
  // the wave cycle only, looping, at the speed the page will play it.
  // P.gif returns raw bytes, not a buffer, so it is written directly.
  require('fs').writeFileSync(
    `${out}/figure-wave.gif`,
    Buffer.from(P.gif(frames.slice(WAVE0), { delay: 70, scale: 2, loop: 0 }))
  )
}
