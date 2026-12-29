// FROZEN v1. Do not edit: kit-v2.mjs supersedes this. Kept so v1 can be
// regenerated for comparison. Output is checked in at art/symbols/v1/.
// Twelve project symbols built from one primitive kit. See DESIGN.md §14.
//
// WHY THIS EXISTS. The first set was twelve pictures of props (a wrench, a
// filing cabinet, a ring binder) and read as an icon font. Jandl's set is
// distinctive because every mark is assembled from the same handful of parts,
// and because it abstracts past instant recognition. So:
//
//   1. THE KIT IS THE ONLY VOCABULARY. Five primitives, below. If a shape
//      cannot be made from them it does not go in. The module exports nothing
//      else on purpose: the constraint is enforced by the code, not by will.
//   2. EACH SYMBOL IS THE STRUCTURE OF ITS PROJECT, not an object from its
//      story. Nesting, filtering, sequence, comparison, enclosure.
//   3. Hover supplies the name. A symbol is allowed to need a second look.
//
// Spec carried over: artboard 240 · live area 16..224 · 8px grid · wall 14 ·
// nothing closer than 14 · currentColor only.
//
//   node tools/symbols/kit.mjs <outdir>

import fs from 'node:fs'
import path from 'node:path'

const S = 240
const C = 120 //  centre
const WALL = 14 // the one wall thickness, everywhere

const rad = (d) => (d * Math.PI) / 180
const n = (v) => Math.round(v * 100) / 100
const pol = (cx, cy, r, d) => [cx + Math.cos(rad(d)) * r, cy + Math.sin(rad(d)) * r]

/* ======================================================= THE PRIMITIVE KIT */

const circPath = (cx, cy, r) =>
  `M ${n(cx - r)} ${n(cy)} A ${r} ${r} 0 1 0 ${n(cx + r)} ${n(cy)} ` +
  `A ${r} ${r} 0 1 0 ${n(cx - r)} ${n(cy)} Z`

// 1. DISC — a filled circle.
const disc = (cx, cy, r) => `<path d="${circPath(cx, cy, r)}"/>`

// 2. RING — an annulus, wall 14. Hole is always inside the parent, so evenodd
//    is safe here (see tools/symbols/wrench.mjs for when it is not).
const ring = (cx, cy, r) =>
  `<path fill-rule="evenodd" d="${circPath(cx, cy, r)} ${circPath(cx, cy, r - WALL)}"/>`

// 3. BAR — a stroked segment or polyline with round ends. `w` is its weight.
const bar = (d, w = WALL * 2) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" ` +
  `stroke-linecap="round" stroke-linejoin="round"/>`

// 3b. ARC — a bar bent along a circle. Same primitive, curved.
const arc = (cx, cy, r, a0, a1, w = WALL) => {
  const [x0, y0] = pol(cx, cy, r, a0)
  const [x1, y1] = pol(cx, cy, r, a1)
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0
  return bar(`M ${n(x0)} ${n(y0)} A ${r} ${r} 0 ${large} 1 ${n(x1)} ${n(y1)}`, w)
}

// 3c. SPIRAL — a bar bent along a growing radius. Same primitive again.
//     Drafted as a polyline because the radius changes continuously; at 20px
//     weight and 6° steps the facets are far below a pixel.
const spiral = (cx, cy, r0, r1, turns, w) => {
  const steps = Math.round(turns * 60)
  const pts = [...Array(steps + 1)].map((_, i) => {
    const t = i / steps
    const [x, y] = pol(cx, cy, r0 + (r1 - r0) * t, -90 + t * turns * 360)
    return `${n(x)} ${n(y)}`
  })
  return bar('M ' + pts.join(' L '), w)
}

