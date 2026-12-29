/* =============================================================================
   URVI VARMA: THE LANDING PAGE, AS EDITABLE FIGMA LAYERS
   A Figma plugin. Run it on an empty page and it draws the landing page the
   site actually renders: two artboards, auto-laid-out, with the twelve project
   marks as real vectors and the palette and fixed type as named styles.

   WHY A PLUGIN AND NOT AN SVG EXPORT
   An SVG paste gives you one flat group. This gives you frames with auto
   layout, so changing the page margin moves everything that depends on it,
   and the two rules beside the name re-fill on their own.

   WHERE THE NUMBERS COME FROM
   Every size here was read off the running page in a browser at a 1900 and a
   1440 viewport on 2026-12-28, not eyeballed and not recomputed from the CSS.
   The CSS is fluid (clamp() on the page margin, the gaps and the name), so a
   value is only meaningful paired with the width it was measured at. That is
   what SPECS below is: two measured widths, nothing interpolated.
   DESIGN.md §13.8 has the same table.

   REGENERATING THE DATA
   The block marked GENERATED is written by sync-symbols.mjs from
   src/symbols.js and src/content.js. Run that after changing a mark or any
   landing-page copy; do not hand-edit the block.

   KNOWN DIFFERENCES FROM THE PAGE, ON PURPOSE
   - The grid is two explicit rows of six, not a wrapping row. Wrapping made
     the sixth column depend on sub-pixel arithmetic; explicit rows with
     space-between put the columns on the margins at any cell size.
   - The hover labels are present but hidden, one per mark. The "Hover state"
     frame shows what the hover looks like.
   - The marks are drawn at each board's own cell size rather than placed as
     instances of one 240px component. Figma's SVG import scales stroke weight
     and dash patterns correctly; resizing after the fact does not. The marks
     carry heavy strokes (14 to 30 units) and four carry dashes, so importing
     at the final size is the only way they come in true.
   ========================================================================== */

