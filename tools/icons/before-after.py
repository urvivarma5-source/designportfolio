# Every icon beside the drawings it replaces, under the landing marks it has to
# match. Reads tools/icons/map.json.
#
#   python3 tools/icons/before-after.py <out.html> <iconsdir> [<newer iconsdir> ...]
#
# Every set is shown at the same size and ink, so the comparison is fair. The
# last folder is the current one, and is repeated at 34px, the smallest slot.
import base64, html, json, os, re, subprocess, sys

out, sets = sys.argv[1], sys.argv[2:]
# The eight roles replace nothing, so they have no row here.
M = {k: v for k, v in json.load(open('tools/icons/map.json')).items() if v[2]}
names = [os.path.basename(s.rstrip('/')) for s in sets]
fonts = re.findall(r'https://api\.fontshare\.com/v2[^"]+', open('index.html').read())
seen = [f for v in M.values() for f in v[2]]
assert len(seen) == len(set(seen)), 'a file is mapped twice'

marks = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', '''
  const { SYMBOLS } = await import(process.cwd() + '/src/symbols.js')
  const { INK } = await import(process.cwd() + '/src/symbolInk.js')
  console.log(JSON.stringify(Object.keys(SYMBOLS).map((k) => [INK[k], SYMBOLS[k]])))''']))
strip = ''.join(
    f'<svg viewBox="{b["x"]} {b["y"]} {b["w"]} {b["h"]}" height="84" width="{84 * b["w"] / b["h"]:.1f}" fill="#000">{d}</svg>'
    for b, d in marks)

k = 0
def icon(folder, name, px):
    global k; k += 1  # mask ids must be unique across the page
    s = open(f'{folder}/{name}.svg').read()
    s = re.sub(r'(id="|url\(#)(k\d+)', lambda m: f'{m[1]}a{k}{m[2]}', s)
    return s.replace('<svg ', f'<svg width="{px}" height="{px}" ', 1)

def old(f, h, w):
    raw = open(f'src/assets/{f}.svg').read()
    vb = re.search(r'viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"', raw)
    r = min(h / float(vb[2]), w / float(vb[1]))  # some files are 25px natively
    src = base64.b64encode(raw.encode()).decode()
    return f'<img style="width:{float(vb[1]) * r:.1f}px;height:{float(vb[2]) * r:.1f}px" src="data:image/svg+xml;base64,{src}">'

cols = '172px ' + '126px ' * (len(sets) - 1) + '1fr'
head = '<div class="c h"><div class="r"><span>Old</span>' + ''.join(f'<span>{n}</span>' for n in names) + '</div></div>'
h = '<!doctype html><meta charset="utf8">' + ''.join(f'<link rel="stylesheet" href="{u}">' for u in fonts)
h += '''<style>*{box-sizing:border-box}body{margin:0;background:#f5f5f5;color:#000;font:14px/1.35 Satoshi;width:1640px;padding:40px;--m-paper:#f5f5f5}
h1{font:550 34px/1 "Clash Display";margin:0 0 26px}.m{display:flex;justify-content:space-between;align-items:center;margin:0 0 40px}
.g{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #0002;border-left:1px solid #0002}
.c{border:solid #0002;border-width:0 1px 1px 0;padding:18px}.r{display:grid;grid-template-columns:COLS;align-items:center;height:116px}
.h{padding-block:10px}.h .r{height:auto;font-weight:700}.c:last-child:nth-child(3n+2){grid-column:span 2}
.b,.a{display:flex;gap:10px;align-items:center}.a{gap:18px;align-items:flex-end}
b{font-weight:700;font-size:16px}p{margin:10px 0 0}.n{color:#000a}</style>'''.replace('COLS', cols)
h += f'<h1>Landing marks</h1><div class="m">{strip}</div><h1>Icons</h1><div class="g">{head * 3}'
for name, v in M.items():
    f = v[2]; size = {1: (76, 120), 2: (62, 72), 3: (46, 46)}[len(f)]
    slot = '&nbsp;' if v[1] == v[0] else html.escape(v[1])
    row = f'<div class="b">{"".join(old(x, *size) for x in f)}</div>'
    row += ''.join(f'<div>{icon(s, name, 104)}</div>' for s in sets[:-1])
    row += f'<div class="a">{icon(sets[-1], name, 104)}{icon(sets[-1], name, 34)}</div>'
    h += f'<div class="c"><div class="r">{row}</div><p><b>{html.escape(v[0])}</b><br><span class="n">{slot}</span></p></div>'
open(out, 'w').write(h + '</div>')
print(len(seen), 'files,', len(M), 'icons,', ' > '.join(names))
