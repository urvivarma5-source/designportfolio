import { Px, RAMP as R } from './draw.mjs'

// one warm dark ink outlines every object, so the set reads as a set
export const INK = R.tan[0]

export const OBJ = {}

// ---- desk clock -----------------------------------------------------------
OBJ['desk-clock'] = () => { const p=new Px()
  const A=R.amber, G=R.grey, T=R.tan
  p.rect(22,6,4,3,A[2]); p.rect(21,4,6,2,A[3])            // winder knob
  p.ell(24,26,16,16,A[3])                                  // case
  p.ell(24,26,16,16,A[3])
  for(let y=10;y<=42;y++) for(let x=8;x<=40;x++){          // case shading, light upper-left
    if(p.get(x,y)==null) continue
    const d=((x-18)**2+(y-20)**2)**0.5
    p.set(x,y, d<9?A[4] : d<15?A[3] : A[2]) }
  p.ell(24,26,12,12,T[5])                                  // face
  p.ring(24,26,12,12,A[1])
  for(const [a] of [[0],[90],[180],[270]].map(v=>[v*Math.PI/180])){   // ticks
    p.set(24+Math.sin(a)*10, 26-Math.cos(a)*10, G[2]) }
  p.line(24,26,24,19,G[1]); p.line(24,26,29,29,G[1])       // hands
  p.set(24,26,G[0])
  p.rect(13,41,5,4,A[1]); p.rect(30,41,5,4,A[1])           // feet
  p.edge(INK); return p }

// ---- succulent ------------------------------------------------------------
OBJ['succulent'] = () => { const p=new Px()
  const G=R.green, Rd=R.red, A=R.amber
  // rosette first: back ring, mid ring, centre
  const back=[[0,-1],[52,0],[104,0],[156,-1],[208,0],[260,0],[312,0]]
  for(const [ang] of back) p.leaf(24,26,ang,13,4.2,G[2],G[3],G[1])
  for(const ang of [26,90,154,218,282,334]) p.leaf(24,25,ang,9,3.4,G[3],G[4],G[1])
  for(const ang of [0,120,240]) p.leaf(24,24,ang,5.5,2.6,G[4],G[5],G[2])
  p.ell(24,24,1.6,1.4,G[5])
  // pot in front of the lower leaves
  for(let j=0;j<13;j++){ const w=21-Math.floor(j*0.55); const x=24-Math.floor(w/2)
    p.rect(x,31+j,w,1,Rd[4])
    p.rect(x,31+j,Math.max(2,Math.round(w*0.28)),1,Rd[5])
    p.rect(x+w-Math.max(2,Math.round(w*0.22)),31+j,Math.max(2,Math.round(w*0.22)),1,Rd[3]) }
  p.rect(12,28,24,4,Rd[4]); p.rect(12,28,8,4,Rd[5]); p.rect(31,28,5,4,Rd[3])
  p.rect(12,28,24,1,A[4])
  p.dith(12,31,24,1,Rd[3],Rd[4])
  p.edge(INK); return p }

// ---- filing cabinet -------------------------------------------------------
OBJ['filing-cabinet'] = () => { const p=new Px()
  const G=R.grey, A=R.amber, B=R.blue
  p.box(9,15,26,28,6,'grey',{top:7,front:5,side:4})
  for(const dy of [0,9,18]){                                // drawer faces
    p.rect(11,17+dy,22,7,G[6])
    p.rect(11,17+dy,22,1,G[7]); p.rect(11,23+dy,22,1,G[4])
    p.rect(18,19+dy,8,2,A[4]); p.rect(18,19+dy,8,1,A[5]) }  // handles
  p.rect(9,43,26,2,G[3])                                    // plinth
  // phone lying on the top face, on the same isometric angle
  p.poly([[16,14],[27,14],[33,8],[22,8]], G[1])
  p.poly([[18,13],[26,13],[31,9],[23,9]], B[3])
  p.poly([[18,13],[22,13],[27,9],[23,9]], B[4])
  p.poly([[20,12],[25,12],[28,10],[23,10]], B[5])
  p.edge(INK); return p }

