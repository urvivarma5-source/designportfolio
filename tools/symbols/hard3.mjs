// The three hardest symbols, two variants each.
//
// v1 failed for a diagnosable reason in each case, recorded here so the same
// mistake is not made twice:
//
//   swatch fan   thin spikes off a small rivet read as a firework. A fan deck
//                is WIDE chips with NARROW gaps, and it is asymmetric: a
//                symmetric fan cannot fill a square without running off it.
//   cabinet      a short protrusion on a squat box reads as a mug handle. A
//                cabinet needs tall-and-narrow proportions and visible handles
//                on every drawer.
//   wrench       the jaw was cut as a wedge from the centre, which makes a
//                sparkle. An open end is a PARALLEL-SIDED slot, so the cut is
//                a capsule, not a triangle.
//
//   node tools/symbols/hard3.mjs <outdir>

import fs from 'node:fs'
import path from 'node:path'

const S = 240
const SW = 14

const cp = (cx, cy, r) =>
  `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`

const rp = (x, y, w, h, r) =>
  `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `V ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} ` +
  `A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`

const solid = (...d) => `<path fill-rule="evenodd" d="${d.join(' ')}"/>`
const line = (d, w = SW) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" ` +
  `stroke-linecap="round" stroke-linejoin="round"/>`

const rad = (d) => (d * Math.PI) / 180
const pol = (cx, cy, r, d) => [cx + Math.cos(rad(d)) * r, cy + Math.sin(rad(d)) * r]
const n = (v) => Math.round(v * 100) / 100

// An annular sector: the chip shape of a real fan deck.
const sector = (cx, cy, r0, r1, a0, a1) => {
  const [x0, y0] = pol(cx, cy, r0, a0)
  const [x1, y1] = pol(cx, cy, r0, a1)
  const [x2, y2] = pol(cx, cy, r1, a1)
  const [x3, y3] = pol(cx, cy, r1, a0)
  return (
    `M ${n(x0)} ${n(y0)} A ${r0} ${r0} 0 0 1 ${n(x1)} ${n(y1)} ` +
    `L ${n(x2)} ${n(y2)} A ${r1} ${r1} 0 0 0 ${n(x3)} ${n(y3)} Z`
  )
}

// A capsule between two points, as path data, for use as a KNOCKOUT.
// This is the shape an open-end jaw actually cuts: parallel sides, round base.
const capsule = (x0, y0, x1, y1, w) => {
  const dx = x1 - x0
  const dy = y1 - y0
  const L = Math.hypot(dx, dy)
  const ux = dx / L
  const uy = dy / L
  const px = -uy * (w / 2)
  const py = ux * (w / 2)
  return (
    `M ${n(x0 + px)} ${n(y0 + py)} L ${n(x1 + px)} ${n(y1 + py)} ` +
    `A ${w / 2} ${w / 2} 0 0 1 ${n(x1 - px)} ${n(y1 - py)} ` +
    `L ${n(x0 - px)} ${n(y0 - py)} ` +
    `A ${w / 2} ${w / 2} 0 0 1 ${n(x0 + px)} ${n(y0 + py)} Z`
  )
}

/* ------------------------------------------------------------------ fan */

// A. Annular chips, asymmetric. Pivot bottom-left, deck opening up and right.
const fanA = () => {
  const px = 52
  const py = 196
  const out = []
  for (let i = 0; i < 6; i++) {
    const c = -95 + i * 20
    out.push(solid(sector(px, py, 34, 168, c - 7.5, c + 7.5)))
  }
  out.push(solid(cp(px, py, 24), cp(px, py, 8)))
  return out.join('')
}

