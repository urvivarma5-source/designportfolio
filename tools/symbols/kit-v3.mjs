// Twelve project symbols, v3. See DESIGN.md §13. v1 and v2 are frozen at
// kit-v1.mjs and kit-v2.mjs.
//
// v3 keeps v2's mon construction and changes four things Urvi asked for:
//
//   1. Co-design's five members are OPEN rings, not punched discs. The links
//      now run edge to edge, because a centre-to-centre bar crosses the empty
//      middle of a hollow ring and reads as a mistake.
//   2. NGMA reverts to v1: the bare spiral, no containment ring.
//   3. Employee Tool Use reverts to v1's six unequal spokes, scaled down to
//      sit inside a DOTTED containment circle.
//   4. A dashed secondary layer, borrowed from the case study pages, which run
//      on dashed card borders, dashed meanders around each illustration and
//      dashed axes on the positioning matrix. Four of the twelve carry it, so
//      it is an easter egg and not a tic: the dotted circle on Employee Tool
//      Use, PeacePath's heading escaping through the gap, Search for Guide's
//      two sieves, and ElderEase's dome of care over the cradle.
//
// The dashed stroke is 9, deliberately lighter than the 14 wall, so it reads
// as annotation under the mark rather than as part of it. Dash counts are
// computed from each path's own length so a dashed circle closes without a
// seam.
//
// v2 adds roughly a fifth more incident per mark WITHOUT complicating any
// silhouette. The devices come from Japanese mon, read off the crests
// themselves and from Felicia Tabing, "Mathematics in Drafting Japanese Crest
// Designs", Bridges 2018:
//
//   ODD FOLDS. Bilateral symmetry dominates mon; three- and five-fold come
//     next; seven-, nine- and eleven-fold are rare. The stated reason is
//     legibility at one to two inches, which is our 88px floor. Every radial
//     mark here that was 6-fold is now 5-fold.
//   INTERSTITIAL ELEMENTS. The Kusuda mon puts kite-shaped swords in the gaps
//     between its five petals. Detail goes in the GAPS, not the outline.
//   TERMINALS. Cross arms end in lobes and discs. Ends are events.
//   ONE MORE NESTING LEVEL. A ring holds a field; a field holds a cell; a cell
//     holds a counterform.
//   CENTRE COUNTERFORM. A small punched disc dead centre, over and over.
//   CONTAINMENT. A bold outer ring, used on some marks, not all: branch
//     families marked themselves by ringing the parent crest.
//
// Spec unchanged: artboard 240 · live area 16..224 · wall 14 · nothing closer
// than 14 · currentColor only · nothing outside the kit.
//
//   node tools/symbols/kit-v3.mjs <outdir>

import fs from 'node:fs'
import path from 'node:path'

const S = 240
const C = 120
const WALL = 14

const rad = (d) => (d * Math.PI) / 180
const n = (v) => Math.round(v * 100) / 100
const pol = (cx, cy, r, d) => [cx + Math.cos(rad(d)) * r, cy + Math.sin(rad(d)) * r]

/* ======================================================= THE PRIMITIVE KIT */

const circPath = (cx, cy, r) =>
  `M ${n(cx - r)} ${n(cy)} A ${n(r)} ${n(r)} 0 1 0 ${n(cx + r)} ${n(cy)} ` +
  `A ${n(r)} ${n(r)} 0 1 0 ${n(cx - r)} ${n(cy)} Z`

// 1. DISC
const disc = (cx, cy, r) => `<path d="${circPath(cx, cy, r)}"/>`

// 2. RING — annulus. `wall` defaults to the one wall thickness. Doubles as
//    the "punched disc": a disc with a counterform is a thick-walled ring.
const ring = (cx, cy, r, wall = WALL) =>
  `<path fill-rule="evenodd" d="${circPath(cx, cy, r)} ${circPath(cx, cy, r - wall)}"/>`

// 3. BAR
const bar = (d, w = WALL * 2) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" ` +
  `stroke-linecap="round" stroke-linejoin="round"/>`

// 3b. ARC — a bar bent along a circle.
const arc = (cx, cy, r, a0, a1, w = WALL) => {
  const [x0, y0] = pol(cx, cy, r, a0)
  const [x1, y1] = pol(cx, cy, r, a1)
  const sweep = a1 > a0 ? 1 : 0
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0
  return bar(`M ${n(x0)} ${n(y0)} A ${n(r)} ${n(r)} 0 ${large} ${sweep} ${n(x1)} ${n(y1)}`, w)
}

