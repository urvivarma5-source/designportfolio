import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { recolour } from './recolour.mjs'
const DIR = '/private/tmp/claude-502/s/932551611639/scratchpad/illus'
const R = '/Users/urvi-admin/Desktop/PORTFOLIO DO NOT DELETE'
const PICK = [
  'guide1/art-reader.svg', 'guide1/art-balloon.svg', 'guide1/art-scout.svg',
  'guide2/art-ship.svg', 'guide2/art-shop.svg', 'guide2/art-cats.svg',
  'tctd/hero-cabinet.svg', 'tctd/challenge-building.svg', 'tctd/mock-crowd.svg',
  'ngma/art-motifs.svg', 'smarter/art-lib.svg', 'smarter/art-nav.svg',
  'guide1/art-scout.svg', 'guide1/mark-check.svg', 'guide2/icon-target.svg',
]
const cell = (p) => {
  const src = readFileSync(`${R}/src/assets/${p}`, 'utf8')
  return `<div class="pair">
    <div class="box">${src}</div>
    <div class="box">${recolour(src, p)}</div>
    <p>${p}</p></div>`
}
writeFileSync(`${DIR}/sheet.html`, `<!doctype html><meta charset=utf-8><style>
 *{margin:0;padding:0;box-sizing:border-box}
 body{background:#fff;font:11px ui-monospace,monospace;padding:16px;
      display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
 .pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 .box{background:#f5f5f5;aspect-ratio:1;display:flex;align-items:center;justify-content:center;padding:10px}
 .box svg{max-width:100%;max-height:100%;height:auto;width:auto}
 .pair p{grid-column:1/-1;color:#666}
</style>${PICK.map(cell).join('')}`)
execSync(`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
 --hide-scrollbars --screenshot=${DIR}/sheet.png --window-size=1500,1500 file://${DIR}/sheet.html`, { stdio: 'ignore' })
console.log('before | after, per pair')
