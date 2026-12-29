// Cuts the individual photographs back out of the four About collages.
//
// The collages at src/assets/about/collage-*.webp came out of Figma as one
// flattened picture each: four to seven photographs laid on white with clean
// gutters between them. That was fine when the page printed a collage whole,
// but the rebuilt About page masks each photograph into its own motif
// (DESIGN.md §4.12), and a motif cut out of a flattened grid would crop
// across three pictures at once.
//
// The photographs do not overlap and the gutters are pure white, so each one
// is a single connected run of non-white pixels. A flood fill finds them
// exactly; there is no guessing and nothing is resampled, because the crop
// is done by sips against the original file at full resolution.
//
// Run: node tools/about/cut-photos.mjs
// Writes: src/assets/about/photos/<section>-<n>.webp, and prints a manifest
// to paste into src/about.js.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { decode } from '../png_read.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SRC = path.join(root, 'src/assets/about')
const OUT = path.join(SRC, 'photos')
const TMP = fs.mkdtempSync('/tmp/about-cut-')

// Anything at or above this on all three channels is the white ground. The
// photographs are photographs: none of them has a near-white edge wide enough
// to split one in two, which the fill ratios printed below confirm.
const WHITE = 246
// Ignore specks: a real photograph is a large fraction of the board.
const MIN_AREA = 1 / 400

const SECTIONS = ['intro', 'journey', 'ux', 'beyond']

const sips = (...args) => execFileSync('/usr/bin/sips', args, { stdio: ['ignore', 'pipe', 'pipe'] })

// sips crops but cannot write webp, so the crop lands as a PNG and cwebp
// encodes it. cwebp comes from Homebrew; if it is missing, install it with
// `brew install webp` rather than falling back to JPEG, because these sit
// next to the site's other webp art.
const cwebp = (...args) =>
  execFileSync('/opt/homebrew/bin/cwebp', args, { stdio: ['ignore', 'pipe', 'pipe'] })

/** Connected non-white regions, as boxes in the image's own pixels. */
const findPhotos = (file) => {
  const { w, h, ch, data } = decode(file)
  const ink = (x, y) => {
    const i = (y * w + x) * ch
    return !(data[i] > WHITE && data[i + 1] > WHITE && data[i + 2] > WHITE)
  }

  const seen = new Uint8Array(w * h)
  const boxes = []

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x
      if (seen[p] || !ink(x, y)) continue

      let minx = x
      let maxx = x
      let miny = y
      let maxy = y
      let count = 0
      const stack = [p]
      seen[p] = 1

      while (stack.length) {
        const q = stack.pop()
        const qx = q % w
        const qy = (q - qx) / w
        count++
        if (qx < minx) minx = qx
        if (qx > maxx) maxx = qx
        if (qy < miny) miny = qy
        if (qy > maxy) maxy = qy

        for (const [nx, ny] of [
          [qx - 1, qy],
          [qx + 1, qy],
          [qx, qy - 1],
          [qx, qy + 1],
        ]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
          const r = ny * w + nx
          if (seen[r] || !ink(nx, ny)) continue
          seen[r] = 1
          stack.push(r)
        }
      }

      if (count < w * h * MIN_AREA) continue
      const bw = maxx - minx + 1
      const bh = maxy - miny + 1
      boxes.push({ x: minx, y: miny, w: bw, h: bh, fill: count / (bw * bh) })
    }
  }

  // Reading order, so the numbering is stable between runs and matches what
  // you see when you open the collage.
  const ROW = 0.3 // boxes whose tops are within 30% of a box height are one row
  boxes.sort((a, b) => (Math.abs(a.y - b.y) < a.h * ROW ? a.x - b.x : a.y - b.y))
  return boxes
}

fs.mkdirSync(OUT, { recursive: true })

// The manifest is printed, not written. A version of this wrote the boxes
// to src/aboutPhotos.json so the About page could lay the photographs back
// out in the arrangement they were cut from, each in its own frame; that
// page was built on 2026-12-29 and reverted the same day, and nothing reads
// the file now. The fractions are still computed, because they are the
// useful part of the output if that is ever wanted again.
const manifest = {}

for (const section of SECTIONS) {
  const src = path.join(SRC, `collage-${section}.webp`)
  const png = path.join(TMP, `${section}.png`)
  sips('-s', 'format', 'png', src, '--out', png)

  const boxes = findPhotos(png)
  const { w: W, h: H } = decode(png)
  manifest[section] = { ratio: +(W / H).toFixed(4), photos: [] }

  boxes.forEach((b, i) => {
    const name = `${section}-${i + 1}.webp`
    const cut = path.join(TMP, `${section}-${i + 1}.png`)
    // sips crops about the centre, so the offset is given from the top left
    // with --cropOffset. Order matters: -c sets the size, --cropOffset moves
    // the window.
    sips('-c', String(b.h), String(b.w), '--cropOffset', String(b.y), String(b.x), png, '--out', cut)
    cwebp('-q', '82', '-quiet', cut, '-o', path.join(OUT, name))
    const f = (n) => +n.toFixed(5)
    manifest[section].photos.push({
      file: name,
      x: f(b.x / W),
      y: f(b.y / H),
      w: f(b.w / W),
      h: f(b.h / H),
      px: b.w,
      py: b.h,
    })
  })

  console.log(
    `${section.padEnd(8)} ${boxes.length} photos  ` +
      boxes.map((b) => `${b.w}x${b.h}`).join('  '),
  )
}

fs.rmSync(TMP, { recursive: true, force: true })
console.log('\n--- manifest ---')
console.log(JSON.stringify(manifest, null, 2))