// 4. WEDGE — an annular sector. The chip of a fan, the tread of a stair.
const wedge = (cx, cy, r0, r1, a0, a1) => {
  const [x0, y0] = pol(cx, cy, r0, a0)
  const [x1, y1] = pol(cx, cy, r0, a1)
  const [x2, y2] = pol(cx, cy, r1, a1)
  const [x3, y3] = pol(cx, cy, r1, a0)
  return (
    `<path d="M ${n(x0)} ${n(y0)} A ${r0} ${r0} 0 0 1 ${n(x1)} ${n(y1)} ` +
    `L ${n(x2)} ${n(y2)} A ${r1} ${r1} 0 0 0 ${n(x3)} ${n(y3)} Z"/>`
  )
}

// 5. PETAL — a vesica between two radii, built from two true circular arcs.
//    Arc radius for a lens of half-length a and half-width b is (a²+b²)/2b.
const petal = (cx, cy, deg, r0, r1, w) => {
  const a = (r1 - r0) / 2
  const b = w / 2
  const R = n((a * a + b * b) / (2 * b))
  const c = Math.cos(rad(deg))
  const s = Math.sin(rad(deg))
  const T = (x, y) => `${n(cx + x * c - y * s)} ${n(cy + x * s + y * c)}`
  return `<path d="M ${T(r0, 0)} A ${R} ${R} 0 0 1 ${T(r1, 0)} A ${R} ${R} 0 0 1 ${T(r0, 0)} Z"/>`
}

/* ============================================================ THE TWELVE */
// Each entry: [slug, label, what the structure says, builder]

const ICONS = [
  // Three levels under one selection model.
  ['station-navigator', 'Sensor Station Navigator', 'three levels, nested', () =>
    ring(C, C, 104) + ring(C, C, 76) + disc(C, C, 48)],

  // Ninety sensors; four get shortlisted.
  ['sensor-library', 'Sensor Library', 'a field, four promoted', () => {
    const at = [42, 94, 146, 198]
    const big = new Set(['94,42', '198,94', '42,146', '146,198'])
    return at.flatMap((y) => at.map((x) => disc(x, y, big.has(`${x},${y}`) ? 24 : 13))).join('')
  }],

  // A workflow that settles one way and leaves a question open the other.
  ['process-map', 'Research Data Workflow', 'a fork: one settled, one open', () =>
    bar('M 120 212 L 120 140', 30) +
    bar('M 120 140 L 80 100', 30) +
    bar('M 120 140 L 160 100', 30) +
    ring(56, 76, 30) +
    disc(184, 76, 30)],

  // A library too big to read, narrowed to one answer.
  ['guide-search', 'Search for Guide', 'many narrowed to one', () =>
    [32, 76, 120, 164, 208].map((x) => disc(x, 52, 14)).join('') +
    [64, 120, 176].map((x) => disc(x, 120, 20)).join('') +
    disc(120, 190, 30)],

  // Participatory: equal partners, nobody at the centre.
  ['adhd-codesign', 'Co-Design with Students with ADHD', 'a ring of equals, no centre', () => {
    const p = [...Array(6)].map((_, i) => pol(C, C, 72, -90 + i * 60))
    const links = p.map((a, i) => {
      const b = p[(i + 1) % 6]
      return bar(`M ${n(a[0])} ${n(a[1])} L ${n(b[0])} ${n(b[1])}`, WALL)
    })
    return links.join('') + p.map(([x, y]) => disc(x, y, 24)).join('')
  }],

  // Forty years of paper, compressed into one record.
  ['filling-cabinets', 'Filling Cabinets to Fingertips', 'a stack compressed', () =>
    [176, 148, 120, 92]
      .map((w, i) => bar(`M ${C - w / 2} ${32 + i * 28} H ${C + w / 2}`, WALL))
      .join('') + disc(120, 184, 34)],

  // A bearing, and a position off it.
  ['peacepath', 'PeacePath', 'a heading, and where you stand', () =>
    arc(C, C, 88, -15, 285, WALL) + disc(141, 99, 26)],

  // A plan with one way in. The route turns, and the destination sits off
  // centre: a disc stacked straight above a capsule is the info glyph.
  ['campus-navigation', 'Navigating Campus Spaces', 'a plan, and the way in', () =>
    bar('M 40 40 L 200 40 L 200 200 L 40 200', WALL) +
    bar('M 40 40 L 40 136', WALL) +
    bar('M 40 184 L 40 200', WALL) +
    bar('M 34 160 L 150 160 L 150 110', 26) +
    disc(150, 85, 24)],

  // One hub, spokes of unequal reach: what actually got used. Regular angles
  // and a disc on every spoke, or it reads as a scribble instead of data.
  ['intuit-tools', 'Employee Tool Use', 'one hub, unequal use', () => {
    const len = [78, 52, 68, 42, 74, 56]
    const rad_ = [20, 12, 17, 10, 18, 13]
    return (
      len
        .map((L, i) => {
          const a = -90 + i * 60
          const [x0, y0] = pol(C, C, 24, a)
          const [x1, y1] = pol(C, C, L, a)
          return bar(`M ${n(x0)} ${n(y0)} L ${n(x1)} ${n(y1)}`, WALL)
        })
        .join('') +
      len.map((L, i) => {
        const [x, y] = pol(C, C, L, -90 + i * 60)
        return disc(x, y, rad_[i])
      }).join('') +
      disc(C, C, 26)
    )
  }],

  // Care as enclosure: held from below.
  ['elderease', 'ElderEase', 'held from below', () =>
    arc(120, 112, 76, 20, 160, 28) + disc(120, 114, 46)],

  // The gallery's staircase. A spiral stair in PLAN has identical treads, so
  // the climb cannot show that way: it is drawn as a volute instead, which is
  // the thing an architect actually drafts. THE ACCENT SYMBOL.
  ['ngma-staircase', 'NGMA Mumbai', 'a rising spiral', () =>
    spiral(C, C, 16, 92, 2.75, 20)],

  // An identity mark: a rosette.
  ['sugar-rush', 'Sugar Rush', 'a mark, a rosette', () =>
    [...Array(6)].map((_, i) => petal(C, C, i * 60, 28, 100, 44)).join('') +
    `<path fill-rule="evenodd" d="${circPath(C, C, 32)} ${circPath(C, C, 14)}"/>`],
]

