// Composes one illustration in the marks' flavour, and renders variants side
// by side so the choice is made by looking rather than by arguing.
//
// RESTRAINT IS THE POINT. A scatter of marks around an illustration reads as
// stickers stuck on it. The illustration already carries abstract dot
// patterns inside its dashboard panels, so the mark has somewhere it belongs:
// it becomes the thing on the screen, at the scale the panel would show it.
import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const ROOT = '/Users/urvi-admin/Desktop/PORTFOLIO DO NOT DELETE'
const DIR = '/private/tmp/claude-502/s/932551611639/scratchpad/illus'
const { SYMBOLS } = await import(`${ROOT}/src/symbols.js`)
const { INK } = await import(`${ROOT}/src/symbolInk.js`)

const BLUSH = '#f0d1d1'
const GREEN = '#00a860'
const AMBER = '#ffa800'
const INKC  = '#000000'
const GROUND = '#f5f5f5'
const W = 1298, H = 1230

// the panel interiors, measured off the art, used to cover what is there
const RIGHT_PANEL = { x: 898, y: 452, w: 200, h: 220 }

const mk = (id, x, y, s, fill, op = 1) => {
  const b = INK[id]
  return `<svg style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;overflow:visible;opacity:${op}"
    viewBox="${b.x} ${b.y} ${b.w} ${b.h}"><g fill="${fill}">${SYMBOLS[id]}</g></svg>`
}
const cover = (r) => `<div style="position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;background:${GROUND}"></div>`
const tint = (fill, poly) => `<svg style="position:absolute;inset:0;width:${W}px;height:${H}px;mix-blend-mode:lighten" viewBox="0 0 ${W} ${H}"><polygon points="${poly}" fill="${fill}"/></svg>`

const LEAVES = '1035,748 1104,838 1152,902 1150,996 1116,1022 952,1022 904,1004 932,972 926,898 978,836'
const BAR    = '444,284 463,284 463,487 444,487'

const VARIANTS = {
  // the mark IS the dashboard's content, in the ink the rest of the art uses
  'A  one mark, on the screen': {
    behind: '',
    over: cover(RIGHT_PANEL) + mk('sensor-library', 918, 472, 160, INKC),
    tints: [[GREEN, LEAVES]],
  },
  // same, plus the mark takes the one accent instead of the chart doing it
  'B  on the screen, in green': {
    behind: '',
    over: cover(RIGHT_PANEL) + mk('sensor-library', 918, 472, 160, GREEN),
    tints: [[GREEN, LEAVES]],
  },
  // one mark as quiet ground, large and cropped by the frame
  'C  one mark as ground': {
    behind: mk('sensor-library', -90, past(), 420, BLUSH),
    over: '',
    tints: [[GREEN, LEAVES], [AMBER, BAR]],
  },
}
function past() { return 60 }

function cell(name, v) {
  return `<div class="cell"><div class="stage">
    ${v.behind}
    <img src="clean.png" style="position:absolute;inset:0;width:${W}px;height:${H}px;mix-blend-mode:multiply">
    ${v.over}
    ${v.tints.map(([f, p]) => tint(f, p)).join('')}
  </div><p>${name}</p></div>`
}

const S = 0.46
const html = `<!doctype html><meta charset=utf-8><style>
 *{margin:0;padding:0;box-sizing:border-box}
 body{background:#fff;display:flex;gap:18px;padding:18px;font:12px/1.4 ui-monospace,monospace}
 .cell{width:${W * S}px}
 .stage{position:relative;width:${W}px;height:${H}px;background:${GROUND};
        transform:scale(${S});transform-origin:0 0}
 .cell p{margin-top:${H * S - H + 10}px;padding-top:10px;color:#555}
</style>${Object.entries(VARIANTS).map(([n, v]) => cell(n, v)).join('')}`

writeFileSync(`${DIR}/page.html`, html)
execSync(`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --hide-scrollbars --force-device-scale-factor=1 --screenshot=${DIR}/variants.png \
  --window-size=${Math.ceil(W * S * 3 + 90)},${Math.ceil(H * S + 70)} file://${DIR}/page.html`, { stdio: 'ignore' })
console.log(`${DIR}/variants.png`)
