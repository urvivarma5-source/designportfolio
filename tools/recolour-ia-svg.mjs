#!/usr/bin/env node
// Put the sensor library's information architecture figure into the case
// study's own palette.
//
// Urvi, 2026-12-30: "make the IA diagram in our colours and styles." The
// figure was a screenshot of the Figma sitemap, drawn in that file's violets
// and bright blue, and it was the one graphic on the page that belonged to
// another design.
//
// WHY THIS RECOLOURS A VECTOR AND DOES NOT REDRAW THE DIAGRAM.
// The sitemap is 106 boxes and about 250 labels. Redrawing it by hand would
// mean transcribing every one, and the fidelity rule (§11e) does not allow a
// label on these pages to be approximately right. `pdftotext` cannot be
// trusted for it either: the PDF splits words mid-glyph, so "Sticky Headers"
// comes out as "Stic" + "k" + "y" + "Headers" and columns bleed into each
// other. `pdftocairo -svg` instead gives every label as outlined paths, which
// is the artwork itself, so nothing is retyped and nothing can drift.
//
// That fixes the content and leaves the colour, which is all that had to
// change. Every fill in the source is one of nine flat values, and each one
// is a level of the hierarchy.
//
// Usage: node tools/recolour-ia-svg.mjs <in.svg> <out.svg>

import { readFileSync, writeFileSync } from 'node:fs'

// The source palette, read off the rendered diagram rather than guessed. The
// role is what the colour does in the sitemap; the target is this case
// study's token for that job (§2.1).
const MAP = [
  // the root node, one box
  ['5.097961%, 60.00061%, 100%', '#133b47', 'root DASHBOARD fill -> --sm-head'],
  // the seven top-level areas
  ['74.118042%, 89.019775%, 100%', '#d4e3e6', 'level 1 area fills -> --sm-band-2'],
  // the named screens under each area, which carry white type
  ['38.038635%, 36.470032%, 100%', '#0f6576', 'level 2 screen fills -> --sm-teal'],
  // the dashed boxes listing each screen's content. Teal at full strength is
  // deliberate: the case study's frames are dashed teal throughout, so the
  // diagram's own dashed boxes now match them.
  ['78.823853%, 75.686646%, 100%', '#0f6576', 'leaf dashed borders -> --sm-teal'],
  // the sub-group headers inside an area
  ['86.274719%, 80.000305%, 100%', '#edf4f8', 'sub-group fills -> --sm-band'],
  // every connector arrow
  ['74.510193%, 75.294495%, 88.627625%', '#0f6576', 'connectors -> --sm-teal'],
  // two highlighted nodes
  ['100%, 78.823853%, 26.274109%', '#dc6b01', 'highlight -> --sm-orange'],
  // all type that is not reversed out of a dark fill
  ['0%, 0%, 0%', '#2c3957', 'type -> --sm-blue'],
  // white stays white: it is the reversed type and the leaf boxes' ground
]

const [, , inPath, outPath] = process.argv
if (!inPath || !outPath) {
  console.error('usage: recolour-ia-svg.mjs <in.svg> <out.svg>')
  process.exit(1)
}

let svg = readFileSync(inPath, 'utf8')
const counts = []

for (const [rgb, hex, role] of MAP) {
  const needle = `rgb(${rgb})`
  // Count before replacing, so an upstream change that drops a colour is
  // visible rather than silent.
  const n = svg.split(needle).length - 1
  counts.push({ role, hex, n })
  svg = svg.split(needle).join(hex)
}

// A colour left behind means the source file changed and the mapping above
// is out of date. Better to stop than to ship a half-recoloured diagram.
const leftover = [...new Set(svg.match(/rgb\([^)]*\)/g) ?? [])].filter(
  (c) => c !== 'rgb(100%, 100%, 100%)',
)
if (leftover.length) {
  console.error('unmapped colours still in the file:', leftover)
  process.exit(1)
}

writeFileSync(outPath, svg)
for (const c of counts) console.log(`  ${String(c.n).padStart(5)}  ${c.role}`)
console.log(`wrote ${outPath}`)