/* ------------------------------------------------------------- assembly */

const wrap = (inner, w = S) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" ` +
  `width="${w}" height="${w}" fill="currentColor">${inner}</svg>`

const OUT = process.argv[2]
if (!OUT) { console.error('usage: node tools/symbols/kit.mjs <outdir>'); process.exit(1) }
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })
for (const [slug, , , fn] of ICONS) {
  fs.writeFileSync(path.join(OUT, `${slug}.svg`), wrap(fn()) + '\n')
}

const cell = ([, label, says, fn]) =>
  `<figure style="margin:0;display:flex;flex-direction:column;gap:10px;align-items:center;width:190px">
     ${wrap(fn(), 170)}
     <figcaption style="text-align:center;line-height:1.35">
       <div style="font-size:12px">${label}</div>
       <div style="font-size:11px;opacity:.45">${says}</div>
     </figcaption></figure>`

const strip = (px) =>
  `<div style="display:flex;gap:${Math.round(px / 4)}px;flex-wrap:wrap">` +
  ICONS.map(([, , , fn]) => wrap(fn(), px)).join('') + `</div>`

fs.writeFileSync(
  path.join(OUT, 'sheet.html'),
  `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:40px;background:#f1f1ef;color:#111;font:13px/1.4 -apple-system,sans-serif">
<div style="display:grid;grid-template-columns:repeat(6,190px);gap:40px 24px">
${ICONS.map(cell).join('')}
</div>
<div style="margin-top:52px;display:flex;flex-direction:column;gap:26px">
  <div><div style="opacity:.45;margin-bottom:10px">136px</div>${strip(136)}</div>
  <div><div style="opacity:.45;margin-bottom:10px">88px</div>${strip(88)}</div>
  <div><div style="opacity:.45;margin-bottom:10px">48px</div>${strip(48)}</div>
</div></body></html>\n`,
)

console.log(`${ICONS.length} symbols -> ${OUT}`)
