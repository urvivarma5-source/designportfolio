// The wrench, take three. Plus the two winners from take two, for comparison.
//
// WHY TAKE TWO FAILED, and the rule that comes out of it:
//
//   An open end was cut as a capsule knocked out of a disc, inside one
//   fill-rule="evenodd" path. Evenodd counts crossings, so the part of the
//   capsule lying OUTSIDE the disc has a count of 1 and paints solid. That
//   stray lobe is the "sparkle" spike.
//
//   RULE: a knockout may never extend past its parent shape. Where a cut has
//   to reach the edge (any open jaw, slot or notch), trace the whole silhouette
//   as one outline instead.
//
// The jaw is therefore built as a single closed outline: a stadium along the
// handle axis with a parallel-sided slot running out through its end. A disc
// with a straight slot is wrong anyway, because the prongs come to knife
// points; a stadium gives them parallel sides and blunt tips, like a real one.
//
//   node tools/symbols/wrench.mjs <outdir>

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

// An open-end jaw as ONE closed outline.
//   (cx,cy) back-centre, where the handle enters · deg points at the opening
//   R half-width of the head · h half-width of the slot · L length of the body
// Every arc is swept 0 because the whole outline is traced one way round.
const jaw = (cx, cy, deg, R, h, L, s = h) => {
  const w = Math.sqrt(R * R - h * h)
  const c = Math.cos(rad(deg))
  const sn = Math.sin(rad(deg))
  const T = (x, y) => `${n(cx + x * c - y * sn)} ${n(cy + x * sn + y * c)}`
  return (
    `M ${T(L + w, -h)} ` +
    `A ${R} ${R} 0 0 0 ${T(L, -R)} ` + // round the upper prong tip
    `L ${T(0, -R)} ` + //                 upper outer edge
    `A ${R} ${R} 0 0 0 ${T(0, R)} ` + //  back cap, under the handle
    `L ${T(L, R)} ` + //                  lower outer edge
    `A ${R} ${R} 0 0 0 ${T(L + w, h)} ` + // round the lower prong tip
    `L ${T(s, h)} ` + //                  into the slot
    `A ${h} ${h} 0 0 1 ${T(s, -h)} ` + // the slot floor (concave: opposite sweep)
    `Z`
  )
}

/* --------------------------------------------------------------- wrenches */

// C. Combination: closed box end, open jaw.
const wrenchC = () =>
  [
    line('M 98 142 L 158 82', 30),
    solid(cp(74, 166, 38), cp(74, 166, 17)),
    solid(jaw(158, 82, -45, 40, 14, 32)),
  ].join('')

// D. Double open end. Two jaws, so nothing else it could be.
const wrenchD = () =>
  [
    line('M 92 148 L 148 92', 28),
    solid(jaw(92, 148, 135, 36, 13, 28)),
    solid(jaw(148, 92, -45, 36, 13, 28)),
  ].join('')

/* ----------------------------------------------------- the two that worked */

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

const fanA = () => {
  const out = []
  for (let i = 0; i < 6; i++) {
    const c = -95 + i * 20
    out.push(solid(sector(52, 196, 34, 168, c - 7.5, c + 7.5)))
  }
  out.push(solid(cp(52, 196, 24), cp(52, 196, 8)))
  return out.join('')
}

const cabB = () =>
  solid(
    rp(56, 24, 128, 192, 12),
    rp(56, 86, 128, 14, 7),
    rp(56, 150, 128, 14, 7),
    rp(96, 48, 48, 14, 7),
    rp(96, 112, 48, 14, 7),
    rp(96, 182, 48, 14, 7),
  )

/* ------------------------------------------------------------- assembly */

const SET = [
  ['wrench C · box end + jaw', wrenchC],
  ['wrench D · double jaw', wrenchD],
  ['swatch-fan A · kept', fanA],
  ['cabinet B · kept', cabB],
]

const wrap = (inner, w = S) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" ` +
  `width="${w}" height="${w}" fill="currentColor">${inner}</svg>`

const OUT = process.argv[2]
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })
for (const [label, fn] of SET) {
  fs.writeFileSync(path.join(OUT, label.split(' ')[0] + label.split(' ')[1] + '.svg'), wrap(fn()) + '\n')
}

const col = ([label, fn]) =>
  `<div style="display:flex;flex-direction:column;gap:12px;align-items:center">
     ${wrap(fn(), 190)}
     <div style="display:flex;gap:20px;align-items:flex-end">${wrap(fn(), 88)}${wrap(fn(), 48)}</div>
     <div style="opacity:.55;font-size:12px">${label}</div>
   </div>`

fs.writeFileSync(
  path.join(OUT, 'sheet.html'),
  `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:40px;background:#f1f1ef;color:#111;font:13px/1.4 -apple-system,sans-serif">
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:44px 64px;max-width:900px">
${SET.map(col).join('')}
</div></body></html>\n`,
)
console.log(`${SET.length} -> ${OUT}`)
