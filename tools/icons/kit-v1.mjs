// The case-study icon set, v1. Same primitives as the landing marks
// (tools/symbols/kit-v3.mjs): disc, ring, bar, arc, petal, dash. No outlined
// boxes and no literal props where the structure will do.
//
// HEAVIER THAN THE MARKS ON PURPOSE. A mark is drawn 166px tall, an icon 34 to
// 78px, so the marks' 14 wall would land at 2px. Here the wall is 22.
//
//   artboard 240 · live area 12..228 · wall 22 · heavy 30-36 · dash 14
//   nothing closer than 12 · currentColor only
//   A dash always MEANS something: the unwatched part, the walk, the reminder
//   nobody gets. It is never decoration.
//
//   node tools/icons/kit-v1.mjs <outdir>

import fs from 'node:fs'
import path from 'node:path'

const C = 120
const T = 22
const H = 32
const D = 14
const rad = (d) => (d * Math.PI) / 180
const n = (v) => Math.round(v * 100) / 100
const pol = (cx, cy, r, d) => [cx + Math.cos(rad(d)) * r, cy + Math.sin(rad(d)) * r]
// Real circles rather than paths, so Figma gets ellipses with a live stroke.
// `r` is the OUTER radius of a ring; SVG strokes are centred, hence r - w / 2.
const disc = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="currentColor"/>`
const ring = (x, y, r, w = T) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r - w / 2)}" fill="none" stroke="currentColor" stroke-width="${w}"/>`
const bar = (d, w = T, extra = '') =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`
const solid = (d, w = 12) =>
  `<path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round"/>`
