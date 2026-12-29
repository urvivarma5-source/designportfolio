const { P, K, buf, box, barrel, finish, report, disc, spine } = require('./kit.cjs')
const OBJ = {}

// --- Sugar Rush: glass sweet jar -----------------------------------------
OBJ['sweet-jar'] = () => {
  const b = buf(), G = K.grey, A = K.amber
  barrel(b, 13, 50, 22, 56, G, [7, 8, 9])            // body
  barrel(b, 19, 44, 15, 22, G, [7, 8, 9])            // shoulder/neck
  for (let y = 22; y <= 56; y++) {                    // round the base
    const t = (y - 22) / 34
    if (t < 0.80) continue
    const cut = Math.round(Math.pow((t - 0.80) / 0.20, 1.6) * 7)
    for (let i = 0; i < cut; i++) { b.pset(13+i, y, 0); b.pset(50-i, y, 0) }
  }
  // the glass silhouette, captured before the sweets so they can be clipped to it
  const inside = new Set()
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++)
    if (b.get(x, y)) inside.add(y * 64 + x)
  const clip = (x, y, c) => { if (inside.has(y * 64 + x)) b.pset(x, y, c) }
  const sweet = (x, y, ramp, w = 3) => {              // sweets, clipped to the glass
    for (let j = 0; j <= w; j++) for (let i = 0; i <= w; i++)
      clip(x+i, y+j, K[ramp][ (i <= w-2 && j <= w-2) ? 4 : (i === w && j === w) ? 2 : 3 ])
  }
  // sweets pile toward the bottom and vary in size: an even grid reads as a pattern
  const S = [[20,37,'red',3],[29,35,'green',4],[38,38,'plum',3],
             [17,43,'blue',4],[25,42,'amber',3],[33,43,'red',4],[42,42,'green',3],
             [15,48,'plum',3],[22,48,'green',4],[31,49,'blue',3],[38,47,'amber',4],[45,48,'red',3],
             [17,52,'amber',4],[25,53,'red',3],[32,52,'green',4],[41,53,'plum',3]]
  for (const [x,y,r,w] of S) sweet(x, y, r, w)
  box(b, 16, 25, 17, 36, G[9]); box(b, 16, 40, 17, 50, G[9])   // glass highlight
  box(b, 17, 12, 46, 16, A[3])                        // lid
  box(b, 17, 12, 46, 13, A[4]); box(b, 17, 16, 46, 16, A[1])
  box(b, 23, 7, 40, 12, A[3]); box(b, 23, 7, 40, 8, A[4])
  box(b, 28, 4, 35, 7, A[2])                          // knob
  return finish(b, K.grey[2])
}

// --- Filling Cabinets to Fingertips: filing cabinet, front on -------------
OBJ['filing-cabinet'] = () => {
  const b = buf(), G = K.grey, A = K.amber, B = K.blue
  box(b, 11, 6, 52, 57, G[4])                         // carcass, dark so drawers read
  for (let y = 6; y <= 57; y++) for (let x = 11; x <= 52; x++) {
    const n = (x - 11) / 41
    b.pset(x, y, G[n < 0.12 ? 5 : n > 0.88 ? 3 : 4])
  }
  for (const dy of [0, 17, 34]) {                     // three drawer faces
    box(b, 14, 9 + dy, 49, 22 + dy, G[7])
    for (let y = 9 + dy; y <= 22 + dy; y++) for (let x = 14; x <= 49; x++) {
      const n = (x - 14) / 35
      b.pset(x, y, G[n < 0.12 ? 8 : n > 0.86 ? 6 : 7])
    }
    box(b, 14, 9 + dy, 49, 9 + dy, G[9])              // top highlight
    box(b, 14, 22 + dy, 49, 22 + dy, G[5])            // bottom shade
    box(b, 14, 23 + dy, 49, 24 + dy, G[2])            // dark gap below
    box(b, 24, 14 + dy, 39, 17 + dy, A[3])            // handle
    box(b, 24, 14 + dy, 39, 14 + dy, A[4])
    box(b, 24, 17 + dy, 39, 17 + dy, A[1])
  }
  box(b, 11, 58, 52, 60, G[4])                        // plinth
  box(b, 38, 38, 50, 58, B[2])                        // phone leaning on the front
  box(b, 39, 40, 49, 56, B[3])
  for (let y = 40; y <= 56; y++) for (let x = 39; x <= 49; x++) {
    const n = (x-39)/10 + (y-40)/16
    b.pset(x, y, B[n < 0.55 ? 4 : 3])
  }
  box(b, 41, 43, 47, 44, B[5]); box(b, 41, 47, 45, 48, B[5])
  return finish(b, K.grey[2])
}

