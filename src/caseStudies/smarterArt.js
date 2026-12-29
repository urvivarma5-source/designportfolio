// Artwork shared by all three SMARTER case studies: the icon set and the three
// hero illustrations. Imported, never referenced by path, so Vite hashes them
// and applies the base path. See DESIGN.md §8.3 and §9.4.
//
// THESE ARE URVI'S OWN LICENSED SETS, not drawings of mine. Urvi supplied them
// on 2026-09-25 from `Desktop/UU/CLAUDE PROTOTYPE/jehq/ICON SVGS/`:
//
//   icons  Streamline Freehand, the same hand-drawn family the Guide case
//          studies use. NO LONGER USED HERE, see the note below.
//          `src/assets/smarter/icon-*.svg` are still on disk: they are
//          Urvi's licensed files, not mine to delete, and the Guide studies
//          still draw from the same family.
//   art    the ILLUSTRATIONS folder in the same set.
//
// 2026-12-29: the fifteen icon slots moved off this file. Urvi: "use the
// appropriate ones in this study." They are now drawn from the locked set in
// `art/icons/v3` through `smarterMarks.jsx`, which inlines them so one CSS
// rule can tint them; the Streamline files had `#f07818` baked in and could
// not be recoloured. `tools/icons/map.json` records which drawing took each
// slot. This file keeps the three hero illustrations, which did not change.
//
// Note that the Guide case studies still use Streamline Freehand, so the two
// families now sit side by side on the site until those pages move too.
//
// An earlier version of this file held icons I drew to match. They were close
// but not the real thing, and there is no reason to imitate a set Urvi owns.
// If a slot needs a new icon, take it from that folder rather than drawing one.
//
// COLOUR IS RECOLOURED ON COPY, not inherited: both sets ship as monochrome
// `fill="black"`, and these render through an `<img>`, which cannot reach
// `currentColor`. Icons become Orange #DC6B01, illustrations Primary Dark
// #0F1419. If the palette changes, re-copy from source with the new values.
//
// Slot            Source file
// role            human-resources-businessman
// context         collaboration-meeting-team-file
// clock           time-stopwatch
// gears           settings-cog-double-1
// shipped         archive-box
// states          layers-stacked-1
// problem         zoom-in-magnifier-1
// keyboard        keyboard
// question        help-question-circle
// diagram         programming-flowchart
// filter          filter
// compare         business-workflow-compare
// eye             view-eye-1
// rule            grid-ruler
// hierarchy       hierarchy
// art.nav         ILLUSTRATIONS/wireframe
// art.lib         ILLUSTRATIONS/analyze-data
// art.ehie        ILLUSTRATIONS/business-presentation


import artNav from '../assets/smarter/art-nav.svg'
import artLib from '../assets/smarter/art-lib.svg'
import artEhie from '../assets/smarter/art-ehie.svg'

export const art = {
  nav: artNav,
  lib: artLib,
  ehie: artEhie,
}

