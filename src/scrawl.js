/**
 * scrawl — the marker stroke that fills a nav link on hover.
 *
 * WHAT THIS IS. Urvi recorded the two26.studio nav pill and asked for that
 * hover: the colour does not switch on, it is scribbled on. Measured off the
 * recording frame by frame at 20fps, first ink lands at 1.05s and the pill is
 * solid at 1.35s, so the draw itself is about 300ms. DESIGN.md §13.12 has the
 * six passes that came before this one.
 *
 * THE PATH is one continuous serpentine: five traverses, each sloping up a
 * little as it crosses, with the turns just past the edge so no corner is
 * left bald. It is drawn on by running `stroke-dashoffset` to zero, which is
 * what makes the ink arrive as a stroke rather than as a wipe.
 *
 * `pathLength="100"` is load-bearing. It renames the path's own length to 100
 * user units, so the dash array and offset below are percentages and do not
 * have to be recomputed when the box or the slope changes. Without it every
 * edit to the `d` string needs the real arc length measured again.
 *
 * THE VIEWBOX IS STRETCHED, not fitted: `preserveAspectRatio="none"` lets one
 * path serve links of different widths. The stroke would stretch with it and
 * go oval, so `vector-effect: non-scaling-stroke` holds its width in screen
 * pixels. The stroke width is therefore set in CSS, next to the box it has to
 * cover, and not here.
 *
 * WHY THIS IGNORES §13.12's "stroke over lane spacing under 1". That rule is
 * about the twelve marks, which are LINE ART: a ring 11 units thick inside a
 * 160-unit box. There a stroke wide enough to cover the box swallowed the
 * ring in two passes and read as a wipe, so the lanes had to stay apart and
 * several crossing directions filled the gaps. A nav link is not line art; it
 * is a solid box, and the reference fills it solid. So here the ratio is
 * deliberately ABOVE 1 (see --scrawl-w) and one direction covers. Do not
 * carry either number across to the other case.
 */

/* Five traverses, y from 28 down to 1 on a 30-unit box, so the lanes sit
   5.5 apart. x runs -4 to 104 so the turns fall outside the 0..100 box and
   the round caps cover the corners. */
export const SCRAWL_PATH =
  'M -4 28 L 104 22.5 L -4 17 L 104 11.5 L -4 6 L 104 1'

export const SCRAWL_VIEWBOX = '0 0 100 30'
