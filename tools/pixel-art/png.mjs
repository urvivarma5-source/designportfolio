import { deflateSync } from 'node:zlib'
const T=(()=>{const t=new Int32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c}return t})()
const crc=(b)=>{let c=~0;for(const x of b)c=T[(c^x)&255]^(c>>>8);return ~c>>>0}
const chunk=(type,data)=>{const len=Buffer.alloc(4);len.writeUInt32BE(data.length)
  const td=Buffer.concat([Buffer.from(type,'ascii'),data])
  const cr=Buffer.alloc(4);cr.writeUInt32BE(crc(td));return Buffer.concat([len,td,cr])}
export function encodePNG(w,h,rgba){
  const raw=Buffer.alloc((w*4+1)*h)
  for(let y=0;y<h;y++){raw[y*(w*4+1)]=0;rgba.copy(raw,y*(w*4+1)+1,y*w*4,(y+1)*w*4)}
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(w,0);ihdr.writeUInt32BE(h,4)
  ihdr[8]=8;ihdr[9]=6;ihdr[10]=0;ihdr[11]=0;ihdr[12]=0
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),
    chunk('IHDR',ihdr),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))])
}