// ===== GENERATED:BEGIN - written by sync-symbols.mjs, do not edit by hand ====
var SYMBOLS = {
  "station-navigator": "<path fill-rule=\"evenodd\" d=\"M 16 120 A 104 104 0 1 0 224 120 A 104 104 0 1 0 16 120 Z M 30 120 A 90 90 0 1 0 210 120 A 90 90 0 1 0 30 120 Z\"/><path d=\"M 104 60 A 16 16 0 1 0 136 60 A 16 16 0 1 0 104 60 Z\"/><path d=\"M 161.06 101.46 A 16 16 0 1 0 193.06 101.46 A 16 16 0 1 0 161.06 101.46 Z\"/><path d=\"M 139.27 168.54 A 16 16 0 1 0 171.27 168.54 A 16 16 0 1 0 139.27 168.54 Z\"/><path d=\"M 68.73 168.54 A 16 16 0 1 0 100.73 168.54 A 16 16 0 1 0 68.73 168.54 Z\"/><path d=\"M 46.94 101.46 A 16 16 0 1 0 78.94 101.46 A 16 16 0 1 0 46.94 101.46 Z\"/><path fill-rule=\"evenodd\" d=\"M 94 120 A 26 26 0 1 0 146 120 A 26 26 0 1 0 94 120 Z M 110 120 A 10 10 0 1 0 130 120 A 10 10 0 1 0 110 120 Z\"/>",
  "sensor-library": "<path d=\"M 24 36 A 12 12 0 1 0 48 36 A 12 12 0 1 0 24 36 Z\"/><path d=\"M 80 36 A 12 12 0 1 0 104 36 A 12 12 0 1 0 80 36 Z\"/><path d=\"M 136 36 A 12 12 0 1 0 160 36 A 12 12 0 1 0 136 36 Z\"/><path d=\"M 192 36 A 12 12 0 1 0 216 36 A 12 12 0 1 0 192 36 Z\"/><path d=\"M 24 92 A 12 12 0 1 0 48 92 A 12 12 0 1 0 24 92 Z\"/><path d=\"M 192 92 A 12 12 0 1 0 216 92 A 12 12 0 1 0 192 92 Z\"/><path d=\"M 24 148 A 12 12 0 1 0 48 148 A 12 12 0 1 0 24 148 Z\"/><path d=\"M 192 148 A 12 12 0 1 0 216 148 A 12 12 0 1 0 192 148 Z\"/><path d=\"M 24 204 A 12 12 0 1 0 48 204 A 12 12 0 1 0 24 204 Z\"/><path d=\"M 80 204 A 12 12 0 1 0 104 204 A 12 12 0 1 0 80 204 Z\"/><path d=\"M 136 204 A 12 12 0 1 0 160 204 A 12 12 0 1 0 136 204 Z\"/><path d=\"M 192 204 A 12 12 0 1 0 216 204 A 12 12 0 1 0 192 204 Z\"/><path fill-rule=\"evenodd\" d=\"M 64 88 A 24 24 0 1 0 112 88 A 24 24 0 1 0 64 88 Z M 79 88 A 9 9 0 1 0 97 88 A 9 9 0 1 0 79 88 Z\"/><path fill-rule=\"evenodd\" d=\"M 128 88 A 24 24 0 1 0 176 88 A 24 24 0 1 0 128 88 Z M 143 88 A 9 9 0 1 0 161 88 A 9 9 0 1 0 143 88 Z\"/><path fill-rule=\"evenodd\" d=\"M 64 152 A 24 24 0 1 0 112 152 A 24 24 0 1 0 64 152 Z M 79 152 A 9 9 0 1 0 97 152 A 9 9 0 1 0 79 152 Z\"/><path fill-rule=\"evenodd\" d=\"M 128 152 A 24 24 0 1 0 176 152 A 24 24 0 1 0 128 152 Z M 143 152 A 9 9 0 1 0 161 152 A 9 9 0 1 0 143 152 Z\"/>",
  "process-map": "<path d=\"M 120 212 L 120 140\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"30\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 120 140 L 80 100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"30\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 120 140 L 160 100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"30\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 96 140 A 24 24 0 1 0 144 140 A 24 24 0 1 0 96 140 Z\"/><path fill-rule=\"evenodd\" d=\"M 20 76 A 36 36 0 1 0 92 76 A 36 36 0 1 0 20 76 Z M 34 76 A 22 22 0 1 0 78 76 A 22 22 0 1 0 34 76 Z\"/><path d=\"M 48 76 A 8 8 0 1 0 64 76 A 8 8 0 1 0 48 76 Z\"/><path d=\"M 154 76 A 30 30 0 1 0 214 76 A 30 30 0 1 0 154 76 Z\"/>",
  "guide-search": "<path d=\"M 22 44 A 8 8 0 1 0 38 44 A 8 8 0 1 0 22 44 Z\"/><path d=\"M 52 44 A 8 8 0 1 0 68 44 A 8 8 0 1 0 52 44 Z\"/><path d=\"M 82 44 A 8 8 0 1 0 98 44 A 8 8 0 1 0 82 44 Z\"/><path d=\"M 112 44 A 8 8 0 1 0 128 44 A 8 8 0 1 0 112 44 Z\"/><path d=\"M 142 44 A 8 8 0 1 0 158 44 A 8 8 0 1 0 142 44 Z\"/><path d=\"M 172 44 A 8 8 0 1 0 188 44 A 8 8 0 1 0 172 44 Z\"/><path d=\"M 202 44 A 8 8 0 1 0 218 44 A 8 8 0 1 0 202 44 Z\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-dasharray=\"11.2 15.47\" d=\"M 40 78 L 200 78\"/><path d=\"M 40 110 A 20 20 0 1 0 80 110 A 20 20 0 1 0 40 110 Z\"/><path d=\"M 100 110 A 20 20 0 1 0 140 110 A 20 20 0 1 0 100 110 Z\"/><path d=\"M 160 110 A 20 20 0 1 0 200 110 A 20 20 0 1 0 160 110 Z\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-dasharray=\"10.08 13.92\" d=\"M 72 144 L 168 144\"/><path fill-rule=\"evenodd\" d=\"M 86 188 A 34 34 0 1 0 154 188 A 34 34 0 1 0 86 188 Z M 108 188 A 12 12 0 1 0 132 188 A 12 12 0 1 0 108 188 Z\"/>",
  "adhd-codesign": "<path d=\"M 139.42 64.11 L 167.16 84.26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 179.16 121.19 L 168.56 153.81\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 137.14 176.63 L 102.86 176.63\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 71.44 153.81 L 60.84 121.19\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 72.84 84.26 L 100.58 64.11\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path fill-rule=\"evenodd\" d=\"M 92 50 A 28 28 0 1 0 148 50 A 28 28 0 1 0 92 50 Z M 106 50 A 14 14 0 1 0 134 50 A 14 14 0 1 0 106 50 Z\"/><path fill-rule=\"evenodd\" d=\"M 158.57 98.37 A 28 28 0 1 0 214.57 98.37 A 28 28 0 1 0 158.57 98.37 Z M 172.57 98.37 A 14 14 0 1 0 200.57 98.37 A 14 14 0 1 0 172.57 98.37 Z\"/><path fill-rule=\"evenodd\" d=\"M 133.14 176.63 A 28 28 0 1 0 189.14 176.63 A 28 28 0 1 0 133.14 176.63 Z M 147.14 176.63 A 14 14 0 1 0 175.14 176.63 A 14 14 0 1 0 147.14 176.63 Z\"/><path fill-rule=\"evenodd\" d=\"M 50.86 176.63 A 28 28 0 1 0 106.86 176.63 A 28 28 0 1 0 50.86 176.63 Z M 64.86 176.63 A 14 14 0 1 0 92.86 176.63 A 14 14 0 1 0 64.86 176.63 Z\"/><path fill-rule=\"evenodd\" d=\"M 25.43 98.37 A 28 28 0 1 0 81.43 98.37 A 28 28 0 1 0 25.43 98.37 Z M 39.43 98.37 A 14 14 0 1 0 67.43 98.37 A 14 14 0 1 0 39.43 98.37 Z\"/><path d=\"M 162.73 48.81 A 9 9 0 1 0 180.73 48.81 A 9 9 0 1 0 162.73 48.81 Z\"/><path d=\"M 194.69 147.19 A 9 9 0 1 0 212.69 147.19 A 9 9 0 1 0 194.69 147.19 Z\"/><path d=\"M 111 208 A 9 9 0 1 0 129 208 A 9 9 0 1 0 111 208 Z\"/><path d=\"M 27.31 147.19 A 9 9 0 1 0 45.31 147.19 A 9 9 0 1 0 27.31 147.19 Z\"/><path d=\"M 59.27 48.81 A 9 9 0 1 0 77.27 48.81 A 9 9 0 1 0 59.27 48.81 Z\"/>",
  "filling-cabinets": "<path d=\"M 30 24 H 210\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 42 52 H 198\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 54 80 H 186\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 66 108 H 174\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 78 136 H 162\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path fill-rule=\"evenodd\" d=\"M 90 190 A 30 30 0 1 0 150 190 A 30 30 0 1 0 90 190 Z M 109 190 A 11 11 0 1 0 131 190 A 11 11 0 1 0 109 190 Z\"/>",
  "peacepath": "<path d=\"M 205 97.22 A 88 88 0 1 1 142.78 35\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path fill-rule=\"evenodd\" d=\"M 122 92 A 26 26 0 1 0 174 92 A 26 26 0 1 0 122 92 Z M 139 92 A 9 9 0 1 0 157 92 A 9 9 0 1 0 139 92 Z\"/><path d=\"M 98 128 A 14 14 0 1 0 126 128 A 14 14 0 1 0 98 128 Z\"/><path d=\"M 77 154 A 9 9 0 1 0 95 154 A 9 9 0 1 0 77 154 Z\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-dasharray=\"6.34 8.75\" d=\"M 176 64 L 208 32\"/>",
  "campus-navigation": "<path d=\"M 84.43 217.73 A 104 104 0 1 1 155.57 217.73\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 56 120 H 184\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 120 56 V 184\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 142 82 A 16 16 0 1 0 174 82 A 16 16 0 1 0 142 82 Z\"/>",
  "intuit-tools": "<path d=\"M 120 102 L 120 58\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 135.59 111 L 156.37 99\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 135.59 129 L 166.77 147\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 120 138 L 120 154\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 104.41 129 L 68.9 149.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 104.41 111 L 81.03 97.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 104 58 A 16 16 0 1 0 136 58 A 16 16 0 1 0 104 58 Z\"/><path d=\"M 146.37 99 A 10 10 0 1 0 166.37 99 A 10 10 0 1 0 146.37 99 Z\"/><path d=\"M 152.77 147 A 14 14 0 1 0 180.77 147 A 14 14 0 1 0 152.77 147 Z\"/><path d=\"M 112 154 A 8 8 0 1 0 128 154 A 8 8 0 1 0 112 154 Z\"/><path d=\"M 53.9 149.5 A 15 15 0 1 0 83.9 149.5 A 15 15 0 1 0 53.9 149.5 Z\"/><path d=\"M 70.03 97.5 A 11 11 0 1 0 92.03 97.5 A 11 11 0 1 0 70.03 97.5 Z\"/><path d=\"M 98 120 A 22 22 0 1 0 142 120 A 22 22 0 1 0 98 120 Z\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-dasharray=\"11.46 18.7\" d=\"M 24 120 A 96 96 0 1 0 216 120 A 96 96 0 1 0 24 120 Z\"/>",
  "elderease": "<path d=\"M 191.42 137.99 A 76 76 0 0 1 48.58 137.99\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"28\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M 30.58 137.99 A 18 18 0 1 0 66.58 137.99 A 18 18 0 1 0 30.58 137.99 Z\"/><path d=\"M 173.42 137.99 A 18 18 0 1 0 209.42 137.99 A 18 18 0 1 0 173.42 137.99 Z\"/><path fill-rule=\"evenodd\" d=\"M 76 108 A 44 44 0 1 0 164 108 A 44 44 0 1 0 76 108 Z M 103 108 A 17 17 0 1 0 137 108 A 17 17 0 1 0 103 108 Z\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-dasharray=\"8.67 11.97\" d=\"M 48.58 86.01 A 76 76 0 0 1 191.42 86.01\"/>",
  "ngma-staircase": "<path d=\"M 120 104 L 121.72 103.63 L 123.52 103.45 L 125.37 103.47 L 127.26 103.7 L 129.15 104.15 L 131.03 104.82 L 132.86 105.71 L 134.63 106.83 L 136.3 108.16 L 137.85 109.7 L 139.25 111.43 L 140.47 113.35 L 141.51 115.43 L 142.33 117.65 L 142.91 120 L 143.24 122.44 L 143.31 124.95 L 143.1 127.51 L 142.61 130.07 L 141.83 132.61 L 140.77 135.09 L 139.42 137.49 L 137.79 139.76 L 135.9 141.89 L 133.76 143.83 L 131.38 145.56 L 128.79 147.04 L 126.01 148.27 L 123.07 149.2 L 120 149.82 L 116.84 150.11 L 113.61 150.07 L 110.36 149.67 L 107.12 148.92 L 103.94 147.82 L 100.85 146.36 L 97.89 144.56 L 95.1 142.42 L 92.52 139.96 L 90.19 137.21 L 88.13 134.19 L 86.38 130.92 L 84.98 127.44 L 83.93 123.79 L 83.27 120 L 83.02 116.11 L 83.17 112.17 L 83.76 108.22 L 84.76 104.31 L 86.2 100.48 L 88.05 96.79 L 90.31 93.27 L 92.96 89.97 L 95.98 86.93 L 99.33 84.2 L 103 81.82 L 106.94 79.81 L 111.12 78.22 L 115.49 77.06 L 120 76.36 L 124.61 76.14 L 129.26 76.42 L 133.91 77.19 L 138.5 78.45 L 142.97 80.22 L 147.27 82.46 L 151.36 85.18 L 155.17 88.34 L 158.66 91.91 L 161.78 95.88 L 164.49 100.19 L 166.76 104.81 L 168.54 109.68 L 169.81 114.76 L 170.55 120 L 170.73 125.33 L 170.34 130.7 L 169.39 136.05 L 167.86 141.31 L 165.77 146.42 L 163.13 151.33 L 159.96 155.98 L 156.29 160.3 L 152.15 164.25 L 147.58 167.76 L 142.62 170.8 L 137.33 173.33 L 131.75 175.3 L 125.96 176.68 L 120 177.45 L 113.95 177.6 L 107.86 177.1 L 101.82 175.96 L 95.88 174.17 L 90.12 171.75 L 84.6 168.72 L 79.4 165.09 L 74.56 160.91 L 70.16 156.21 L 66.25 151.03 L 62.88 145.43 L 60.1 139.46 L 57.94 133.19 L 56.45 126.68 L 55.64 120 L 55.53 113.22 L 56.14 106.43 L 57.47 99.68 L 59.52 93.07 L 62.26 86.67 L 65.69 80.54 L 69.77 74.77 L 74.47 69.43 L 79.73 64.57 L 85.52 60.27 L 91.76 56.57 L 98.4 53.53 L 105.37 51.19 L 112.6 49.58 L 120 48.73 L 127.5 48.66 L 135.01 49.38 L 142.45 50.9 L 149.74 53.21 L 156.79 56.28 L 163.52 60.1 L 169.85 64.64 L 175.7 69.84 L 181.01 75.67 L 185.71 82.06 L 189.74 88.95 L 193.04 96.27 L 195.57 103.94 L 197.3 111.88 L 198.18 120 L 198.21 128.22 L 197.37 136.45 L 195.67 144.59 L 193.11 152.55 L 189.7 160.24 L 185.49 167.58 L 180.5 174.47 L 174.78 180.84 L 168.39 186.6 L 161.39 191.7 L 153.86 196.05 L 145.87 199.61 L 137.5 202.33 L 128.85 204.17 L 120 205.09 L 111.06 205.08 L 102.12 204.13 L 93.28 202.24 L 84.64 199.42 L 76.3 195.69 L 68.36 191.08 L 60.91 185.63 L 54.03 179.4 L 47.81 172.45 L 42.32 164.85 L 37.64 156.67 L 33.82 148 L 30.91 138.94 L 28.96 129.57 L 28 120\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"20\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
  "sugar-rush": "<path d=\"M 120 90 A 36.08 36.08 0 0 1 120 22 A 36.08 36.08 0 0 1 120 90 Z\"/><path d=\"M 148.53 110.73 A 36.08 36.08 0 0 1 213.2 89.72 A 36.08 36.08 0 0 1 148.53 110.73 Z\"/><path d=\"M 137.63 144.27 A 36.08 36.08 0 0 1 177.6 199.28 A 36.08 36.08 0 0 1 137.63 144.27 Z\"/><path d=\"M 102.37 144.27 A 36.08 36.08 0 0 1 62.4 199.28 A 36.08 36.08 0 0 1 102.37 144.27 Z\"/><path d=\"M 91.47 110.73 A 36.08 36.08 0 0 1 26.8 89.72 A 36.08 36.08 0 0 1 91.47 110.73 Z\"/><path d=\"M 135.28 98.97 A 21.91 21.91 0 0 1 157.62 68.22 A 21.91 21.91 0 0 1 135.28 98.97 Z\"/><path d=\"M 144.73 128.03 A 21.91 21.91 0 0 1 180.87 139.78 A 21.91 21.91 0 0 1 144.73 128.03 Z\"/><path d=\"M 120 146 A 21.91 21.91 0 0 1 120 184 A 21.91 21.91 0 0 1 120 146 Z\"/><path d=\"M 95.27 128.03 A 21.91 21.91 0 0 1 59.13 139.78 A 21.91 21.91 0 0 1 95.27 128.03 Z\"/><path d=\"M 104.72 98.97 A 21.91 21.91 0 0 1 82.38 68.22 A 21.91 21.91 0 0 1 104.72 98.97 Z\"/><path fill-rule=\"evenodd\" d=\"M 90 120 A 30 30 0 1 0 150 120 A 30 30 0 1 0 90 120 Z M 106 120 A 14 14 0 1 0 134 120 A 14 14 0 1 0 106 120 Z\"/>"
}
var CONTENT = {
  "name": "Urvi Varma",
  "bio": "Product designer trained as an architect, working across research instruments, public services and the systems behind them.",
  "footLeft": "recent work",
  "footRight": "view all",
  "logo": "UV",
  "banner": "This site is under construction, please bear with me as I update it. Meanwhile feel free to look around, most of the projects are in here!",
  "nav": [
    {
      "label": "Work",
      "href": "/#work"
    },
    {
      "label": "About",
      "href": "/about"
    },
    {
      "label": "Photography",
      "href": "/photography"
    },
    {
      "label": "Contact",
      "href": "/contact"
    }
  ],
  "items": [
    {
      "sym": "station-navigator",
      "slug": "smarter-station-navigator",
      "label": "Sensor Station Navigator"
    },
    {
      "sym": "sensor-library",
      "slug": "smarter-sensor-library",
      "label": "Sensor Library"
    },
    {
      "sym": "process-map",
      "slug": "smarter-ehie-process-map",
      "label": "Research Data Workflow"
    },
    {
      "sym": "guide-search",
      "slug": "search-experience-for-guide",
      "label": "Search for Guide"
    },
    {
      "sym": "adhd-codesign",
      "slug": "co-design-with-students-with-adhd",
      "label": "Co-Design for ADHD"
    },
    {
      "sym": "filling-cabinets",
      "slug": "filling-cabinets-to-fingertips",
      "label": "Cabinets to Fingertips"
    },
    {
      "sym": "peacepath",
      "slug": "ux-research-and-design-with-ai",
      "label": "PeacePath"
    },
    {
      "sym": "campus-navigation",
      "slug": "navigating-campus-spaces",
      "label": "Navigating Campus"
    },
    {
      "sym": "intuit-tools",
      "slug": "employee-tool-use-at-intuit",
      "label": "Employee Tool Use"
    },
    {
      "sym": "elderease",
      "slug": "elderease",
      "label": "ElderEase"
    },
    {
      "sym": "ngma-staircase",
      "slug": "website-redesign-for-ngma-mumbai",
      "label": "NGMA Mumbai"
    },
    {
      "sym": "sugar-rush",
      "slug": "branding-for-sugar-rush",
      "label": "Sugar Rush"
    }
  ]
}
// ===== GENERATED:END ========================================================

