#!/usr/bin/env node
/* Rewrites the GENERATED block in code.js from tools/icons/kit-v3.mjs (the
   drawings), tools/icons/map.json (the labels and the order) and
   src/symbols.js (the landing marks, shown for reference). Refuses to write a
   shape it cannot name.

     node tools/figma-icons/sync-icons.mjs
*/
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..', '..')
const { SYMBOLS } = await import(path.join(root, 'src/symbols.js'))
const { INK } = await import(path.join(root, 'src/symbolInk.js'))
const map = JSON.parse(fs.readFileSync(path.join(root, 'tools/icons/map.json'), 'utf8'))

const VERSION = 'v3'
const { ICONS, PAPER, flat } = await import(path.join(root, `tools/icons/kit-${VERSION}.mjs`))
const unmapped = Object.keys(ICONS).filter((k) => !map[k]).concat(Object.keys(map).filter((k) => !ICONS[k]))
if (unmapped.length) throw new Error(`the kit and map.json disagree about: ${unmapped.join(', ')}`)

const attr = (el, k) => el.match(new RegExp(`\\s${k}="([^"]*)"`))?.[1]
const layers = (name) => {
  const svg = flat(name)
  const els = svg.match(/<(circle|path)\b[^>]*\/>/g) ?? []
  if (els.join('') !== svg) throw new Error(`${name}: holds something other than circles and paths`)
  return els.map((el) => {
    const hole = el.includes(PAPER)
    const w = Number(attr(el, 'stroke-width')) || 0
    const kind = hole ? 'knockout'
      : el.startsWith('<circle') ? (w ? 'ring' : 'disc')
      : attr(el, 'data-kind') ? attr(el, 'data-kind')
      : attr(el, 'fill') === 'none' ? 'bar' : 'shape'
    const base = { name: kind, ...(hole && { hole: 1 }) }
    if (el.startsWith('<circle')) {
      return { ...base, x: +attr(el, 'cx'), y: +attr(el, 'cy'), r: +attr(el, 'r'), ...(w && { w }) }
    }
    return { ...base, svg: el.replace(/ data-kind="[^"]*"/, '').replaceAll('currentColor', '#000000') }
  })
}

const icons = Object.entries(map).map(([name, [label, slot]]) => ({ name, label, slot, layers: layers(name) }))
const marks = Object.keys(SYMBOLS).map((name) => {
  const b = INK[name]
  const inner = SYMBOLS[name].replaceAll('currentColor', '#000000').replace(/var\(--m-paper[^)]*\)/g, PAPER)
  return {
    name,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${((b.w / b.h) * 160).toFixed(2)}" height="160" ` +
      `viewBox="${b.x} ${b.y} ${b.w} ${b.h}" fill="#000000">${inner}</svg>`,
  }
})

const file = path.join(here, 'code.js')
const src = fs.readFileSync(file, 'utf8')
const [B, E] = ['// ===== GENERATED:BEGIN', '// ===== GENERATED:END']
const i = src.indexOf(B), j = src.indexOf(E)
if (i < 0 || j < 0) throw new Error('code.js has no GENERATED block')
const list = (a) => '[\n' + a.map((v) => '  ' + JSON.stringify(v)).join(',\n') + '\n]'
fs.writeFileSync(file, src.slice(0, i) +
  `${B}\nvar PAPER = '${PAPER}'\nvar VERSION = '${VERSION}'\n` +
  `var ICONS = ${list(icons)}\nvar MARKS = ${list(marks)}\n` + src.slice(j))
const all = icons.flatMap((k) => k.layers)
console.log(`code.js: ${icons.length} icons, ${marks.length} marks`)
console.log(`  ${all.length} layers: ${['disc', 'ring', 'bar', 'dash', 'shape', 'knockout'].map((k) => `${all.filter((l) => l.name === k).length} ${k}`).join(', ')}`)
