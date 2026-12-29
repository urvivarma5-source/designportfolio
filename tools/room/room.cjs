const { P, K, box, disc } = require('./kit.cjs')
const { OBJ } = require('./objects.cjs')
const { seated, POSES, RAISE, CYCLE } = require('./figure.cjs')
const { tallPlant } = require('./plants.cjs')
const { table, TABLE_N } = require('./sidetable.cjs')
const { lamp, LAMP_N, LAMP_W, LAMP_H, LAMP_ANCHOR } = require('./lamp.cjs')
const WIN = require('./window.cjs')
const { walk, stand, WALK_N, STAND_N } = require('./puppy.cjs')
const INK = K.tan[0], G = K.grey, T = K.tan, A = K.amber, Gn = K.green, B = K.blue

// Every object here links to something. Scenery was removed: a thing you can
// hover but not open is a dead end. Visual Design and About have two projects
// each, so they share the bottom row as a pair of half shelves.
const ROWS = [
  [['PRODUCT DESIGN', ['matryoshka', 'swatch-fan', 'ring-binder', 'guide-volumes', 'twist-timer', 'filing-cabinet']]],
  [['UX RESEARCH', ['brass-compass', 'scroll-map', 'swiss-army-knife', 'reading-glasses']]],
  [['VISUAL DESIGN', ['framed-canvas', 'sweet-jar']], ['ABOUT', ['film-canister', 'passport']]],
]
const SHELVES = ROWS.flat()
const sprites = {}
for (const [, ns] of SHELVES) for (const n of ns) sprites[n] = OBJ[n]()

const W = 720, H = 440, FLOOR = 368
const b = new P.Buf(W, H)

// --- wall: plain bright white, no texture -------------------------------
// WHITE is the one colour here outside Apollo. Urvi asked for a flat bright
// wall (2026-12-23) and the palette's lightest neutral, G[9] #ebede9, reads
// green next to the page.
const WHITE = P.rgb(255, 255, 255)
box(b, 0, 0, W - 1, FLOOR - 1, WHITE)

// --- floor: boards running back to a vanishing point --------------------
const VPX = W / 2, D = H - FLOOR
box(b, 0, FLOOR, W - 1, H - 1, T[4])
for (let y = FLOOR; y < H; y++) for (let x = 0; x < W; x++)
  if (((x * 5 + y * 11) % 17) < 3) b.pset(x, y, T[3])
for (let j = 1; j <= 7; j++) {                           // joints, bunching toward the back
  const yy = Math.round(FLOOR + D * Math.pow(j / 7, 1.9))
  if (yy >= H) continue
  box(b, 0, yy, W - 1, yy, T[2])
  if (yy + 1 < H) box(b, 0, yy + 1, W - 1, yy + 1, T[5])
}
for (let k = -9; k <= 9; k++) {                          // seams, widening toward the viewer
  for (let y = FLOOR; y < H; y++) {
    const t = (y - FLOOR) / D
    const x = Math.round(VPX + k * (46 + 66 * t))
    if (x >= 0 && x < W) b.pset(x, y, T[2])
  }
}
box(b, 0, FLOOR - 7, W - 1, FLOOR - 1, G[8])             // skirting
box(b, 0, FLOOR - 7, W - 1, FLOOR - 5, G[9])
box(b, 0, FLOOR, W - 1, FLOOR + 2, T[2])

// --- window behind the chair --------------------------------------------
const wx0 = 70, wx1 = 238, wy0 = 46, wy1 = 246
box(b, wx0, wy0, wx1, wy1, INK)
box(b, wx0 + 1, wy0 + 1, wx1 - 1, wy1 - 1, G[8])        // frame
box(b, wx0 + 2, wy0 + 2, wx1 - 2, wy0 + 3, G[9])
// The sky, the clouds, the birds and the glazing bars are all overlays now:
// the clouds drift, so the pane's contents cannot live in a still plate. A
// flat sky goes down underneath so the window is never a hole if an image
// fails to load. See window.cjs; PANE there mirrors these numbers.
const ix0 = wx0 + 9, ix1 = wx1 - 9, iy0 = wy0 + 9, iy1 = wy1 - 9
for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) {
  const t = (y - iy0) / (iy1 - iy0)
  b.pset(x, y, B[t < 0.30 ? 3 : t < 0.62 ? 4 : 5])
}
box(b, wx0 - 8, wy1, wx1 + 8, wy1 + 8, INK)              // sill
box(b, wx0 - 7, wy1 + 1, wx1 + 7, wy1 + 7, T[4])
box(b, wx0 - 7, wy1 + 1, wx1 + 7, wy1 + 2, T[5])

// The lamp swings on its cord, so it is an overlay as well. Only the light
// it throws is baked in, below.
const LX = 44

// No plant is drawn into the plate. The plants sway, so they are animated
// overlays like the figure; see the ambient list below.

// --- rug -----------------------------------------------------------------
disc(b, 180, 410, 160, 26, A, [3, 4, 5], [-0.6, 0.6])
disc(b, 180, 412, 124, 18, A, [4, 5, 5], [-0.6, 0.6])