// 3c. SPIRAL — a bar bent along a growing radius.
const spiral = (cx, cy, r0, r1, turns, w) => {
  const steps = Math.round(turns * 60)
  const pts = [...Array(steps + 1)].map((_, i) => {
    const t = i / steps
    const [x, y] = pol(cx, cy, r0 + (r1 - r0) * t, -90 + t * turns * 360)
    return `${n(x)} ${n(y)}`
  })
  return bar('M ' + pts.join(' L '), w)
}

// 3d. DASHED — the same bar, at annotation weight, with the dash count fitted
//     to the path's own length so nothing ends on a half dash.
const DASHW = 9
const dashAttrs = (len, count, duty, w) => {
  const period = len / count
  return (
    `fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" ` +
    `stroke-dasharray="${n(period * duty)} ${n(period * (1 - duty))}"`
  )
}
const dashSeg = (x0, y0, x1, y1, count = 5, duty = 0.42, w = DASHW) =>
  `<path ${dashAttrs(Math.hypot(x1 - x0, y1 - y0), count, duty, w)} ` +
  `d="M ${n(x0)} ${n(y0)} L ${n(x1)} ${n(y1)}"/>`
const dashCirc = (cx, cy, r, count = 22, duty = 0.38, w = DASHW) =>
  `<path ${dashAttrs(2 * Math.PI * r, count, duty, w)} d="${circPath(cx, cy, r)}"/>`
const dashArc = (cx, cy, r, a0, a1, count = 9, duty = 0.42, w = DASHW) => {
  const [x0, y0] = pol(cx, cy, r, a0)
  const [x1, y1] = pol(cx, cy, r, a1)
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0
  return (
    `<path ${dashAttrs((Math.abs(a1 - a0) * Math.PI * r) / 180, count, duty, w)} ` +
    `d="M ${n(x0)} ${n(y0)} A ${r} ${r} 0 ${large} ${a1 > a0 ? 1 : 0} ${n(x1)} ${n(y1)}"/>`
  )
}

// 4. WEDGE — annular sector.
const wedge = (cx, cy, r0, r1, a0, a1) => {
  const [x0, y0] = pol(cx, cy, r0, a0)
  const [x1, y1] = pol(cx, cy, r0, a1)
  const [x2, y2] = pol(cx, cy, r1, a1)
  const [x3, y3] = pol(cx, cy, r1, a0)
  return (
    `<path d="M ${n(x0)} ${n(y0)} A ${n(r0)} ${n(r0)} 0 0 1 ${n(x1)} ${n(y1)} ` +
    `L ${n(x2)} ${n(y2)} A ${n(r1)} ${n(r1)} 0 0 0 ${n(x3)} ${n(y3)} Z"/>`
  )
}

// 5. PETAL — a vesica between two radii, from two true circular arcs.
const petal = (cx, cy, deg, r0, r1, w) => {
  const a = (r1 - r0) / 2
  const b = w / 2
  const R = n((a * a + b * b) / (2 * b))
  const c = Math.cos(rad(deg))
  const s = Math.sin(rad(deg))
  const T = (x, y) => `${n(cx + x * c - y * s)} ${n(cy + x * s + y * c)}`
  return `<path d="M ${T(r0, 0)} A ${R} ${R} 0 0 1 ${T(r1, 0)} A ${R} ${R} 0 0 1 ${T(r0, 0)} Z"/>`
}

// Place one builder at each vertex of an inscribed regular n-gon. This is the
// mon drafting step: outer circle, then inscribe the polygon, then place.
const around = (count, r, fn, startDeg = -90) =>
  [...Array(count)]
    .map((_, i) => {
      const a = startDeg + (i * 360) / count
      const [x, y] = pol(C, C, r, a)
      return fn(x, y, a, i)
    })
    .join('')

/* ============================================================ THE TWELVE */

