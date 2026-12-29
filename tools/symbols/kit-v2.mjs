// FROZEN v2. Do not edit: kit-v3.mjs supersedes this. Kept so v2 can be
// regenerated for comparison. Output is checked in at art/symbols/v2/.
// Twelve project symbols, v2. See DESIGN.md §14. v1 is frozen at kit-v1.mjs.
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
//   node tools/symbols/kit-v2.mjs <outdir>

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
    [60, 120, 180].map((x) => disc(x, 112, 20)).join('') +
    ring(120, 188, 34, 22)],

  // Participatory: five equals, nobody at the centre, each with its own view.
  // Small markers sit in the gaps between them.
  ['adhd-codesign', 'Co-Design with Students with ADHD', 'five equals, no centre', () => {
    const p = [...Array(5)].map((_, i) => pol(C, C, 70, -90 + i * 72))
    const links = p
      .map((a, i) => {
        const b = p[(i + 1) % 5]
        return bar(`M ${n(a[0])} ${n(a[1])} L ${n(b[0])} ${n(b[1])}`, WALL)
      })
      .join('')
    return (
      links +
      p.map(([x, y]) => ring(x, y, 26, 16)).join('') +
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
    disc(86, 154, 9)],

  // A plan: a boundary with one way in, a quartered field, one cell occupied.
  ['campus-navigation', 'Navigating Campus Spaces', 'a plan, and the way in', () =>
    arc(C, C, 104, 110, 430, WALL) +
    bar('M 56 120 H 184', WALL) +
    bar('M 120 56 V 184', WALL) +
    disc(158, 82, 16)],

  // One hub, five spokes of unequal reach: what actually got used.
  ['intuit-tools', 'Employee Tool Use', 'one hub, unequal use', () => {
    const len = [78, 50, 68, 44, 62]
    const rr = [20, 12, 17, 10, 15]
    return (
      len
        .map((L, i) => {
          const a = -90 + i * 72
          const [x0, y0] = pol(C, C, 24, a)
          const [x1, y1] = pol(C, C, L, a)
          return bar(`M ${n(x0)} ${n(y0)} L ${n(x1)} ${n(y1)}`, WALL)
        })
        .join('') +
      len
        .map((L, i) => {
          const [x, y] = pol(C, C, L, -90 + i * 72)
          return disc(x, y, rr[i])
        })
        .join('') +
      ring(C, C, 26, 16)
    )
  }],

  // Held from below. The cradle gets knobbed terminals; the held thing is
  // punched, so it has an inside.
  ['elderease', 'ElderEase', 'held from below', () => {
    const [lx, ly] = pol(120, 112, 76, 160)
    const [rx, ry] = pol(120, 112, 76, 20)
    return (
      arc(120, 112, 76, 20, 160, 28) +
      disc(lx, ly, 18) +
      disc(rx, ry, 18) +
      ring(120, 108, 44, 27)
    )
  }],

  // The gallery's staircase as a drafted volute, now sealed in a ring.
  // THE ACCENT SYMBOL.
  ['ngma-staircase', 'NGMA Mumbai', 'a rising spiral, sealed', () =>
    ring(C, C, 104) + spiral(C, C, 12, 66, 2.75, 18)],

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
if (!OUT) { console.error('usage: node tools/symbols/kit-v2.mjs <outdir>'); process.exit(1) }
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })
for (const [slug, , , fn] of ICONS) {
  fs.writeFileSync(path.join(OUT, `${slug}.svg`), wrap(fn()) + '\n')
}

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
<div style="opacity:.45;margin-bottom:16px">v1 small and pale at left of each pair · v2 large</div>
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
