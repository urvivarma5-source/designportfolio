// Twelve project symbols, drawn to one system. See DESIGN.md §14.
//
// The spec every icon obeys:
//   artboard 240x240 · live area 208 (16..224) · 8px construction grid
//   stroke 14, round cap, round join · circle keyline 208 · square keyline 192
//   no gap, counter or hole below 14 · angles at 0/45/90 · true circular arcs
//
// Colour is NOT baked in. Everything is currentColor so CSS owns the palette,
// the one accent icon and every hover state.
//
// Holes are subpaths of a single `fill-rule="evenodd"` path rather than white
// shapes painted on top, because a white shape only works on a white ground and
// this set has to survive a colour change.
//
//   node tools/symbols/draw.mjs <outdir>

import fs from 'node:fs'
import path from 'node:path'

const S = 240
const SW = 14 // the one stroke weight

/* ---------------------------------------------------------------- helpers */

// A circle as path data, so it can be a subpath of an evenodd compound path.
const cp = (cx, cy, r) =>
  `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`

// Rounded rectangle as path data.
const rp = (x, y, w, h, r) =>
  `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `V ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} ` +
  `A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`

// A filled compound path. Later subpaths punch holes in earlier ones.
const solid = (...d) => `<path fill-rule="evenodd" d="${d.join(' ')}"/>`

// A stroked path. Never filled.
const line = (d, w = SW) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" ` +
  `stroke-linecap="round" stroke-linejoin="round"/>`

// A stroked circle.
const ring = (cx, cy, r, w = SW) => line(cp(cx, cy, r), w)

// Polar helper: angle in degrees, screen coords (y down).
const pol = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
}
const n = (v) => Math.round(v * 100) / 100

/* ------------------------------------------------------------- the twelve */

const ICONS = {}

// 1. MATRYOSHKA — Making a Sensor Station Navigable.
// Solid silhouette, face and apron knocked out, eyes filled back in by evenodd.
ICONS['matryoshka'] = () => {
  const body =
    'M 56 216 ' +
    'C 42 172 46 128 72 100 ' +
    'A 48 48 0 1 1 168 100 ' +
    'C 194 128 198 172 184 216 Z'
  return solid(
    body,
    cp(120, 98, 30), // face, knocked out
    cp(120, 172, 28), // apron, knocked out
    cp(105, 94, 7), // eye, filled again (odd nesting depth)
    cp(135, 94, 7),
  )
}

// 2. SWATCH FAN — A Library You Can Compare Sensors In.
// Seven blades on a rivet. The reference's sunburst is built the same way.
ICONS['swatch-fan'] = () => {
  const px = 120
  const py = 200
  const out = []
  const N = 7
  for (let i = 0; i < N; i++) {
    const deg = -162 + (124 / (N - 1)) * i
    const [x1, y1] = pol(px, py, 46, deg)
    const [x2, y2] = pol(px, py, 170, deg)
    out.push(line(`M ${n(x1)} ${n(y1)} L ${n(x2)} ${n(y2)}`, 20))
  }
  out.push(solid(cp(px, py, 18)))
  return out.join('')
}

// 3. DOMINO — Mapping a Research Data Workflow.
// Replaces the ring binder: its rings and mechanism were all below stroke size.
ICONS['domino'] = () =>
  [
    line(rp(64, 24, 112, 192, 20)),
    line('M 64 120 H 176'),
    solid(cp(96, 72, 17), cp(144, 72, 17), cp(120, 168, 20)),
  ].join('')

// 4. STACKED VOLUMES — Building a Robust Search Experience.
// Staggered, not aligned. Each bar carries a knocked-out spine slot.
ICONS['volumes'] = () => {
  const bar = (x, y, w, flip) =>
    solid(
      rp(x, y, w, 48, 10),
      rp(flip ? x + w - 30 : x + 16, y + 14, 14, 20, 7),
    )
  return [bar(32, 40, 176, false), bar(24, 102, 192, true), bar(44, 164, 160, false)].join('')
}

// 5. TWIST TIMER — Co-Designing with Students with ADHD.
ICONS['twist-timer'] = () => {
  const cx = 120
  const cy = 140
  const r = 76
  const [ax, ay] = pol(cx, cy, 52, -90)
  const [bx, by] = pol(cx, cy, 52, -18)
  return [
    solid(rp(104, 20, 32, 28, 10)),
    ring(cx, cy, r),
    solid(`M ${cx} ${cy} L ${n(ax)} ${n(ay)} A 52 52 0 0 1 ${n(bx)} ${n(by)} Z`),
  ].join('')
}

// 6. FILING CABINET — Filling Cabinets to Fingertips.
// One drawer pulled out. The asymmetry is what stops it reading as a box.
ICONS['filing-cabinet'] = () =>
  [
    solid(
      rp(24, 32, 152, 184, 12),
      rp(24, 88, 152, 14, 7), // drawer gap, knocked out
      rp(24, 162, 152, 14, 7),
    ),
    solid(
      rp(176, 104, 44, 54, 12), // the open drawer
      rp(192, 118, 14, 26, 7), // its handle, knocked out
    ),
  ].join('')

