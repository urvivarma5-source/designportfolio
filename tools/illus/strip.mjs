// Recovers the clean line illustration from Urvi's mockup by keying out the
// blush marks pasted in. They are the only non-grey pixels in the file,
// so "chroma above a threshold" separates them exactly, with no region to
// hand-place and nothing of the line art at risk.
import { decode } from '../png_read.mjs'
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const [, , inPath, outPath] = process.argv
const img = decode(inPath)
const { w, h, ch, data } = img
const out = Buffer.alloc(w * h * 4)
let keyed = 0
for (let i = 0; i < w * h; i++) {
  const p = i * ch
  const r = data[p], g = data[p + 1], b = data[p + 2]
  const chroma = Math.max(r, g, b) - Math.min(r, g, b)
  const o = i * 4
  if (chroma > 12) {        // blush: r well above g and b. Grey line art is 0.
    out[o] = out[o + 1] = out[o + 2] = 245   // back to the ground
    out[o + 3] = 255
    keyed++
  } else {
    out[o] = r; out[o + 1] = g; out[o + 2] = b
    out[o + 3] = ch === 4 ? data[p + 3] : 255
  }
}
// minimal PNG writer (RGBA, no filtering)
const raw = Buffer.alloc((w * 4 + 1) * h)
for (let y = 0; y < h; y++) {
  raw[y * (w * 4 + 1)] = 0
  out.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4)
}
const crcTable = [...Array(256)].map((_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = (buf) => {
  let c = 0xffffffff
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (tag, body) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(body.length)
  const tb = Buffer.concat([Buffer.from(tag, 'ascii'), body])
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(tb))
  return Buffer.concat([len, tb, c])
}
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4)
ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
writeFileSync(outPath, Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
]))
console.log(`keyed ${keyed} px (${(100 * keyed / (w * h)).toFixed(1)}%) -> ${outPath}`)