/* -- the palette ----------------------------------------------------------
   Local to this page, exactly as the CSS has it. DESIGN.md §2.1 keeps the
   site's own deep-blue-on-white palette; the landing page is black on warm
   grey with one hot violet, declared on .marks and going no further. Same
   here: these are "marks/" styles, not document-wide ones. */
var PAINTS = [
  ['marks/paper', '#f2f2f2', 1],
  ['marks/ink', '#000000', 1],
  ['marks/hot', '#5a3eff', 1],
  ['marks/rule', '#000000', 0.26],
  ['site/page', '#ffffff', 1],
  ['site/banner', '#8a4a7a', 1],
]

/* -- the two measured widths ---------------------------------------------- */
var SPECS = [
  {
    key: '1900',
    width: 1900, height: 1080,
    pagePad: 64, navPad: 46, navTop: 22, navGap: 126,
    padTop: 30, padBottom: 26, blockGap: 34,
    topGap: 48, introW: 434.25, introPadBottom: 26,
    bioW: 415.26, bioSize: 24, bioLine: 28.8,
    cell: 201.625, rowGap: 32,
    nameSize: 253.143, nameLine: 197.451, nameGap: 34,
  },
  {
    key: '1440',
    width: 1440, height: 900,
    pagePad: 48.96, navPad: 46, navTop: 22, navGap: 102.4,
    padTop: 25.92, padBottom: 20.16, blockGap: 27.36,
    topGap: 43.2, introW: 327.17, introPadBottom: 23.04,
    bioW: 323.81, bioSize: 18.72, bioLine: 22.464,
    cell: 151.75, rowGap: 24.48,
    nameSize: 191.726, nameLine: 149.546, nameGap: 25.92,
  },
]