// ---- matryoshka ----------------------------------------------------------
// squat egg with a slight neck; a hard waist reads as a bowling pin at 48px.
const PROF=[[0,0.64],[0.07,0.84],[0.16,0.95],[0.27,1.00],[0.39,0.95],[0.50,0.87],[0.58,0.78],
            [0.63,0.67],[0.70,0.74],[0.78,0.79],[0.86,0.75],[0.93,0.52],[0.98,0.26],[1,0]]
const hwAt=(t)=>{ if(t<=0) return PROF[0][1]; for(let i=1;i<PROF.length;i++){
  if(t<=PROF[i][0]){ const [a,v]=PROF[i-1],[b,w]=PROF[i]; return v+(w-v)*(t-a)/(b-a) } } return 0 }

function dollLayer(cx,baseY,H,HW,ramp){
  const q=new Px(48,48), S=R[ramp], T=R.tan
  const face=[], apron=[]
  for(let j=0;j<H;j++){
    const t=j/(H-1), hw=HW*hwAt(t); if(hw<0.5) continue
    const y=baseY-j
    for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++){
      const n=(x-cx)/Math.max(0.6,hw)
      const d=Math.min(1,Math.abs(n+0.34)/1.34)
      let idx = d<0.24?5 : d<0.50?4 : d<0.76?3 : 2
      for(const [bd,hiI,loI] of [[0.24,5,4],[0.50,4,3],[0.76,3,2]])
        if(Math.abs(d-bd)<0.032) idx=((x+y)%2===0)?hiI:loI
      q.set(x,y,S[idx])
      const ft=(t-0.655)/0.255
      if(ft>=0&&ft<=1&&Math.abs(n)<0.66*Math.pow(Math.sin(Math.PI*ft),0.28)) face.push([x,y,d])
      const at=(t-0.08)/0.30
      if(HW>=8.5&&at>=0&&at<=1&&Math.abs(n)<0.54*Math.pow(Math.sin(Math.PI*at),0.45)) apron.push([x,y,d]) } }
  // panels, then outline each so the scarf reads as scarf
  const ring=(cells,fill)=>{ const inS=new Set(cells.map(([x,y])=>x+','+y))
    for(const [x,y,d] of cells) q.set(x,y,
      d<0.48?fill[1] : d<0.545?(((x+y)%2===0)?fill[1]:fill[0]) : fill[0])
    for(const [x,y] of cells){ if(!inS.has((x-1)+','+y)||!inS.has((x+1)+','+y)
      ||!inS.has(x+','+(y-1))||!inS.has(x+','+(y+1))) q.set(x,y,S[2]) } }
  ring(apron,[T[3],T[4]]); ring(face,[T[4],T[5]])
  const hy=baseY-Math.round(0.80*(H-1))
  const e=Math.max(1,Math.round(HW*0.24))
  q.set(cx-e,hy,R.grey[1]); q.set(cx+e,hy,R.grey[1])
  if(HW>=8.5) q.set(cx,hy+2,S[3])
  if(HW>=8.5){ const ay=baseY-Math.round(0.22*(H-1))
    q.set(cx,ay,R.amber[4]); q.set(cx-1,ay,S[4]); q.set(cx+1,ay,S[4])
    q.set(cx,ay-1,S[4]); q.set(cx,ay+1,S[4]) }
  q.edge(S[1]); return q }

OBJ['matryoshka'] = () => { const p=new Px()
  const base=45
  for(const q of [ dollLayer(35,base,25,9.0,'blue'),
                   dollLayer(15,base,36,12.0,'red') ])
    for(let y=0;y<48;y++) for(let x=0;x<48;x++){ const c=q.get(x,y); if(c) p.set(x,y,c) }
  return p }

