// THE FRAMES THE ABOUT PHOTOGRAPHS SIT IN. See DESIGN.md §4.12.
//
// Urvi sent a drawing (2026-12-28) of what she wanted: a thick black ring
// with two leaves under it and a grey circle inside, grey being the
// photograph and black the outline. "Not that shape exactly but other
// simplistic ones." So each frame here is an ornament drawn in one of the
// five landing tints, with the photograph showing through an aperture cut in
// the middle of it.
//
// THIS REPLACED src/motifs.js, which clipped each photograph directly to a
// flower. That had two problems her drawing solves. A deep-lobed rosette cuts
// across whatever is in the picture, and on a portrait it took the subject's
// head off; and the shape was the same colour as the photograph, so it read
// as a crop rather than as an object on the page. An ornament around a plain
// aperture leaves the picture alone and puts the drawing next to it.
//
// A FRAME IS TWO THINGS:
//
//   `photo`  where the picture goes, as fractions of the frame's box, plus
//            the CSS shape to clip it to. CSS basic shapes only: `circle()`,
//            `inset()` and `polygon()` are all well supported and need no
//            `<clipPath>` in the document, which is what src/motifs.js
//            needed and what made it fiddly.
//
//   `parts`  the ornament, in a 100 x 100 box. Each part is either a stroked
//            primitive or a filled path. Stroke widths are in the same 100
//            unit box, so they scale with the frame.
//
// Everything is drawn in `currentColor`, and About.jsx sets that colour from
// the tint on the photograph. Nothing here knows a hex.
//
// THE APERTURE MUST SIT INSIDE THE ORNAMENT, not behind it. The picture is
// painted over the ornament, so an aperture larger than the ring's inner
// edge covers the ring. Each `photo` box below is the ring's inner circle,
// measured from the same numbers as the ring itself, which is why they look
// like odd fractions.

/** A ring: a circle drawn as a stroke, so the middle stays open. */
const ring = (cx, cy, r, w) => ({ t: 'circle', cx, cy, r, w })

/**
 * One leaf, a lens between two arcs, pointing out from (x0, y0) to (x1, y1).
 * `bow` is how far the two sides bow away from the straight line between
 * them, as a fraction of its length.
 */
const leaf = (x0, y0, x1, y1, bow = 0.34) => {
  const dx = x1 - x0
  const dy = y1 - y0
  const len = Math.hypot(dx, dy)
  // the unit normal to the leaf's axis
  const nx = -dy / len
  const ny = dx / len
  const o = len * bow
  const r = (n) => Math.round(n * 100) / 100
  // two quadratics, one bowing each way
  return {
    t: 'path',
    d:
      `M${r(x0)} ${r(y0)}` +
      `Q${r((x0 + x1) / 2 + nx * o)} ${r((y0 + y1) / 2 + ny * o)} ${r(x1)} ${r(y1)}` +
      `Q${r((x0 + x1) / 2 - nx * o)} ${r((y0 + y1) / 2 - ny * o)} ${r(x0)} ${r(y0)}Z`,
  }
}

/** A petal standing on the ring, pointing out along `deg` from the centre. */
const petal = (deg, inner, outer, width) => {
  const a = ((deg - 90) * Math.PI) / 180
  const cx = 50 + Math.cos(a) * inner
  const cy = 50 + Math.sin(a) * inner
  const tx = 50 + Math.cos(a) * outer
  const ty = 50 + Math.sin(a) * outer
  return leaf(cx, cy, tx, ty, width)
}

export const FRAMES = {
  // Her drawing: a ring over two leaves.
  lotus: {
    photo: { x: 0.235, y: 0.045, w: 0.53, h: 0.53, clip: 'circle(50%)' },
    parts: [
      ring(50, 31.5, 30, 6.5),
      leaf(50, 66, 8, 48),
      leaf(50, 66, 92, 48),
    ],
  },

  // The same ring with four petals standing off it, nothing below.
  petals: {
    photo: { x: 0.26, y: 0.26, w: 0.48, h: 0.48, clip: 'circle(50%)' },
    parts: [
      ring(50, 50, 27, 6.5),
      petal(0, 26, 49, 0.3),
      petal(90, 26, 49, 0.3),
      petal(180, 26, 49, 0.3),
      petal(270, 26, 49, 0.3),
    ],
  },

  // An arch outlined in a thick stroke, with a dot sitting on its crown.
  // Drawn open at the foot, so it reads as a doorway rather than a tablet.
  arch: {
    photo: {
      x: 0.19,
      y: 0.21,
      w: 0.62,
      h: 0.74,
      clip: 'inset(0 round 50% 50% 7% 7% / 42% 42% 7% 7%)',
    },
    parts: [
      {
        t: 'path',
        w: 6.5,
        d: 'M12 98 L12 52 A38 38 0 0 1 88 52 L88 98',
      },
      { t: 'circle', cx: 50, cy: 7, r: 5.2, fill: true },
    ],
  },

  // A lozenge on a stem, the one frame that is not round.
  stem: {
    photo: {
      x: 0.235,
      y: 0.1,
      w: 0.53,
      h: 0.53,
      clip: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
    },
    parts: [
      { t: 'path', w: 6.5, d: 'M50 4 L85 36.5 L50 69 L15 36.5 Z' },
      { t: 'path', w: 6.5, d: 'M50 69 L50 97' },
      leaf(50, 86, 84, 72),
    ],
  },

  // A scalloped ring: twelve bumps instead of a smooth circle.
  scallop: {
    photo: { x: 0.255, y: 0.255, w: 0.49, h: 0.49, clip: 'circle(50%)' },
    parts: [
      {
        t: 'path',
        w: 6,
        d: (() => {
          const n = 12
          const r = 28
          const bump = 5.2
          const pt = (k, rad) => {
            const a = (2 * Math.PI * k) / n - Math.PI / 2
            return [
              Math.round((50 + Math.cos(a) * rad) * 100) / 100,
              Math.round((50 + Math.sin(a) * rad) * 100) / 100,
            ]
          }
          let d = `M${pt(0, r).join(' ')}`
          for (let k = 0; k < n; k++) {
            const mid = pt(k + 0.5, r + bump)
            const end = pt(k + 1, r)
            d += `Q${mid.join(' ')} ${end.join(' ')}`
          }
          return `${d}Z`
        })(),
      },
    ],
  },
}

/**
 * The two pictures no frame suits. A rosette or a ring cut out of a 3.5:1
 * section drawing keeps the middle fifth of a building, and the darkroom
 * print is already a photograph of a bordered object. Both keep their own
 * edges and take the full width of the cluster, and About.jsx handles them
 * without going through FRAMES at all.
 */
export const PLATE = 'plate'