module.exports = { OBJ }

// --- SMARTER: matryoshka, two dolls --------------------------------------
OBJ['matryoshka'] = () => {
  const b = buf()
  const doll = (cx, base, h, hw, ramp) => {
    const S = K[ramp], T = K.tan
    const prof = (t) => t<0.10 ? 0.62+t*3.2 : t<0.30 ? 0.94+ (t-0.10)*0.3
                      : t<0.52 ? 1.00-(t-0.30)*0.55 : t<0.74 ? 0.88-(t-0.52)*1.0
                      : t<0.86 ? 0.66+(t-0.74)*0.9 : 0.77-(t-0.86)*5.2
    for (let j = 0; j < h; j++) {
      const t = j/(h-1), w = hw*prof(t), y = base-j
      if (w < 0.6) continue
      for (let x = Math.round(cx-w); x <= Math.round(cx+w); x++) {
        const n = (x-cx)/Math.max(0.8,w), d = Math.min(1, Math.abs(n+0.32)/1.32)
        b.pset(x, y, S[d<0.26?5:d<0.54?4:d<0.80?3:2])
      }
      const ft = (t-0.64)/0.22                        // face oval
      if (ft>=0 && ft<=1) { const fw = 0.56*Math.pow(Math.sin(Math.PI*ft),0.32)*w
        for (let x=Math.round(cx-fw); x<=Math.round(cx+fw); x++)
          b.pset(x, y, T[(x-cx)/Math.max(1,fw) < -0.15 ? 5 : 4]) }
      const at = (t-0.06)/0.24                        // apron
      if (hw>=7 && at>=0 && at<=1) { const aw = 0.46*Math.pow(Math.sin(Math.PI*at),0.50)*w
        for (let x=Math.round(cx-aw); x<=Math.round(cx+aw); x++)
          b.pset(x, y, T[(x-cx)/Math.max(1,aw) < -0.15 ? 5 : 4]) }
    }
    const ey = base - Math.round(0.70*(h-1)), e = Math.max(1, Math.round(hw*0.22))
    box(b, cx-e-1, ey, cx-e, ey+1, K.grey[1]); box(b, cx+e, ey, cx+e+1, ey+1, K.grey[1])
    box(b, cx-1, ey+3, cx, ey+3, S[2])
    if (hw>=7) { const ay = base - Math.round(0.24*(h-1))
      box(b, cx-1, ay-1, cx, ay, K.amber[4]); b.pset(cx-2, ay, S[4]); b.pset(cx+1, ay, S[4]) }
  }
  doll(22, 60, 42, 13, 'red')
  doll(45, 60, 29, 9, 'blue')
  return finish(b, K.amber[1])
}

// --- Sensor Library: paint-chip fan deck ---------------------------------
OBJ['swatch-fan'] = () => {
  const b = buf(), G = K.grey
  const hues = ['red','amber','green','blue','plum','tan']
  const ox = 14, oy = 58
  hues.forEach((h, i) => {
    const S = K[h], a0 = (8 + i*13)*Math.PI/180, a1 = a0 + 14*Math.PI/180
    const q = (a, r) => [ox + Math.sin(a)*r, oy - Math.cos(a)*r*0.95]
    b.poly([q(a0,5), q(a1,5), q(a1,46), q(a0,46)], S[3])
    b.poly([q(a0,5), q(a0+4.5*Math.PI/180,5), q(a0+4.5*Math.PI/180,46), q(a0,46)], S[4])
    b.poly([q(a0,40), q(a1,40), q(a1,46), q(a0,46)], S[1])
    for (let r = 5; r < 47; r++) b.pset(...q(a0, r), S[1])
  })
  disc(b, ox, oy, 5, 4.6, G, [4,5,6]); disc(b, ox, oy, 2.4, 2.2, G, [6,7,8])
  return finish(b, K.grey[2])
}

