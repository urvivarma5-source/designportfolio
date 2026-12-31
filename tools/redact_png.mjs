// Paints opaque rectangles over regions of a PNG, destructively, so that what
// is painted out is gone from the pixels rather than merely covered by a CSS
// overlay. Used on the Testudo screenshots in the campus case study, which are
// shots of a live student record and carry a name, a UID and a residency
// classification. See DESIGN.md §14c.
//
// Usage: node tools/redact_png.mjs in.png out.png x,y,w,h,RRGGBB [...]
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { decode } from './png_read.mjs'

const [, , inPath, outPath, ...rects] = process.argv
if (!inPath || !outPath || !rects.length) {
  console.error('usage: node tools/redact_png.mjs in.png out.png x,y,w,h,RRGGBB ...')
  process.exit(1)
}

const img = decode(inPath)
const { w, h, ch, data } = img

for (const spec of rects) {
  const [x, y, rw, rh, hex] = spec.split(',')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const x0 = Math.max(0, +x), y0 = Math.max(0, +y)
  const x1 = Math.min(w, x0 + +rw), y1 = Math.min(h, y0 + +rh)
  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      const i = (py * w + px) * ch
      if (ch >= 3) { data[i] = r; data[i + 1] = g; data[i + 2] = b; if (ch === 4) data[i + 3] = 255 }
      else { data[i] = r; if (ch === 2) data[i + 1] = 255 }
    }
  }
}

// Re-encode. Every scanline gets filter 0: these are flat screenshots, so the
// size cost over an adaptive filter is small and the code stays readable.
const stride = w * ch
const raw = Buffer.alloc(h * (stride + 1))
for (let y = 0; y < h; y++) {
  raw[y * (stride + 1)] = 0
  data.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
}
const colourType = ch === 4 ? 6 : ch === 3 ? 2 : ch === 2 ? 4 : 0
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4)
ihdr[8] = 8; ihdr[9] = colourType

const CRC = (() => {
  const t = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c
  }
  return (buf) => {
    let c = -1
    for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
    return (c ^ -1) >>> 0
  }
})()

const chunk = (tag, body) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(body.length)
  const tb = Buffer.from(tag, 'ascii')
  const crc = Buffer.alloc(4); crc.writeUInt32BE(CRC(Buffer.concat([tb, body])))
  return Buffer.concat([len, tb, body, crc])
}

writeFileSync(outPath, Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]))
console.log(`${outPath} ${w}x${h} ch=${ch} rects=${rects.length}`)
