#!/usr/bin/env node
// Rasterise a design SVG to WebP **without Chrome**, using QuickLook (WebKit).
//
//   node tools/render_svg_sheets_ql.mjs <out-dir> <spec.json> [name ...]
//
// Same spec format as render_svg_sheets.mjs, which is the original and stays
// the reference. Use that one where Chrome exists; its output is what the
// shipped figures were made with. This exists because Chrome is NOT installed
// on Urvi's machine (DESIGN.md §9.26), which made every sheet in art/
// unfixable: a figure you cannot re-render is a figure you cannot correct.
//
// TWO THINGS HAVE TO BE SOLVED THAT CHROME SOLVES FOR FREE.
//
// 1. FONTS. The sheets are live text in Inter, which is not installed here and
//    is not in the repo. QuickLook renders an SVG in an isolated context, so a
//    <link> to Google Fonts would be ignored and every label would silently
//    fall back to system-ui, drifting off its absolute position. So the font
//    is fetched once, cached under tools/.fontcache/, and inlined into the
//    working copy as a base64 @font-face. After that the SVG is self-contained
//    and any renderer gets the right faces.
//
// 2. ASPECT. `qlmanage -t -s N` always makes an N x N thumbnail, and it fills
//    that square by the SMALLER dimension, clipping the larger: a 4:3 crop
//    comes back with a quarter of its width missing. So the viewBox is padded
//    out to a square before rendering and the padding is cut off afterwards.
//    `sips -c` crops from the CENTRE (§9.25), so padding symmetrically means
//    one centred crop puts the artwork back exactly.
//
// The crop is done with the viewBox rather than after the fact, so a region of
// a multi-panel sheet rasterises at full resolution instead of being cut out
// of a render of the whole thing.

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const [outDir, specPath, ...only] = process.argv.slice(2)
if (!outDir || !specPath) {
  console.error('usage: render_svg_sheets_ql.mjs <out-dir> <spec.json> [name ...]')
  process.exit(1)
}

const MAXW = Number(process.env.MAXW || 2600)
const QUALITY = Number(process.env.QUALITY || 82)
const COLUMN = Number(process.env.COLUMN || 1180)

// Inter, latin subset, variable 100-900. Pinned to the exact v21 URL the
// Google Fonts CSS served on 2026-12-30 so a re-render is reproducible; if it
// ever 404s, re-read the URL out of
//   https://fonts.googleapis.com/css2?family=Inter:wght@400..700
const FONT_URL =
  'https://fonts.gstatic.com/s/inter/v21/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw.woff2'
const CACHE = join(ROOT, 'tools', '.fontcache')
const FONT_FILE = join(CACHE, 'inter-latin-var.woff2')

function interFace() {
  if (!existsSync(FONT_FILE)) {
    mkdirSync(CACHE, { recursive: true })
    console.log('fetching Inter (once) ...')
    execFileSync('curl', ['-sSfL', FONT_URL, '-o', FONT_FILE], { stdio: 'inherit' })
  }
  const b64 = readFileSync(FONT_FILE).toString('base64')
  return (
    `<style>@font-face{font-family:'Inter';font-style:normal;` +
    `font-weight:100 900;src:url(data:font/woff2;base64,${b64}) format('woff2');}</style>`
  )
}

// Identical to render_svg_sheets.mjs's `pinSvg`, deliberately: a figure must
// look the same whichever renderer made it.
const pinSvg = (pins = []) =>
  pins
    .map((p) => {
      const leader = p.to
        ? `<line x1="${p.x}" y1="${p.y}" x2="${p.to[0]}" y2="${p.to[1]}" ` +
          `stroke="#DC6B01" stroke-width="1.5" stroke-dasharray="4 3"/>`
        : ''
      return (
        leader +
        `<circle cx="${p.x}" cy="${p.y}" r="11" fill="#DC6B01" stroke="#FFFFFF" stroke-width="2"/>` +
        `<text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="12" font-weight="700" ` +
        `fill="#FFFFFF" font-family="Inter, system-ui, sans-serif">${p.n}</text>`
      )
    })
    .join('')