// --- EHIE: pneumatic tube canister ---------------------------------------
OBJ['pneumatic-tube'] = () => {
  const b = buf(), G = K.grey, A = K.amber, B = K.blue
  barrel(b, 18, 45, 14, 52, G, [5, 7, 9])
  disc(b, 31.5, 14, 14, 8, G, [5,7,9])                // dome top
  disc(b, 31.5, 52, 14, 8, G, [5,7,9])                // dome base
  for (const by of [17, 44]) {                        // bands with rivets
    box(b, 17, by, 46, by+5, A[3])
    box(b, 17, by, 46, by, A[4]); box(b, 17, by+5, 46, by+5, A[1])
    for (let x = 20; x < 45; x += 5) { b.pset(x, by+2, A[5]); b.pset(x, by+3, A[1]) }
  }
  box(b, 22, 26, 41, 39, G[2])                        // window
  for (let y=28;y<=37;y++) for (let x=24;x<=39;x++)
    b.pset(x, y, B[((x-24)/16 + (y-28)/10) < 0.55 ? 4 : 3])
  box(b, 27, 30, 36, 31, B[5]); box(b, 27, 34, 33, 35, B[5])
  box(b, 21, 20, 22, 48, G[9])                        // highlight
  return finish(b, K.grey[2])
}

// --- Guide, Parts 1 and 2: two volumes -----------------------------------
OBJ['guide-volumes'] = () => {
  const b = buf(), T = K.tan
  spine(b, 16, 29, 12, 60, K.blue)
  spine(b, 31, 45, 16, 60, K.green)
  box(b, 20, 30, 25, 42, T[5]); box(b, 35, 33, 41, 44, T[5])   // title plates
  box(b, 22, 34, 23, 38, K.blue[1])                            // I
  box(b, 36, 37, 37, 41, K.green[1]); box(b, 39, 37, 40, 41, K.green[1])  // II
  for (const [x0,x1,y] of [[16,29,14],[31,45,18]]) box(b, x0, y, x1, y, K.tan[4])
  return finish(b, K.grey[2])
}

// --- ADHD co-design: twist kitchen timer ---------------------------------
OBJ['twist-timer'] = () => {
  const b = buf(), Rd = K.red, T = K.tan, G = K.grey
  box(b, 24, 54, 39, 60, Rd[2]); box(b, 24, 54, 39, 55, Rd[3])  // base
  disc(b, 32, 34, 21, 21, Rd, [2,3,4], [-0.34, 0.30])
  disc(b, 32, 34, 14, 14, T, [4,5,5])                            // dial
  for (let i = 0; i < 12; i++) {
    const a = i*Math.PI/6
    b.pset(32+Math.sin(a)*11.5, 34-Math.cos(a)*11.5, i%3===0 ? G[2] : G[6])
  }
  b.line(32, 34, 32, 24, Rd[2], 2)
  disc(b, 32, 34, 2.4, 2.4, G, [2,3,6])
  box(b, 28, 9, 36, 15, Rd[2]); box(b, 28, 9, 36, 10, Rd[3])     // twist knob
  for (let x = 29; x < 36; x += 2) box(b, x, 11, x, 14, Rd[1])
  return finish(b, K.red[1])
}