// --- what the lamp lights ------------------------------------------------
// An ordered dither of the warmest amber over whatever is already there. A
// white wall has no tone between it and amber to interpolate through, so the
// gradient has to come from how many lit pixels there are rather than from
// their colour. Density falls off with distance, squared, from just under the
// shade. The window is skipped: it is the brighter light in the room.
// An 8x8 matrix, not 4x4: at these densities a 4x4 leaves a visible grid.
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
]
// Warm cream, not amber. Amber is six steps from white, so however sparse the
// dither it reads as yellow dots rather than as light. T[5] is one step, and
// on the wood floor it lightens, which is also what light does.
const LITC = T[5]
const LIT = 0.62
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (x >= wx0 - 8 && x <= wx1 + 8 && y >= wy0 && y <= wy1 + 8) continue
  const dy = y - 168                            // the shade's lower rim
  if (dy < -34) continue
  const spread = 40 + Math.max(0, dy) * 0.46    // a cone, widening as it falls
  const across = 1 - Math.min(1, Math.abs(x - LX) / spread)
  const depth = 1 - Math.min(1, Math.max(0, dy) / 236)
  const k = across * depth
  if (k <= 0) continue
  if (k * k * LIT > (BAYER[(y % 8) * 8 + (x % 8)] + 0.5) / 64) b.pset(x, y, LITC)
}

// --- the shelves -------------------------------------------------------
const SX0 = 284, SX1 = 670, PLANK = 6, SPLIT = 22
const placed = []

const shelf = (title, names, x0, x1, plankY, tall) => {
  const used = names.reduce((a, n) => a + sprites[n].w, 0)
  const n = names.length - 1, WT = [0.9, 1.12, 0.94, 1.08, 0.96]
  const w = WT.slice(0, n), sum = w.reduce((a, c) => a + c, 0) || 1
  const slack = Math.max(0, x1 - x0 - 44 - used - 11 * n)
  let x = x0 + 30
  const mine = []
  names.forEach((nm, i) => {
    const s = sprites[nm]
    const e = { name: nm, x: Math.round(x), y: plankY - s.h, w: s.w, h: s.h }
    placed.push(e); mine.push(e)
    x += s.w + (i < n ? 11 + slack * w[i] / sum : 0)
  })
  box(b, x0 + 16, plankY - tall, x0 + 22, plankY - 1, INK)      // bookend
  box(b, x0 + 17, plankY - tall + 1, x0 + 20, plankY - 2, G[5])
  box(b, x0 + 16, plankY - 5, x0 + 34, plankY - 1, INK)
  box(b, x0 + 17, plankY - 4, x0 + 33, plankY - 2, G[5])
  box(b, x0, plankY, x1, plankY + PLANK - 1, INK)               // the board
  box(b, x0 + 1, plankY + 1, x1 - 1, plankY + 1, T[5])
  box(b, x0 + 1, plankY + 2, x1 - 1, plankY + PLANK - 3, T[3])
  box(b, x0 + 1, plankY + PLANK - 2, x1 - 1, plankY + PLANK - 2, T[1])
  // Contact shadows. Without them every object looks pasted onto the board
  // rather than standing on it, which is most of what reads as generated.
  // The light is the window on the left, so each shadow leans right.
  for (const m of mine) {
    box(b, m.x + 2, plankY + 1, m.x + m.w, plankY + 1, T[2])
    box(b, m.x + 5, plankY + 2, m.x + m.w - 1, plankY + 2, T[2])
  }
  // and the board's own shadow on the wall, two rows with a dithered second
  box(b, x0 + 2, plankY + PLANK, x1 - 2, plankY + PLANK, G[9])
  for (let x2 = x0 + 4; x2 < x1 - 3; x2++)
    if ((x2 + plankY) % 2 === 0) b.pset(x2, plankY + PLANK + 1, G[9])
  for (const bx of [x0 + 40, x1 - 46]) {                        // wall brackets
    box(b, bx, plankY + PLANK, bx + 7, plankY + PLANK + 9, INK)
    box(b, bx + 1, plankY + PLANK, bx + 5, plankY + PLANK + 7, G[5])
  }
  const tw = title.length * 4 + 7                               // label on its own board
  const ly = plankY + PLANK - 1
  box(b, x0 + 1, ly, x0 + tw, ly + 10, INK)
  box(b, x0 + 2, ly + 1, x0 + tw - 1, ly + 9, T[5])
  box(b, x0 + 2, ly + 1, x0 + tw - 1, ly + 1, A[5])
  P.text(b, x0 + 5, ly + 3, title, INK, 1)
}

let y = 58
for (const row of ROWS) {
  const tall = Math.max(...row.flatMap(([, ns]) => ns.map((n) => sprites[n].h)))
  const plankY = y + tall
  const span = (SX1 - SX0 - SPLIT * (row.length - 1)) / row.length
  row.forEach(([title, names], i) => {
    const x0 = Math.round(SX0 + i * (span + SPLIT))
    shelf(title, names, x0, Math.round(x0 + span), plankY, tall)
  })
  y = plankY + PLANK + 22
}

