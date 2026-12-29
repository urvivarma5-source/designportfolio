// THE SHELF STRIP
// ---------------------------------------------------------------------------
// One long bench you scroll sideways, after the zine-shelf reference Urvi sent
// (2026-12-23). It replaces the four stacked floating shelves of room.cjs,
// which is kept and still builds.
//
// What the reference gets right, and what this copies:
//
//  * One continuous horizontal line. Everything hangs off the plank. There is
//    no wall, no floor, no corner, no window. The scene is a line and the
//    things standing on it.
//  * The plate is TRANSPARENT. The page's own ground shows through, so the
//    strip never has an edge and never fights the page colour.
//  * Uneven rhythm. Objects come in tight clusters separated by wide breaks.
//    Evenly spaced objects are what made the old shelves read as generated.
//  * Depth by overlap. Scenery stands in front of or behind the linked
//    objects. Linked objects never overlap each other, because two buttons
//    sharing a box steal each other's hover.
//  * The ground is implied by shadows, never drawn. A dithered ellipse under
//    each leg, each pot and each foot does the whole job.
//
// Geometry here and src/stripManifest.json must never be edited apart.

const { P, K, box } = require('./kit.cjs')
const { OBJ } = require('./objects.cjs')
const { seated, POSES, RAISE, CYCLE } = require('./figure.cjs')
const { tallPlant } = require('./plants.cjs')
const { mug, MUG_N } = require('./sidetable.cjs')
const { lamp, LAMP_N, LAMP_ANCHOR } = require('./lamp.cjs')
const { walk, stand, WALK_N, STAND_N } = require('./puppy.cjs')

const INK = K.tan[0], G = K.grey, T = K.tan

// The band is sized to its content, not the other way round. A first pass
// used the room's 300px height and left the top two thirds empty: that is
// void, not air. The tallest thing on the bench is the plant at 152, the
// tallest on the ground is the figure at 190, and the plate stops just clear
// of both. Hover labels live BELOW the plate, in the component's own gutter,
// which is why no room is left for them here.
// LEAD is blank board before the first thing on it. Without it the chair sits
// hard against the viewport's left edge and loses a leg to the edge fade. The
// bench itself still runs off both sides, which is what says it continues.
const LEAD = 86
const W = 1800 + LEAD, H = 236
const PLANK = 10
const PY = 176              // top of the board
const LEG = 44
const GROUND = PY + PLANK + LEG   // 228: the feet of the bench and the chair

// The pendant hangs from above the frame: the strip has no ceiling, so the
// cord simply runs off the top edge. It is the second tall accent after the
// plant, and it keeps the middle of the strip from flattening out.
const LAMP_DROP = 78
const LAMP_X = 1175 + LEAD        // where the shade hangs, in plate coords

// --- the plate -------------------------------------------------------------
// Left transparent on purpose. Only the bench and the shadows are drawn.
const b = new P.Buf(W, H)

// A soft ellipse in two dithered densities. This is the only thing telling you
// there is a floor, so it has to read at a glance and never as a hard shape.
const shadow = (cx, w, strength = 1) => {
  const rx = w / 2, ry = Math.max(2, w * 0.085)
  const cy = GROUND + 1
  for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
    if (y < 0 || y >= H) continue
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      if (x < 0 || x >= W) continue
      const u = (x - cx) / rx, v = (y - cy) / ry
      const d = 1 - (u * u + v * v)
      if (d <= 0) continue
      const k = d * strength
      // two thresholds, so the shadow has a core and a dithered fringe
      if (k > 0.62) b.pset(x, y, G[8])
      else if (k > 0.2 && (x + y) % 2 === 0) b.pset(x, y, G[9])
      else if (k > 0.06 && (x * 2 + y * 3) % 7 === 0) b.pset(x, y, G[9])
    }
  }
}

// --- the bench -------------------------------------------------------------
// Four splayed legs. They are not wall brackets: this bench stands on the
// floor, which is why its shadows sit on the ground line and not under the
// board.
const LEGS = [120, 600, 1120, 1690].map((x) => x + LEAD)
for (const lx of LEGS) {
  const top = PY + PLANK - 1
  // Splayed away from the middle of the bench, not all the same way. Four
  // legs leaning in one direction read as a bench about to fall over.
  const splay = (lx < W / 2 ? -1 : 1) * 8
  for (let y = top; y <= GROUND; y++) {
    const t = (y - top) / (GROUND - top)
    const c = lx + Math.round(t * splay)
    const half = 5 - Math.round(t * 1.4)              // tapers toward the foot
    box(b, c - half, y, c + half, y, INK)
    box(b, c - half + 1, y, c + half - 2, y, T[2])
    b.pset(c - half + 1, y, T[4])
  }
  shadow(lx + splay, 36, 0.9)
}