// --- PeacePath: brass compass --------------------------------------------
OBJ['brass-compass'] = () => {
  const b = buf(), A = K.amber, T = K.tan, G = K.grey, Rd = K.red
  disc(b, 32, 16, 19, 9, A, [2,3,4])                  // lid, folded back
  disc(b, 32, 16, 15, 6, T, [3,4,4])
  box(b, 27, 23, 37, 27, A[2]); box(b, 27, 23, 37, 24, A[3])   // hinge
  disc(b, 32, 42, 20, 19, A, [2,3,4])                 // case
  disc(b, 32, 42, 15, 14.5, T, [4,5,5])               // dial
  for (const [dx,dy] of [[0,-12],[0,12],[-13,0],[13,0]]) box(b, 32+dx, 42+dy, 32+dx, 42+dy, G[2])
  for (const [dx,dy] of [[-9,-8],[9,-8],[-9,8],[9,8]]) b.pset(32+dx, 42+dy, G[6])
  b.line(32, 42, 25, 32, Rd[3], 2); b.line(32, 42, 39, 52, G[7], 2)
  disc(b, 32, 42, 2.2, 2.2, G, [2,3,6])
  return finish(b, K.amber[1])
}

// --- Campus Spaces: massing model ----------------------------------------
OBJ['massing-model'] = () => {
  const b = buf(), T = K.tan, G = K.grey
  box(b, 8, 52, 56, 60, T[3])                          // base board
  box(b, 8, 52, 56, 53, T[4]); box(b, 8, 59, 56, 60, T[1])
  const blk = (x0, x1, top) => {
    for (let y = top; y <= 52; y++) for (let x = x0; x <= x1; x++) {
      const n = (x-x0)/(x1-x0)
      b.pset(x, y, T[n < 0.22 ? 5 : n > 0.80 ? 3 : 4])
    }
    box(b, x0, top, x1, top, T[5])
  }
  blk(12, 21, 34); blk(22, 30, 18); blk(31, 38, 40); blk(39, 48, 26)
  box(b, 24, 10, 28, 18, G[6])                         // a small mast
  return finish(b, K.tan[0])
}

// --- Intuit: Swiss army knife --------------------------------------------
OBJ['swiss-army-knife'] = () => {
  const b = buf(), Rd = K.red, G = K.grey, T = K.tan
  const INK = K.tan[0]
  const steel = (pts, ax, ay) => {
    const t = buf(); t.poly(pts, G[8])
    const nx = -ay, ny = ax, cells = []
    for (let y=0;y<64;y++) for (let x=0;x<64;x++) if (t.get(x,y)) cells.push([x,y,x*nx+y*ny])
    if (!cells.length) return
    const lo = Math.min(...cells.map(c=>c[2])), hi = Math.max(...cells.map(c=>c[2]))
    for (const [x,y,v] of cells) { const u=(v-lo)/((hi-lo)||1)
      b.pset(x, y, G[u<0.34?9:u<0.70?8:7]) }
  }
  steel([[18,44],[24,44],[25,16],[22,6],[19,15]], 0.10, -1)
  steel([[26,44],[31,44],[41,22],[45,14],[36,19]], 0.62, -0.78)
  steel([[46,44],[53,44],[53,18],[50,11],[47,18],[47,24],[51,24],[51,27],[46,27]], 0.05, -1)
  b.poly([[8,38],[50,38],[55,43],[55,49],[50,54],[8,54]], Rd[3])
  for (let y=38;y<=54;y++) for (let x=7;x<=56;x++) {
    if (b.get(x,y) !== Rd[3]) continue
    const v = (y-38)/16
    b.pset(x, y, Rd[v<0.22?4:v>0.72?2:3])
  }
  box(b, 30, 44, 48, 46, Rd[5])                       // highlight stripe
  box(b, 14, 43, 25, 47, G[9]); box(b, 17, 40, 21, 51, G[9])   // cross
  b.poly([[8,54],[50,54],[55,49],[55,56],[50,60],[8,60]], T[1])
  return finish(b, INK)
}