// ---- sweet jar ------------------------------------------------------------
OBJ['sweet-jar'] = () => { const p=new Px()
  const G=R.grey, A=R.amber
  const sweets=[[18,30,'red'],[27,31,'green'],[22,35,'amber'],[30,36,'plum'],
                [16,38,'blue'],[25,40,'red'],[33,41,'green'],[19,43,'amber'],[29,44,'blue']]
  p.rrect(11,24,26,22,6,G[9])                       // glass body
  p.rect(16,17,16,8,G[9]); p.rrect(11,24,26,6,3,G[9])
  for(const [x,y,r] of sweets){ p.ell(x,y,3.1,2.8,R[r][3]); p.ell(x-0.8,y-0.8,1.6,1.4,R[r][4]) }
  for(let y=16;y<47;y++) for(let x=9;x<40;x++){     // glass: edge tint + highlight
    if(p.get(x,y)!==G[9]) continue
    const n=(x-24)/14
    p.set(x,y, n<-0.72?G[7] : n>0.72?G[7] : G[9]) }
  p.rect(14,19,2,5,G[8]); p.rect(14,30,2,13,G[8])   // highlight streaks
  p.rrect(14,11,20,7,2,A[3]); p.rect(14,11,20,2,A[4]); p.rect(14,16,20,2,A[2])
  p.rect(21,8,6,4,A[3]); p.rect(21,8,6,1,A[4])      // knob
  p.edge(INK); return p }

// ---- museum bench ---------------------------------------------------------
OBJ['museum-bench'] = () => { const p=new Px()
  const T=R.tan, G=R.grey
  for(const x of [12,30]){                                      // tapered legs
    p.poly([[x,28],[x+6,28],[x+5,42],[x+1,42]], G[5])
    p.poly([[x,28],[x+2,28],[x+2,42],[x+1,42]], G[6])
    p.rect(x-2,42,10,3,G[4]); p.rect(x-2,42,10,1,G[6]) }        // feet
  p.rect(16,33,16,3,G[5]); p.rect(16,33,16,1,G[6])              // stretcher rail
  p.poly([[6,22],[38,22],[43,17],[11,17]], T[5])                // seat: top face
  p.poly([[6,22],[38,22],[38,27],[6,27]], T[3])                 // seat: front face
  p.poly([[38,22],[43,17],[43,22],[38,27]], T[2])               // seat: side face
  for(const d of [0,2,4]) for(let i=0;i<32;i++) p.set(7+i+d*1.1,21-d*1.1,T[4])
  p.rect(6,23,32,1,T[4]); p.rect(6,25,32,1,T[2])                // slat lines, front
  p.edge(INK); return p }

// ---- reading glasses: front on, rectangular, temples swept back ---------
OBJ['reading-glasses'] = () => { const p=new Px()
  const A=R.amber, G=R.grey
  for(const [x0,y0,x1,y1] of [[6,21,1,30],[42,21,47,30]]){      // temples
    p.line(x0,y0,x1,y1,A[2]); p.line(x0+1,y0,x1+1,y1,A[3]) }
  for(const lx of [4,27]){
    p.rrect(lx,17,19,16,5,A[3])                                  // rim, filled
    for(let y=17;y<33;y++) for(let x=lx;x<lx+19;x++){            // rim shading
      if(p.get(x,y)!==A[3]) continue
      const u=(x-lx)/19, v=(y-17)/16
      p.set(x,y, (u+v)<0.62?A[4] : (u+v)>1.42?A[1] : A[3]) }
    p.rrect(lx+2,19,15,12,3,G[9])                                // glass, on top
    for(let y=19;y<31;y++) for(let x=lx+2;x<lx+17;x++){
      if(p.get(x,y)!==G[9]) continue
      const u=(x-lx-2)/15, v=(y-19)/12
      p.set(x,y, (u*0.9+v)<0.58 ? G[9] : G[8]) }
    for(let i=0;i<5;i++){ p.set(lx+5+i,27-i,G[9]); p.set(lx+6+i,27-i,G[9]) } }
  p.rect(23,22,4,3,A[3]); p.rect(23,22,4,1,A[4])                 // bridge
  p.edge(INK); return p }

// ---- film canister: orange label, black caps, film curling out ----------
// ---- brass compass --------------------------------------------------------