box(b, 0, PY, W - 1, PY + PLANK - 1, INK)              // the board
box(b, 0, PY + 1, W - 1, PY + 1, T[5])                 // lit top edge
box(b, 0, PY + 2, W - 1, PY + PLANK - 3, T[3])
box(b, 0, PY + PLANK - 2, W - 1, PY + PLANK - 2, T[1]) // dark front lip
// Grain. Without it the board is a ruler: 1800 pixels of one flat tone is the
// single largest shape in the scene and it has to carry some texture.
for (let x = 0; x < W; x++) {
  // Two long, low-frequency runs, not short dashes. A first pass used a high
  // frequency and the board looked scratched rather than grained.
  if (P.noise(x * 0.012, 0, 7) > 0.60) b.pset(x, PY + 4, T[2])
  if (P.noise(x * 0.009, 9, 3) < 0.34) b.pset(x, PY + 6, T[4])
}

// What the pendant lights, on the only surface there is. An ordered dither of
// the lightest tan over the board, densest under the shade. Same reasoning as
// the room: there is no tone between the board and a warm cream to interpolate
// through, so the gradient has to come from how many lit pixels there are.
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
]
// Only the top two rows. Spread over the whole ten-pixel board the dither had
// nowhere to gradate and read as grit; on the lit edge alone it reads as light
// catching the board, which is all a bench this thin can show.
for (let x = Math.max(0, LAMP_X - 210); x < Math.min(W, LAMP_X + 210); x++) {
  const k = 1 - Math.min(1, Math.abs(x - LAMP_X) / 210)
  for (const [y, w] of [[PY + 1, 1], [PY + 2, 0.55], [PY + 3, 0.22]]) {
    if (k * k * w > (BAYER[(y % 8) * 8 + (x % 8)] + 0.5) / 64) b.pset(x, y, T[5])
  }
}

// ===========================================================================
// THE COMPOSITION
// ---------------------------------------------------------------------------
// x is the left edge. Read the gaps between the rows below as the rhythm:
// clusters of two and three, then a wide break. Nothing is on a grid.
//
//   link     a project. Stands on the board. Never overlaps another link.
//   prop     scenery. Stands on the board. May overlap anything.
//   anim     scenery that moves: the plant and the mug. Also on the board.
//   hang     scenery that hangs from above the frame. The pendant.
//   behind   drawn under the objects, so they stand in front of it.
//   front    sits lower on the board, which reads as nearer the front edge.
//
// Nothing stands on the ground except the figure and the puppy. A side table
// was tried beside the bench and its top landed level with the plank, so the
// two furniture lines collided. The bench is the only surface now; the mug
// was the part of that table worth keeping and stands on the bench instead.
// ===========================================================================
const PLAN = [
  // the greeting, in front of the bench's left end
  { kind: 'girl',  x: 10 },

  // product design: three, a beat, three
  { kind: 'link',  name: 'matryoshka',       x: 218 },
  { kind: 'link',  name: 'swatch-fan',       x: 280 },
  { kind: 'prop',  name: 'books',            x: 326, front: true },
  { kind: 'link',  name: 'ring-binder',      x: 430 },
  { kind: 'link',  name: 'guide-volumes',    x: 482 },
  { kind: 'prop',  name: 'concertina',       x: 506, behind: true },

  // the plant is the first tall break in the line, and the only real depth
  // the strip has. It stands clear on its left so the pot reads; only the
  // timer crosses it. A first pass put two objects over the middle of it and
  // the fronds looked like they were growing out of the clock.
  { kind: 'anim',  name: 'plant-tall',       x: 588, behind: true },
  { kind: 'link',  name: 'twist-timer',      x: 672 },
  { kind: 'link',  name: 'filing-cabinet',   x: 724 },
  { kind: 'anim',  name: 'mug',              x: 766, front: true },

  // a wide break, then research: two, a beat, three
  { kind: 'prop',  name: 'succulent',        x: 894 },
  { kind: 'link',  name: 'brass-compass',    x: 948 },
  { kind: 'link',  name: 'scroll-map',       x: 1037 },
  { kind: 'hang',  name: 'lamp',             x: LAMP_X - LAMP_ANCHOR - LEAD },
  { kind: 'link',  name: 'swiss-army-knife', x: 1100 },
  { kind: 'prop',  name: 'book-stack',       x: 1144, front: true },
  { kind: 'link',  name: 'reading-glasses',  x: 1188 },

  // the massing model opens the last run. It is the one object that is only
  // here because Urvi trained as an architect.
  { kind: 'prop',  name: 'massing-model',    x: 1322, behind: true },
  { kind: 'link',  name: 'framed-canvas',    x: 1400 },
  { kind: 'link',  name: 'sweet-jar',        x: 1458 },
  { kind: 'prop',  name: 'desk-clock',       x: 1494, front: true },
  { kind: 'link',  name: 'film-canister',    x: 1603 },
  { kind: 'link',  name: 'passport',         x: 1661 },
]