// --- ElderEase: reading glasses ------------------------------------------
OBJ['reading-glasses'] = () => {
  const b = buf(), A = K.amber, G = K.grey
  for (const [x0,x1] of [[10,3],[54,61]]) {           // temples, swept back
    b.line(x0, 40, x1, 52, A[2], 2); b.line(x0, 42, x1, 54, A[3], 2)
  }
  for (const cx of [20, 44]) {
    disc(b, cx, 42, 13, 11, A, [2,3,4])               // rim
    disc(b, cx, 42, 10, 8, G, [8,9,9])                // glass
    for (let i=0;i<7;i++) { b.pset(cx-5+i, 45-i, G[9]); b.pset(cx-4+i, 45-i, G[9]) }
  }
  box(b, 31, 39, 33, 43, A[3]); box(b, 31, 39, 33, 40, A[4])   // bridge
  return finish(b, K.amber[1])
}

// --- NGMA: abstract framed canvas ----------------------------------------
OBJ['framed-canvas'] = () => {
  const b = buf(), T = K.tan, Rd = K.red, B = K.blue, A = K.amber, Gn = K.green
  box(b, 9, 10, 54, 60, T[2])                          // frame
  for (let y=10;y<=60;y++) for (let x=9;x<=54;x++) {
    const u=(x-9)/45, v=(y-10)/50
    b.pset(x, y, T[(u+v)<0.55 ? 4 : (u+v)>1.5 ? 1 : 3])
  }
  box(b, 14, 15, 49, 55, K.grey[9])                    // canvas
  b.poly([[14,40],[49,28],[49,55],[14,55]], B[3])      // abstract composition
  b.poly([[14,40],[49,28],[49,36],[14,48]], B[4])
  disc(b, 24, 26, 7, 7, A, [3,4,5])
  box(b, 36, 17, 44, 25, Rd[3]); box(b, 36, 17, 44, 18, Rd[4])
  b.poly([[14,55],[26,44],[36,55]], Gn[3])
  box(b, 14, 15, 49, 15, K.grey[7])
  return finish(b, K.tan[0])
}

// --- Photography: 35mm film cartridge ------------------------------------
OBJ['film-canister'] = () => {
  const b = buf(), G = K.grey, A = K.amber, T = K.tan
  // a thin strip pulled straight out to the right, sprockets on both rails
  const sx0 = 30, sx1 = 58, sy = 24
  for (let x = sx0; x <= sx1; x++) {
    const hole = ((x - sx0) % 4) < 2
    for (let k = 0; k <= 10; k++) {
      const y = sy + k
      let c
      if (k === 0 || k === 10) c = A[1]                  // edge
      else if (k <= 2 || k >= 8) c = hole ? T[5] : A[3]  // sprocket rail
      else c = ((x - sx0) % 9 === 0) ? A[1] : A[2]       // frames
      b.pset(x, y, c)
    }
  }
  barrel(b, 13, 33, 17, 49, A, [2, 4, 5])             // cartridge body
  box(b, 13, 12, 33, 17, G[1]); box(b, 13, 12, 33, 13, G[3])   // caps
  box(b, 13, 49, 33, 54, G[1]); box(b, 13, 53, 33, 54, G[0])
  for (let x = 14; x < 33; x += 3) { b.pset(x, 15, G[3]); b.pset(x, 51, G[3]) }
  box(b, 20, 6, 26, 12, G[2]); box(b, 20, 6, 22, 12, G[4])     // spool spindle
  box(b, 15, 22, 16, 44, A[1]); box(b, 30, 22, 31, 44, A[1])   // body shading
  box(b, 18, 22, 29, 26, G[1])                                 // label
  box(b, 19, 31, 28, 32, A[0]); box(b, 19, 35, 25, 36, A[0])
  box(b, 19, 39, 27, 40, A[0])
  return finish(b, K.grey[1])
}