// ---- passport -------------------------------------------------------------
OBJ['passport'] = () => { const p=new Px()
  const B=R.blue, A=R.amber, T=R.tan
  p.rect(32,12,5,31,T[5])                                       // page block
  for(let y=12;y<43;y++) for(let x=32;x<37;x++)
    p.set(x,y, (x-32)<2?T[5]:T[4])
  for(let j=13;j<42;j+=3) p.rect(32,j,5,1,T[3])
  p.rrect(8,10,25,34,2,B[2])                                    // cover
  for(let y=10;y<45;y++) for(let x=7;x<34;x++){ if(p.get(x,y)!==B[2]) continue
    const n=(x-8)/25
    p.set(x,y, n<0.16?B[3] : n>0.84?B[1] : B[2]) }
  p.rect(8,10,4,34,B[1]); p.rect(8,10,1,34,B[2])                // spine
  p.rect(13,13,17,1,A[2]); p.rect(13,40,17,1,A[2])              // embossed border
  p.rect(13,13,1,28,A[2]); p.rect(29,13,1,28,A[2])
  p.ell(21,23,6.5,6.5,A[4]); p.ell(21,23,4.6,4.6,B[2])          // crest
  for(let i=0;i<8;i++){ const a=i*Math.PI/4
    p.set(21+Math.sin(a)*5.6,23-Math.cos(a)*5.6,A[5]) }
  p.rect(16,32,11,2,A[4]); p.rect(18,36,7,2,A[3])
  p.edge(INK); return p }

// ---- reading glasses: flat on a surface, arms folded ----------------------
// ---- film canister: cartridge with a ribbon of film --------------------
OBJ['film-canister'] = () => { const p=new Px()
  const G=R.grey, A=R.amber, T=R.tan
  const curve=(t)=>[19+28*t, 19+4*Math.sin(t*2.4)+21*t*t]
  for(let i=0;i<=120;i++){ const t=i/120
    const [x,y]=curve(t), [x2,y2]=curve(Math.min(1,t+0.008))
    const dx=x2-x, dy=y2-y, L=Math.hypot(dx,dy)||1
    const nx=-dy/L, ny=dx/L, hole=(i%10)<4
    for(let k=-5.5;k<=5.5;k+=0.3){ const a=Math.abs(k)
      p.set(x+nx*k, y+ny*k,
        a>5.1 ? A[0] : a>3.3 ? (hole?T[5]:A[1]) : a>2.8 ? A[1] : ((i%26)<2?A[1]:A[2])) } }
  p.cyl(6,13,17,24,'amber',{lo:2,hi:5})               // orange label body
  p.rect(6,11,17,4,G[1]); p.rect(6,34,17,5,G[1])      // black caps
  for(let i=0;i<17;i+=2){ p.set(6+i,12,G[3]); p.set(6+i,36,G[3]) }
  p.rect(11,6,6,6,G[2]); p.rect(11,6,2,6,G[4])
  for(let j=0;j<5;j+=2) p.set(13,7+j,G[4])
  p.rect(8,18,2,13,A[1]); p.rect(20,18,2,13,A[1])
  p.rect(11,17,6,2,G[1]); p.rect(11,21,6,2,G[1]); p.rect(11,25,5,2,G[1])
  p.edge(INK); return p }

// ---- brass compass: case open, lid folded back and away ------------------
OBJ['brass-compass'] = () => { const p=new Px()
  const A=R.amber, T=R.tan, G=R.grey, Rd=R.red
  // lid: a flattened ellipse behind, reading as tilted away from you
  p.ell(24,13,14,6.5,A[2])
  for(let y=6;y<21;y++) for(let x=9;x<40;x++){ if(p.get(x,y)!==A[2]) continue
    const n=(x-24)/14; p.set(x,y, n<-0.3?A[3]:n>0.45?A[1]:A[2]) }
  p.ell(24,13,11,4.6,T[3]); p.ell(24,12.4,9,3.4,T[4])
  p.ring(24,13,14,6.5,A[1])
  // hinge
  p.rect(20,18,8,3,A[2]); p.rect(20,18,8,1,A[3])
  // case: the main round body, face up
  p.ell(24,32,15,14,A[3])
  for(let y=17;y<47;y++) for(let x=8;x<41;x++){ if(p.get(x,y)!==A[3]) continue
    const d=(((x-19)/15)**2+((y-27)/14)**2)**0.5
    p.set(x,y, d<0.5?A[4] : d<0.95?A[3] : A[2]) }
  p.ring(24,32,15,14,A[1])
  p.ell(24,32,11.5,10.6,T[5]); p.ring(24,32,11.5,10.6,A[1])
  // dial marks + needle
  for(const [dx,dy] of [[0,-9],[0,9],[-10,0],[10,0]]) p.set(24+dx,32+dy,G[2])
  for(const [dx,dy] of [[-7,-6],[7,-6],[-7,6],[7,6]]) p.set(24+dx,32+dy,G[6])
  p.line(24,32,19,24,Rd[3]); p.line(25,32,20,24,Rd[4])
  p.line(24,32,29,40,G[8]); p.line(25,32,30,40,G[7])
  p.ell(24,32,1.6,1.6,G[2])
  p.edge(INK); return p }