/* -- fonts -----------------------------------------------------------------
   Figtree and Mukta are Google faces and ship with Figma. Inter is always
   there. If a face is missing the plugin falls back rather than failing, and
   says which one in the closing notice. */
var FONTS = {
  figtreeReg: { family: 'Figtree', style: 'Regular' },
  figtreeMed: { family: 'Figtree', style: 'Medium' },
  muktaXB: { family: 'Mukta', style: 'ExtraBold' },
  interMed: { family: 'Inter', style: 'Medium' },
}
var FALLBACK = {
  figtreeReg: { family: 'Inter', style: 'Regular' },
  figtreeMed: { family: 'Inter', style: 'Medium' },
  muktaXB: { family: 'Inter', style: 'Bold' },
  interMed: { family: 'Inter', style: 'Medium' },
}

/* -- text styles -----------------------------------------------------------
   Only the type that is a fixed size gets a style. The name and the bio are
   sized from the measure (the name is a fraction of it, the bio a vw clamp),
   so they are a different size on each board and a single style would be a
   lie. Their values live in SPECS instead. */
var TEXTS = [
  ['marks/logo', 'muktaXB', 21, 21, 12, null],
  ['marks/nav', 'figtreeReg', 12, null, 0, 'LOWER'],
  ['marks/label', 'figtreeMed', 10.5, 13.125, 6, 'LOWER'],
  ['marks/foot', 'figtreeReg', 12, null, 1, null],
  ['marks/foot arrow', 'figtreeReg', 14, null, 1, null],
  ['site/banner', 'interMed', 13, 18.85, 1, null],
]

