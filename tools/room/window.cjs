const { P, K, box, disc } = require('./kit.cjs')
const B = K.blue, G = K.grey

// ---------------------------------------------------------------------------
// The view through the window, as two pieces.
//
//   sky.png       twice the pane's width, tiling horizontally. The page slides
//                 it left and wraps, so the clouds drift past forever.
//   mullions.png  the glazing bars, transparent elsewhere, laid over the top
//                 so the clouds pass behind them.
//
// Drifting the clouds as a sprite strip instead would mean one frame per step:
// a smooth drift wants a hundred-odd frames of a 151 by 183 pane, which is a
// several-megabyte sheet for a loop CSS can do on its own.
//
// Both halves of the strip carry the same clouds, so after sliding exactly one
// pane width the image is identical to where it started and the wrap is
// invisible. Every cloud has to be drawn twice for that to hold.
// ---------------------------------------------------------------------------

// the pane's interior in plate coordinates, mirrored from room.cjs
const PANE = { x0: 79, y0: 55, x1: 229, y1: 237 }
const PW = PANE.x1 - PANE.x0 + 1
const PH = PANE.y1 - PANE.y0 + 1

// The strip repeats every PERIOD pixels, and the page slides it by exactly
// that. PERIOD must be EVEN and need not equal the pane width: the sky and
// the clouds are dithered on `(x + y) % 2`, so an odd period puts every
// repeat on the opposite checker phase and the wrap flickers. The pane is 151
// wide, which is odd, so the period is 152 and the extra column never shows.
const PERIOD = PW + (PW % 2)

const skyAt = (y) => {
  const t = y / (PH - 1)
  return B[t < 0.3 ? 3 : t < 0.62 ? 4 : 5]
}

const cloud = (b, cx, cy, s) => {
  for (const [dx, dy, r] of [
    [-s, 2, s * 0.62], [0, 0, s * 0.86], [s * 0.95, 3, s * 0.58], [s * 0.3, -s * 0.42, s * 0.5],
  ]) disc(b, cx + dx, cy + dy, r, r * 0.82, G, [8, 9, 9])
  for (let x = Math.round(cx - s * 1.8); x < cx + s * 1.8; x++)      // dithered underside
    for (let y = Math.round(cy + s * 0.4); y < cy + s * 0.9; y++)
      if (b.get(x, y) === G[9] && ((x + y) % 2 === 0)) b.pset(x, y, G[8])
}

const birds = (b, bx, by) => {
  for (let i = 0; i < 3; i++) {
    const x = bx + i * 11, y = by + (i % 2) * 7
    for (const [dx, dy] of [[0, 0], [1, -1], [2, 0], [3, -1], [4, 0]]) b.pset(x + dx, y + dy, B[1])
  }
}

// cx relative to the pane, cy, size
const CLOUDS = [[43, 31, 19], [113, 73, 13], [23, 115, 15], [137, 146, 11], [82, 160, 9]]
const BIRDS = [[79, 15], [20, 64]]

const sky = () => {
  const W = PERIOD * 2
  const b = new P.Buf(W, PH)
  for (let y = 0; y < PH; y++) {
    const c = skyAt(y)
    for (let x = 0; x < W; x++) b.pset(x, y, c)
  }
  for (let y = 0; y < PH; y++) {                       // soften the three bands
    const t = y / (PH - 1)
    for (const [edge, lo, hi] of [[0.3, 3, 4], [0.62, 4, 5]]) {
      const d = Math.abs(t - edge)
      if (d >= 0.10) continue
      for (let x = 0; x < W; x++)
        if (((x + y) % 2 === 0) !== (d < 0.05)) b.pset(x, y, B[t < edge ? hi : lo])
    }
  }
  // Four copies of each, one period apart. Two is not enough: a cloud near
  // either end spills past the buffer on one side and is clipped, so that
  // column stops matching its partner.
  for (const o of [-PERIOD, 0, PERIOD, PERIOD * 2]) {
    for (const [cx, cy, s] of CLOUDS) cloud(b, cx + o, cy, s)
    for (const [bx, by] of BIRDS) birds(b, bx + o, by)
  }
  return b
}

// Transparent but for the bars, so the sky shows through around them.
const mullions = () => {
  const b = new P.Buf(PW, PH)
  const vx = 150 - PANE.x0, hy = 140 - PANE.y0
  box(b, vx, 0, vx + 6, PH - 1, G[8]); box(b, vx + 1, 0, vx + 2, PH - 1, G[9])
  box(b, 0, hy, PW - 1, hy + 6, G[8]); box(b, 0, hy + 1, PW - 1, hy + 2, G[9])
  return b
}

module.exports = { sky, mullions, PANE, PW, PH, PERIOD }

if (require.main === module) {
  const out = process.argv[2] || '.'
  const s = sky(), m = mullions()
  console.log('sky', `${s.w}x${s.h}`, '(pane', `${PW}x${PH}`, 'period', PERIOD + ')', 'mullions', `${m.w}x${m.h}`)
  // the seam check: the last column of the first half beside the last of the
  // second. They must be identical or the wrap will visibly jump.
  let diff = 0
  for (let y = 0; y < PH; y++) for (let x = 0; x < PERIOD; x++)
    if (s.get(x, y) !== s.get(x + PERIOD, y)) diff++
  console.log(diff === 0 ? `tiles cleanly at ${PERIOD}px` : `SEAM BROKEN on ${diff} pixels`)
  P.save(P.sheet([{ buf: s, label: 'sky strip', scale: 1 }, { buf: m, label: 'mullions', scale: 1 }],
    { cols: 1, gap: 10 }), `${out}/window.png`)
}
