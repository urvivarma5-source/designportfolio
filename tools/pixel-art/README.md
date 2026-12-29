# Pixel-art object set

Seventeen 48x48 pixel-art objects, one per project, for the landing page.
Source of truth is the code here; `art/objects/*.png` is generated output.

```bash
node tools/pixel-art/export.mjs          # all objects -> art/objects/, plus a contact sheet
node tools/pixel-art/build.mjs a b c     # contact sheet of named objects -> sheet.png
node tools/pixel-art/one.mjs puppy 14    # one object at 14x -> one.png, for close inspection
```

## Files

- `png.mjs` - dependency-free PNG encoder on Node's `zlib`. No image library.
- `draw.mjs` - the palette and the `Px` canvas with its primitives.
- `objects.mjs` - one function per object. This is the artwork.
- `export.mjs` / `build.mjs` / `one.mjs` - renderers.

## Palette

Apollo 46 by AdamCYounis (lospec.com/palette-list/apollo), as six-step ramps
per hue plus a ten-step neutral, in `RAMP`. **Lospec states no licence for it.**
Confirm terms before any commercial use of the site.

Never introduce a colour outside `RAMP`. The set reads as a set because every
object is shaded from the same ramps.

## Drawing rules

These are what make the objects look hand-worked rather than generated. They
were arrived at by rendering and looking, and each one replaced something that
visibly failed.

1. **Flat tone zones, dithered only at the boundary.** Quantise a form to three
   or four tones and checkerboard only a band of about +/-0.03 at each
   boundary. Dithering across a continuous gradient produces vertical corduroy
   noise - this is the single most common way the art goes wrong.
2. **Outlines are a darker tone of the object's own hue, never black.** Use
   `edge()`, which darkens the silhouette in place.
3. **Light from the upper left**, consistently, across every object.
4. **Draw tilt into the art.** Never CSS-rotate a rendered object: it resamples
   and blurs the pixel grid.
5. **No cast shadows.** The objects sit on a near-white ground with nothing
   under them.
6. **Use `poly()` for anything diagonal.** Point-sampling a diagonal with
   perpendicular offsets produces a checkerboard, not an edge.
7. **One clear subject per 48x48 cell.** Three nested dolls did not fit; two
   do. Below about 9px half-width a curved profile stops surviving pixel
   rounding and the form reads as a slab.

## Verifying

**Render and look. Every time.** Artwork written as code and never viewed is
reliably mediocre - that is the entire reason this pipeline exists rather than
hand-authored SVG. Use `one.mjs` at 13-14x for a single object and
`export.mjs` for the set.

Two failure modes produce silently wrong art rather than an error, and only
looking catches them:

- **A duplicate `OBJ['name']` assignment.** The last one wins, so edits to an
  earlier definition appear to do nothing. Check with
  `grep -c "OBJ\['name'\]" objects.mjs`.
- **`set()` ignores null**, so it cannot erase. Use `clear()`, or compose
  additively by drawing the inner shape over the outer one.