/* ========================================================================= */
/* helpers                                                                   */
/* ========================================================================= */

function hex(h) {
  var n = parseInt(h.slice(1), 16)
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }
}

function solid(h, a) {
  return [{ type: 'SOLID', color: hex(h), opacity: a === undefined ? 1 : a }]
}

function frame(name, mode) {
  var f = figma.createFrame()
  f.name = name
  f.fills = []
  f.clipsContent = false
  if (mode) {
    f.layoutMode = mode
    f.primaryAxisSizingMode = 'AUTO'
    f.counterAxisSizingMode = 'AUTO'
    f.itemSpacing = 0
    f.paddingTop = 0
    f.paddingRight = 0
    f.paddingBottom = 0
    f.paddingLeft = 0
  }
  return f
}

function mkText(name, chars, font, size, o) {
  o = o || {}
  var t = figma.createText()
  t.name = name
  t.fontName = font
  t.characters = chars
  t.fontSize = size
  if (o.line) t.lineHeight = { value: o.line, unit: 'PIXELS' }
  if (o.ls !== undefined && o.ls !== null) t.letterSpacing = { value: o.ls, unit: 'PERCENT' }
  if (o.textCase) t.textCase = o.textCase
  if (o.align) t.textAlignHorizontal = o.align
  t.fills = solid(o.color || '#000000')
  return t
}

function setFillStyle(node, style) {
  if (!style) return Promise.resolve()
  if (node.setFillStyleIdAsync) {
    return node.setFillStyleIdAsync(style.id).then(null, function () {})
  }
  try { node.fillStyleId = style.id } catch (e) {}
  return Promise.resolve()
}

function setTextStyle(node, style) {
  if (!style) return Promise.resolve()
  if (node.setTextStyleIdAsync) {
    return node.setTextStyleIdAsync(style.id).then(null, function () {})
  }
  try { node.textStyleId = style.id } catch (e) {}
  return Promise.resolve()
}

/* The imported mark is already at its final size, so these constraints only
   matter if you resize a cell later. Even then, use the Scale tool (K), not a
   corner drag: a plain resize moves the geometry but leaves stroke weight
   where it was, and these marks are mostly strokes. */
function scaleConstraints(node) {
  if ('constraints' in node) {
    try { node.constraints = { horizontal: 'SCALE', vertical: 'SCALE' } } catch (e) {}
  }
  if ('children' in node) {
    for (var i = 0; i < node.children.length; i++) scaleConstraints(node.children[i])
  }
}

