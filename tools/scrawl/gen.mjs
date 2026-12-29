// Builds a marker-scribble path: near-vertical leaning lanes joined by round
// turns that overshoot above and below the box, so the turns bulge and the
// body fills. Same construction as the two26 reference (6 tall loops, stroke
// ~2/3 of the box height); the geometry here is generated, not copied.
export function scrawl({
  w = 100,        // viewBox width
  h = 36,         // viewBox height
  lanes = 11,     // how many descents/ascents across the width
  lean = 0.55,    // how far a lane leans back, as a fraction of lane spacing
  over = 0.34,    // how far a turn overshoots past the box, as a fraction of h
  bow = 0.42,     // how much each lane bows sideways (marker wobble)
  bleed = 0.12,   // how far past the left/right edges the path starts and ends
} = {}) {
  const x0 = -bleed * w
  const x1 = w + bleed * w
  const step = (x1 - x0) / lanes
  const yT = -over * h
  const yB = h + over * h

  // lane i runs from the top rail to the bottom rail (or back), leaning left
  // as it goes, then the next lane picks up further right.
  let d = `M ${f(x0)} ${f(h / 2)}`
  let x = x0
  let down = true
  for (let i = 0; i < lanes; i++) {
    const nx = x0 + (i + 1) * step
    const yStart = i === 0 ? h / 2 : (down ? yT : yB)
    const yEnd = down ? yB : yT
    // control points: bow out one way then the other, and lean the lane back
    const back = lean * step
    const c1x = x + step * bow
    const c2x = nx - back - step * bow
    const c1y = yStart + (yEnd - yStart) * 0.33
    const c2y = yStart + (yEnd - yStart) * 0.72
    d += ` C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(nx - back)} ${f(yEnd)}`
    x = nx - back
    down = !down
  }
  d += ` C ${f(x + step * 0.5)} ${f(down ? yT : yB)} ${f(x1)} ${f(h / 2)} ${f(x1)} ${f(h / 2)}`
  return d
}
const f = (n) => Math.round(n * 100) / 100

// The shipped parameters. `node tools/scrawl/gen.mjs` prints the path that
// src/scrawl.js carries; change these and paste the result over it.
// (The repo folder has spaces in its name, so the usual
//  `import.meta.url === file://${process.argv[1]}` guard does not match:
//  import.meta.url percent-encodes them and argv does not.)
export const SHIPPED = { w: 100, h: 36, lanes: 11, lean: 0.55, over: 0.34, bow: 0.42 }
if (process.argv[1] && process.argv[1].endsWith('gen.mjs')) {
  console.log(scrawl(SHIPPED))
}