// --- About / Contact / Resume: passport -----------------------------------
OBJ['passport'] = () => {
  const b = buf(), B = K.blue, A = K.amber, T = K.tan
  box(b, 44, 12, 50, 58, T[5])                         // page block
  for (let y=12;y<=58;y++) for (let x=44;x<=50;x++) b.pset(x, y, T[(x-44)<2 ? 5 : 4])
  for (let j=13;j<58;j+=3) box(b, 44, j, 50, j, T[3])
  box(b, 13, 9, 45, 60, B[2])                          // cover
  for (let y=9;y<=60;y++) for (let x=13;x<=45;x++) {
    if (b.get(x,y) !== B[2]) continue
    const n = (x-13)/32
    b.pset(x, y, B[n<0.14 ? 3 : n>0.86 ? 1 : 2])
  }
  box(b, 13, 9, 17, 60, B[1]); box(b, 13, 9, 14, 60, B[2])     // spine
  box(b, 20, 14, 41, 15, A[2]); box(b, 20, 54, 41, 55, A[2])
  box(b, 20, 14, 21, 55, A[2]); box(b, 40, 14, 41, 55, A[2])
  disc(b, 30, 30, 8.5, 8.5, A, [3,4,5]); disc(b, 30, 30, 6, 6, B, [2,2,2])
  for (let i=0;i<10;i++) { const a=i*Math.PI/5
    b.pset(30+Math.sin(a)*7.3, 30-Math.cos(a)*7.3, A[5]) }
  box(b, 23, 42, 38, 44, A[4]); box(b, 25, 47, 36, 49, A[3])
  return finish(b, K.blue[0])
}

// --- personal: succulent --------------------------------------------------
OBJ['succulent'] = () => {
  const b = buf(), T = K.tan, Gn = K.green
  const leaf = (ang, len, wid, lo, hi) => {
    const a = ang*Math.PI/180, ca = Math.cos(a), sa = Math.sin(a)
    const cells = []
    for (let t = 0; t <= len; t++) {
      const f = Math.pow(Math.sin(Math.PI*Math.min(0.999, t/len)), 0.5)
      const w = wid*f
      for (let k = -w; k <= w; k += 0.4) {
        const x = Math.round(32 + sa*t + ca*k), y = Math.round(40 - ca*t + sa*k)
        cells.push([x, y, k/Math.max(0.5,w)])
      }
    }
    const inS = new Set(cells.map(([x,y]) => x+','+y))
    for (const [x,y,n] of cells) b.pset(x, y, Gn[n < -0.25 ? hi : n > 0.45 ? lo-1 : lo])
    for (const [x,y] of cells)
      if (!inS.has((x-1)+','+y) || !inS.has((x+1)+','+y) ||
          !inS.has(x+','+(y-1)) || !inS.has(x+','+(y+1))) b.pset(x, y, Gn[1])
    for (let t = 2; t < len-3; t++)                     // midrib, one step darker
      b.pset(Math.round(32+sa*t), Math.round(40-ca*t), Gn[lo-1])
  }
  for (const [a,l] of [[-76,20],[-50,25],[-22,29],[0,30],[22,29],[50,25],[76,20]]) leaf(a,l,5,3,4)
  for (const [a,l] of [[-62,15],[-30,19],[0,20],[30,19],[62,15]]) leaf(a,l,4,4,5)
  for (let y = 40; y <= 60; y++) {                      // pot
    const t = (y-40)/20, hw = 15 - Math.floor(t*4)
    for (let x = 32-hw; x <= 32+hw; x++) {
      const n = (x-32)/hw
      b.pset(x, y, T[n<-0.30 ? 5 : n>0.42 ? 2 : 3])
    }
  }
  box(b, 15, 38, 49, 43, T[4]); box(b, 15, 38, 49, 39, T[5]); box(b, 15, 43, 49, 43, T[2])
  for (let j=0;j<3;j++) for (let i=0;i<3;i++)           // dither patch, like the reference
    if ((i+j)%2===0) box(b, 36+i*3, 50+j*3, 38+i*3, 52+j*3, T[5])
  return finish(b, K.tan[0])
}