function recolour(node, h) {
  var c = hex(h)
  if ('fills' in node && Array.isArray(node.fills)) {
    node.fills = node.fills.map(function (p) {
      return p.type === 'SOLID' ? Object.assign({}, p, { color: c }) : p
    })
  }
  if ('strokes' in node && Array.isArray(node.strokes)) {
    node.strokes = node.strokes.map(function (p) {
      return p.type === 'SOLID' ? Object.assign({}, p, { color: c }) : p
    })
  }
  if ('children' in node) {
    for (var i = 0; i < node.children.length; i++) recolour(node.children[i], h)
  }
}

/* currentColor drives the hover in the browser and means nothing to Figma, so
   it is resolved to black here and the hover is a separate frame instead. */
function svgFor(sym, size) {
  var inner = SYMBOLS[sym].split('currentColor').join('#000000')
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size +
    '" viewBox="0 0 240 240" fill="#000000">' + inner + '</svg>'
}

function nextFreeX() {
  var kids = figma.currentPage.children
  if (!kids.length) return 0
  var max = -Infinity
  for (var i = 0; i < kids.length; i++) max = Math.max(max, kids[i].x + kids[i].width)
  return Math.round(max + 240)
}

/* ========================================================================= */
/* styles                                                                    */
/* ========================================================================= */

async function loadFonts() {
  var missing = []
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' })
  var keys = Object.keys(FONTS)
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i]
    try {
      await figma.loadFontAsync(FONTS[k])
    } catch (e) {
      missing.push(FONTS[k].family + ' ' + FONTS[k].style)
      FONTS[k] = FALLBACK[k]
      try { await figma.loadFontAsync(FONTS[k]) } catch (e2) {
        FONTS[k] = { family: 'Inter', style: 'Regular' }
      }
    }
  }
  return missing
}

async function ensurePaintStyles() {
  var existing = figma.getLocalPaintStylesAsync
    ? await figma.getLocalPaintStylesAsync()
    : figma.getLocalPaintStyles()
  var byName = {}
  for (var i = 0; i < existing.length; i++) byName[existing[i].name] = existing[i]
  var out = {}
  for (var j = 0; j < PAINTS.length; j++) {
    var name = PAINTS[j][0]
    var s = byName[name]
    if (!s) { s = figma.createPaintStyle(); s.name = name }
    s.paints = solid(PAINTS[j][1], PAINTS[j][2])
    out[name] = s
  }
  return out
}

async function ensureTextStyles() {
  var existing = figma.getLocalTextStylesAsync
    ? await figma.getLocalTextStylesAsync()
    : figma.getLocalTextStyles()
  var byName = {}
  for (var i = 0; i < existing.length; i++) byName[existing[i].name] = existing[i]
  var out = {}
  for (var j = 0; j < TEXTS.length; j++) {
    var row = TEXTS[j]
    var s = byName[row[0]]
    if (!s) { s = figma.createTextStyle(); s.name = row[0] }
    s.fontName = FONTS[row[1]]
    s.fontSize = row[2]
    s.lineHeight = row[3] ? { value: row[3], unit: 'PIXELS' } : { unit: 'AUTO' }
    s.letterSpacing = { value: row[4], unit: 'PERCENT' }
    s.textCase = row[5] || 'ORIGINAL'
    out[row[0]] = s
  }
  return out
}

/* ========================================================================= */
/* the board                                                                 */
/* ========================================================================= */

async function buildCell(item, spec, P, T) {
  var cell = figma.createFrame()
  cell.name = 'mark · ' + item.slug
  cell.fills = []
  cell.clipsContent = false
  cell.resize(spec.cell, spec.cell)

  var art = figma.createNodeFromSvg(svgFor(item.sym, spec.cell))
  art.name = 'symbol · ' + item.sym
  art.fills = []
  art.clipsContent = false
  cell.appendChild(art)
  art.x = 0
  art.y = 0
  scaleConstraints(art)

  /* Out of flow in the row gap below the mark, 108% of the cell wide and
     centred on it, exactly as .marks__label has it. Hidden, because in the
     browser it only appears on hover. */
  var label = mkText('label (hover)', item.label, FONTS.figtreeMed, 10.5, {
    line: 13.125, ls: 6, textCase: 'LOWER', align: 'CENTER',
  })
  label.textAutoResize = 'HEIGHT'
  label.resize(spec.cell * 1.08, label.height)
  cell.appendChild(label)
  label.x = (spec.cell - spec.cell * 1.08) / 2
  label.y = spec.cell + 6
  label.visible = false
  await setTextStyle(label, T['marks/label'])
  await setFillStyle(label, P['marks/ink'])

  return cell
}

