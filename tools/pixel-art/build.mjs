import { writeFileSync } from 'node:fs'
import { encodePNG } from './png.mjs'
import { sheet } from './draw.mjs'
import { OBJ } from './objects.mjs'
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(OBJ)
const items = names.map(n => ({ name:n, px: OBJ[n]() }))
const { W,H,buf } = sheet(items,{cols:Math.min(4,items.length), scale:7})
writeFileSync('sheet.png', encodePNG(W,H,buf))
console.log('rendered', items.length, 'objects ->', W+'x'+H)
