#!/usr/bin/env node
/* Turns icons-from-figma.json (the plugin's "Save my edits") back into SVG
   files, one folder per set: <outdir>/v3, or v1 and v2 from an older board.

     node tools/icons/from-figma.mjs ~/Downloads/icons-from-figma.json art/icons/figma

   Geometry is passed through exactly as Figma wrote it. Two things change:

   colour    Anything that is not the board's grey becomes currentColor, so the
             page can tint it.
   knockouts A grey shape is a hole. It becomes a mask over everything drawn
             before it, so the hole is transparent on any ground.

   It stops, naming the icon, on anything it would otherwise get wrong.
*/
import fs from 'node:fs'
import path from 'node:path'

const [src, out] = process.argv.slice(2)
if (!src || !out) { console.error('usage: from-figma.mjs <icons-from-figma.json> <outdir>'); process.exit(1) }

const isPaper = (c) => /^(#f5f5f5|white|#fff(fff)?)$/i.test(c)
const NONE = /^(none|transparent)$/i
const BANNED = /<(image|text|filter|linearGradient|radialGradient|pattern|foreignObject|use)\b/

// Top-level elements, with attribute-free groups opened up.
function split(xml) {
  const parts = []
  const re = /<(\/?)([a-zA-Z]+)\b([^>]*?)(\/?)>/g
  let depth = 0, start = 0, m
  while ((m = re.exec(xml))) {
    const [, close, , , self] = m
    if (!close && depth === 0) start = m.index
    if (!close && !self) depth++
    if (close) depth--
    if (depth === 0) parts.push(xml.slice(start, re.lastIndex))
  }
  return parts.flatMap((p) => {
    const g = p.match(/^<g>([\s\S]*)<\/g>$/)
    return g ? split(g[1]) : [p]
  })
}
const paints = (el) => [...el.matchAll(/\s(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1]).filter((c) => !NONE.test(c))

function convert(name, svg) {
  const box = svg.match(/viewBox="([^"]+)"/)?.[1]
  if (box !== '0 0 240 240') throw new Error(`${name}: the frame is ${box}, not 240 x 240. Something sticks out of it, or it was resized.`)
  const bad = svg.match(BANNED)
  if (bad) throw new Error(`${name}: has a <${bad[1]}>, which an icon cannot carry. Flatten or remove that layer.`)
  const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim()
  let body = '', k = 0
  for (const el of split(inner)) {
    if (/^<(mask|defs|clipPath|g)\b/.test(el)) throw new Error(`${name}: uses a mask, clip or styled group. Ungroup it, or tell Claude what you were after.`)
    const p = paints(el)
    if (!p.length) continue
    if (p.every(isPaper)) {
      if (!body) continue
      const id = `k${++k}`
      const hole = el.replace(/(\s(?:fill|stroke)=")(?!none)[^"]+"/g, '$1#000"')
      body = `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">` +
        `<path fill="#fff" d="M0 0H240V240H0Z"/>${hole}</mask><g mask="url(#${id})">${body}</g>`
    } else {
      body += el.replace(/(\s(?:fill|stroke)=")(?!none)[^"]+"/g, '$1currentColor"')
    }
  }
  if (!body) throw new Error(`${name}: is empty`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" fill="none">${body}</svg>\n`
}

const data = JSON.parse(fs.readFileSync(src, 'utf8'))
const map = JSON.parse(fs.readFileSync(new URL('./map.json', import.meta.url), 'utf8'))
const done = {}, errors = []
for (const [version, icons] of Object.entries(data)) {
  if (typeof icons === 'string') { errors.push('saved by an earlier version of the plugin. Save it again from Figma.'); break }
  for (const [name, svg] of Object.entries(icons)) {
    const title = `${name} ${version}`
    if (![name, version].every((s) => /^[a-z0-9-]+$/.test(s))) { errors.push(`${title}: not a usable file name`); continue }
    try { (done[version] ??= {})[name] = convert(title, svg) } catch (e) { errors.push(e.message) }
  }
}
if (errors.length) { console.error('Nothing written.\n' + errors.map((e) => '  ' + e).join('\n')); process.exit(1) }

for (const [version, icons] of Object.entries(done)) {
  const dir = path.join(out, version)
  fs.mkdirSync(dir, { recursive: true })
  for (const [name, svg] of Object.entries(icons)) fs.writeFileSync(path.join(dir, `${name}.svg`), svg)
  // home-b, home-c: A was deleted from the board, and both of the others left.
  const drawings = (k) => (icons[k] ? [] : Object.keys(icons).filter((n) => n.startsWith(`${k}-`) && !map[n]))
  const open = Object.keys(map).filter((k) => drawings(k).length)
  const gone = Object.keys(map).filter((k) => !icons[k] && !open.includes(k))
  const added = Object.keys(icons).filter((k) => !map[k] && !open.some((o) => k.startsWith(`${o}-`)))
  console.log(`${version}: ${Object.keys(icons).length} files written to ${dir}`)
  if (open.length) console.log('  still to choose: ' + open.map((k) => `${k} (${drawings(k).join(', ')})`).join('; '))
  if (gone.length) console.log('  not on the board: ' + gone.join(', '))
  if (added.length) console.log('  new, not in map.json yet: ' + added.join(', '))
}
