// Apollo (46) by AdamCYounis - https://lospec.com/palette-list/apollo
export const RAMP = {
  blue:  ['#172038','#253a5e','#3c5e8b','#4f8fba','#73bed3','#a4dddb'],
  green: ['#19332d','#25562e','#468232','#75a743','#a8ca58','#d0da91'],
  tan:   ['#4d2b32','#7a4841','#ad7757','#c09473','#d7b594','#e7d5b3'],
  amber: ['#341c27','#602c2c','#884b2b','#be772b','#de9e41','#e8c170'],
  red:   ['#241527','#411d31','#752438','#a53030','#cf573c','#da863e'],
  plum:  ['#1e1d39','#402751','#7a367b','#a23e8c','#c65197','#df84a5'],
  grey:  ['#090a14','#10141f','#151d28','#202e37','#394a50','#577277','#819796','#a8b5b2','#c7cfcc','#ebede9'],
}
export const ALL = Object.values(RAMP).flat()
const hex2 = (h) => [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]

export class Px {
  constructor(w=48,h=48){ this.w=w; this.h=h; this.d=new Array(w*h).fill(null) }
  set(x,y,c){ x=Math.round(x); y=Math.round(y)
    if(c==null||x<0||y<0||x>=this.w||y>=this.h) return
    this.d[y*this.w+x]=c }
  clear(x,y){ x=Math.round(x); y=Math.round(y)
    if(x<0||y<0||x>=this.w||y>=this.h) return; this.d[y*this.w+x]=null }
  get(x,y){ if(x<0||y<0||x>=this.w||y>=this.h) return null; return this.d[y*this.w+x] }
  rect(x,y,w,h,c){ for(let j=0;j<h;j++) for(let i=0;i<w;i++) this.set(x+i,y+j,c) }
  // checkerboard dither between two colours
  dith(x,y,w,h,a,b,phase=0){ for(let j=0;j<h;j++) for(let i=0;i<w;i++)
    this.set(x+i,y+j, ((x+i+y+j+phase)%2===0)?a:b) }
  line(x0,y0,x1,y1,c){ x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1)
    const dx=Math.abs(x1-x0), dy=-Math.abs(y1-y0)
    const sx=x0<x1?1:-1, sy=y0<y1?1:-1
    let err=dx+dy
    for(;;){ this.set(x0,y0,c); if(x0===x1&&y0===y1) break
      const e2=2*err; if(e2>=dy){err+=dy;x0+=sx} if(e2<=dx){err+=dx;y0+=sy} } }
  // filled ellipse
  ell(cx,cy,rx,ry,c){ for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)
    for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){
      const dx=(x-cx)/rx, dy=(y-cy)/ry
      if(dx*dx+dy*dy<=1.0) this.set(x,y,c) } }
  ring(cx,cy,rx,ry,c){ const t=new Px(this.w,this.h); t.ell(cx,cy,rx,ry,'X')
    for(let y=0;y<this.h;y++) for(let x=0;x<this.w;x++){
      if(t.get(x,y)!=='X') continue
      if(t.get(x-1,y)!=='X'||t.get(x+1,y)!=='X'||t.get(x,y-1)!=='X'||t.get(x,y+1)!=='X') this.set(x,y,c) } }
  // rounded rect
  rrect(x,y,w,h,r,c){ this.rect(x+r,y,w-2*r,h,c); this.rect(x,y+r,w,h-2*r,c)
    for(const [cx,cy] of [[x+r,y+r],[x+w-r-1,y+r],[x+r,y+h-r-1],[x+w-r-1,y+h-r-1]]) this.ell(cx,cy,r,r,c) }
  // 3/4 box: front face + top face + right face, auto-shaded from a ramp
  box(x,y,w,h,dep,ramp,{top=4,front=3,side=2}={}){
    const R=RAMP[ramp]
    for(let i=dep;i>=1;i--){ // top face sweep
      for(let k=0;k<w;k++) this.set(x+k+i, y-i, R[top]) }
    for(let i=dep;i>=1;i--){ // side face sweep
      for(let k=0;k<h;k++) this.set(x+w-1+i, y+k-i, R[side]) }
    this.rect(x,y,w,h,R[front])
  }
  // vertical cylinder, lit from upper-left
  cyl(x,y,w,h,ramp,{lo=1,hi=5}={}){ const R=RAMP[ramp]
    for(let i=0;i<w;i++){ const t=i/(w-1)
      // highlight band about 30% in
      const d=Math.abs(t-0.3)/0.7
      const idx=Math.max(lo,Math.min(hi,Math.round(hi-d*(hi-lo))))
      for(let j=0;j<h;j++) this.set(x+i,y+j,R[idx]) } }
  // silhouette outline, 1px, in the given colour
  outline(c){ const o=[]
    for(let y=0;y<this.h;y++) for(let x=0;x<this.w;x++){
      if(this.get(x,y)!=null) continue
      if(this.get(x-1,y)!=null||this.get(x+1,y)!=null||this.get(x,y-1)!=null||this.get(x,y+1)!=null) o.push([x,y]) }
    for(const [x,y] of o) this.set(x,y,c) }
  // darken the existing silhouette edge instead of growing outwards
  edge(c){ const o=[]
    for(let y=0;y<this.h;y++) for(let x=0;x<this.w;x++){
      if(this.get(x,y)==null) continue
      if(this.get(x-1,y)==null||this.get(x+1,y)==null||this.get(x,y-1)==null||this.get(x,y+1)==null) o.push([x,y]) }
    for(const [x,y] of o) this.set(x,y,c) }
  // grow a 1px outline OUTWARD, leaving the form at full size
  outward(c){ const o=[]
    for(let y=0;y<this.h;y++) for(let x=0;x<this.w;x++){
      if(this.get(x,y)!=null) continue
      if(this.get(x-1,y)!=null||this.get(x+1,y)!=null||this.get(x,y-1)!=null||this.get(x,y+1)!=null) o.push([x,y]) }
    for(const [x,y] of o) this.set(x,y,c) }
  // tapered pointed leaf from (cx,cy) along ang degrees
  leaf(cx,cy,ang,len,wid,fill,lite,edge){
    const a=ang*Math.PI/180, ca=Math.cos(a), sa=Math.sin(a)
    const cells=[]
    for(let t=0;t<=len;t++){
      const f=Math.pow(Math.sin(Math.PI*Math.min(0.999,t/len)),0.55)
      const w=Math.max(0,wid*f)
      for(let k=-w;k<=w;k+=0.5){
        const x=Math.round(cx+sa*t+ca*k), y=Math.round(cy-ca*t+sa*k)
        cells.push([x,y,k/Math.max(0.5,w)]) } }
    for(const [x,y,n] of cells) this.set(x,y, n<-0.25?lite:fill)
    // outline just this leaf
    const inset=new Set(cells.map(([x,y])=>x+','+y))
    for(const [x,y] of cells){
      if(!inset.has((x-1)+','+y)||!inset.has((x+1)+','+y)||!inset.has(x+','+(y-1))||!inset.has(x+','+(y+1)))
        this.set(x,y,edge) } }

  poly(pts,c){ const ys=pts.map(p=>p[1])
    for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++){
      const xs=[]
      for(let i=0;i<pts.length;i++){ const [ax,ay]=pts[i],[bx,by]=pts[(i+1)%pts.length]
        if((ay<=y&&by>y)||(by<=y&&ay>y)) xs.push(ax+(y-ay)/(by-ay)*(bx-ax)) }
      xs.sort((a,b)=>a-b)
      for(let i=0;i+1<xs.length;i+=2)
        for(let x=Math.round(xs[i]);x<=Math.round(xs[i+1]);x++) this.set(x,y,c) } }

  // paint from an ascii map
  art(rows,map,ox=0,oy=0){ rows.forEach((r,j)=>[...r].forEach((ch,i)=>{
    if(map[ch]!==undefined) this.set(ox+i,oy+j,map[ch]) })) }
}

