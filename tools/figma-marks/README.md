# The landing page, as a Figma file

A Figma plugin that draws the landing page as real, editable layers. Run it
once on an empty Figma page and you get four frames: the page at 1900 and at
1440, the hover state, and the palette.

Nothing here is an image. The twelve marks come in as vectors, the blocks use
auto layout, and the palette and the fixed type are named Figma styles.

## Install

Figma desktop app only (the browser version cannot load a local plugin).

1. **Plugins → Development → Import plugin from manifest…**
2. Choose `tools/figma-marks/manifest.json` in this repo.
3. Open a new Figma file, then **Plugins → Development → Urvi Varma · Landing**.

It runs for a few seconds and closes itself. Running it again adds a fresh set
of frames to the right of whatever is already on the page, and reuses the
styles rather than making a second copy of each.

## What you get

```
Landing · 1900          1900 × 1080
Landing · 1440          1440 × 900
  Banner (under construction)
  Nav           logo · four links · the last one a pill
  Marks
    top         intro (bio) + grid (two rows of six)
    name        rule · Urvi Varma · rule
    foot        recent work · ↓ · view all
Hover state     the same mark at rest and hovered
Palette         the six colours as swatches
```

Styles, which show up in Figma's sidebar and can be edited once to change
everything using them:

| Paint | | Text |
| --- | --- | --- |
| `marks/paper` | `#f2f2f2` | `marks/logo` · Mukta ExtraBold 21 |
| `marks/ink` | `#000000` | `marks/nav` · Figtree 12 lowercase |
| `marks/hot` | `#5a3eff` | `marks/label` · Figtree Medium 10.5 |
| `marks/rule` | black 26% | `marks/foot` · Figtree 12 |
| `site/page` | `#ffffff` | `marks/foot arrow` · Figtree 14 |
| `site/banner` | `#8a4a7a` | `site/banner` · Inter Medium 13 |

The name and the bio have no text style on purpose. Both are sized from the
measure rather than set to a fixed size, so they are a different size on each
board and one style would describe neither. Their values live in `SPECS` in
`code.js`, next to the width each was measured at.

## Adjusting it

Auto layout is set up so the things that depend on each other move together.

- **Page margin.** Select `Marks` and change its left and right padding. The
  grid, the name and the foot all follow. The nav has its own padding, see the
  note below.
- **The name.** Select it and change the font size. The two rules beside it
  are set to fill, so they take back whatever the name gives up. This is how it
  works on the live page too: the name is a fixed fraction of the measure
  (`--m-name-fill`, 0.66) and the rules absorb the rest.
- **A mark.** Double-click into a cell. If you resize one, use the **Scale**
  tool (`K`), not a corner drag. These marks are mostly strokes, 14 to 30 units
  wide, and a plain resize moves the geometry but leaves the stroke weight
  where it was.
- **The hover.** The label under each mark is there, named `label (hover)`, and
  hidden. Unhide one to see it. The `Hover state` frame shows both states side
  by side: ink goes to `marks/hot`, the label fades in, 150ms.
- **Reordering marks.** The grid is two explicit rows rather than one wrapping
  row, so moving a mark from row 1 to row 2 means dragging it between the two
  row frames. Rows are worth the small cost: with space-between, the six
  columns land on the margins whatever the cell size is, which a wrapping row
  only does if the arithmetic comes out exact.

## Where the numbers come from

Everything in `SPECS` was measured on the running page in a browser at a 1900
and a 1440 viewport on 2026-12-28. None of it is derived from the CSS, because
the CSS is fluid: the page margin, the gaps and the name are all `clamp()` or a
fraction of the measure, so a number only means anything paired with the width
it was taken at. `DESIGN.md` §13.8 carries the same table.

If you change a token that moves the layout, re-measure at both widths and edit
`SPECS` by hand. The sync script below does not touch it.

**One thing is faithful to the page rather than correct:** the nav's left and
right padding is 46px while the marks block's is 64px, so the `UV` logo sits
18px outside the content margin. That is what the site currently does
(`.nav--inset` and `.marks` use different clamps). It is one padding field on
the `Nav` frame if you want them to line up, and the CSS would need the same
change to match.

## Keeping it in step with the code

The marks and all the copy are generated from the files that own them:

```
node tools/figma-marks/sync-symbols.mjs
```

It reads `src/symbols.js` and `src/content.js` and rewrites the `GENERATED`
block at the top of `code.js`. Run it after changing a mark or any landing-page
copy, then re-run the plugin in Figma. It refuses to write a partial block: if
`content.marks.items` names a symbol that does not exist, or there are not
twelve of them, it stops and says so.

## Why a plugin and not an SVG export

Pasting an SVG into Figma gives one flat group with no layout, no styles and no
text you can edit as text. This gives frames that behave, which is the point if
you are going to move things around.