// ---- swatch fan -----------------------------------------------------------
OBJ['swatch-fan'] = () => { const p=new Px()
  const G=R.grey, hues=['red','amber','green','blue','plum','tan']
  const ox=11, oy=42
  const q=(a,r)=>[ox+Math.sin(a)*r, oy-Math.cos(a)*r*0.92]
  hues.forEach((h,i)=>{ const S=R[h]
    const a0=(6+i*13.5)*Math.PI/180, a1=a0+14.5*Math.PI/180
    p.poly([q(a0,3),q(a1,3),q(a1,37),q(a0,37)], S[3])
    p.poly([q(a0,3),q(a0+4*Math.PI/180,3),q(a0+4*Math.PI/180,37),q(a0,37)], S[4])
    p.poly([q(a0,32),q(a1,32),q(a1,37),q(a0,37)], S[1])
    for(let r=3;r<38;r++) p.set(...q(a0,r), S[1]) })
  p.ell(ox,oy,5,4.6,G[4]); p.ell(ox,oy,2.4,2.2,G[7]); p.ell(ox,oy,1,1,G[2])
  p.edge(INK); return p }

// ---- pneumatic tube -------------------------------------------------------
OBJ['pneumatic-tube'] = () => { const p=new Px()
  const G=R.grey, A=R.amber, B=R.blue
  p.rrect(14,6,20,36,9,G[8])                                   // body
  for(let y=6;y<43;y++) for(let x=13;x<36;x++){ if(p.get(x,y)==null) continue
    const n=(x-24)/10, d=Math.min(1,Math.abs(n+0.32)/1.32)
    let i = d<0.24?9 : d<0.52?8 : d<0.78?6 : 5
    for(const [bd,hi,lo] of [[0.24,9,8],[0.52,8,6],[0.78,6,5]])
      if(Math.abs(d-bd)<0.03) i=((x+y)%2===0)?hi:lo
    p.set(x,y,G[i]) }
  p.rect(18,7,2,34,G[9])                                        // highlight stripe
  for(const by of [9,33]){                                      // end bands with rivets
    p.rect(13,by,22,6,A[3]); p.rect(13,by,22,1,A[4]); p.rect(13,by+5,22,1,A[1])
    for(let x=16;x<34;x+=4){ p.set(x,by+2,A[5]); p.set(x,by+3,A[1]) } }
  p.rrect(16,19,16,11,2,G[2])                                   // window frame
  p.rrect(18,21,12,7,1,B[3])
  for(let y=21;y<28;y++) for(let x=18;x<30;x++){ if(p.get(x,y)!==B[3]) continue
    p.set(x,y, ((x-18)/12+(y-21)/7)<0.5?B[4]:B[3]) }
  p.rect(20,23,8,1,B[5]); p.rect(20,25,5,1,B[5])
  p.edge(INK); return p }

// ---- rolodex --------------------------------------------------------------
OBJ['card-index'] = () => { const p=new Px()
  const T=R.tan, A=R.amber, G=R.grey
  const tabs=['red','amber','green','blue','plum']
  tabs.forEach((h,i)=>{ const S=R[h], x=11+i*5, y=7+(i%2)*2
    p.rect(x,y,5,9,S[3]); p.rect(x,y,5,2,S[4]); p.rect(x+4,y,1,9,S[2]) })
  p.rect(9,14,30,16,T[5])                                  // card block
  for(let y=14;y<30;y++) for(let x=9;x<39;x++){
    const n=(x-9)/30; p.set(x,y, n<0.18?T[5] : n>0.82?T[3] : T[4]) }
  for(let x=10;x<38;x+=3) p.rect(x,14,1,16,T[3])           // card edges
  p.rect(9,14,30,1,T[2])
  p.rrect(7,27,34,17,2,A[3])                               // box
  for(let y=27;y<45;y++) for(let x=6;x<42;x++){ if(p.get(x,y)!==A[3]) continue
    const v=(y-27)/17, n=(x-24)/17
    p.set(x,y, (v*0.7+n*0.5)<-0.2?A[4] : (v*0.7+n*0.5)>0.55?A[2] : A[3]) }
  p.rect(7,27,34,2,A[4]); p.rect(7,42,34,2,A[1])
  p.rect(16,33,16,6,T[5]); p.rect(16,33,16,1,T[3])         // label plate
  p.rect(18,35,9,1,G[5]); p.rect(18,37,12,1,G[6])
  p.ell(24,31,2,1.4,G[4])
  p.edge(INK); return p }

