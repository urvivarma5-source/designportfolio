import { writeFileSync } from 'node:fs'
import { encodePNG } from './png.mjs'
import { sheet } from './draw.mjs'
import { OBJ } from './objects.mjs'
const n=process.argv[2], sc=Number(process.argv[3]||14)
const {W,H,buf}=sheet([{name:n,px:OBJ[n]()}],{cols:1,scale:sc})
writeFileSync('one.png',encodePNG(W,H,buf)); console.log(n,W+'x'+H)
