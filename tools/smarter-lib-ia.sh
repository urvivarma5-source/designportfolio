#!/bin/sh
# Re-render the sensor library study's information architecture figure (§03).
#
# The source is a PDF, not a PNG, so it does not fit smarter-lib-png-regions
# .json: pdftoppm rasterises it first and the crop tool only does the
# downscale. 120 dpi on a 2948pt page gives 4914px, which is twice the 2400
# the page wants, so the downscale has something to work with.
set -eu
SRC="$HOME/Desktop/UU/01 SMARTER Product/Flows & IA/Information Architecture.pdf"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
pdftoppm -png -r 120 "$SRC" "$TMP/ia"
printf '{"ia":{"src":"%s","w":2400}}\n' "$TMP/ia-1.png" > "$TMP/spec.json"
node "$(dirname "$0")/crop_png_shots.mjs" src/assets/smarterLib "$TMP/spec.json"
