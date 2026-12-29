// The case-study icon set, v2: v1's ideas at the landing marks' level of
// detail. Urvi, on v1: "just a bit more detailed", with "more use of dotted
// lines", so it "belongs to the same language" as the marks.
//
// WHERE THE DETAIL COMES FROM. The same four moves the marks took from the
// Japanese crests (DESIGN.md 13.4), and none of them touches the silhouette:
//   seams      a thin cut through a solid
//   centres    a punched disc, or a ring inside a ring
//   the gaps   small discs set between the big shapes
//   repeats    the same shape again, smaller
// plus the dashed layer (13.5), on the marks' own rhythm.
//
//   artboard 240 · live area 12..228 · lines 14-28 · heavy 30-44 · dash 10-18
//   separate shapes sit about 10 apart, never under 6.5 · currentColor only
//
// A dash still MEANS something: what is unseen, not done yet, or in motion.
//
//   node tools/icons/kit-v2.mjs <outdir>

import fs from 'node:fs'
import path from 'node:path'

const C = 120
const W = 16
const D = 10
const rad = (d) => (d * Math.PI) / 180
const n = (v) => Math.round(v * 100) / 100
const pol = (cx, cy, r, d) => [cx + Math.cos(rad(d)) * r, cy + Math.sin(rad(d)) * r]

/* ------------------------------------------------------------- primitives */

// Real circles rather than paths, so Figma gets ellipses with a live stroke.
// `r` is the OUTER radius of a ring; SVG strokes are centred, hence r - w / 2.
const disc = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="currentColor"/>`
const ring = (x, y, r, w = W) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r - w / 2)}" fill="none" stroke="currentColor" stroke-width="${w}"/>`
const bar = (d, w = W, extra = '') =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`
const line = (x0, y0, x1, y1, w = W) => bar(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`, w)
// A filled outline whose own stroke rounds its corners.
const solid = (d, w = 12) =>
  `<path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round"/>`
const arcD = (x, y, r, a0, a1) => {
  const [x0, y0] = pol(x, y, r, a0), [x1, y1] = pol(x, y, r, a1)
  return `M${n(x0)} ${n(y0)}A${n(r)} ${n(r)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${n(x1)} ${n(y1)}`
}
const arc = (x, y, r, a0, a1, w = W) => bar(arcD(x, y, r, a0, a1), w)
const circD = (x, y, r) => `M${n(x + r)} ${n(y)}A${n(r)} ${n(r)} 0 1 1 ${n(x - r)} ${n(y)}A${n(r)} ${n(r)} 0 1 1 ${n(x + r)} ${n(y)}Z`
const poly = (pts) => 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')
// A point turned about the centre, so no icon has to carry a transform.
const turn = (x, y, deg, cx = C, cy = C) => {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg))
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]
}
const around = (count, fn, start = -90) => [...Array(count)].map((_, i) => fn(start + (i * 360) / count, i)).join('')
const row = (xs, y, r) => xs.map((x) => disc(x, y, r)).join('')
const flip = (fn) => fn((x) => x) + fn((x) => 240 - x)

/* ------------------------------------------------------------ path length */