// --- what each object stands for ------------------------------------------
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

// --- resolve the plan into boxes ------------------------------------------
// z is explicit rather than DOM order: scenery has to be able to sit both
// behind and in front of the linked objects, and the component sorts on it.
const Z = { behind: 10, board: 20, front: 30, girl: 36, puppy: 40 }

const figFrames = POSES.map((p) => seated(p))
const figIdle = figFrames[0]
const ANIM = {
  'plant-tall': { frames: Array.from({ length: 14 }, (_, i) => tallPlant(i / 14)), ms: 150, start: 0 },
  'mug':        { frames: Array.from({ length: MUG_N }, (_, i) => mug(i / MUG_N)), ms: 130, start: 5 },
  'lamp':       { frames: Array.from({ length: LAMP_N }, (_, i) => lamp(i / LAMP_N, LAMP_DROP)), ms: 115, start: 3 },
}
const walkFrames = Array.from({ length: WALK_N }, (_, i) => walk(i / WALK_N))
const standFrames = Array.from({ length: STAND_N }, (_, i) => stand(i / STAND_N))

const sprites = {}
const objects = [], props = [], ambient = []
let figure = null

// A dark line and a dithered second row, right where the object meets the
// board. Without it an object looks pasted on rather than standing, which is
// most of what reads as generated.
const contact = (x, w, base) => {
  const lip = PY + PLANK - 3
  for (let i = x + 1; i <= x + w; i++) {
    if (base + 1 <= lip) b.pset(i, base + 1, T[1])
    if (base + 2 <= lip && i > x + 2 && i < x + w - 1) b.pset(i, base + 2, T[2])
    if (base + 3 <= lip && i > x + 5 && i < x + w - 4 && (i + base) % 2 === 0) b.pset(i, base + 3, T[2])
  }
}

for (const raw of PLAN) {
  const p = { ...raw, x: raw.x + LEAD }
  if (p.kind === 'girl') {
    figure = {
      x: p.x, y: GROUND - figIdle.h, w: figIdle.w, h: figIdle.h, z: Z.girl,
      idle: 'girl-idle.png', sheet: 'girl-sheet.png',
      frames: figFrames.length, raise: RAISE, cycle: CYCLE,
      title: 'Urvi Varma',
      blurb: 'Product Designer II at the University of Utah.',
    }
    // the chair's feet, not the sprite's full width
    shadow(p.x + figIdle.w * 0.52, figIdle.w * 0.74, 1)
    continue
  }

  if (p.kind === 'hang') {
    const a = ANIM[p.name], f = a.frames[0]
    ambient.push({ name: p.name, x: p.x, y: 0, w: f.w, h: f.h,
                   frames: a.frames.length, sheet: p.name + '.png',
                   ms: a.ms, start: a.start, z: Z.board })
    continue      // nothing to cast a contact shadow onto
  }

  // every frame of an animated prop is the same size, so frame 0 measures it
  const s = p.kind === 'anim'
    ? ANIM[p.name].frames[0]
    : (sprites[p.name] || (sprites[p.name] = OBJ[p.name]()))

  const base = PY + (p.front ? 4 : 0)
  const y = base - s.h
  const z = p.behind ? Z.behind : p.front ? Z.front : Z.board

  if (p.kind === 'anim') {
    const a = ANIM[p.name]
    ambient.push({ name: p.name, x: p.x, y, w: s.w, h: s.h,
                   frames: a.frames.length, sheet: p.name + '.png',
                   ms: a.ms, start: a.start, z })
  } else if (p.kind === 'link') {
    const l = LINK[p.name]
    if (!l) throw new Error(`${p.name} is on the bench but links nowhere`)
    objects.push({ name: p.name, x: p.x, y, w: s.w, h: s.h, z,
                   file: p.name + '.png', href: l[0], title: l[1], blurb: l[2] })
  } else {
    props.push({ name: p.name, x: p.x, y, w: s.w, h: s.h, z, file: p.name + '.png' })
  }

  contact(p.x, s.w, base)
}