export function sheet(items,{cell=48,scale=6,cols=4,pad=10,bg='#ffffff',label=true}={}){
  const rows=Math.ceil(items.length/cols)
  const cw=cell*scale+pad*2, ch=cell*scale+pad*2+(label?16:0)
  const W=cw*cols, H=ch*rows
  const buf=Buffer.alloc(W*H*4)
  const [br,bgc,bb]=hex2(bg)
  for(let i=0;i<W*H;i++){buf[i*4]=br;buf[i*4+1]=bgc;buf[i*4+2]=bb;buf[i*4+3]=255}
  items.forEach((it,n)=>{
    const gx=(n%cols)*cw+pad, gy=Math.floor(n/cols)*ch+pad
    for(let y=0;y<it.px.h;y++) for(let x=0;x<it.px.w;x++){
      const c=it.px.get(x,y); if(c==null) continue
      const [r,g,b]=hex2(c)
      for(let sy=0;sy<scale;sy++) for(let sx=0;sx<scale;sx++){
        const X=gx+x*scale+sx, Y=gy+y*scale+sy
        if(X<0||Y<0||X>=W||Y>=H) continue
        const o=(Y*W+X)*4; buf[o]=r;buf[o+1]=g;buf[o+2]=b;buf[o+3]=255 } }
  })
  return {W,H,buf}
}