const ICONS = [
  // Three levels. v1 was concentric rings; now the middle level is a ring of
  // five modules, so the nesting has something IN it.
  ['station-navigator', 'Sensor Station Navigator', 'three levels, five modules', () =>
    ring(C, C, 104) +
    around(5, 60, (x, y) => disc(x, y, 16)) +
    ring(C, C, 26, 16)],

  // A field, four shortlisted. Four opened rings PULLED CLEAR of the field
  // rather than sitting in it: scattered among the dots they just read as
  // noise, with no figure and no ground.
  ['sensor-library', 'Sensor Library', 'a field, four pulled clear', () => {
    const at = [36, 92, 148, 204]
    const edge = at
      .flatMap((y) => at.map((x) => (x > 36 && x < 204 && y > 36 && y < 204 ? '' : disc(x, y, 12))))
      .join('')
    const inner = [
      [88, 88], [152, 88], [88, 152], [152, 152],
    ].map(([x, y]) => ring(x, y, 24, 15)).join('')
    return edge + inner
  }],

  // A fork. Hollow terminal holding a loose dot is the open question; solid
  // terminal is the settled branch. Two rings would lose that contrast.
  ['process-map', 'Research Data Workflow', 'one settled, one open', () =>
    bar('M 120 212 L 120 140', 30) +
    bar('M 120 140 L 80 100', 30) +
    bar('M 120 140 L 160 100', 30) +
    disc(120, 140, 24) +
    ring(56, 76, 36) + disc(56, 76, 8) +
    disc(184, 76, 30)],

  // Many narrowed to one. 7 → 3 → 1, all odd, so the funnel is unmistakable.
  // Grading size alone was far too subtle to read.
  ['guide-search', 'Search for Guide', 'seven narrowed to one', () =>
    [...Array(7)].map((_, i) => disc(30 + i * 30, 44, 8)).join('') +
    dashSeg(40, 78, 200, 78, 6) +
    [60, 120, 180].map((x) => disc(x, 110, 20)).join('') +
    dashSeg(72, 144, 168, 144, 4) +
    ring(120, 188, 34, 22)],

  // Participatory: five equals, nobody at the centre, each with its own view.
  // Small markers sit in the gaps between them.
  ['adhd-codesign', 'Co-Design with Students with ADHD', 'five equals, no centre', () => {
    const R = 28
    const p = [...Array(5)].map((_, i) => pol(C, C, 70, -90 + i * 72))
    const links = p
      .map((a, i) => {
        const b = p[(i + 1) % 5]
        const L = Math.hypot(b[0] - a[0], b[1] - a[1])
        const ux = (b[0] - a[0]) / L
        const uy = (b[1] - a[1]) / L
        // Start and end just inside each ring's outer edge. A centre-to-centre
        // bar would cross the open middle of a hollow ring.
        const t = R - 4
        return bar(
          `M ${n(a[0] + ux * t)} ${n(a[1] + uy * t)} L ${n(b[0] - ux * t)} ${n(b[1] - uy * t)}`,
          WALL,
        )
      })
      .join('')
    return (
      links +
      p.map(([x, y]) => ring(x, y, R, WALL)).join('') +
      around(5, 88, (x, y) => disc(x, y, 9), -54)
    )
  }],

  // Five strata of paper compressed into one marked record.
  ['filling-cabinets', 'Filling Cabinets to Fingertips', 'a stack compressed', () =>
    [180, 156, 132, 108, 84]
      .map((w, i) => bar(`M ${C - w / 2} ${24 + i * 28} H ${C + w / 2}`, WALL))
      .join('') + ring(120, 190, 30, 19)],

  // A heading, and a path running to it: three marks shrinking toward the gap.
  ['peacepath', 'PeacePath', 'a heading, and the path to it', () =>
    arc(C, C, 88, -15, 285, WALL) +
    ring(148, 92, 26, 17) +
    disc(112, 128, 14) +
    disc(86, 154, 9) +
    dashSeg(176, 64, 208, 32, 3)],

  // A plan: a boundary with one way in, a quartered field, one cell occupied.
  ['campus-navigation', 'Navigating Campus Spaces', 'a plan, and the way in', () =>
    arc(C, C, 104, 110, 430, WALL) +
    bar('M 56 120 H 184', WALL) +
    bar('M 120 56 V 184', WALL) +
    disc(158, 82, 16)],

  // Six unequal spokes, v1's proportions scaled to clear a DOTTED containment
  // circle. The dots are the case studies' device, at annotation weight.
  ['intuit-tools', 'Employee Tool Use', 'one hub, unequal use', () => {
    const len = [62, 42, 54, 34, 59, 45]
    const rad_ = [16, 10, 14, 8, 15, 11]
    return (
      len
        .map((L, i) => {
          const a = -90 + i * 60
          const [x0, y0] = pol(C, C, 18, a)
          const [x1, y1] = pol(C, C, L, a)
          return bar(`M ${n(x0)} ${n(y0)} L ${n(x1)} ${n(y1)}`, WALL)
        })
        .join('') +
      len
        .map((L, i) => {
          const [x, y] = pol(C, C, L, -90 + i * 60)
          return disc(x, y, rad_[i])
        })
        .join('') +
      disc(C, C, 22) +
      dashCirc(C, C, 96, 20)
    )
  }],

  // Held from below, with a dashed dome of care above it.
  ['elderease', 'ElderEase', 'held from below', () => {
    const [lx, ly] = pol(120, 112, 76, 160)
    const [rx, ry] = pol(120, 112, 76, 20)
    return (
      arc(120, 112, 76, 20, 160, 28) +
      disc(lx, ly, 18) +
      disc(rx, ry, 18) +
      ring(120, 108, 44, 27) +
      dashArc(120, 112, 76, 200, 340, 9)
    )
  }],

  // v1's bare spiral. The v2 containment ring is gone: Urvi kept the old one.
  // THE ACCENT SYMBOL.
  ['ngma-staircase', 'NGMA Mumbai', 'a rising spiral', () =>
    spiral(C, C, 16, 92, 2.75, 20)],

  // A mark: five petals with smaller ones in the gaps, exactly the Kusuda
  // construction. Five, because the canonical mon flower is five-fold.
  ['sugar-rush', 'Sugar Rush', 'a rosette, five-fold', () =>
    [...Array(5)].map((_, i) => petal(C, C, -90 + i * 72, 30, 98, 48)).join('') +
    [...Array(5)].map((_, i) => petal(C, C, -54 + i * 72, 26, 64, 22)).join('') +
    ring(C, C, 30, 16)],
]