// --- emit the background, the sprites and where each one sits ----------
const fs = require('fs'), path = require('path')
const OUT = process.argv[2] || 'out'
// Clear first. Sprites left behind by an earlier run are shipped to
// public/room/ and served for objects the manifest no longer knows about.
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

// Every pose of the figure, packed into one strip. One row, so the page only
// ever shifts the sheet along x. Frame 0 is the idle pose, 1..RAISE raise the
// arm, and the rest are one wave cycle.
const FRAMES = POSES.map((p) => seated(p))
const strip = P.pack(FRAMES, { cols: FRAMES.length, pad: 0 })
const idle = FRAMES[0]
const FIG = { x: 98, y: H - 22 - idle.h, w: idle.w, h: idle.h }

P.save(b, path.join(OUT, 'room-bg.png'))
P.save(idle, path.join(OUT, 'girl-idle.png'))        // the still, for no-JS
P.save(strip, path.join(OUT, 'girl-sheet.png'))

// Everything that moves on its own. Each is one strip, one row.
const PLANT_N = 14
const sheet = (frames, file) => {
  const st = P.pack(frames, { cols: frames.length, pad: 0 })
  P.save(st, path.join(OUT, file))
  return { w: frames[0].w, h: frames[0].h, frames: frames.length, sheet: file }
}
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n))

const tallS = sheet(range(PLANT_N, tallPlant), 'plant-tall.png')
const tableS = sheet(range(TABLE_N, table), 'sidetable.png')
const lampS = sheet(range(LAMP_N, lamp), 'lamp.png')
P.save(WIN.sky(), path.join(OUT, 'sky.png'))
P.save(WIN.mullions(), path.join(OUT, 'mullions.png'))
const walkS = sheet(range(WALK_N, walk), 'puppy-walk.png')
const standS = sheet(range(STAND_N, stand), 'puppy-stand.png')

// Positions put each one's base on the floor. A plant's pot bottom sits two
// pixels up from its buffer's foot; the puppy's paws three.
// `start` and a different `ms` each: two plants on the same loop at the same
// speed sway in lockstep, which looks mechanical. Different periods also mean
// they drift apart instead of settling into a fixed relationship.
const AMBIENT = [
  { name: 'plant-tall', ...tallS, ms: 150, start: 0, x: 0, y: 402 - (tallS.h - 3) },
  // a side table, not a second plant: two potted plants made the corners
  // rhyme rather than furnish the room
  { name: 'sidetable', ...tableS, ms: 130, start: 5, x: 557, y: 420 - (tableS.h - 3) },
  // hung from the ceiling, so its anchor column sits over the old cord
  { name: 'lamp', ...lampS, ms: 115, start: 3, x: LX - LAMP_ANCHOR, y: 0 },
]
const PUPPY = {
  ...walkS,
  walkMs: 90,
  stand: standS.sheet,
  standFrames: standS.frames,
  standMs: 150,
  y: 408 - (walkS.h - 4),
  from: 252,              // clear of the armchair
  to: 532,                // clear of the trailing plant
  pxPerSec: 26,
  pauseMs: 2600,
}
for (const p of placed) P.save(sprites[p.name], path.join(OUT, p.name + '.png'))

// what each object stands for. Objects with no link are scenery.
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
const manifest = {
  width: W, height: H,
  figure: {
    ...FIG,
    idle: 'girl-idle.png',
    sheet: 'girl-sheet.png',
    frames: FRAMES.length,
    raise: RAISE,              // frames 1..raise lift the arm
    cycle: CYCLE,              // the wave loop that follows them
    title: 'Urvi Varma',
    blurb: 'Product Designer II at the University of Utah.',
  },
  ambient: AMBIENT,
  window: {
    x: WIN.PANE.x0, y: WIN.PANE.y0, w: WIN.PW, h: WIN.PH,
    sky: 'sky.png', mullions: 'mullions.png',
    period: WIN.PERIOD,     // slide the strip exactly this far, then wrap
    driftMs: 46000,         // one full pass
  },
  puppy: PUPPY,
  objects: placed.map((p) => {
    const l = LINK[p.name]
    if (!l) throw new Error(`${p.name} is on a shelf but links nowhere`)
    return { ...p, file: p.name + '.png', href: l[0], title: l[1], blurb: l[2] }
  }),
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2))

// a flat preview, so the composition can still be checked by eye
const flat = new P.Buf(W, H)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = b.get(x, y); if (v) flat.pset(x, y, v) }
for (const p of placed) { const s = sprites[p.name]
  for (let j = 0; j < s.h; j++) for (let k = 0; k < s.w; k++) { const v = s.get(k, j); if (v) flat.pset(p.x + k, p.y + j, v) } }
for (let j = 0; j < idle.h; j++) for (let k = 0; k < idle.w; k++) { const v = idle.get(k, j); if (v) flat.pset(FIG.x + k, FIG.y + j, v) }
P.save(flat, path.join(OUT, 'preview.png')); P.save(flat.scaled(2), path.join(OUT, 'preview-2x.png'))
console.log('wrote', OUT, '|', placed.length, 'objects |', placed.filter(p => LINK[p.name]).length, 'linked')
