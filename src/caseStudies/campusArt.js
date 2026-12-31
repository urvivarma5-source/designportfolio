// The campus study's artwork. Imported, never referenced by path, so Vite
// hashes it and applies the base path. See DESIGN.md §8.3 and §9.4.
//
// Every file is a region of Urvi's own Figma export, `Space Exploration.pdf`
// (one frame, 1805 x 25993pt), rendered at 144dpi with `pdftoppm -x -y -W -H`
// and converted with `cwebp`. The crop list is in DESIGN.md §14c; re-cutting
// one means re-running that crop at the same page coordinates, not eyeballing
// a new region, or the artwork stops lining up with the captions.
//
// `testudoAsis` and `testudoTobe` are the redacted renders, not the raw crops.
// The raw crops are captures of a live student record and carry a name, a UID
// and a residency classification; tools/redact_png.mjs paints those fields out
// of the pixels before the webp is made. The redaction is destructive on
// purpose, so the published asset cannot be un-blurred. Never swap these for a
// fresh crop of the PDF without running the redactor again.

import hero from '../assets/campus/hero.webp'
import photos from '../assets/campus/photos.webp'
import physicalModel from '../assets/campus/physical-model.webp'
import whiteboards from '../assets/campus/whiteboards.webp'
import visioning from '../assets/campus/visioning.webp'
import testudoAsis from '../assets/campus/testudo-asis.webp'
import testudoTobe from '../assets/campus/testudo-tobe.webp'
import umdApp from '../assets/campus/umd-app.webp'
import findASpace from '../assets/campus/find-a-space.webp'
import homeScreen from '../assets/campus/home-screen.webp'
import food from '../assets/campus/food.webp'
import studyFinder from '../assets/campus/study-finder.webp'
import searchBuilding from '../assets/campus/search-building.webp'
import mapNav from '../assets/campus/map-nav.webp'

export const shots = {
  hero,
  photos,
  physicalModel,
  whiteboards,
  visioning,
  testudoAsis,
  testudoTobe,
  umdApp,
  findASpace,
  homeScreen,
  food,
  studyFinder,
  searchBuilding,
  mapNav,
}