// --- filler: a short run of plain book spines -----------------------------
OBJ['books'] = () => {
  const b = buf()
  const cols = ['red', 'amber', 'plum']
  let x = 14
  cols.forEach((h, i) => {
    const w = 8 + (i % 2) * 2, top = 20 + (i % 3) * 4
    spine(b, x, x + w, top, 60, K[h])
    x += w + 2
  })
  return finish(b, K.grey[2])
}

// --- EHIE option A: concertina-folded document ---------------------------
OBJ['concertina'] = () => {
  const b = buf(), T = K.tan, G = K.grey, B = K.blue
  const n = 7, w = 7, x0 = 9, base = 58
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w
    const peak = (i % 2 === 0)
    const top = peak ? 14 : 21
    const lit = peak ? 5 : 3                          // alternate faces catch the light
    for (let y = top; y <= base; y++)
      for (let xx = x; xx < x + w; xx++) {
        const u = (xx - x) / w
        b.pset(xx, y, T[peak ? (u < 0.5 ? 5 : 4) : (u < 0.5 ? 3 : 2)])
      }
    if (peak) {                                       // diagram marks on the near faces
      box(b, x + 1, top + 6, x + 5, top + 9, B[3])
      box(b, x + 2, top + 13, x + 4, top + 14, G[5])
      box(b, x + 1, top + 19, x + 5, top + 22, B[4])
      box(b, x + 2, top + 26, x + 4, top + 27, G[5])
      box(b, x + 1, top + 31, x + 5, top + 34, B[2])
    }
    b.rect(x, top, x + 1, base + 1, T[1])             // fold crease
  }
  box(b, x0, base, x0 + n * w - 1, base + 1, T[1])
  return finish(b, K.tan[0])
}

// --- EHIE option B: ring binder with tabs --------------------------------
OBJ['ring-binder'] = () => {
  const b = buf(), B = K.blue, T = K.tan, G = K.grey
  box(b, 42, 14, 48, 58, T[5])                        // page block, tabs stick out
  for (let y = 14; y <= 58; y++) for (let x = 42; x <= 48; x++)
    b.pset(x, y, T[(x - 42) < 2 ? 5 : 4])
  for (let j = 15; j < 58; j += 3) box(b, 42, j, 48, j, T[3])
  const tabs = ['red', 'amber', 'green', 'plum']
  tabs.forEach((h, i) => {                            // coloured index tabs
    const y = 19 + i * 10
    box(b, 44, y, 53, y + 5, K[h][3]); box(b, 44, y, 53, y, K[h][4])
    box(b, 44, y + 5, 53, y + 5, K[h][1])
  })
  box(b, 13, 11, 43, 60, B[2])                        // cover
  for (let y = 11; y <= 60; y++) for (let x = 13; x <= 43; x++) {
    if (b.get(x, y) !== B[2]) continue
    const u = (x - 13) / 30
    b.pset(x, y, B[u < 0.14 ? 3 : u > 0.86 ? 1 : 2])
  }
  box(b, 13, 11, 20, 60, B[1])                        // spine
  for (const ry of [21, 34, 47]) {                    // ring bumps
    box(b, 16, ry, 19, ry + 5, G[7]); box(b, 16, ry, 19, ry + 1, G[9])
  }
  box(b, 25, 20, 39, 22, T[5]); box(b, 25, 27, 35, 28, K.grey[8])
  box(b, 25, 32, 38, 33, K.grey[8]); box(b, 25, 37, 33, 38, K.grey[8])
  return finish(b, K.blue[0])
}

