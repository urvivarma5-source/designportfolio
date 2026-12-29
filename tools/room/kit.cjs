const P = require('/Users/urvi-admin/.claude/skills/codixel/core/pixel.js')
const C = (h) => P.rgb(parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16))

// Apollo 46, as named ramps. Measured against the style references: their
// palettes map onto these almost step for step.
const R = {
  blue : ['#172038','#253a5e','#3c5e8b','#4f8fba','#73bed3','#a4dddb'],
  green: ['#19332d','#25562e','#468232','#75a743','#a8ca58','#d0da91'],
  tan  : ['#4d2b32','#7a4841','#ad7757','#c09473','#d7b594','#e7d5b3'],
  amber: ['#341c27','#602c2c','#884b2b','#be772b','#de9e41','#e8c170'],
  red  : ['#241527','#411d31','#752438','#a53030','#cf573c','#da863e'],
  plum : ['#1e1d39','#402751','#7a367b','#a23e8c','#c65197','#df84a5'],
  grey : ['#090a14','#10141f','#151d28','#202e37','#394a50','#577277',
          '#819796','#a8b5b2','#c7cfcc','#ebede9'],
}
const K = {}; for (const k in R) K[k] = R[k].map(C)

const SIZE = 64
const buf = () => new P.Buf(SIZE, SIZE)
const box = (b,x0,y0,x1,y1,c) => b.rect(x0, y0, x1+1, y1+1, c)   // rect is corner-to-corner, far edge exclusive
// a vertical cylinder face: flat tone zones, light from the upper left
const barrel = (b,x0,x1,y0,y1,ramp,[lo,mid,hi]) => {
  const cx = (x0+x1)/2, hw = (x1-x0)/2
  for (let y=y0; y<=y1; y++) for (let x=x0; x<=x1; x++) {
    const n = (x-cx)/hw, d = Math.min(1, Math.abs(n+0.34)/1.34)
    b.pset(x, y, ramp[d < 0.30 ? hi : d < 0.68 ? mid : lo])
  }
}
// finish: tidy silhouette, one warm dark outline, trim
const finish = (b, ink) => {
  let o = P.smoothEdge(b)
  o = P.outline(o, ink)
  return P.trim(o, 1)
}
const report = (name, o) => {
  const ec = P.edgeCheck(o)
  const cc = P.colorCount(o).filter(c => c.col && c.col[3] !== 0)
  console.log(`${name.padEnd(16)} ${(o.w+'x'+o.h).padEnd(8)} nubs ${ec.nubs.length} strips ${ec.strips.length} holes ${ec.holes.length}  colours ${cc.length}  top ${(cc[0].share*100).toFixed(0)}%`)
}
module.exports = { P, C, R, K, SIZE, buf, box, barrel, finish, report }

// --- shared shapes -------------------------------------------------------
const K2 = K
// filled ellipse with flat tone zones, light from the upper left
const disc = (b,cx,cy,rx,ry,ramp,[lo,mid,hi],cut=[-0.30,0.34]) => {
  for (let y=Math.floor(cy-ry); y<=Math.ceil(cy+ry); y++)
    for (let x=Math.floor(cx-rx); x<=Math.ceil(cx+rx); x++) {
      const dx=(x-cx)/rx, dy=(y-cy)/ry
      if (dx*dx+dy*dy>1) continue
      const n = dx*0.62+dy*0.78
      b.pset(x,y, ramp[n<cut[0]?hi:n<cut[1]?mid:lo])
    }
}
// an upright book seen spine-on
const spine = (b,x0,x1,y0,y1,ramp,bands=true) => {
  for (let y=y0; y<=y1; y++) for (let x=x0; x<=x1; x++) {
    const n = (x-x0)/(x1-x0)
    b.pset(x,y, ramp[n<0.18?4:n>0.82?2:3])
  }
  if (bands) { for (const yy of [y0+4, y1-5]) b.rect(x0, yy, x1+1, yy+2, ramp[5]) }
}
module.exports.disc = disc
module.exports.spine = spine