// 7. COMPASS — PeacePath.
// No cardinal letters: they sit far below the stroke weight.
ICONS['compass'] = () =>
  [
    ring(120, 120, 97),
    solid('M 120 48 L 156 120 L 120 120 Z'), // north, solid
    line('M 120 192 L 84 120 L 120 120 Z'), // south, hollow
  ].join('')

// 8. FOLDED MAP — Navigating Campus Spaces.
// Replaces the scroll: rolled ends are spirals, which turn to mud at 14px.
ICONS['folded-map'] = () =>
  [
    line(
      'M 24 56 L 88 80 L 152 56 L 216 80 L 216 200 L 152 176 L 88 200 L 24 176 Z',
    ),
    line('M 88 80 V 200'),
    line('M 152 56 V 176'),
  ].join('')

// 9. WRENCH — Mapping Employee Tool Use at Intuit.
// Replaces the swiss army knife, which had too many parts to survive.
ICONS['wrench'] = () => {
  const hx = 178
  const hy = 62
  const R = 42
  const notch = []
  // An open-end head: ring with a V cut toward the top-right 45.
  for (const d of [-67, -23]) notch.push(pol(hx, hy, R + 10, d))
  return [
    line('M 78 162 L 162 78', 36),
    solid(
      cp(hx, hy, R),
      cp(hx, hy, 20),
      `M ${n(notch[0][0])} ${n(notch[0][1])} L ${n(notch[1][0])} ${n(notch[1][1])} ` +
        `L ${hx} ${hy} Z`, // the opening
    ),
  ].join('')
}

// 10. READING GLASSES — ElderEase.
ICONS['reading-glasses'] = () =>
  [
    ring(66, 132, 36),
    ring(174, 132, 36),
    line('M 102 126 Q 120 104 138 126'),
    line('M 42 108 L 26 92'),
    line('M 198 108 L 214 92'),
  ].join('')

// 11. STAIRCASE — Redesigning the NGMA Mumbai Website.
// The case study's own motif. This is the one that carries the accent colour.
ICONS['staircase'] = () =>
  solid(
    'M 24 216 V 168 H 72 V 120 H 120 V 72 H 168 V 24 H 216 V 216 Z',
    rp(56, 188, 14, 14, 7),
  )

// 12. SWEET JAR — Branding for Sugar Rush.
ICONS['sweet-jar'] = () =>
  [
    solid(rp(36, 30, 168, 36, 14)),
    line(rp(48, 78, 144, 138, 28)),
    solid(cp(95, 126, 18), cp(145, 126, 18), cp(120, 174, 18)),
  ].join('')

/* --------------------------------------------------------------- assembly */

const wrap = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" ` +
  `width="${S}" height="${S}" fill="currentColor">${inner}</svg>\n`

const OUT = process.argv[2]
if (!OUT) {
  console.error('usage: node tools/symbols/draw.mjs <outdir>')
  process.exit(1)
}
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

const names = Object.keys(ICONS)
for (const name of names) {
  fs.writeFileSync(path.join(OUT, `${name}.svg`), wrap(ICONS[name]()))
}

// A contact sheet, so the set is judged together and at the size it ships at.
const cell = (nm, px) =>
  `<figure style="margin:0"><div style="width:${px}px;height:${px}px">` +
  wrap(ICONS[nm]()).replace('width="240" height="240"', 'width="100%" height="100%"') +
  `</div></figure>`

const row = (px, gap) =>
  `<div style="display:grid;grid-template-columns:repeat(6,${px}px);gap:${gap}px">` +
  names.map((nm) => cell(nm, px)).join('') +
  `</div>`

fs.writeFileSync(
  path.join(OUT, 'sheet.html'),
  `<!DOCTYPE html><html><head><meta charset="utf-8"><title>symbols</title></head>
<body style="margin:0;padding:48px;background:#f1f1ef;color:#000;font:13px/1.4 -apple-system,sans-serif">
<div style="display:flex;flex-direction:column;gap:56px;align-items:flex-start">
  <div><div style="margin-bottom:14px;opacity:.5">190px — wide desktop</div>${row(190, 40)}</div>
  <div><div style="margin-bottom:14px;opacity:.5">136px — 1440 desktop</div>${row(136, 28)}</div>
  <div><div style="margin-bottom:14px;opacity:.5">88px — phone</div>${row(88, 18)}</div>
  <div><div style="margin-bottom:14px;opacity:.5">48px — stress test</div>${row(48, 12)}</div>
</div></body></html>\n`,
)

console.log(`${names.length} symbols -> ${OUT}`)
console.log(names.join(' · '))
