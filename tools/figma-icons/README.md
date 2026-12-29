# The case-study icons, as a Figma file

A local Figma plugin, the same kind as `tools/figma-marks`. It draws the 49
icons as editable components and writes your edits back out.

## Open it

Figma desktop app only.

1. **Plugins → Development → Import plugin from manifest…** and choose
   `tools/figma-icons/manifest.json`. Once is enough. Figma reads the files again
   on every run.
2. In a design file, **Plugins → Development → Urvi Varma · Icons → Draw the
   icon board**.

Each run adds a new board to the right of what is there. It never touches an
existing one, so edits are safe. If earlier boards are on the page, it says how
many can be deleted.

## The board

"Case-study icons" is the final board: the locked set, 49 icons in seven rows
of seven, one drawing of each. The last eight are the roles in the sensor
library's requirements section.

It takes the place of every earlier one: "Icons", "Icons v2", "Icons v1 and
v2", "Icons v3" and "Icons v3, as picked". What was picked or edited on those is
in it, so they can be deleted.

## Edit

- Edit the big 240 x 240 drawing. The 74px and 34px copies are instances, so
  they follow it.
- Resize with **Scale** (`K`), so line weight follows.
- `ring` is an ellipse with a stroke: change its stroke weight, not a hole.
- `knockout` is a hole, painted the board's grey. It cuts everything below it
  in the layer list. To make a new one, give a shape the `icons/paper` style.
- `dash` is a dashed line with every dash drawn, as one layer. Figma and a
  browser space a dashed stroke differently, so drawn dashes are the only kind
  that look the same in both. A dashed stroke you add yourself is turned into an
  outline when it is saved, so it comes back the way you saw it.
- Colour does not carry back. Icons are one ink, and the page tints them.
- To add an icon, duplicate a component and rename it.

## Send the edits back

**Plugins → Development → Urvi Varma · Icons → Save my edits**, then the button.
With more than one board on the page, select the one to save first. That saves
`icons-from-figma.json`. Then:

```
node tools/icons/from-figma.mjs ~/Downloads/icons-from-figma.json art/icons/figma
```

That writes `art/icons/figma/v3`. It turns knockouts back into real holes, and
stops with the icon's name on anything that would come back wrong: a gradient, an
image, a mask, a resized frame.

Boards drawn before this one still save:

- **"Icons v3"** shows A, B and C of Queue, Experiences, Compare and Home. A was
  picked for all four, so A is what gets saved, and B and C can stay where they
  are. To use another one after all, delete the two you do not want.
- **"Icons v1 and v2"** comes back as two folders, `v1` and `v2`.

Once edits come back, the Figma file is ahead of the drawings in `tools/icons`,
and those are history, as happened with the marks (DESIGN.md §13.8). Do not run
`sync-icons.mjs` and expect it to show the edits: it draws from the kit.

## Files

| | |
| --- | --- |
| `code.js` | the plugin. Its GENERATED block holds the drawings |
| `sync-icons.mjs` | rewrites that block from `tools/icons/kit-v3.mjs` and `map.json` |
| `tools/icons/from-figma.mjs` | the way back |
