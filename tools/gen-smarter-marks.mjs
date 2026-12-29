#!/usr/bin/env node
// Generates src/caseStudies/smarterMarks.jsx from the locked icon set in
// art/icons/v3. Run it after any change to those drawings:
//
//     node tools/gen-smarter-marks.mjs
//
// Why generated rather than hand-written, and why the SMARTER pages inline
// their marks instead of pointing <img> at the .svg files:
//
//   * Every path in the set is `currentColor`. Inlined, one CSS rule tints a
//     mark with whatever it sits in. An <img> resolves `currentColor`
//     against the SVG's own root and renders it black, which is the trap
//     DESIGN.md §11b records for icons.js.
//
//   * The drawings carry masks, and the set numbers them per file: several
//     ship the same `id="k1"`. Inlined together on one page those ids
//     collide, every masked mark resolves to the first `k1` in the document,
//     and the rest quietly draw the wrong shape. This script prefixes every
//     id with its slug so that cannot happen. Hand-editing the output is how
//     that protection gets lost.
//
//   * `#fff` and `#000` inside a <mask> are luminance, not colour. They are
//     left exactly as they are: swapping them for `currentColor` turns the
//     mask off.
//
// The slot names on the left are the study's, the slugs on the right are the
// set's. The mapping is tools/icons/map.json's, which is where the set's
// author recorded what each drawing is for.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SRC = 'art/icons/v3'
const OUT = 'src/caseStudies/smarterMarks.jsx'

const SLOTS = {
  // The fifteen the three SMARTER pages already had, as <img>.
  role: 'role',
  context: 'team',
  clock: 'duration',
  gears: 'methods',
  eye: 'eye',
  problem: 'search',
  filter: 'filter',
  hierarchy: 'hierarchy',
  states: 'layers',
  compare: 'compare',
  diagram: 'diagram',
  keyboard: 'keyboard',
  question: 'question',
  rule: 'rule',
  shipped: 'prototype',
  // A count of people. The test-panel stat used `context` (the team mark),
  // which put the same drawing twice on one screen, directly above the Team
  // meta. map.json records `users` for "8 Users, 6 Users", which is this.
  users: 'users',

  // Section marks for the left-hand rail. Urvi, 2026-12-29: "add sectional
  // icons in our style and then put the icons instead of numbers in the
  // toc." Drawn from the locked set, not newly drawn: v3 is closed at 49,
  // and every idea a case-study section needs is already in it. Each
  // section names its own in `tocIcon`.
  // `search`, `layers` and `methods` are the drawings' own names. The
  // fifteen slots above reach three of the same files under the study's
  // older slot names (`problem`, `states`, `gears`), which is history, not
  // a second drawing. A section names the drawing, so it uses these.
  search: 'search',
  layers: 'layers',
  methods: 'methods',
  annotate: 'annotate',
  book: 'book',
  check: 'check',
  consult: 'consult',
  cross: 'cross',
  crowd: 'crowd',
  priority: 'priority',
  register: 'register',
  strategies: 'strategies',
  target: 'target',
  tools: 'tools',
  trophy: 'trophy',
  waiting: 'waiting',
  // The eight roles in §02 of the sensor library study.
  investigator: 'investigator',
  'project-manager': 'project-manager',
  'data-manager': 'data-manager',
  statistician: 'statistician',
  'sensor-developer': 'sensor-developer',
  'biomedical-informatician': 'biomedical-informatician',
  'deployment-specialist': 'deployment-specialist',
  'study-sponsor': 'study-sponsor',
}

const ATTR = {
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',
  'stroke-miterlimit': 'strokeMiterlimit',
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
  'mask-type': 'maskType',
  'clip-path': 'clipPath',
}