const arcD = (x, y, r, a0, a1) => {
  const [x0, y0] = pol(x, y, r, a0)
  const [x1, y1] = pol(x, y, r, a1)
  return `M${n(x0)} ${n(y0)}A${n(r)} ${n(r)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${n(x1)} ${n(y1)}`
}
const arc = (x, y, r, a0, a1, w = T) => bar(arcD(x, y, r, a0, a1), w)
// Dash count is fitted to the path's length, so nothing ends on half a dash:
// `count` dashes with `count - 1` gaps between them.
const fit = (len, count, duty) => {
  const on = (len * duty) / count
  const off = (len - on * count) / (count - 1)
  return ` stroke-dasharray="${n(on)} ${n(off)}"`
}
const dash = (x0, y0, x1, y1, count = 3, duty = 0.2, w = D) =>
  bar(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`, w, fit(Math.hypot(x1 - x0, y1 - y0), count, duty))
const dashArc = (x, y, r, a0, a1, count, duty = 0.3, w = D) =>
  bar(arcD(x, y, r, a0, a1), w, fit((Math.abs(a1 - a0) * Math.PI * r) / 180, count, duty))
// A polyline turned about a point, baked in, so no icon carries a transform.
const poly = (pts, deg = 0, cx = C, cy = C) =>
  'M' + pts.map(([x, y]) => {
    const c = Math.cos(rad(deg)), s = Math.sin(rad(deg))
    return `${n(cx + (x - cx) * c - (y - cy) * s)} ${n(cy + (x - cx) * s + (y - cy) * c)}`
  }).join('L')
const around = (count, fn, start = -90) => [...Array(count)].map((_, i) => fn(start + (i * 360) / count, i)).join('')
// A knockout, transparent rather than painted, so it holds on any ground.
//
// Figma gets the same hole PAINTED in the board's grey instead, on top of what
// it cuts, because a painted stroke stays a stroke you can drag. from-figma.mjs
// turns it back into a mask on the way home.
export const PAPER = '#F5F5F5'
let id = 0
let painted = false
const cut = (body, hole) => {
  if (painted) return body + hole.replaceAll('currentColor', PAPER)
  const k = `k${++id}`
  return (
    `<mask id="${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">` +
    `<path fill="#fff" d="M0 0H240V240H0Z"/>${hole.replaceAll('currentColor', '#000')}</mask><g mask="url(#${k})">${body}</g>`
  )
}
// A person at small size: a disc over a solid dome. Arches run together in a row.
const figure = (x, y, r, w, top = y + r + 14) =>
  disc(x, y, r) + solid(`M${x - w + 12} 200V${top + w}A${w - 12} ${w - 12} 0 0 1 ${x + w - 12} ${top + w}V200Z`, 24)

export const ICONS = {
  role: () => ring(C, 60, 46, 28) + arc(C, 208, 74, 180, 360, 34),
  team: () => ring(C, 58, 40, 26) + disc(31, 118, 22) + disc(209, 118, 22) + arc(C, 208, 68, 180, 360, H),
  users: () =>
    figure(44, 104, 24, 30) + figure(196, 104, 24, 30) + figure(C, 60, 32, 36, 126),
  crowd: () =>
    disc(80, 36, 24) + disc(160, 36, 24) + figure(40, 98, 24, 30) + figure(C, 98, 24, 30) + figure(200, 98, 24, 30),
  duration: () =>
    bar('M98 24H142', 24) + ring(C, 138, 90, 24) + solid('M120 138V94A44 44 0 0 1 164 138Z', 14),
  waiting: () =>
    bar('M64 30H176M64 210H176', 30) + solid('M80 72H160L120 110Z', 18) + solid('M120 130L160 168H80Z', 18),
  methods: () =>
    ring(C, C, 78, 48) +
    around(8, (a) => { const [x0, y0] = pol(C, C, 66, a), [x1, y1] = pol(C, C, 88, a); return bar(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`, 40) }, -90),
  tools: () =>
    arc(76, 76, 42, -60, 150, 32) + bar('M106 106L150 150', 34) + ring(176, 176, 48, 30),
  eye: () => bar('M20 120Q68 56 120 56T220 120Q172 184 120 184T20 120Z', T) + ring(C, C, 38, 24),
  search: () => ring(98, 98, 82, 26) + bar('M166 166L206 206', 38) + disc(98, 98, 24),
  filter: () =>
    bar('M26 78L90 154', 26) + bar('M214 78L150 154', 26) +
    disc(74, 38, 20) + disc(120, 38, 20) + disc(166, 38, 20) + disc(120, 98, 20) + ring(C, 196, 32, 20),
  hierarchy: () =>
    bar('M120 80V178', 20) + bar('M100 74L46 178', 20) + bar('M140 74L194 178', 20) + ring(C, 52, 40, 26) +
    disc(42, 192, 32) + disc(120, 192, 32) + disc(198, 192, 32),
  layers: () =>
    solid('M24 74A128 128 0 0 1 216 74A128 128 0 0 1 24 74Z', 14) +
    bar('M24 124A128 128 0 0 0 216 124', T) + bar('M24 170A128 128 0 0 0 216 170', T),
  target: () => arc(112, 128, 86, -20, 290, 24) + disc(112, 128, 36) + bar('M112 128L196 44', 22) + disc(200, 40, 24),
  check: () => cut(disc(C, C, 106), bar('M74 124L106 156L168 90', 30)),
  cross: () => cut(disc(C, C, 106), bar('M84 84L156 156M156 84L84 156', 30)),
  token: () =>
    ring(92, 148, 80, 30) + disc(92, 148, 24) + disc(176, 64, 24) + disc(212, 28, 15),
  calendar: () =>
    bar('M72 30V72M168 30V72', 26) + bar('M34 78H206', 36) +
    disc(46, 142, 24) + disc(120, 142, 24) + disc(194, 142, 24) + disc(46, 202, 24) + ring(120, 202, 24, 14) + disc(194, 202, 24),
  folder: () =>
    bar('M42 46H98', 32) + cut(solid('M32 88H208V198H32Z', 28), bar('M84 164H156', 22)),
  experiences: () => disc(84, 58, 36) + arc(84, 202, 58, 180, 360, 30) + ring(192, 120, 36, 22),
  compare: () =>
    ring(62, 64, 48, 28) + disc(178, 64, 48) + bar('M28 148H98M28 202H56', 30) + bar('M142 148H172M142 202H212', 30),
  diagram: () => bar('M46 50H156A35 35 0 0 1 156 120H84A35 35 0 0 0 84 190H160', T) + disc(48, 50, 34) + ring(190, 190, 38, 22),
  keyboard: () =>
    [[120, 62, 0], [120, 142, 180], [44, 142, 270], [196, 142, 90]]
      .map(([x, y, r]) => cut(disc(x, y, 33), solid(poly([[x, y - 12], [x + 12, y + 8], [x - 12, y + 8]], r, x, y) + 'Z', 6)))
      .join('') + bar('M50 206H190', 28),
  question: () => bar('M66 76A54 54 0 1 1 146 124Q120 138 120 160', 34) + disc(C, 208, 21),
  rule: () =>
    cut(
      solid(poly([[12, 86], [228, 86], [228, 154], [12, 154]], -45) + 'Z', 28),
      [48, 84, 120, 156, 192].map((x, i) => bar(poly([[x, 60], [x, i % 2 ? 100 : 120]], -45), 15)).join(''),
    ),
  prototype: () =>
    arc(104, 104, 80, 100, 350, 26) + solid('M106 106L218 144L168 168L144 218Z', 18),
  breadcrumb: () =>
    disc(32, C, 26) + bar('M86 82L124 120L86 158', 28) + ring(194, C, 42, 27),
  priority: () =>
    disc(44, 48, 32) + bar('M112 48H206', 42) + disc(44, 128, 24) + bar('M106 128H180', 30) + disc(44, 194, 17) + bar('M100 194H146', 20),
  home: () => bar('M28 112L120 32L212 112', 30) + ring(C, 164, 52, 32),
  preferences: () =>
    bar('M28 152L212 112', 28) + disc(62, 88, 42) + ring(176, 66, 34, 21) + disc(C, 194, 34),
  preview: () => arc(C, C, 94, -90, 30, 24) + dashArc(C, C, 94, 60, 240, 7, 0.24, 18) + solid('M98 82L160 120L98 158Z', 20),
  strategies: () =>
    bar('M50 202C50 136 170 164 170 96V44', 28) + bar('M126 84L170 40L214 84', 28) + ring(180, 188, 40, 25) + disc(58, 62, 34),
  annotate: () =>
    ring(82, 150, 66, 34) + bar('M140 92L172 60', 20) + disc(192, 40, 26) + bar('M160 150H190', 20) + disc(208, 150, 20),
  book: () =>
    solid('M98 66Q62 44 30 54V182Q62 174 98 198Z', 20) +
    // 403.3 is the page outline's length, so eleven dashes close without a seam.
    bar('M142 124V66Q178 44 210 54V182Q178 174 142 198Z', 18, ` stroke-dasharray="${n(403.3 * 0.036)} ${n(403.3 * 0.0549)}"`),
  departments: () =>
    solid('M34 84L120 38L206 84Z', 22) + bar('M54 128V164M120 128V164M186 128V164', 34) + bar('M36 210H204', 30),
  consult: () =>
    cut(solid('M24 82A62 62 0 1 1 86 144H24Z', 12), disc(58, 82, 12) + disc(87, 82, 12) + disc(116, 82, 12)) +
    bar('M208 172A36 36 0 1 0 172 208H208Z', 24),
  register: () =>
    bar('M190 48L142 96', 54) + solid('M90 108L132 150L62 178Z', 14) + bar('M34 216H206', 24),
  silent: () =>
    cut(solid('M52 162V108A68 68 0 0 1 188 108V162Z', 24) + disc(C, 210, 22), bar('M36 36L204 204', 50)) + bar('M36 36L204 204', 24),
  walk: () =>
    disc(152, 42, 32) + bar('M144 106L126 152', 46) + bar('M126 154L86 210', 30) + bar('M132 154L176 210', 30) +
    dash(24, 104, 84, 104, 3, 0.2, 18) + dash(24, 146, 72, 146, 2, 0.2, 18),
  specialist: () =>
    bar('M44 36V78A46 46 0 0 0 136 78V36', 24) + disc(44, 34, 20) + disc(136, 34, 20) +
    bar('M90 124V160A50 50 0 0 0 190 160V146', 24) + ring(190, 106, 36, 22),
  trophy: () =>
    solid('M76 38H164V70A44 44 0 0 1 76 70Z', 26) + arc(60, 70, 34, 80, 280, 20) + arc(180, 70, 34, -100, 100, 20) +
    bar('M120 128V174', 28) + bar('M76 208H164', 32),
}

// The same drawing with its holes painted, one flat list of shapes, for Figma.
export const flat = (name) => {
  painted = true
  const out = ICONS[name]()
  painted = false
  return out
}

if (process.argv[1]?.endsWith('kit-v1.mjs') && process.argv[2]) {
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
