// THE SCATTER
// ---------------------------------------------------------------------------
// Fourteen objects loose on a white field, after aryabhushan.com, which Urvi
// asked for by name (2026-12-23). No shelf, no room, no bench, no figure,
// no scenery, no motion: just the objects.
//
// What the reference does, measured off the live page at 1440x900:
//
//  * Eleven objects in a jittered four-by-three grid. It is a grid, which is
//    why it reads as deliberate, and every slot is nudged off it, which is
//    why it does not read as a grid.
//  * Art between 76 and 217 pixels, drawn at 1:1. The size range is wide and
//    it is what keeps the field from looking like an icon sheet.
//  * A numbered badge at each object's top left. Eleven of them, in reading
//    order. That device is what makes a scatter read as an index.
//  * The name and one sentence of bio sit in the scatter as a fifteenth
//    object, bottom left, not as a header band.
//  * One screen. The document is exactly the viewport height; nothing scrolls.
//  * Nothing moves. No CSS animation anywhere on the page.
//  * Hover blurs everything but the one object, hard, and its name and blurb
//    appear under it. No tint, no dimming, no colour change.
//
// Ours differs in one forced way: every object came off a 64x64 grid, so the
// intrinsic sizes barely vary. The range has to come from the display scale
// instead, and it is 2x or 3x only. A fractional scale on pixel art gives
// some source pixels two screen pixels and their neighbours three, and the
// object visibly wobbles.
//
// Positions are the object's CENTRE as a percentage of the field, so an
// object scales about its own middle and a percentage stays meaningful when
// the viewport is not 1440x900.
//
// src/scatterManifest.json is written from here. Never edit one alone.

const { P, K, box } = require('./kit.cjs')
const { OBJ } = require('./objects.cjs')

// The field the percentages were authored against. Only the preview uses the
// pixels; the page uses the percentages.
const FW = 1440, FH = 900

// name, centre x%, centre y%, display scale
// Ordered top-left to bottom-right: the badge number is the index, so the
// order here is the order a reader counts them in.
const LAYOUT = [
  ['matryoshka',         10, 17, 4],
  ['swatch-fan',         29, 22, 3],
  ['ring-binder',        46, 14, 3],
  ['guide-volumes',      64, 25, 3],
  ['twist-timer',        84, 15, 4],
  ['brass-compass',      12, 50, 3],
  ['scroll-map',         32, 56, 4],
  ['swiss-army-knife',   52, 47, 3],
  ['reading-glasses',    72, 58, 3],
  ['filing-cabinet',     89, 45, 3],
  ['sweet-jar',          40, 86, 3],
  ['film-canister',      56, 76, 3],
  ['passport',           70, 88, 2],
  ['framed-canvas',      88, 80, 4],
]

// The name block, as a slot in the scatter. Left edge, not centre: it is a
// paragraph and it sets ragged right.
const NAME = { x: 4.5, y: 74, w: 24 }

const LINK = {
  'matryoshka':       ['/work/smarter-station-navigator', 'Making a Sensor Station Navigable', 'Product design for the SMARTER sensor station.'],
  'swatch-fan':       ['/work/smarter-sensor-library', 'A Library You Can Compare Sensors In', 'A component library built for comparison.'],
  'ring-binder':      ['/work/smarter-ehie-process-map', 'Mapping a Research Data Workflow', 'Nine diagrams that settled a workflow.'],
  'guide-volumes':    ['/work/search-experience-for-guide', 'Building a Robust Search Experience', 'Search for Guide, in two parts.'],
  'twist-timer':      ['/work/co-design-with-students-with-adhd', 'Co-Designing with Students with ADHD', 'Graduate students as design partners.'],
  'filing-cabinet':   ['/work/filling-cabinets-to-fingertips', 'Filling Cabinets to Fingertips', 'Paper records onto a phone.'],
  'brass-compass':    ['/work/ux-research-and-design-with-ai', 'PeacePath', 'AI augmented research and design.'],
  'scroll-map':       ['/work/navigating-campus-spaces', 'Navigating Campus Spaces', 'Wayfinding research on campus.'],
  'swiss-army-knife': ['/work/employee-tool-use-at-intuit', 'Mapping Employee Tool Use at Intuit', 'How staff actually used their tools.'],
  'reading-glasses':  ['/work/elderease', 'ElderEase', 'Designing for older users.'],
  'framed-canvas':    ['/work/website-redesign-for-ngma-mumbai', 'Redesigning the NGMA Mumbai Website', 'A gallery site, rebuilt.'],
  'sweet-jar':        ['/work/branding-for-sugar-rush', 'Branding for Sugar Rush', 'Identity for a sweet shop.'],
  'film-canister':    ['/photography', 'Photography', 'Film work.'],
  'passport':         ['/about', 'About', 'Who I am, and how to reach me.'],
}

