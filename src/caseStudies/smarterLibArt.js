// The sensor library case study's artwork. Imported, never referenced by path,
// so Vite hashes it and applies the base path. See DESIGN.md §8.3 and §9.4.
//
// Three sources, for the reason set out in §11e:
//
//   comp-*    renders of `Instrument Tree/04 New Components.svg`, made by
//             tools/render_svg_sheets.mjs. That sheet is live text in Inter,
//             so it cannot be imported as SVG and dropped in an <img>, see
//             §9.20.
//   ia        a render of `Flows & IA/Information Architecture.pdf` through
//             pdftoppm at 120 dpi, then the crop tool below for the downscale.
//   the rest  crops of the high-fidelity PNGs in `UPDATED UI SCREENSHOTS/
//             High Fidelity Screens/`, made by tools/crop_png_shots.mjs.
//             These are already rendered pictures; there is nothing to keep
//             live about them.
//
// `compare` was regenerated on 2026-12-29 from the FILLED export. The old one
// came from the grid's specification, so every cell read "Value"; the filled
// one carries four real sensors and the dashed marks on the cells where they
// disagree. `community` is new and is the evidence for §09: it is the only
// shot on the page that postdates the testing.
//
// comp-scope.webp and comp-accordion.webp are still in src/assets/smarterLib
// but are no longer shown. Two component sheets make the naming point; four
// made it a gallery, and Urvi asked for the study to be crisp (2026-12-29).
// The files are kept so they can come back without re-rendering.

import browse from '../assets/smarterLib/browse.webp'
import filter from '../assets/smarterLib/filter.webp'
import compare from '../assets/smarterLib/compare.webp'
import intake from '../assets/smarterLib/intake.webp'
import detail from '../assets/smarterLib/detail.webp'
import community from '../assets/smarterLib/community.webp'
import ia from '../assets/smarterLib/ia.webp'
import compRows from '../assets/smarterLib/comp-rows.webp'
import compSpec from '../assets/smarterLib/comp-spec.webp'

export const shots = {
  browse,
  filter,
  compare,
  intake,
  detail,
  community,
  ia,
  'comp-rows': compRows,
  'comp-spec': compSpec,
}