// Points along a path of absolute M L H V C Q A Z, close enough to measure.
const trace = (d) => {
  const out = []
  let x = 0, y = 0, sx = 0, sy = 0
  const to = (a, b) => { out.push([a, b]); x = a; y = b }
  const curve = (f, steps = 160) => { for (let i = 1; i <= steps; i++) out.push(f(i / steps)); [x, y] = out[out.length - 1] }
  for (const [, c, rest] of d.matchAll(/([MLHVCQAZ])([^MLHVCQAZ]*)/g)) {
    const v = (rest.match(/-?[\d.]+/g) ?? []).map(Number)
    if (c === 'M') { to(v[0], v[1]); [sx, sy] = v; for (let i = 2; i < v.length; i += 2) to(v[i], v[i + 1]) }
    else if (c === 'L') for (let i = 0; i < v.length; i += 2) to(v[i], v[i + 1])
    else if (c === 'H') to(v[0], y)
    else if (c === 'V') to(x, v[0])
    else if (c === 'Z') to(sx, sy)
    else if (c === 'Q') for (let i = 0; i < v.length; i += 4) {
      const [a, b] = [x, y], [p, q, s, t] = v.slice(i)
      curve((k) => [(1 - k) ** 2 * a + 2 * k * (1 - k) * p + k * k * s, (1 - k) ** 2 * b + 2 * k * (1 - k) * q + k * k * t])
    } else if (c === 'C') for (let i = 0; i < v.length; i += 6) {
      const [a, b] = [x, y], [p, q, s, t, e, f] = v.slice(i), m = (k, ...z) =>
        (1 - k) ** 3 * z[0] + 3 * k * (1 - k) ** 2 * z[1] + 3 * k * k * (1 - k) * z[2] + k ** 3 * z[3]
      curve((k) => [m(k, a, p, s, e), m(k, b, q, t, f)])
    } else if (c === 'A') for (let i = 0; i < v.length; i += 7) {
      const [a, b] = [x, y], [r0, , , large, sweep, e, f] = v.slice(i)
      const dx = (e - a) / 2, dy = (f - b) / 2, h = Math.hypot(dx, dy), r = Math.max(r0, h)
      const k = (Math.sqrt(r * r - h * h) / h) * (large !== sweep ? 1 : -1)
      const cx = (a + e) / 2 - k * dy, cy = (b + f) / 2 + k * dx
      const t0 = Math.atan2(b - cy, a - cx)
      let dt = Math.atan2(f - cy, e - cx) - t0
      if (sweep && dt < 0) dt += 2 * Math.PI
      if (!sweep && dt > 0) dt -= 2 * Math.PI
      curve((q) => [cx + Math.cos(t0 + dt * q) * r, cy + Math.sin(t0 + dt * q) * r])
    }
  }
  return out
}
const step = (p, i) => Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
const len = (d) => { const p = trace(d); let t = 0; for (let i = 1; i < p.length; i++) t += step(p, i); return t }

/* ---------------------------------------------------------- the dashed layer */

