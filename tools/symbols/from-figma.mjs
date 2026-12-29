// Builds src/symbols.js and src/symbolInk.js from the Figma export of the
// twelve landing marks, art/symbols/landing-marks-v4.svg.
//
// WHY THIS REPLACED THE GENERATOR
// kit-v3.mjs drew the marks from a primitive kit and was the source of truth
// until 2026-12-28, when Urvi reworked them by hand in Figma. The Figma file
// is ahead of the kit now, so the export is the source and this reads it.
// kit-v3.mjs is kept for the history in DESIGN.md Section 13.6, not to be run.
//
// WHY THE PATHS ARE NOT RECALCULATED
// Each mark is emitted with its path data exactly as Figma wrote it, in the
// export's own 1287x458 coordinates, and the mark's ink box becomes its
// viewBox (see Marks.jsx). Nothing is translated or scaled, so no arc or
// curve can be rounded into a different shape, and the stroke widths Urvi set
// by hand survive untouched.
//
// WHAT IS REWRITTEN, AND WHY
//   fill="black"   -> dropped.  The wrapper sets fill="currentColor", which is
//                     what lets a mark take its hover colour. A literal black
//                     would pin it.
//   stroke="black" -> currentColor, same reason.
//   fill="white"   -> var(--m-paper). Figma knocks a stroke out from behind a
//                     node by painting white over it. White on the page's grey
//                     ground reads as a pale blob, and on hover it would stay
//                     white while the mark went colour. The paper token keeps
//                     it a hole at rest and a hole on hover.
//   stroked paths get an explicit fill="none". In the export they inherit it
//                     from the root <svg>; inside our wrapper they would
//                     inherit fill="currentColor" instead and flood solid.
//
// RUN:  npm run symbols:build     (needs Google Chrome, for the ink boxes)
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..', '..')
const SRC = join(ROOT, 'art', 'symbols', 'landing-marks-v4.svg')

// Document order in the export: six across, then six across.
const SLUGS = [
  ['station-navigator', 'sensor-library', 'process-map', 'guide-search', 'adhd-codesign', 'filling-cabinets'],
  ['peacepath', 'campus-navigation', 'intuit-tools', 'elderease', 'ngma-staircase', 'sugar-rush'],
]
const ROW_SPLIT = 230

const CHROME = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(existsSync)
if (!CHROME) { console.error('from-figma: no Chrome found.'); process.exit(1) }

const svg = readFileSync(SRC, 'utf8')
const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim()
const viewBox = svg.match(/viewBox="([^"]+)"/)[1]
const paths = inner.match(/<path\b[^>]*\/>/g) || []

