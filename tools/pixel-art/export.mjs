// Render every object to art/objects/<name>.png at 1x (transparent ground),
// plus a contact sheet for reviewing the set as a whole.
// Usage: node tools/pixel-art/export.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { encodePNG } from './png.mjs'
import { sheet } from './draw.mjs'
import { OBJ } from './objects.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const out = resolve(here, '../../art/objects')
mkdirSync(out, { recursive: true })

const toRGBA = (p) => {
  const b = Buffer.alloc(p.w * p.h * 4)        // zero = fully transparent
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const c = p.get(x, y); if (!c) continue
    const i = (y * p.w + x) * 4
    b[i]   = parseInt(c.slice(1, 3), 16)
    b[i+1] = parseInt(c.slice(3, 5), 16)
    b[i+2] = parseInt(c.slice(5, 7), 16)
    b[i+3] = 255
  }
  return b
}

const names = Object.keys(OBJ).filter(n => n !== 'sensor-station').sort()
for (const n of names) {
  const p = OBJ[n]()
  writeFileSync(`${out}/${n}.png`, encodePNG(p.w, p.h, toRGBA(p)))
}
const { W, H, buf } = sheet(names.map(n => ({ name: n, px: OBJ[n]() })), { cols: 4, scale: 7 })
writeFileSync(`${out}/_contact-sheet.png`, encodePNG(W, H, buf))
console.log(`${names.length} objects -> art/objects/`)
