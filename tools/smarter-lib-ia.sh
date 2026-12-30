#!/bin/sh
# Re-render the sensor library study's information architecture figure (§03),
# in the case study's own palette.
#
# Urvi, 2026-12-30: "make the IA diagram in our colours and styles." The
# figure used to be a flat rasterisation of the Figma sitemap, in that file's
# violets and bright blue. It now goes through tools/recolour-ia-svg.mjs,
# which maps each of the nine source colours to the token that does the same
# job here. Nothing is retyped: the labels stay the artwork's own outlined
# glyphs, so they cannot drift from the source of record.
#
# WHY WEBKIT AND NOT CHROME. The rest of the figure pipeline rasterises with
# tools/crop_png_shots.mjs, which shells out to Google Chrome. Chrome is not
# installed on this machine any more, so that tool cannot run here at all.
# `qlmanage` is QuickLook, which is WebKit, and it renders SVG.
#
# WHY THE ARTWORK IS PADDED TO A SQUARE FIRST. qlmanage fits a thumbnail to
# the WIDTH and clips whatever falls below the box, so rendering this tall a
# diagram straight lost the bottom third. Centring the 2948-wide artwork in a
# 4403 square makes fit-to-width the same as fit-to-height, and the padding
# that leaves is symmetrical, which is the one crop `sips -c` does correctly
# (it crops from the centre; see DESIGN.md §9.25).
set -eu
SRC="$HOME/Desktop/UU/01 SMARTER Product/Flows & IA/Information Architecture.pdf"
DST="src/assets/smarterLib/ia.webp"
HERE=$(cd "$(dirname "$0")" && pwd)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# 1. The PDF as vector, with every label as outlined paths.
pdftocairo -svg "$SRC" "$TMP/raw.svg"

# 2. Figma's violets become this study's teals.
node "$HERE/recolour-ia-svg.mjs" "$TMP/raw.svg" "$TMP/tinted.svg"

# 3. Centre it in a square so nothing is clipped on render.
python3 -I - "$TMP/tinted.svg" "$TMP/square.svg" <<'PY'
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf8').read()
old = 'width="2948pt" height="4403pt" viewBox="0 0 2948 4403"'
if s.count(old) != 1:
    raise SystemExit('the artwork is no longer 2948x4403; update this script')
new = 'width="4403pt" height="4403pt" viewBox="-727.5 0 4403 4403"'
open(dst, 'w', encoding='utf8').write(s.replace(old, new))
PY

# 4. Render, then take the artwork back out of the square. 3800 gives 2544px
#    of artwork across, comfortably over the 2400 the page wants.
rm -f "$TMP/square.svg.png"
qlmanage -t -s 3800 -o "$TMP" "$TMP/square.svg" >/dev/null 2>&1
sips -c 3800 2544 "$TMP/square.svg.png" >/dev/null
sips --resampleWidth 2400 "$TMP/square.svg.png" >/dev/null

# 5. The SVG has no ground of its own, so the alpha is blended onto white.
cwebp -q 82 -blend_alpha 0xffffff "$TMP/square.svg.png" -o "$DST" >/dev/null 2>&1
echo "wrote $DST"
sips -g pixelWidth -g pixelHeight "$DST" 2>/dev/null | tail -2