async function buildBoard(spec, P, T) {
  var board = frame('Landing · ' + spec.key, 'VERTICAL')
  board.fills = solid('#ffffff')
  board.clipsContent = true
  board.primaryAxisAlignItems = 'MIN'
  await setFillStyle(board, P['site/page'])

  /* --- banner ------------------------------------------------------------ */
  var banner = frame('Banner (under construction)', 'HORIZONTAL')
  banner.primaryAxisAlignItems = 'CENTER'
  banner.counterAxisAlignItems = 'CENTER'
  banner.paddingLeft = spec.navPad
  banner.paddingRight = spec.navPad
  banner.paddingTop = 10
  banner.paddingBottom = 10
  banner.fills = solid('#8a4a7a')
  await setFillStyle(banner, P['site/banner'])
  var bText = mkText('banner text', CONTENT.banner, FONTS.interMed, 13, {
    line: 18.85, ls: 1, color: '#ffffff', align: 'CENTER',
  })
  banner.appendChild(bText)
  await setTextStyle(bText, T['site/banner'])
  board.appendChild(banner)

  /* --- nav --------------------------------------------------------------- */
  var nav = frame('Nav', 'HORIZONTAL')
  nav.counterAxisAlignItems = 'CENTER'
  nav.itemSpacing = spec.navGap
  nav.paddingLeft = spec.navPad
  nav.paddingRight = spec.navPad
  nav.paddingTop = spec.navTop
  nav.paddingBottom = 0
  nav.fills = solid('#f2f2f2')
  await setFillStyle(nav, P['marks/paper'])

  var logo = mkText('logo', CONTENT.logo, FONTS.muktaXB, 21, { line: 21, ls: 12 })
  nav.appendChild(logo)
  await setTextStyle(logo, T['marks/logo'])
  await setFillStyle(logo, P['marks/ink'])

  var links = frame('nav links', 'HORIZONTAL')
  links.primaryAxisAlignItems = 'SPACE_BETWEEN'
  links.counterAxisAlignItems = 'CENTER'
  links.itemSpacing = 12
  for (var i = 0; i < CONTENT.nav.length; i++) {
    var item = CONTENT.nav[i]
    if (i === CONTENT.nav.length - 1) {
      var pill = frame('pill · ' + item.label, 'HORIZONTAL')
      pill.counterAxisAlignItems = 'CENTER'
      pill.paddingTop = 7
      pill.paddingBottom = 7
      pill.paddingLeft = 14
      pill.paddingRight = 14
      pill.cornerRadius = 16
      pill.fills = solid('#000000')
      await setFillStyle(pill, P['marks/ink'])
      var pt = mkText(item.label, item.label, FONTS.figtreeReg, 12, {
        ls: 0, textCase: 'LOWER', color: '#f2f2f2',
      })
      pill.appendChild(pt)
      await setTextStyle(pt, T['marks/nav'])
      await setFillStyle(pt, P['marks/paper'])
      links.appendChild(pill)
    } else {
      /* The arrow is the ::after on the link, not a separate node. */
      var a = mkText(item.label, item.label + ' \u2192', FONTS.figtreeReg, 12, {
        ls: 0, textCase: 'LOWER',
      })
      links.appendChild(a)
      await setTextStyle(a, T['marks/nav'])
      await setFillStyle(a, P['marks/ink'])
    }
  }
  nav.appendChild(links)
  board.appendChild(nav)

  /* --- the marks block --------------------------------------------------- */
  var marks = frame('Marks', 'VERTICAL')
  marks.itemSpacing = spec.blockGap
  marks.paddingTop = spec.padTop
  marks.paddingBottom = spec.padBottom
  marks.paddingLeft = spec.pagePad
  marks.paddingRight = spec.pagePad
  marks.fills = solid('#f2f2f2')
  await setFillStyle(marks, P['marks/paper'])

  var top = frame('top', 'HORIZONTAL')
  top.itemSpacing = spec.topGap
  top.counterAxisAlignItems = 'MAX'

  var intro = frame('intro', 'VERTICAL')
  intro.paddingBottom = spec.introPadBottom
  var bio = mkText('bio', CONTENT.bio, FONTS.figtreeReg, spec.bioSize, {
    line: spec.bioLine, ls: -1,
  })
  bio.textAutoResize = 'HEIGHT'
  bio.resize(spec.bioW, bio.height)
  intro.appendChild(bio)
  await setFillStyle(bio, P['marks/ink'])
  top.appendChild(intro)

  var grid = frame('grid', 'VERTICAL')
  grid.itemSpacing = spec.rowGap
  var rows = []
  for (var r = 0; r < 2; r++) {
    var row = frame('row ' + (r + 1), 'HORIZONTAL')
    row.primaryAxisAlignItems = 'SPACE_BETWEEN'
    row.counterAxisAlignItems = 'MIN'
    row.itemSpacing = 16
    for (var c = 0; c < 6; c++) {
      var it = CONTENT.items[r * 6 + c]
      if (!it) continue
      row.appendChild(await buildCell(it, spec, P, T))
    }
    grid.appendChild(row)
    rows.push(row)
  }
  top.appendChild(grid)
  marks.appendChild(top)

  var nameRow = frame('name', 'HORIZONTAL')
  nameRow.itemSpacing = spec.nameGap
  nameRow.counterAxisAlignItems = 'CENTER'
  var ruleL = figma.createRectangle()
  ruleL.name = 'rule'
  ruleL.resize(100, 1)
  ruleL.fills = solid('#000000', 0.26)
  var ruleR = figma.createRectangle()
  ruleR.name = 'rule'
  ruleR.resize(100, 1)
  ruleR.fills = solid('#000000', 0.26)
  /* Figtree Medium at -4%. The size is a fraction of the measure, not a vw:
     the page margin is a clamp, so the measure is not proportional to the
     viewport and one vw figure would overflow at some width. See DESIGN.md
     §13.8. The two rules take whatever the name leaves. */
  var nameT = mkText('name', CONTENT.name, FONTS.figtreeMed, spec.nameSize, {
    line: spec.nameLine, ls: -4,
  })
  nameRow.appendChild(ruleL)
  nameRow.appendChild(nameT)
  nameRow.appendChild(ruleR)
  await setFillStyle(ruleL, P['marks/rule'])
  await setFillStyle(ruleR, P['marks/rule'])
  await setFillStyle(nameT, P['marks/ink'])
  marks.appendChild(nameRow)

  var foot = frame('foot', 'HORIZONTAL')
  foot.primaryAxisAlignItems = 'SPACE_BETWEEN'
  foot.counterAxisAlignItems = 'CENTER'
  var fL = mkText('foot left', CONTENT.footLeft, FONTS.figtreeReg, 12, { ls: 1 })
  var fA = mkText('arrow', '\u2193', FONTS.figtreeReg, 14, { ls: 1 })
  var fR = mkText('foot right', CONTENT.footRight, FONTS.figtreeReg, 12, { ls: 1 })
  foot.appendChild(fL)
  foot.appendChild(fA)
  foot.appendChild(fR)
  await setTextStyle(fL, T['marks/foot'])
  await setTextStyle(fA, T['marks/foot arrow'])
  await setTextStyle(fR, T['marks/foot'])
  await setFillStyle(fL, P['marks/ink'])
  await setFillStyle(fA, P['marks/ink'])
  await setFillStyle(fR, P['marks/ink'])
  marks.appendChild(foot)

  board.appendChild(marks)

  /* --- sizing, outside in ------------------------------------------------
     Auto layout resolves on every change, so a FILL set while its parent is
     still hugging resolves against the wrong width. Everything above is built
     hugging; the widths are set here, parent before child. */
  board.primaryAxisSizingMode = 'FIXED'
  board.counterAxisSizingMode = 'FIXED'
  board.resize(spec.width, spec.height)

  banner.layoutSizingHorizontal = 'FILL'
  banner.layoutSizingVertical = 'FIXED'
  banner.resize(banner.width, 44)

  nav.layoutSizingHorizontal = 'FILL'
  links.layoutSizingHorizontal = 'FILL'

  marks.layoutSizingHorizontal = 'FILL'
  top.layoutSizingHorizontal = 'FILL'
  intro.layoutSizingHorizontal = 'FIXED'
  intro.resize(spec.introW, intro.height)
  grid.layoutSizingHorizontal = 'FILL'
  for (var k = 0; k < rows.length; k++) rows[k].layoutSizingHorizontal = 'FILL'

  nameRow.layoutSizingHorizontal = 'FILL'
  ruleL.layoutSizingHorizontal = 'FILL'
  ruleR.layoutSizingHorizontal = 'FILL'

  foot.layoutSizingHorizontal = 'FILL'

  return board
}