const items = LAYOUT.map(([name, cx, cy, scale], i) => {
  const s = OBJ[name]()
  const l = LINK[name]
  if (!l) throw new Error(`${name} is in the scatter but links nowhere`)
  return {
    n: i + 1, name, cx, cy, scale,
    w: s.w * scale, h: s.h * scale,       // drawn size, in CSS pixels
    file: name + '.png',
    href: l[0], title: l[1], blurb: l[2],
    _buf: s,
  }
})

// --- nothing may sit on top of anything else ------------------------------
// A scatter is only loose if you can tell the objects apart. Overlaps are the
// one thing that turns it into a pile, and at 14 objects they are easy to
// introduce by moving one percentage point.
const PAD = 14            // the clear margin every object keeps, in pixels
const boxOf = (o) => {
  const x = (o.cx / 100) * FW - o.w / 2, y = (o.cy / 100) * FH - o.h / 2
  return { x0: x - PAD, y0: y - PAD, x1: x + o.w + PAD, y1: y + o.h + PAD }
}
const clashes = []
for (let i = 0; i < items.length; i++) {
  for (let j = i + 1; j < items.length; j++) {
    const a = boxOf(items[i]), c = boxOf(items[j])
    if (a.x0 < c.x1 && c.x0 < a.x1 && a.y0 < c.y1 && c.y0 < a.y1)
      clashes.push(`${items[i].name} / ${items[j].name}`)
  }
}
// the name block, measured generously: three lines of bio under the name
const nb = { x0: (NAME.x / 100) * FW - PAD, y0: (NAME.y / 100) * FH - PAD,
             x1: (NAME.x / 100) * FW + (NAME.w / 100) * FW + PAD,
             y1: (NAME.y / 100) * FH + 132 + PAD }
for (const o of items) {
  const a = boxOf(o)
  if (a.x0 < nb.x1 && nb.x0 < a.x1 && a.y0 < nb.y1 && nb.y0 < a.y1)
    clashes.push(`name block / ${o.name}`)
}

// --- emit ------------------------------------------------------------------
const fs = require('fs'), path = require('path')
const OUT = process.argv[2] || 'out'
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

for (const o of items) P.save(o._buf, path.join(OUT, o.file))

fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({
  field: { w: FW, h: FH },
  name: NAME,
  objects: items.map(({ _buf, ...rest }) => rest),
}, null, 2))

const report = `${items.length} objects | ${clashes.length ? 'OVERLAPS: ' + clashes.join(', ') : 'no overlaps'}`

if (process.argv.includes('--no-preview')) {
  console.log(`wrote ${OUT} | ${report}`)
  process.exit(0)
}

// --- a flat preview of the whole field, so it can be tuned by eye ---------
const flat = new P.Buf(FW, FH)
box(flat, 0, 0, FW - 1, FH - 1, P.rgb(255, 255, 255))
for (const o of items) {
  const s = o._buf.scaled(o.scale)
  const x = Math.round((o.cx / 100) * FW - s.w / 2)
  const y = Math.round((o.cy / 100) * FH - s.h / 2)
  for (let j = 0; j < s.h; j++) for (let k = 0; k < s.w; k++) {
    const v = s.get(k, j); if (v) flat.pset(x + k, y + j, v)
  }
  // the badge, standing in for the real one: a ring with the number in it
  P.text(flat, x - 16, y - 4, String(o.n), K.grey[6], 1)
}
// the name block's footprint, so its slot can be judged with the rest
const nx = Math.round((NAME.x / 100) * FW), ny = Math.round((NAME.y / 100) * FH)
P.text(flat, nx, ny, 'URVI VARMA', K.grey[2], 2)
P.text(flat, nx, ny + 30, 'PRODUCT DESIGNER TRAINED AS AN', K.grey[6], 1)
P.text(flat, nx, ny + 44, 'ARCHITECT, WORKING ACROSS RESEARCH', K.grey[6], 1)
P.text(flat, nx, ny + 58, 'INSTRUMENTS, PUBLIC SERVICES AND THE', K.grey[6], 1)
P.text(flat, nx, ny + 72, 'SYSTEMS BEHIND THEM.', K.grey[6], 1)
P.save(flat, path.join(OUT, 'preview.png'))

console.log(`wrote ${OUT} | ${report}`)