// One component per DRAWING, shared by every slot that names it. Several
// slots reach the same file: a section asks for `search` while the stats row
// still asks for `problem`, and both are search.svg. Keyed by slug, these
// collapse to one component; keyed by slot they would be two declarations of
// the same name and the build fails outright.
const drawn = new Map()
const entries = []
for (const [slot, slug] of Object.entries(SLOTS)) {
  if (drawn.has(slug)) {
    entries.push({ slot, name: drawn.get(slug), inner: null })
    continue
  }
  const raw = readFileSync(join(SRC, `${slug}.svg`), 'utf8').trim()
  const m = raw.match(/^<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>$/)
  if (!m) throw new Error(`${slug}.svg: no <svg viewBox=...> wrapper`)
  const [, viewBox, body] = m
  if (viewBox !== '0 0 240 240') throw new Error(`${slug}.svg: viewBox ${viewBox}, expected 0 0 240 240`)

  let inner = body
  // Ids become `{`${p}name`}`, where p is a per-INSTANCE prefix the
  // component is handed from React's useId. Prefixing by slug alone is not
  // enough: it stops two different marks colliding, but the same mark drawn
  // twice on one page still emits its id twice, and `url(#...)` then
  // resolves to whichever copy React mounted first. Measured on the station
  // navigator page, 2026-12-29: 15 mask ids, 8 of them duplicates.
  const ids = new Set([...body.matchAll(/id="([^"]+)"/g)].map((x) => x[1]))
  for (const id of ids) {
    inner = inner.split(`id="${id}"`).join('id={`${p}' + id + '`}')
  }
  // Any attribute whose value references an id has to become a template
  // literal too, or it keeps pointing at the unprefixed name.
  inner = inner.replace(/([a-zA-Z-]+)="([^"]*url\(#[^"]*)"/g, (whole, attr, value) => {
    let v = value
    for (const id of ids) v = v.split(`url(#${id})`).join('url(#${p}' + id + ')')
    return `${attr}={\`${v}\`}`
  })
  if (/url\(#(?!\$\{p\})/.test(inner)) {
    throw new Error(`${slug}.svg: an id reference was not rewritten: ${inner.match(/url\(#[^)]*\)/)[0]}`)
  }
  for (const [from, to] of Object.entries(ATTR)) inner = inner.split(`${from}=`).join(`${to}=`)
  if (/[a-z]+-[a-z]+=/.test(inner)) {
    throw new Error(`${slug}.svg: un-camelised attribute, add it to ATTR: ${inner.match(/[a-z]+-[a-z]+=/)[0]}`)
  }
  inner = inner.replace(/>\s*</g, '>\n    <')
  const name = 'M' + slug.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase())
  drawn.set(slug, name)
  entries.push({ slot, name, inner })
}

const out = `// GENERATED by tools/gen-smarter-marks.mjs from art/icons/v3. Do not edit:
// run \`node tools/gen-smarter-marks.mjs\` instead. The script's header says
// why this is inlined and generated rather than a folder of <img> sources.
//
// Every id is prefixed with its drawing's slug, because the set numbers masks
// per file and several ship the same \`id="k1"\`. Inlined together, unprefixed
// ids collide and the masked marks draw the wrong shape.
//
// \`#fff\` and \`#000\` inside a <mask> are luminance, not colour. Leave them.

import { useId } from 'react'

${entries.filter((e) => e.inner).map((e) => `const ${e.name} = ({ p }) => (\n  <>\n    ${e.inner}\n  </>\n)`).join('\n\n')}

const MARKS = {
${entries.map((e) => `  '${e.slot}': ${e.name},`).join('\n')}
}

/**
 * One mark, tinted by \`color\` on whatever it sits in.
 *
 * \`useId\` gives each instance its own prefix for the ids inside the
 * drawing. Several of these carry a mask, the set numbers masks per file so
 * many share \`id="k1"\`, and the same mark often appears more than once on
 * a page. Without a per-instance prefix those ids repeat in the document and
 * every \`url(#...)\` resolves to whichever copy mounted first.
 */
export default function Mark({ name, className }) {
  const Art = MARKS[name]
  const p = useId()
  if (!Art) return null
  return (
    <svg
      className={className}
      viewBox="0 0 240 240"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <Art p={p} />
    </svg>
  )
}
`
writeFileSync(OUT, out)
console.log(`wrote ${OUT}: ${entries.length} slots, ${drawn.size} drawings`)
