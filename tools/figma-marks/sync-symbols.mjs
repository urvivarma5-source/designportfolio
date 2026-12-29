#!/usr/bin/env node
/* -----------------------------------------------------------------------------
   Rewrites the GENERATED block in code.js from the two files that own this
   content: src/symbols.js (the marks) and src/content.js (the copy).

     node tools/figma-marks/sync-symbols.mjs

   Run it whenever a mark or any landing-page copy changes, so the Figma plugin
   cannot drift from the page. It fails rather than writing a half-correct
   block: every item in content.marks.items must name a symbol that exists.

   It does NOT touch the measured geometry in code.js (SPECS). Those numbers
   come from the running page, so if a token that moves the layout changes,
   re-measure at 1900 and 1440 and edit SPECS by hand. DESIGN.md §13.8.
   -------------------------------------------------------------------------- */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..', '..')
const target = path.join(here, 'code.js')

const { SYMBOLS } = await import(path.join(root, 'src', 'symbols.js'))
const { content } = await import(path.join(root, 'src', 'content.js'))

const m = content.marks
if (!m) throw new Error('src/content.js has no `marks` block')

const missing = m.items.filter((it) => !SYMBOLS[it.sym]).map((it) => it.sym)
if (missing.length) {
  throw new Error(
    'content.marks.items names symbols that src/symbols.js does not have: ' +
      missing.join(', ') +
      '\nRegenerate it with: node tools/symbols/kit-v3.mjs art/symbols/v3',
  )
}
if (m.items.length !== 12) {
  throw new Error(
    `content.marks.items has ${m.items.length} items. The Figma boards are two rows of six; ` +
      'change the row loop in code.js before changing this count.',
  )
}

const CONTENT = {
  name: m.name,
  bio: m.bio,
  footLeft: m.footLeft,
  footRight: m.footRight,
  logo: content.logo,
  banner: content.banner || '',
  nav: content.nav.map(({ label, href }) => ({ label, href })),
  items: m.items.map(({ sym, slug, label }) => ({ sym, slug, label })),
}

/* Only the twelve symbols the landing page actually uses, in reading order. */
const used = {}
for (const it of CONTENT.items) used[it.sym] = SYMBOLS[it.sym]

const BEGIN = '// ===== GENERATED:BEGIN'
const END = '// ===== GENERATED:END'

const src = fs.readFileSync(target, 'utf8')
const i = src.indexOf(BEGIN)
const j = src.indexOf(END)
if (i === -1 || j === -1) {
  throw new Error(`code.js has no GENERATED block. Expected a line starting "${BEGIN}".`)
}
const endOfEndLine = src.indexOf('\n', j)

const block =
  BEGIN +
  ' - written by sync-symbols.mjs, do not edit by hand ====\n' +
  'var SYMBOLS = ' +
  JSON.stringify(used, null, 2) +
  '\n' +
  'var CONTENT = ' +
  JSON.stringify(CONTENT, null, 2) +
  '\n' +
  END +
  ' ========================================================'

fs.writeFileSync(target, src.slice(0, i) + block + src.slice(endOfEndLine))

const bytes = Object.values(used).reduce((n, s) => n + s.length, 0)
console.log(
  `tools/figma-marks/code.js updated: ${CONTENT.items.length} symbols (${bytes} chars of path data), ` +
    `name "${CONTENT.name}", ${CONTENT.nav.length} nav items.`,
)
