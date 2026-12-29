// Rewrites the illustration SVGs in place with the palette mapping.
// Reversible with git; run tools/illus/sheet.mjs first to look at it.
import { readFileSync, writeFileSync } from 'node:fs'
import { globSync } from 'node:fs'
import { recolour } from './recolour.mjs'
const R = '/Users/urvi-admin/Desktop/PORTFOLIO DO NOT DELETE'
const files = globSync('src/assets/*/*.svg', { cwd: R })
let changed = 0, untouched = []
for (const f of files) {
  const p = `${R}/${f}`
  const src = readFileSync(p, 'utf8')
  const out = recolour(src, f)
  if (out !== src) { writeFileSync(p, out); changed++ } else untouched.push(f)
}
console.log(`rewrote ${changed} of ${files.length} SVGs`)
if (untouched.length) console.log(`unchanged (already on palette): ${untouched.length}`)
