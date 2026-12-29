import { content } from '../content'
import { SYMBOLS } from '../symbols'
import { INK } from '../symbolInk'

// ONE MARK, WHEREVER IT IS DRAWN. The landing grid and the work cards show
// the same twelve symbols, so the geometry, the viewBox rule and the tint
// live here rather than being written out twice. See DESIGN.md §13.8.

// slug -> { sym, tint }. Built from content.marks.items, which is the one
// place a mark is tied to a project.
const BY_SLUG = new Map(content.marks.items.map((i) => [i.slug, i]))

/**
 * The mark for a project slug, or null if it has none.
 *
 * A project can be one part of a larger piece of work: Guide is published as
 * `search-experience-for-guide` and `search-experience-for-guide-2`, and the
 * landing grid carries one mark for both, because the grid is twelve marks
 * and the parts are one project. So a slug ending in `-<number>` falls back
 * to the mark of its parent. Anything else with no entry returns null, and
 * the caller draws no mark rather than the wrong one.
 */
export const markFor = (slug) => BY_SLUG.get(slug) ?? BY_SLUG.get(slug.replace(/-\d+$/, '')) ?? null

/**
 * The symbol itself. Its viewBox is its own ink box, not a shared square, so
 * that every mark can be drawn to the same ink height whatever its shape.
 *
 * ONE COPY, ONE COLOUR. The hover changes `color` on the wrapper and the
 * markup inherits it; there is no second copy and no mask. A scribble that
 * drew the colour on over 900ms was built here and taken out again on
 * 2026-12-28, after Urvi found it did not run on their machine. DESIGN.md §13.12 has
 * what it was and what it cost, if it is ever wanted back.
 */
export default function Mark({ sym, className, label, ...rest }) {
  const box = INK[sym]
  if (!box) return null

  return (
    <svg
      className={className}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      fill="currentColor"
      role={label ? 'img' : 'presentation'}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      // `rest` is how a caller marks the symbol itself as something the
      // cursor reacts to, rather than the box around it. See WorkGrid.
      {...rest}
      dangerouslySetInnerHTML={{ __html: SYMBOLS[sym] }}
    />
  )
}