/* ========================================================================= */
/* the hover, and the palette, as reference frames                           */
/* ========================================================================= */

async function buildHoverStates(spec, P, T) {
  var f = frame('Hover state', 'HORIZONTAL')
  f.itemSpacing = 80
  f.paddingTop = 56
  f.paddingBottom = 56
  f.paddingLeft = 56
  f.paddingRight = 56
  f.counterAxisAlignItems = 'MIN'
  f.fills = solid('#f2f2f2')
  await setFillStyle(f, P['marks/paper'])

  var item = CONTENT.items[0]

  var rest = await buildCell(item, spec, P, T)
  rest.name = 'at rest'
  f.appendChild(rest)

  var hover = await buildCell(item, spec, P, T)
  hover.name = 'hovered'
  recolour(hover.children[0], '#5a3eff')
  hover.children[1].visible = true
  await setFillStyle(hover.children[1], P['marks/ink'])
  f.appendChild(hover)

  var note = mkText('note', 'ink \u2192 hot, label fades in, 150ms ease', FONTS.figtreeReg, 12, { ls: 1 })
  f.appendChild(note)
  await setTextStyle(note, T['marks/foot'])
  await setFillStyle(note, P['marks/ink'])

  f.primaryAxisSizingMode = 'AUTO'
  f.counterAxisSizingMode = 'AUTO'
  return f
}

async function buildPalette(P, T) {
  var f = frame('Palette', 'HORIZONTAL')
  f.itemSpacing = 24
  f.paddingTop = 40
  f.paddingBottom = 40
  f.paddingLeft = 40
  f.paddingRight = 40
  f.counterAxisAlignItems = 'MIN'
  f.fills = solid('#ffffff')
  await setFillStyle(f, P['site/page'])

  for (var i = 0; i < PAINTS.length; i++) {
    var row = PAINTS[i]
    var col = frame('swatch · ' + row[0], 'VERTICAL')
    col.itemSpacing = 10
    var sw = figma.createRectangle()
    sw.name = 'chip'
    sw.resize(132, 92)
    sw.fills = solid(row[1], row[2])
    sw.strokes = solid('#000000', 0.12)
    sw.strokeWeight = 1
    col.appendChild(sw)
    await setFillStyle(sw, P[row[0]])
    var cap = mkText('caption', row[0] + '\n' + row[1] + (row[2] === 1 ? '' : '  ' + Math.round(row[2] * 100) + '%'),
      FONTS.figtreeReg, 12, { ls: 1, line: 17 })
    col.appendChild(cap)
    await setFillStyle(cap, P['marks/ink'])
    f.appendChild(col)
  }
  return f
}

/* ========================================================================= */

async function main() {
  if (!Object.keys(SYMBOLS).length) {
    figma.closePlugin('No symbol data. Run tools/figma-marks/sync-symbols.mjs, then reload the plugin.')
    return
  }

  var missing = await loadFonts()
  var P = await ensurePaintStyles()
  var T = await ensureTextStyles()

  var x = nextFreeX()
  var y = 0
  var made = []

  for (var i = 0; i < SPECS.length; i++) {
    var board = await buildBoard(SPECS[i], P, T)
    board.x = x
    board.y = y
    y += SPECS[i].height + 180
    made.push(board)
  }

  var hover = await buildHoverStates(SPECS[0], P, T)
  hover.x = x
  hover.y = y
  made.push(hover)
  y += hover.height + 120

  var pal = await buildPalette(P, T)
  pal.x = x
  pal.y = y
  made.push(pal)

  figma.currentPage.selection = made
  figma.viewport.scrollAndZoomIntoView(made)

  var msg = 'Landing page built: 1900, 1440, hover state, palette.'
  if (missing.length) msg += ' Missing fonts, fell back to Inter: ' + missing.join(', ') + '.'
  figma.closePlugin(msg)
}

main().then(null, function (e) {
  figma.closePlugin('Failed: ' + (e && e.message ? e.message : String(e)))
})