// One rhythm for the whole set, and it is the marks': a dash twice as long as
// it is thick, a gap as wide as the line. The count is fitted to the path, so
// an open line never ends on half a dash and a closed one has no seam.
const dashes = (d, w = D, count) => {
  const L = len(d), closed = d.trim().endsWith('Z')
  const on = w * 1.15, off = w * 2.05
  const k = count ?? Math.max(2, Math.round(closed ? L / (on + off) : (L + off) / (on + off)))
  const gap = closed ? L / k - on : (L - on * k) / (k - 1)
  // Round ends eat a line's width out of every gap. Under 5 it is not a gap.
  if (gap < w + 5) throw new Error(`dashes too tight: ${n(gap - w)} of air on ${d}`)
  return bar(d, w, ` stroke-dasharray="${n(on)} ${n(gap)}"`)
}
const dash = (x0, y0, x1, y1, w, count) => dashes(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`, w, count)
const dashArc = (x, y, r, a0, a1, w, count) => dashes(arcD(x, y, r, a0, a1), w, count)
const dashCirc = (x, y, r, w, count) => dashes(circD(x, y, r), w, count)

/* ---------------------------------------------------------------- knockouts */

// A knockout, transparent rather than painted, so it holds on any ground.
//
// Figma gets the same hole PAINTED in the board's grey instead, on top of what
// it cuts, because a painted stroke stays a stroke you can drag. from-figma.mjs
// turns it back into a mask on the way home. Painted, a hole covers everything
// drawn BEFORE it, so a cut goes first in an icon and the rest is added after.
export const PAPER = '#F5F5F5'
let id = 0
let painted = false
const cut = (body, hole) => {
  if (painted) return body + hole.replaceAll('currentColor', PAPER)
  // Literal black, not currentColor: a file gets its colour baked in by replacing
  // currentColor, and a green hole in a mask is only two thirds of a hole.
  const k = `k${++id}`
  return (
    `<mask id="${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">` +
    `<path fill="#fff" d="M0 0H240V240H0Z"/>${hole.replaceAll('currentColor', '#000')}</mask><g mask="url(#${k})">${body}</g>`
  )
}

/* ------------------------------------------------------------------ figures */

// Shoulders as a solid dome from `top` to `foot`, `w` either side of x.
const dome = (x, w, top, foot, k = 20) => {
  const i = w - k / 2
  return solid(`M${x - i} ${foot - k / 2}V${top + w}A${i} ${i} 0 0 1 ${x + i} ${top + w}V${foot - k / 2}Z`, k)
}

/* ---------------------------------------------------------------- the icons */

export const ICONS = {
  // One person, and the part that is theirs inside the outline.
  role: () =>
    ring(C, 56, 43, 25) + arc(C, 208, 85, 180, 360, 28) + dashArc(C, 208, 53, 180, 360) + disc(C, 200, 25),
  // The same person, with the team at their shoulders.
  team: () =>
    ring(C, 48, 36, 21) + flip((x) => disc(x(35), 97, 23)) +
    arc(C, 210, 82, 180, 360, 28) + dashArc(C, 210, 50, 180, 360) + disc(C, 202, 24),
  // Three in the room, and a row for the rest.
  users: () =>
    ring(C, 46, 34, 18) + dome(C, 38, 92, 174) +
    flip((x) => disc(x(42), 88, 22) + dome(x(42), 28, 122, 174)) +
    row([32, 76, 120, 164, 208], 210, 12),
  // Everyone at once, and still arriving.
  crowd: () =>
    row([40, 80, 120, 160, 200], 23, 10) + row([54, 98, 142, 186], 62, 15) +
    [44, 120, 196].map((x) => disc(x, 112, 22) + dome(x, 30, 146, 224)).join(''),
  // Time used is solid, time left is dashed.
  duration: () =>
    ring(C, 134, 94, 19) + bar('M92 22H148M120 22V44', 20) + flip((x) => disc(x(37), 54, 12)) +
    solid('M120 134V88A46 46 0 0 1 166 134Z', 14) + dashArc(C, 134, 53, 26, 244, 11),
  waiting: () =>
    bar('M58 27H182M58 213H182', 30) +
    flip((x) => bar(`M${x(68)} 64C${x(68)} 98 ${x(96)} 102 ${x(96)} 120C${x(96)} 138 ${x(68)} 142 ${x(68)} 176`, 18)) +
    solid('M98 80H142L120 101Z', 10) + disc(C, 126, 8) + disc(C, 149, 8) + solid('M96 183A24 13 0 0 1 144 183Z', 10),
  // Several ways round one question.
  methods: () =>
    cut(
      disc(C, C, 82) + around(10, (a) => line(...pol(C, C, 74, a), ...pol(C, C, 91, a), 32)),
      ring(C, C, 36, 11) + around(5, (a) => disc(...pol(C, C, 59, a), 11)),
    ),
  // Two tools crossed, the way a crest crosses feathers.
  tools: () => {
    const t = (k, off = 0) => turn(C + k, C + off, -45)
    const slab = (a, b, w) => solid(poly([t(a, -w / 2 + 6), t(b, -w / 2 + 6), t(b, w / 2 - 6), t(a, w / 2 - 6)]) + 'Z', 12)
    return cut(
      arc(52, 52, 29, -88, 178, 23) + line(74, 74, 166, 166, 25) + ring(186, 186, 35, 20),
      line(...t(-30), ...t(30), 54),
    ) + slab(-46, 58, 34) + slab(80, 104, 34) + solid(poly([t(-66, -11), t(-66, 11), t(-98, 0)]) + 'Z', 10) +
      [[120, 30], [210, 120], [120, 210], [30, 120]].map(([x, y]) => disc(x, y, 12)).join('')
  },
  // Lashes, five of them, for how much is being looked at.
  eye: () =>
    bar('M23 142Q70 80 120 80T217 142Q170 204 120 204T23 142Z', 21) + ring(C, 142, 41, 19) + disc(C, 142, 11) +
    line(120, 48, 120, 27, 15) + flip((x) => line(x(74), 58, x(65), 39, 15) + line(x(37), 87, x(23), 71, 15)),
  // The lens is over the Sensor Station's own mark.
  search: () =>
    ring(100, 100, 88, 21) + ring(100, 100, 22, 14) + around(5, (a) => disc(...pol(100, 100, 46, a), 11)) +
    line(160, 160, 180, 180, 22) + line(184, 184, 205, 205, 42),
  // Many in, one out, and a sieve between.
  filter: () =>
    row([36, 78, 120, 162, 204], 25, 13) + flip((x) => line(x(25), 64, x(84), 148, 22)) +
    row([80, 120, 160], 78, 14) + dash(86, 109, 154, 109) + disc(C, 138, 14) + ring(C, 194, 33, 20),
  // Three levels, with the line between them.
  hierarchy: () =>
    line(106, 66, 52, 112, 18) + line(134, 66, 188, 112, 18) + line(120, 72, 120, 104, 18) +
    ring(C, 45, 33, 20) + disc(40, 126, 27) + ring(C, 126, 27, 16) + disc(200, 126, 27) +
    dash(24, 177, 216, 177, 11) + row([24, 58, 103, 137, 182, 216], 213, 12),
  // Three levels, five modules: the Sensor Station again.
  layers: () =>
    cut(
      solid('M120 24L212 77L120 130L28 77Z', 16),
      disc(120, 77, 9) + disc(84, 56, 9) + disc(156, 56, 9) + disc(84, 98, 9) + disc(156, 98, 9),
    ) + dashes('M28 116L120 169L212 116', 12) + bar('M28 155L120 208L212 155', 18),
  target: () =>
    arc(110, 130, 90, -28, 298) + dashArc(110, 130, 60, -20, 290) + disc(110, 130, 32) +
    line(110, 130, 186, 54, 15) + ring(202, 38, 25, 15),
  // A seal: yes.
  check: () =>
    cut(disc(C, C, 84) + around(12, (a) => disc(...pol(C, C, 85, a), 23)), bar('M78 124L108 154L164 92', 28)),
  // The same seal, missing.
  cross: () => dashCirc(C, C, 97, 18, 12) + bar('M82 82L158 158M158 82L82 158', 36),
  // Your token, and everyone still in line behind it.
  token: () =>
    ring(88, 152, 76, 21) + dashCirc(88, 152, 40, 11, 7) + disc(88, 152, 20) +
    disc(165, 75, 23) + disc(198, 42, 13.5) + disc(219, 21, 8),
  // A tear-off sheet, with one day ringed.
  calendar: () =>
    bar('M74 26V54M166 26V54', 22) + bar('M34 64H206', 38) + dash(26, 104, 214, 104) +
    row([36, 92, 148, 204], 136, 12) + row([36, 92, 204], 176, 12) + ring(148, 176, 20, 11) + row([36, 92, 148], 216, 12),
  // Loose sheets behind, one drawer label in front.
  folder: () =>
    cut(solid('M30 118H88L104 134H210V204H30Z', 24), bar('M92 172H148', 18)) +
    line(38, 88, 202, 88, 15) + dash(54, 60, 186, 60) + line(78, 34, 162, 34, 13),
  // A person, what they bring up, and it coming back to them.
  experiences: () =>
    disc(70, 110, 33) + arc(70, 214, 44, 180, 360, 29) + disc(117, 89, 9) +
    ring(178, 62, 48, 21) + disc(178, 62, 13) + dashes('M186 126C188 172 172 202 146 212', 12),
  // Two sides, scored line by line.
  compare: () =>
    dash(120, 20, 120, 220) + ring(60, 60, 44, 22) + disc(60, 60, 9) + disc(180, 60, 44) +
    bar('M28 138H92M28 174H56M28 210H78', 20) + bar('M150 138H172M150 174H212M150 210H194', 20),
  // Nine stops, 00 to 08.
  diagram: () =>
    bar('M46 44H158A38 38 0 0 1 158 120H82A38 38 0 0 0 82 196H170', 14) + disc(46, 44, 33) + ring(194, 196, 33, 20) +
    row([107, 151], 44, 17) + disc(196, 82, 17) + disc(C, C, 17) + disc(44, 158, 17) + row([89, 133], 196, 17),
  keyboard: () =>
    [[120, 48, 0], [120, 126, 180], [45, 126, 270], [195, 126, 90]]
      .map(([x, y, r]) => cut(disc(x, y, 33), solid(poly([turn(x, y - 12, r, x, y), turn(x + 13, y + 8, r, x, y), turn(x - 13, y + 8, r, x, y)]) + 'Z', 6)))
      .join('') + flip((x) => disc(x(45), 50, 15) + disc(x(33), 202, 15)) + line(80, 202, 160, 202, 30),
  // Left open: the stem never quite joins.
  question: () =>
    ring(62, 92, 29, 18) + bar('M80 53A56 56 0 1 1 162 130', 38) + disc(C + 4, 88, 18) +
    line(132, 154, 125, 163, 19) + ring(121, 206, 22, 14),
  // A ruler beside the dimension it is measuring.
  rule: () => {
    const p = (x, y) => turn(x, y, -45)
    return cut(
      solid(poly([p(36, 116), p(204, 116), p(204, 168), p(36, 168)]) + 'Z', 24),
      [48, 72, 96, 120, 144, 168, 192].map((x, i) => bar(poly([p(x, 98), p(x, i % 2 ? 124 : 142)]), 10)).join(''),
    ) + dashes(poly([p(54, 78), p(186, 78)])) + disc(...p(26, 78), 13) + disc(...p(214, 78), 13)
  },
  // The click, and how far it carries.
  prototype: () =>
    cut(
      dashArc(92, 92, 75, 72, 378, 11) + arc(92, 92, 44, 66, 384, 20) + disc(92, 92, 16),
      solid('M112 112L218 150L172 172L150 218Z', 36),
    ) + solid('M112 112L218 150L172 172L150 218Z', 14),
  // You are here, and this is how you got here.
  breadcrumb: () =>
    cut(solid('M160 178C140 148 110 122 110 84A50 50 0 0 1 210 84C210 122 180 148 160 178Z', 18), ring(160, 82, 35, 13)) +
    disc(38, 42, 25) + dashes('M38 88V150Q38 211 98 211H130', 13) + disc(160, 211, 16),
  // Ranked, and the last one is only pencilled in.
  priority: () =>
    ring(44, 44, 32, 19) + line(112, 44, 208, 44, 40) + disc(44, 110, 22) + line(108, 110, 188, 110, 27) +
    disc(44, 162, 15) + line(102, 162, 166, 162, 18) + disc(44, 206, 10) + dash(100, 206, 146, 206),
  // Whoever is home, under two roofs.
  home: () =>
    bar('M26 112L120 34L214 112', 28) + dashes('M54 130L120 76L186 130', 10, 6) + ring(C, 174, 50, 23) + disc(C, 174, 12) +
    flip((x) => line(x(34), 156, x(34), 214, 20)),
  preferences: () =>
    line(26, 148, 214, 112, 18) + ring(66, 88, 44, 23) + disc(66, 88, 9) + disc(180, 80, 30) +
    cut(solid('M120 146L148 190H92Z', 18), disc(C, 178, 9)) + dash(30, 220, 210, 220),
  // Watched so far, and the rest of it.
  preview: () =>
    cut(disc(C, C, 60), solid('M106 96L144 120L106 144Z', 12)) +
    arc(C, C, 94, -90, 30, 18) + disc(...pol(C, C, 94, 30), 18) + dashArc(C, C, 94, 52, 254),
  // The play: what is in the way, the route taken, the route not.
  strategies: () =>
    ring(49, 190, 37, 22) + bar('M76 178C150 160 94 94 164 66', 25) + bar('M136 44L180 62L163 106', 25) +
    dashes('M104 208C146 212 178 198 194 166', 13) + bar('M48 50L86 88M86 50L48 88', 21) + disc(204, 126, 21),
  // A part, and the notes led out of it.
  annotate: () =>
    dashArc(72, 120, 54, 70, 290, 12) + ring(72, 120, 34, 20) +
    line(97, 99, 166, 42, 14) + line(104, 120, 166, 120, 14) + line(97, 141, 166, 198, 14) +
    [38, 120, 202].map((y) => disc(170, y, 18) + line(209, y, 217, y, 22)).join(''),
  // One page kept. The other one in pieces.
  book: () =>
    cut(solid('M100 68Q64 46 30 56V186Q64 176 100 202Z', 20), bar('M48 92Q66 90 82 98M48 122Q66 120 82 128M48 152Q66 150 74 154', 10)) +
    dashes('M140 126V68Q176 46 210 56V186Q176 176 140 202Z', 12) + disc(168, 98, 9) + disc(184, 126, 9) + disc(166, 152, 9),
  // Each one walled off from the next.
  departments: () =>
    cut(solid('M32 84L120 34L208 84Z', 22), disc(C, 68, 11)) +
    [42, 120, 198].map((x) => line(x, 124, x, 170, 28)).join('') + dash(81, 118, 81, 176) + dash(159, 118, 159, 176) +
    line(34, 214, 206, 214, 26),
  consult: () =>
    cut(solid('M26 84A60 60 0 1 1 86 144H26Z', 14), disc(56, 84, 12) + disc(86, 84, 12) + disc(116, 84, 12)) +
    bar('M215 175A40 40 0 1 0 175 215H215Z', 18) + disc(175, 175, 12) +
    dashArc(118, 118, 101, -64, -14, 12, 3) + dashArc(122, 122, 98, 101, 151, 12, 3),
  // Written so far, and the line still to fill.
  register: () => {
    const [x, y] = [123, 102], t = (k, off = 0) => turn(x + k, y + off, -45, x, y)
    const slab = (a, b, w) => solid(poly([t(a, -w / 2 + 6), t(b, -w / 2 + 6), t(b, w / 2 - 6), t(a, w / 2 - 6)]) + 'Z', 12)
    return cut(solid(poly([t(-20, -24), t(-20, 24), t(-110, 0)]) + 'Z', 14), bar(poly([t(-94), t(-58)]), 7) + disc(...t(-52), 11)) +
      slab(8, 62, 62) + slab(84, 90, 62) + line(28, 213, 74, 213, 26) + dash(112, 213, 212, 213, 14)
  },
  // The reminder that never went out.
  silent: () =>
    cut(
      solid('M74 158V106A46 46 0 0 1 166 106V158Z', 24) + line(54, 162, 186, 162, 22) + disc(C, 208, 19) +
      dashArc(C, 108, 99, 160, 205, 11, 3) + dashArc(C, 108, 99, -25, 20, 11, 3),
      line(46, 34, 202, 190, 42),
    ) + line(46, 34, 202, 190, 20),
  // Down the whole list, on foot, every hour.
  walk: () =>
    disc(118, 41, 29) + line(112, 102, 104, 146, 44) + bar('M100 150L94 182L68 213', 27) + bar('M110 150L134 178L138 213', 27) +
    bar('M126 102L149 130L170 120', 19) + bar('M200 78H217M200 110H217M200 142H217', 19) +
    dash(18, 124, 64, 124, 11, 2) + dash(18, 160, 64, 160, 11, 2),
  // Listening in.
  specialist: () =>
    bar('M32 34V72A36 36 0 0 0 104 72V34', 21) + disc(32, 31, 19) + disc(104, 31, 19) +
    bar('M68 112V164A54 54 0 0 0 176 164V136', 21) + ring(176, 108, 32, 17) + disc(176, 108, 6) +
    dashArc(176, 108, 47, 188, 352, 10),
  trophy: () =>
    flip((x) => bar(`M${x(80)} 94H${x(56)}A19 19 0 0 ${x(0) ? 1 : 0} ${x(56)} 132H${x(94)}`, 14)) +
    cut(solid('M82 66H158V104A38 38 0 0 1 82 104Z', 22), line(50, 79, 190, 79, 9) + disc(C, 112, 12)) +
    line(120, 150, 120, 178, 20) + line(94, 183, 146, 183, 14) + line(70, 214, 170, 214, 24) +
    line(120, 34, 120, 20, 12) + flip((x) => line(x(82), 36, x(76), 22, 12) + line(x(46), 44, x(36), 32, 12)),
}

// The same drawing with its holes painted, one flat list of shapes, for Figma.
export const flat = (name) => {
  painted = true
  const out = ICONS[name]()
  painted = false
  return out
}

if (process.argv[1]?.endsWith('kit-v2.mjs') && process.argv[2]) {
  const OUT = process.argv[2]
  fs.mkdirSync(OUT, { recursive: true })
  for (const [k, fn] of Object.entries(ICONS)) {
    id = 0
    fs.writeFileSync(
      path.join(OUT, `${k}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" fill="currentColor">${fn()}</svg>\n`,
    )
  }
  console.log(Object.keys(ICONS).length, 'icons')
}