const spec = JSON.parse(readFileSync(resolve(ROOT, specPath), 'utf8'))
const face = interFace()
const work = join(tmpdir(), 'ql-sheets-' + process.pid)
mkdirSync(work, { recursive: true })
mkdirSync(resolve(ROOT, outDir), { recursive: true })

for (const [name, entry] of Object.entries(spec)) {
  if (name.startsWith('_')) continue
  if (only.length && !only.includes(name)) continue
  const { src, crop, pins, drop } = typeof entry === 'string' ? { src: entry } : entry

  let svg = readFileSync(resolve(ROOT, src), 'utf8')
  svg = svg.slice(svg.indexOf('<svg'))

  // `drop` removes baked artwork by id or by a literal match, so a sheet can
  // lose annotations it used to carry without being redrawn in Figma.
  for (const pat of drop || []) {
    const re = new RegExp(pat, 'g')
    const before = svg.length
    svg = svg.replace(re, '')
    if (svg.length === before) console.warn(`  ${name}: drop pattern matched nothing: ${pat}`)
  }

  const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1]
  const [, , sw, sh] = (vb ? vb.split(/[\s,]+/).map(Number) : [0, 0, 1000, 1000])
  const [cx, cy, cw, ch] = crop || [0, 0, sw, sh]

  // Pad the crop out to a square, symmetrically, so QuickLook cannot clip it
  // and one centred sips crop puts it back.
  const side = Math.max(cw, ch)
  const padX = (side - cw) / 2
  const padY = (side - ch) / 2

  let out = svg.replace(
    /^<svg[^>]*>/,
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
      `width="${side}" height="${side}" viewBox="${cx - padX} ${cy - padY} ${side} ${side}">` +
      face +
      // The sheet's own background only covers its own box; the padding would
      // otherwise come out transparent and composite to black in the PNG.
      `<rect x="${cx - padX}" y="${cy - padY}" width="${side}" height="${side}" fill="#FCFCFC"/>`
  )
  if (pins) out = out.replace(/<\/svg>\s*$/, `<g id="Pins">${pinSvg(pins)}</g></svg>`)

  const svgPath = join(work, `${name}.svg`)
  writeFileSync(svgPath, out)

  // Render the square at the resolution the WIDE side needs, so the finished
  // crop lands on MAXW.
  const squarePx = Math.round((MAXW * side) / cw)
  execFileSync('qlmanage', ['-t', '-s', String(squarePx), '-o', work, svgPath], {
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  const png = join(work, `${name}.svg.png`)

  // Cut the padding back off. Centred, which is what `sips -c` does.
  const outW = Math.round((cw / side) * squarePx)
  const outH = Math.round((ch / side) * squarePx)
  execFileSync('sips', ['-c', String(outH), String(outW), png], { stdio: ['ignore', 'ignore', 'pipe'] })

  const webp = resolve(ROOT, outDir, `${name}.webp`)
  execFileSync('cwebp', ['-q', String(QUALITY), '-quiet', png, '-o', webp])

  // Report the smallest type the way the Chrome renderer does, so a crop that
  // breaks the 12px floor is caught here and not on the page.
  const sizes = [...out.matchAll(/font-size="([\d.]+)"/g)].map((m) => Number(m[1]))
  const min = sizes.length ? Math.min(...sizes) : 0
  const eff = (u) => Math.round((u * COLUMN) / cw * 10) / 10
  console.log(
    `${name}: ${outW}x${outH} -> ${webp.replace(ROOT + '/', '')}  ` +
      `crop ${cw}x${ch}  min type ${min}->${eff(min)}px` +
      (eff(min) < 12 ? '  *** UNDER THE 12px FLOOR ***' : '')
  )
}

rmSync(work, { recursive: true, force: true })
