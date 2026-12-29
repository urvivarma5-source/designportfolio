// A tiny receiver so a WebGL canvas can be looked at.
//
// The preview pane's screenshot does not composite WebGL: a canvas full of
// objects photographs as blank white. Reading the pixel buffer proves the
// scene is drawing but says nothing about whether it looks right, and
// DESIGN.md §10 is already clear that a screenshot of a live canvas is not
// evidence.
//
// So the page posts its own canvas here and this writes it to disk, where it
// can be opened like any other image.
//
//   node tools/three/shotserver.cjs <outdir> [port]
//
// Then from the page:
//   await window.__shoot('name')    (installed by ObjectSheet.jsx in dev)
const http = require('http')
const fs = require('fs')
const path = require('path')

const outdir = process.argv[2] || '.'
const port = +(process.argv[3] || 5399)
fs.mkdirSync(outdir, { recursive: true })

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', '*')
  if (req.method === 'OPTIONS') return res.writeHead(204).end()
  if (req.method !== 'POST') return res.writeHead(405).end()

  const name = path.basename(req.url.replace(/^\/+/, '')) || 'shot'
  const chunks = []
  req.on('data', (c) => chunks.push(c))
  req.on('end', () => {
    const file = path.join(outdir, name.endsWith('.png') ? name : name + '.png')
    fs.writeFileSync(file, Buffer.concat(chunks))
    console.log(`${file} ${(Buffer.concat(chunks).length / 1024).toFixed(0)}kB`)
    res.writeHead(200).end('ok')
  })
}).listen(port, () => console.log(`shotserver on ${port} -> ${outdir}`))