// ---- twist timer ----------------------------------------------------------
OBJ['twist-timer'] = () => { const p=new Px()
  const Rd=R.red, T=R.tan, G=R.grey
  p.poly([[19,41],[29,41],[31,46],[17,46]],Rd[2]); p.rect(19,41,10,1,Rd[3])  // foot
  p.ell(24,25,17,17,Rd[3])
  for(let y=8;y<44;y++) for(let x=6;x<43;x++){ if(p.get(x,y)!==Rd[3]) continue
    const d=(((x-18)/17)**2+((y-19)/17)**2)**0.5
    let c = d<0.46?Rd[5] : d<0.80?Rd[4] : d<1.05?Rd[3] : Rd[2]
    for(const [bd,hi,lo] of [[0.46,5,4],[0.80,4,3],[1.05,3,2]])
      if(Math.abs(d-bd)<0.022) c=((x+y)%2===0)?Rd[hi]:Rd[lo]
    p.set(x,y,c) }
  p.ell(24,25,11,11,T[5]); p.ring(24,25,11,11,Rd[1])        // dial face
  for(let i=0;i<12;i++){ const a=i*Math.PI/6
    p.set(24+Math.sin(a)*9, 25-Math.cos(a)*9, i%3===0?G[2]:G[6]) }
  p.line(24,25,24,17,Rd[2]); p.line(24,25,25,17,Rd[3])      // pointer
  p.ell(24,25,2,2,G[3]); p.ell(24,25,1,1,G[6])
  p.rect(21,5,6,5,Rd[2]); p.rect(21,5,6,2,Rd[3])            // twist knob
  p.edge(INK); return p }

// ---- fingerpost -----------------------------------------------------------
OBJ['fingerpost'] = () => { const p=new Px()
  const T=R.tan, Gr=R.green, G=R.grey
  p.rect(22,8,5,36,T[3]); p.rect(22,8,2,36,T[4]); p.rect(26,8,1,36,T[2])   // post
  p.ell(24,7,3.4,2.4,T[4])
  const arm=(y,dir,len,ramp)=>{ const S=R[ramp]
    const x0 = dir>0 ? 26 : 22-len
    for(let j=0;j<7;j++) for(let i=0;i<len;i++){
      const tip = dir>0 ? i>len-5 : i<4
      const taper = tip ? Math.abs(j-3) > (dir>0 ? (len-i)-1 : i) : false
      if(taper) continue
      p.set(x0+i, y+j, j<2?S[4] : j>5?S[2] : S[3]) }
    for(let i=2;i<len-5;i++) p.set(x0+i, y+3, S[1]) }
  arm(12, 1, 20,'green'); arm(21,-1,19,'blue'); arm(30, 1,17,'amber')
  p.rect(18,43,13,3,G[5]); p.rect(18,43,13,1,G[6])                          // base
  p.edge(INK); return p }