// --- no linked object may overlap another ---------------------------------
// Two buttons sharing a box steal each other's hover, and the bug is invisible
// until you try it. Caught here instead.
const byX = [...objects].sort((a, c) => a.x - c.x)
for (let i = 1; i < byX.length; i++) {
  const prev = byX[i - 1], cur = byX[i]
  if (cur.x < prev.x + prev.w)
    throw new Error(`${prev.name} and ${cur.name} overlap by ${prev.x + prev.w - cur.x}px`)
}

// --- the puppy, walking the ground line -----------------------------------
const PUPPY = {
  w: walkFrames[0].w, h: walkFrames[0].h,
  frames: walkFrames.length, sheet: 'puppy-walk.png',
  stand: 'puppy-stand.png', standFrames: standFrames.length,
  walkMs: 90, standMs: 150,
  y: GROUND - walkFrames[0].h + 4,
  from: 190 + LEAD, to: 1700 + LEAD,
  pxPerSec: 30, pauseMs: 2400, z: Z.puppy,
}

// --- emit ------------------------------------------------------------------
const fs = require('fs'), path = require('path')
const OUT = process.argv[2] || 'out'
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

const save = (buf, file) => P.save(buf, path.join(OUT, file))
const packTo = (frames, file) => save(P.pack(frames, { cols: frames.length, pad: 0 }), file)

save(b, 'bench.png')
save(figIdle, 'girl-idle.png')
packTo(figFrames, 'girl-sheet.png')
packTo(walkFrames, 'puppy-walk.png')
packTo(standFrames, 'puppy-stand.png')
for (const a of ambient) packTo(ANIM[a.name].frames, a.sheet)
for (const o of [...objects, ...props]) save(sprites[o.name], o.file)

fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({
  width: W, height: H, ground: GROUND, plank: PY,
  bench: 'bench.png',
  figure, objects, props, ambient, puppy: PUPPY,
}, null, 2))

// --- a flat preview, so the composition can be checked by eye -------------
// Skipped when building into public/: two 1800px PNGs nobody serves.
if (process.argv.includes('--no-preview')) {
  console.log(`wrote ${OUT} | ${W}x${H} | ${objects.length} links, ${props.length} props, ${ambient.length} ambient`)
  process.exit(0)
}
const flat = new P.Buf(W, H)
box(flat, 0, 0, W - 1, H - 1, P.rgb(255, 255, 255))
const blit = (s, x, y) => {
  for (let j = 0; j < s.h; j++) for (let k = 0; k < s.w; k++) {
    const v = s.get(k, j); if (v) flat.pset(x + k, y + j, v)
  }
}
blit(b, 0, 0)
// Everything on the bench, animated or not, drawn in one pass sorted by z, so
// the preview stacks exactly the way the component will.
const layered = [
  ...objects.map((o) => ({ ...o, buf: sprites[o.name] })),
  ...props.map((o) => ({ ...o, buf: sprites[o.name] })),
  ...ambient.map((a) => ({ ...a, buf: ANIM[a.name].frames[0] })),
  { ...figure, buf: figIdle },
  { x: 420, y: PUPPY.y, z: PUPPY.z, buf: walkFrames[0] },
].sort((p, q) => p.z - q.z)
for (const l of layered) blit(l.buf, l.x, l.y)
save(flat, 'preview.png')
save(flat.scaled(2), 'preview-2x.png')

console.log(`wrote ${OUT} | ${W}x${H} | ${objects.length} links, ${props.length} props, ${ambient.length} ambient`)