// --- stroke-aware ink box per path, measured in a browser -------------------
// getBBox() is fill geometry only and getBoundingClientRect() leaves stroke
// out on SVG elements in Chrome, so half the stroke width is added here. Every
// stroke in the kit is round-capped, so half the width is the exact overhang.
const page = `<!doctype html><meta charset="utf-8"><body><pre id="o"></pre><script>
const host = document.createElement('div'); document.body.appendChild(host)
host.innerHTML = ${JSON.stringify(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${inner}</svg>`)}
const out = []
for (const el of host.querySelectorAll('path')) {
  const b = el.getBBox(), cs = getComputedStyle(el)
  const sw = cs.stroke && cs.stroke !== 'none' ? (parseFloat(cs.strokeWidth) || 0) / 2 : 0
  out.push({ x: b.x - sw, y: b.y - sw, w: b.width + sw * 2, h: b.height + sw * 2 })
}
document.getElementById('o').textContent = 'BB' + JSON.stringify(out)
<\/script>`

const dir = mkdtempSync(join(tmpdir(), 'from-figma-'))
const file = join(dir, 'measure.html')
writeFileSync(file, page)
let dom
try {
  dom = execFileSync(CHROME, ['--headless', '--disable-gpu', '--no-sandbox',
    '--virtual-time-budget=8000', '--dump-dom', 'file://' + file],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
} finally { rmSync(dir, { recursive: true, force: true }) }

const hit = dom.match(/BB(\[.*?\])<\/pre>/s)
if (!hit) { console.error('from-figma: Chrome returned no measurement.'); process.exit(1) }
const boxes = JSON.parse(hit[1])
if (boxes.length !== paths.length) {
  console.error(`from-figma: ${paths.length} paths but ${boxes.length} boxes.`); process.exit(1)
}

// --- cluster into two rows, then six columns per row ------------------------
const rows = [[], []]
paths.forEach((p, i) => rows[boxes[i].y + boxes[i].h / 2 < ROW_SPLIT ? 0 : 1].push({ p, b: boxes[i], i }))

const clean = p => {
  let s = p
  const hasStroke = /\sstroke="/.test(s)
  const hasFill = /\sfill="/.test(s)
  s = s.replace(/\s*fill="black"/g, '')
  s = s.replace(/stroke="black"/g, 'stroke="currentColor"')
  s = s.replace(/fill="white"/g, 'fill="var(--m-paper, #f5f5f5)"')
  if (hasStroke && !hasFill) s = s.replace(/^<path\b/, '<path fill="none"')
  return s
}

const symbols = {}, ink = {}
rows.forEach((items, r) => {
  items.sort((a, b) => (a.b.x + a.b.w / 2) - (b.b.x + b.b.w / 2))
  const gaps = []
  for (let k = 1; k < items.length; k++) {
    gaps.push({ k, gap: items[k].b.x - Math.max(...items.slice(0, k).map(it => it.b.x + it.b.w)) })
  }
  const cuts = new Set(gaps.sort((a, b) => b.gap - a.gap).slice(0, 5).map(g => g.k))
  const groups = []
  let cur = []
  items.forEach((it, k) => { if (cuts.has(k) && cur.length) { groups.push(cur); cur = [] } cur.push(it) })
  groups.push(cur)
  if (groups.length !== 6) { console.error(`from-figma: row ${r} split into ${groups.length}, not 6.`); process.exit(1) }
  groups.forEach((g, c) => {
    const slug = SLUGS[r][c]
    const rn = n => Math.round(n * 100) / 100
    ink[slug] = {
      x: rn(Math.min(...g.map(it => it.b.x))), y: rn(Math.min(...g.map(it => it.b.y))),
      w: rn(Math.max(...g.map(it => it.b.x + it.b.w)) - Math.min(...g.map(it => it.b.x))),
      h: rn(Math.max(...g.map(it => it.b.y + it.b.h)) - Math.min(...g.map(it => it.b.y))),
    }
    symbols[slug] = g.sort((a, b) => a.i - b.i).map(it => clean(it.p)).join('')
  })
})

const order = SLUGS.flat()
writeFileSync(join(ROOT, 'src', 'symbols.js'),
  `// GENERATED by tools/symbols/from-figma.mjs from art/symbols/landing-marks-v4.svg.
// Do not edit by hand: edit the Figma file, re-export, and run npm run symbols:build.
//
// Inner markup of each mark, in the export's own coordinates. Each one's
// viewBox is its ink box in src/symbolInk.js, NOT a shared square, so that
// every mark can be drawn to the same ink height. See DESIGN.md \u00a713.8.
export const SYMBOLS = {
${order.map(k => `  '${k}': ${JSON.stringify(symbols[k])},`).join('\n')}
}
`)

writeFileSync(join(ROOT, 'src', 'symbolInk.js'),
  `// GENERATED by tools/symbols/from-figma.mjs. Do not edit by hand.
//
// The drawn extent of each mark, stroke included, in the coordinates of
// art/symbols/landing-marks-v4.svg. Used as the mark's viewBox so that every
// one can be rendered to the same ink height and the grid reads as one
// weight. See DESIGN.md \u00a713.8 and \u00a713.10.
export const INK = {
${order.map(k => `  '${k}': { x: ${ink[k].x}, y: ${ink[k].y}, w: ${ink[k].w}, h: ${ink[k].h} },`).join('\n')}
}
`)

console.log(`from-figma: wrote src/symbols.js and src/symbolInk.js for ${order.length} marks`)
for (const k of order) {
  console.log(`  ${k.padEnd(20)} ink ${ink[k].w.toFixed(1).padStart(6)} x ${ink[k].h.toFixed(1).padStart(6)}`)
}