// ---- swiss army knife -----------------------------------------------------
OBJ['swiss-army-knife'] = () => { const p=new Px()
  const Rd=R.red, G=R.grey, T=R.tan
  const DK=T[0]                                   // one warm dark outline for everything
  const stamp=(q)=>{ for(let y=0;y<48;y++) for(let x=0;x<48;x++){
    const c=q.get(x,y); if(c) p.set(x,y,c) } }

  // a steel tool: polygon, shaded across its width, spine line, its own 1px outline
  const steel=(pts,ax,ay,spine=true)=>{ const q=new Px()
    q.poly(pts,G[8])
    const nx=-ay, ny=ax, cells=[]
    for(let y=0;y<48;y++) for(let x=0;x<48;x++) if(q.get(x,y)) cells.push([x,y,x*nx+y*ny])
    if(!cells.length) return q
    const lo=Math.min(...cells.map(c=>c[2])), hi=Math.max(...cells.map(c=>c[2]))
    for(const [x,y,v] of cells){ const t=(v-lo)/((hi-lo)||1)
      q.set(x,y, t<0.34?G[9] : t<0.70?G[8] : G[7])
      if(spine && Math.abs(t-0.66)<0.06) q.set(x,y,G[6]) }
    q.edge(DK); return q }

  stamp(steel([[13,30],[17,30],[18,13],[16,5],[14,12]], 0.10,-1))      // long blade
  stamp(steel([[19,30],[24,30],[29,17],[31,11],[26,15]], 0.50,-0.87))  // second blade
  stamp(steel([[34,30],[39,30],[39,15],[37,10],[35,15],[35,19],[37,19],
               [37,21],[34,21]], 0.05,-1))                              // can opener
  const cork=new Px()                                                   // corkscrew
  let cx0=27
  for(let i=0;i<5;i++){ const cx1=(i%2)?27:33
    for(const d of [0,1,2]) cork.line(cx0,36+i*2+d,cx1,38+i*2+d, d===0?G[9]:G[8])
    cx0=cx1 }
  cork.edge(DK); stamp(cork)
  stamp(steel([[16,34],[20,34],[26,45],[23,46],[18,39],[13,46],[10,45]], 1,0,false)) // tweezers

  // handle, drawn last so every tool root is hidden behind it
  const h=new Px()
  h.poly([[6,24],[37,24],[40,27],[40,30],[37,33],[6,33]], Rd[4])
  h.poly([[6,33],[37,33],[40,30],[40,34],[37,37],[6,37]], T[1])   // bottom face: thickness
  for(let y=24;y<=37;y++) for(let x=5;x<42;x++){ const c=h.get(x,y)
    if(c===Rd[4]) h.set(x,y, y<=25?Rd[5] : y>=31?Rd[3] : Rd[4])
    else if(c===T[1] && y<=34) h.set(x,y,T[2]) }
  for(let x=20;x<=36;x++){ h.set(x,28,Rd[5]); h.set(x,29,Rd[5]) }  // highlight stripe
  h.rect(10,27,7,3,G[9]); h.rect(12,25,3,7,G[9])                   // cross
  h.outward(DK); stamp(h)
  return p }

// ---- puppy ----------------------------------------------------------------
OBJ['puppy'] = () => { const p=new Px()
  const T=R.tan, A=R.amber, G=R.grey
  const shade=(cx,cy,rx,ry,ramp,hi,mid,lo)=>{ const S=R[ramp]
    for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)
      for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){
        const d=((x-cx)/rx)**2+((y-cy)/ry)**2
        if(d>1) continue
        const n=((x-cx)/rx)*0.75+((y-cy)/ry)*0.65
        let i = n<-0.34?hi : n<0.30?mid : lo
        for(const [bd,a,b] of [[-0.34,hi,mid],[0.30,mid,lo]])
          if(Math.abs(n-bd)<0.07) i=((x+y)%2===0)?a:b
        p.set(x,y,S[i]) } }
  shade(33,38,6,5,'tan',4,3,2)                     // tail
  shade(24,35,12,10,'tan',5,4,3)                   // body
  for(const lx of [17,28]){ p.rrect(lx,37,6,8,2,T[4]); p.rrect(lx,41,6,4,2,T[5]) }
  shade(11,20,5.5,8,'amber',3,2,1)                 // ears
  shade(37,20,5.5,8,'amber',3,2,1)
  shade(24,19,13,11.5,'tan',5,4,3)                 // head
  shade(18,15,5,4,'amber',3,2,1)                   // patch over one eye
  shade(24,25,7.5,5.5,'tan',5,5,4)                 // muzzle
  for(const [ex,s2] of [[18,1],[29,1]]){
    p.rect(ex-1,15,3,4,G[0]); p.set(ex-1,15,G[9]) }  // eyes
  p.ell(24,22,2.6,2,G[1]); p.set(23,21,G[5])        // nose
  p.line(24,24,24,26,G[2]); p.line(24,26,22,27,G[2]); p.line(24,26,26,27,G[2])
  p.rect(21,30,7,3,T[5])                            // chest blaze
  p.edge(INK); return p }
