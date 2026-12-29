// WHERE THE OBJECTS SIT
// ---------------------------------------------------------------------------
// Positions are normalised: x and y run -1 to 1 across the usable field, so
// the same table works at any viewport and the numbers stay readable. The
// component maps them to world units against the camera's actual frustum.
//
// The centre is kept clear for the name. Nothing may sit inside roughly
// |x| < 0.40 and |y| < 0.34, and the generator below asserts it, because a
// name with an object behind it is the one failure that makes the whole page
// look unconsidered.
//
// `s` is a per-object scale. It is not decoration: the fourteen are modelled
// at their own natural proportions, so a passport and a filing cabinet come
// out the same height unless they are told otherwise. These numbers bring
// them to a consistent presence on screen, which is a different thing from a
// consistent size.

export const FIELD = [
  // name                x      y     s    seed
  ['matryoshka',      -0.86,  0.48, 1.34, 0.0],
  ['swatch-fan',      -0.41,  0.90, 1.24, 1.3],
  ['ring-binder',      0.09,  0.64, 1.16, 2.6],
  ['guide-volumes',    0.55,  0.92, 1.20, 3.9],
  ['twist-timer',      0.90,  0.50, 1.28, 5.2],

  ['filing-cabinet',  -0.94, -0.18, 1.22, 0.7],
  ['brass-compass',   -0.47, -0.56, 1.26, 2.0],
  ['scroll-map',       0.53, -0.22, 1.24, 3.3],
  ['swiss-army-knife', 0.94, -0.16, 1.16, 4.6],

  ['reading-glasses', -0.88, -0.90, 1.30, 1.1],
  ['framed-canvas',   -0.13, -0.90, 1.12, 2.4],
  ['sweet-jar',        0.27, -0.95, 1.16, 3.7],
  ['film-canister',    0.66, -0.86, 1.22, 5.0],
  ['passport',         0.96, -0.68, 1.10, 6.1],
]

// Where each object goes, and what it says while you are pointing at it.
export const LINKS = {
  'matryoshka': ['/work/smarter-station-navigator', 'Making a Sensor Station Navigable',
    'Product design for the SMARTER sensor station.'],
  'swatch-fan': ['/work/smarter-sensor-library', 'A Library You Can Compare Sensors In',
    'A component library built for comparison.'],
  'ring-binder': ['/work/smarter-ehie-process-map', 'Mapping a Research Data Workflow',
    'Nine diagrams that settled a workflow.'],
  'guide-volumes': ['/work/search-experience-for-guide', 'Building a Robust Search Experience',
    'Search for Guide, in two parts.'],
  'twist-timer': ['/work/co-design-with-students-with-adhd', 'Co-Designing with Students with ADHD',
    'Graduate students as design partners.'],
  'filing-cabinet': ['/work/filling-cabinets-to-fingertips', 'Filling Cabinets to Fingertips',
    'Paper records onto a phone.'],
  'brass-compass': ['/work/ux-research-and-design-with-ai', 'PeacePath',
    'AI augmented research and design.'],
  'scroll-map': ['/work/navigating-campus-spaces', 'Navigating Campus Spaces',
    'Wayfinding research on campus.'],
  'swiss-army-knife': ['/work/employee-tool-use-at-intuit', 'Mapping Employee Tool Use at Intuit',
    'How staff actually used their tools.'],
  'reading-glasses': ['/work/elderease', 'ElderEase',
    'Designing for older users.'],
  'framed-canvas': ['/work/website-redesign-for-ngma-mumbai', 'Redesigning the NGMA Mumbai Website',
    'A gallery site, rebuilt.'],
  'sweet-jar': ['/work/branding-for-sugar-rush', 'Branding for Sugar Rush',
    'Identity for a sweet shop.'],
  'film-canister': ['/photography', 'Photography', 'Film work.'],
  'passport': ['/about', 'About', 'Who I am, and how to reach me.'],
}

// On a narrow screen the ring collapses to six rows of three with a single
// object either side of the name, which keeps the name in the middle where
// it belongs instead of pushing it to the top. Same objects, same links, no
// second code path in the component.
//
// The rows are 0.27 apart and the columns 0.72, which at phone width works
// out at about 0.8 world units each way: the scale column has to stay under
// that or neighbours touch.
export const FIELD_NARROW = [
  ['matryoshka',      -0.74,  1.00, 0.56, 0.0],
  ['swatch-fan',       0.00,  1.00, 0.52, 1.3],
  ['ring-binder',      0.74,  0.98, 0.52, 2.6],

  ['guide-volumes',   -0.74,  0.70, 0.52, 3.9],
  ['twist-timer',      0.00,  0.70, 0.54, 5.2],
  ['filing-cabinet',   0.74,  0.70, 0.52, 0.7],

  ['brass-compass',   -0.38,  0.44, 0.54, 2.0],
  ['scroll-map',       0.40, -0.44, 0.54, 3.3],

  ['swiss-army-knife',-0.74, -0.70, 0.52, 4.6],
  ['reading-glasses',  0.00, -0.70, 0.56, 1.1],
  ['framed-canvas',    0.74, -0.70, 0.50, 2.4],

  ['sweet-jar',       -0.74, -1.00, 0.52, 3.7],
  ['film-canister',    0.00, -1.00, 0.54, 5.0],
  ['passport',         0.74, -0.98, 0.50, 6.1],
]

// Keep the middle clear. Called once per layout at module load, so a bad
// number is a crash in development rather than a name you cannot read.
function assertCentreClear(field, label, hw, hh) {
  for (const [name, x, y] of field) {
    if (Math.abs(x) < hw && Math.abs(y) < hh) {
      throw new Error(`${label}: ${name} at (${x}, ${y}) is inside the name's keep-out box`)
    }
  }
}
assertCentreClear(FIELD, 'FIELD', 0.4, 0.34)
assertCentreClear(FIELD_NARROW, 'FIELD_NARROW', 0.3, 0.42)

if (new Set(FIELD.map((f) => f[0])).size !== FIELD.length) throw new Error('FIELD has a duplicate')
for (const [name] of FIELD) if (!LINKS[name]) throw new Error(`${name} has no link`)
for (const [name] of FIELD_NARROW) if (!LINKS[name]) throw new Error(`${name} has no link`)
if (FIELD.length !== FIELD_NARROW.length) throw new Error('the two layouts disagree on how many objects there are')