// B. Separate rounded chips, flat ends. Reads more like a Pantone deck.
const fanB = () => {
  const px = 52
  const py = 196
  const out = []
  for (let i = 0; i < 6; i++) {
    const c = -95 + i * 20
    const [x0, y0] = pol(px, py, 36, c)
    const [x1, y1] = pol(px, py, 166, c)
    out.push(line(`M ${n(x0)} ${n(y0)} L ${n(x1)} ${n(y1)}`, 30))
  }
  out.push(solid(cp(px, py, 26), cp(px, py, 9)))
  return out.join('')
}

/* -------------------------------------------------------------- cabinet */

// A. Outlined carcass, middle drawer pulled out as a solid mass.
const cabA = () =>
  [
    line(rp(32, 24, 128, 192, 12)),
    solid(rp(72, 56, 48, 14, 7)), // top drawer handle
    solid(rp(72, 176, 48, 14, 7)), // bottom drawer handle
    solid(
      rp(46, 100, 170, 56, 12), // the pulled drawer
      rp(180, 116, 14, 24, 7), // its handle, knocked out
    ),
  ].join('')

// B. Solid carcass, every drawer face and handle knocked out.
const cabB = () =>
  solid(
    rp(56, 24, 128, 192, 12),
    rp(56, 86, 128, 14, 7), // drawer gaps
    rp(56, 150, 128, 14, 7),
    rp(96, 48, 48, 14, 7), // handles
    rp(96, 112, 48, 14, 7),
    rp(96, 182, 48, 14, 7),
  )

/* --------------------------------------------------------------- wrench */

// A. Combination: closed box end, open end. Jaw cut as a capsule.
const wrenchA = () => {
  const [bx, by] = [70, 170]
  const [ox, oy] = [178, 62]
  const [jx, jy] = pol(ox, oy, 72, -45)
  return [
    line(`M ${bx} ${by} L ${ox} ${oy}`, 32),
    solid(cp(bx, by, 38), cp(bx, by, 18)), // box end
    solid(cp(ox, oy, 42), capsule(ox, oy, jx, jy, 26)), // open end
  ].join('')
}

// B. Double open end. Two jaws doubles the signal.
const wrenchB = () => {
  const [ax, ay] = [58, 182]
  const [bx, by] = [182, 58]
  const [p, q] = pol(ax, ay, 66, 135)
  const [r, s] = pol(bx, by, 66, -45)
  return [
    line(`M ${ax} ${ay} L ${bx} ${by}`, 30),
    solid(cp(ax, ay, 38), capsule(ax, ay, p, q, 24)),
    solid(cp(bx, by, 38), capsule(bx, by, r, s, 24)),
  ].join('')
}

/* ------------------------------------------------------------- assembly */

const SET = [
  ['swatch-fan A · annular chips', fanA],
  ['swatch-fan B · flat chips', fanB],
  ['cabinet A · drawer out', cabA],
  ['cabinet B · solid, knocked out', cabB],
  ['wrench A · combination', wrenchA],
  ['wrench B · double open end', wrenchB],
]

const wrap = (inner, w = S) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" ` +
  `width="${w}" height="${w}" fill="currentColor">${inner}</svg>`

const OUT = process.argv[2]
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

for (const [label, fn] of SET) {
  const slug = label.split(' ')[0] + '-' + label.split(' ')[1]
  fs.writeFileSync(path.join(OUT, `${slug}.svg`), wrap(fn()) + '\n')
}

const col = ([label, fn]) =>
  `<div style="display:flex;flex-direction:column;gap:14px;align-items:center">
     ${wrap(fn(), 190)}
     <div style="display:flex;gap:20px;align-items:flex-end">${wrap(fn(), 88)}${wrap(fn(), 48)}</div>
     <div style="opacity:.55;font-size:12px">${label}</div>
   </div>`

fs.writeFileSync(
  path.join(OUT, 'sheet.html'),
  `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:44px;background:#f1f1ef;color:#111;font:13px/1.4 -apple-system,sans-serif">
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:52px 72px;max-width:980px">
${SET.map(col).join('')}
</div></body></html>\n`,
)

console.log(`${SET.length} variants -> ${OUT}`)
