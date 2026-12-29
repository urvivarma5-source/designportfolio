/**
 * scrawl — the marker stroke that fills a nav link on hover.
 *
 * WHAT THIS IS. Urvi recorded the two26.studio nav pill and asked for that
 * hover: the colour does not switch on, it is scribbled on. The draw is about
 * 300ms. DESIGN.md §13.12 has the passes that came before this one.
 *
 * THE REFERENCE WAS READ, NOT GUESSED AT. The live page was opened and its
 * own `.stroke-fill` markup inspected, which settled three things a recording
 * could not:
 *
 *   - the path is SIX TALL LOOPS marching left to right, not a set of
 *     horizontal traverses;
 *   - the stroke is 24 units on a 36-unit box, so about 0.65 of the link's
 *     own height. One lane alone nearly fills the pill top to bottom;
 *   - the end state is a SOLID pill, edge to edge. No ground shows through.
 *
 * The first build here got all three wrong: five horizontal traverses at an
 * 8px stroke, which rendered as a pointed lozenge with bare corners and white
 * slashes through it. Horizontal lanes cannot fill the ends of a pill, and a
 * stroke a quarter of the height cannot close the gaps between them.
 *
 * WHY LANES ARE VERTICAL. A near-vertical lane covers the full height
 * wherever it lands, including hard against the left and right ends, and its
 * turns can be pushed outside the box so the caps never show as a taper. The
 * lean is what makes the ink arrive diagonally rather than as a straight
 * wipe: at any point mid-draw the leading edge is a slant, which is exactly
 * what the reference does.
 *
 * GEOMETRY IS GENERATED, NOT COPIED. tools/scrawl/gen.mjs builds this string
 * from six numbers; `node tools/scrawl/gen.mjs` reprints it. Edit the
 * parameters there, not the path here, or the two fall out of step.
 *
 * `pathLength="100"` is load-bearing. It renames the path's own length to 100
 * user units, so the dash array and offset in CSS are percentages and do not
 * have to be recomputed when the geometry changes. Without it every edit to
 * the `d` string needs the real arc length measured again.
 *
 * THE VIEWBOX IS STRETCHED, not fitted: `preserveAspectRatio="none"` lets one
 * path serve links of different widths. The stroke would stretch with it and
 * go oval, so `vector-effect: non-scaling-stroke` holds its width in screen
 * pixels. That is also why the lane count has to suit the WIDEST link: the
 * lanes spread as the box stretches, and the stroke does not. Eleven lanes
 * keeps them under the stroke's width out to about 150px, which covers
 * "photography" (114px) with room over.
 *
 * WHY THIS IGNORES §13.12's "stroke over lane spacing under 1". That rule is
 * about the twelve marks, which are LINE ART: a ring 11 units thick inside a
 * 160-unit box. There a stroke wide enough to cover the box swallowed the
 * ring in two passes and read as a wipe, so the lanes had to stay apart and
 * several crossing directions filled the gaps. A nav link is not line art; it
 * is a solid box, and the reference fills it solid. So here the ratio is
 * deliberately far ABOVE 1 and one direction covers. Do not carry either
 * number across to the other case.
 */

/* Eleven leaning lanes on a 100 x 36 box, turns overshooting to y -12 and 48
   so they fall outside the box and no corner is left bald, and the ends run
   to x -12 and 112 for the same reason at the sides.
   Generated: tools/scrawl/gen.mjs, SHIPPED. */
export const SCRAWL_PATH =
  'M -12 18 C -7.27 27.98 -11.66 39.77 -6.93 48.24 C -2.19 28.28 -0.39 4.69 ' +
  '4.35 -12.24 C 9.08 7.72 10.88 31.31 15.62 48.24 C 20.35 28.28 22.16 4.69 ' +
  '26.89 -12.24 C 31.63 7.72 33.43 31.31 38.16 48.24 C 42.9 28.28 44.7 4.69 ' +
  '49.44 -12.24 C 54.17 7.72 55.97 31.31 60.71 48.24 C 65.44 28.28 67.25 ' +
  '4.69 71.98 -12.24 C 76.72 7.72 78.52 31.31 83.25 48.24 C 87.99 28.28 ' +
  '89.79 4.69 94.53 -12.24 C 99.26 7.72 101.07 31.31 105.8 48.24 C 111.44 ' +
  '48.24 112 18 112 18'

export const SCRAWL_VIEWBOX = '0 0 100 36'