// --- Campus Spaces: a map on scroll rods ----------------------------------
OBJ['scroll-map'] = () => {
  const b = buf(), T = K.tan, A = K.amber, Gn = K.green, B = K.blue, Rd = K.red
  const y0 = 22, y1 = 48
  box(b, 17, y0 + 2, 47, y1 - 2, T[5])                 // the sheet
  for (let y = y0 + 2; y <= y1 - 2; y++) for (let x = 17; x <= 47; x++)
    b.pset(x, y, T[(y - y0) / 26 < 0.24 ? 5 : 4])
  // what is on the map: two blocks, a green, a path running between them
  box(b, 20, 27, 26, 33, B[4]); box(b, 20, 27, 26, 28, B[5])
  box(b, 37, 36, 44, 43, Rd[4]); box(b, 37, 36, 44, 37, Rd[5])
  box(b, 38, 26, 44, 31, Gn[4])
  for (let i = 0; i <= 26; i++) {                      // the path
    const t = i / 26, x = 19 + t * 26, y = 41 - Math.sin(t * 2.6) * 7
    b.pset(x, y, T[1]); b.pset(x, y + 1, T[2])
  }
  b.pset(31, 34, Rd[2]); b.pset(32, 34, Rd[2]); b.pset(31, 35, Rd[2]); b.pset(32, 35, Rd[2])
  for (const rx of [12, 52]) {                         // the two rolls
    for (let y = y0; y <= y1; y++) for (let x = rx - 5; x <= rx + 5; x++) {
      const n = (x - rx + 5) / 10
      b.pset(x, y, T[n < 0.22 ? 5 : n > 0.78 ? 2 : 4])
    }
    box(b, rx - 5, y0, rx + 5, y0 + 1, T[5])
    box(b, rx - 5, y1 - 1, rx + 5, y1, T[2])
    box(b, rx - 1, y0, rx, y1, T[2])                   // the seam of the roll
    box(b, rx - 2, 17, rx + 2, y0 - 1, A[2])           // rod ends
    box(b, rx - 2, y1 + 1, rx + 2, 53, A[2])
    box(b, rx - 3, 14, rx + 3, 17, A[3]); box(b, rx - 3, 14, rx + 3, 15, A[4])
    box(b, rx - 3, 53, rx + 3, 56, A[3]); box(b, rx - 3, 55, rx + 3, 56, A[1])
  }
  return finish(b, K.tan[0])
}

// --- filler: books lying flat in a stack ---------------------------------
OBJ['book-stack'] = () => {
  const b = buf()
  const rows = [['blue', 30, 11], ['green', 26, 9], ['amber', 22, 10]]
  let y = 60
  for (const [h, w, t] of rows) {
    const x0 = 32 - Math.round(w / 2) + ((y % 3) - 1) * 2
    for (let j = y - t; j <= y; j++) for (let x = x0; x <= x0 + w; x++) {
      const v = (j - (y - t)) / t
      b.pset(x, j, K[h][v < 0.22 ? 4 : v > 0.78 ? 2 : 3])
    }
    box(b, x0 + w - 3, y - t + 2, x0 + w - 1, y - 2, K.tan[5])   // page edges
    y -= t + 1
  }
  return finish(b, K.grey[2])
}

// --- personal: a desk alarm clock ----------------------------------------
OBJ['desk-clock'] = () => {
  const b = buf(), A = K.amber, T = K.tan, G = K.grey, Rd = K.red
  for (const bx of [19, 45]) {                          // bells
    disc(b, bx, 15, 10, 9, A, [2, 3, 4])
    disc(b, bx - 3, 12, 4, 3.4, A, [4, 4, 5])
  }
  b.line(24, 17, 40, 17, A[2], 4)                       // the bar between them
  disc(b, 32, 38, 22, 22, A, [2, 3, 4], [-0.34, 0.30])  // case
  disc(b, 32, 38, 17, 17, T, [4, 5, 5])                 // face
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    b.pset(32 + Math.sin(a) * 14, 38 - Math.cos(a) * 14, i % 3 === 0 ? G[2] : G[6])
  }
  b.line(32, 38, 32, 27, G[2], 2)                       // hands
  b.line(32, 38, 40, 42, Rd[3], 2)
  disc(b, 32, 38, 2.4, 2.4, G, [2, 3, 6])
  box(b, 27, 7, 37, 11, A[3]); box(b, 29, 4, 35, 8, A[2])   // winder
  for (const fx of [17, 42]) {                          // feet
    box(b, fx, 56, fx + 5, 61, A[2]); box(b, fx, 56, fx + 5, 57, A[3])
  }
  return finish(b, K.amber[1])
}