/* ------------------------------------------------------------- assembly */

const wrap = (inner, w = S) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" ` +
  `width="${w}" height="${w}" fill="currentColor">${inner}</svg>`

const OUT = process.argv[2]
if (!OUT) { console.error('usage: node tools/symbols/kit-v3.mjs <outdir>'); process.exit(1) }
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })
for (const [slug, , , fn] of ICONS) {
  fs.writeFileSync(path.join(OUT, `${slug}.svg`), wrap(fn()) + '\n')
}

// The app inlines the geometry rather than fetching twelve files, so
// `currentColor` works for the hover and no path has to be resolved against
// BASE_URL. Copy the result to src/symbols.js. See DESIGN.md §13.8.
fs.writeFileSync(
  path.join(OUT, 'symbols.js'),
  '// GENERATED by tools/symbols/kit-v3.mjs. Do not edit by hand.\n' +
    '// Inner markup of each 240x240 symbol, for a viewBox="0 0 240 240" <svg>.\n' +
    'export const SYMBOLS = {\n' +
    ICONS.map(([slug, , , fn]) => `  '${slug}': ${JSON.stringify(fn())},`).join('\n') +
    '\n}\n',
)

// v1 sits above v2 in every cell, so the change is judged, not guessed.
const V1 = process.argv[3] // optional dir of v1 svgs
const v1svg = (slug, w) => {
  if (!V1) return ''
  const f = path.join(V1, `${slug}.svg`)
  if (!fs.existsSync(f)) return ''
  return fs.readFileSync(f, 'utf8').replace(/width="240" height="240"/, `width="${w}" height="${w}"`)
}

const cell = ([slug, label, says, fn]) =>
  `<figure style="margin:0;display:flex;flex-direction:column;gap:8px;align-items:center;width:196px">
     <div style="display:flex;gap:14px;align-items:center">
       <div style="opacity:.3">${v1svg(slug, 62)}</div>
       ${wrap(fn(), 150)}
     </div>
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
<body style="margin:0;padding:36px;background:#f1f1ef;color:#111;font:13px/1.4 -apple-system,sans-serif">
<div style="opacity:.45;margin-bottom:16px">previous version small and pale at left of each pair · this version large</div>
<div style="display:grid;grid-template-columns:repeat(4,196px);gap:30px 20px">
${ICONS.map(cell).join('')}
</div>
<div style="margin-top:44px;display:flex;flex-direction:column;gap:22px">
  <div><div style="opacity:.45;margin-bottom:8px">136px</div>${strip(136)}</div>
  <div><div style="opacity:.45;margin-bottom:8px">88px</div>${strip(88)}</div>
  <div><div style="opacity:.45;margin-bottom:8px">48px</div>${strip(48)}</div>
</div></body></html>\n`,
)

console.log(`${ICONS.length} symbols -> ${OUT}`)
