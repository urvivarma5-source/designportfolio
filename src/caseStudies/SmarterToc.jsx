import { useEffect, useState } from 'react'
import Mark from './smarterMarks'

/**
 * JUMP TO SECTION, DOWN THE LEFT. Urvi, 2026-12-29: "put a jump to section
 * thing on the left that is sticky, it should be tasteful and match our
 * aesthetic." It is also what the portfolio design contract asked for: a
 * left sticky TOC on desktop.
 *
 * WHY IT IS A RAIL OF NUMBERS THAT OPENS, not a list of titles. The article
 * is a centred 1180px column. A TOC wide enough for "Information
 * Architecture" needs about 170px plus a gap, so showing titles permanently
 * needs a ~1580px viewport before it stops sitting on top of the prose, and
 * every normal laptop is narrower than that. Collapsed to its numbers the
 * rail is 40px and clears the column from 1300px up; hovering or focusing
 * it widens it over the margin, where there is nothing to cover. So the
 * numbers are always honest about where you are, and the titles are one
 * movement away.
 *
 * The current section is the last one whose top has passed a line 30% down
 * the viewport, which is roughly where a reader's eye sits. See the note on
 * the effect for why this reads rects on scroll instead of using an
 * IntersectionObserver.
 */
export default function SmarterToc({ items }) {
  const [active, setActive] = useState(items[0]?.id ?? null)

  // The page builds `items` fresh on every render, so depending on the array
  // itself would rebuild this on every state change. The ids are the stable
  // part.
  const idsKey = items.map((i) => i.id).join(',')

  // WHY THIS READS RECTS ON SCROLL RATHER THAN USING IntersectionObserver.
  // It used an observer watching a band near the top of the viewport, which
  // is the tidier mechanism and was wrong often enough to notice: arriving
  // at a section with its heading squarely inside the band, the rail would
  // still name the section before it. A second, independent observer with
  // the same options, run from the console, agreed with the first and
  // disagreed with the geometry, so this is the API's delivery and not a
  // mistake in the callback. An observer reports crossings when it gets
  // round to it; what the rail needs is an answer about right now.
  //
  // So: the current section is the last one whose top has passed a line 30%
  // down the viewport. Deterministic, and the same question the reader is
  // answering by looking. Reading rects is safe here, unlike the landing
  // page's particle alignment (§9.3), because nothing in a case study
  // carries a scroll transform.
  useEffect(() => {
    const ids = idsKey.split(',')
    let frame = 0

    const pick = () => {
      frame = 0
      const doc = document.documentElement
      // AT THE FOOT OF THE PAGE, THE LAST SECTION IS THE CURRENT ONE. The
      // last section is short and the page stops scrolling before its top
      // can reach the line, so on the rule alone it never lights up and the
      // rail dies one short. Measured on the library page: §11's top bottoms
      // out at 33% of the viewport against a line at 30%.
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
        setActive(ids[ids.length - 1])
        return
      }

      const line = window.innerHeight * 0.3
      let here = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) here = id
      }
      setActive(here)
    }

    // Coalesced to a frame: scroll fires far faster than the rail can
    // usefully change, and this reads layout.
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(pick)
    }

    pick()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [idsKey])

  if (!items.length) return null

  return (
    <nav className="sm-toc" aria-label="Jump to section">
      <ol className="sm-toc__list">
        {items.map((i) => (
          <li className="sm-toc__item" key={i.id}>
            <a
              className={i.id === active ? 'sm-toc__link is-here' : 'sm-toc__link'}
              href={`#${i.id}`}
              // Below 1584px the rail never opens, so the mark is all
              // there is to go on. The title comes back as a tooltip.
              title={i.t}
              // `location` rather than `step`: this marks where the reader
              // is in the document, not a stage in a process.
              aria-current={i.id === active ? 'location' : undefined}
            >
              {i.icon ? (
                <Mark name={i.icon} className="sm-toc__icon" />
              ) : (
                <span className="sm-toc__n">{i.n}</span>
              )}
              <span className="sm-toc__t">{i.t}</span>
              {/* The number stays for anyone who cannot see the mark: the
                  headings are numbered on the page, so "01" is how you say
                  which section this is. */}
              <span className="sm-sr">{`Section ${i.n}`}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/**
 * `{ id, n, t, icon }` from a section's data, for both the rail and the
 * section's own `id`. Labels are written `NN. Title`, so the number is the
 * stable part: a title can be reworded without breaking a link someone
 * saved.
 *
 * `tocIcon` names a drawing in the locked set. A section without one falls
 * back to its number, so the rail never comes up empty.
 */
export const tocItem = (sec) => {
  const m = /^(\d+)\.\s*(.*)$/.exec(sec.label ?? '')
  if (!m) return null
  return { id: `sec-${m[1]}`, n: m[1], t: m[2], icon: sec.tocIcon }
}

/** A section's anchor id, for the `id` on the section itself. */
export const secId = (sec) => tocItem(sec)?.id
