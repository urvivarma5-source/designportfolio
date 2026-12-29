import { Link } from 'react-router-dom'
import { content } from '../content'
import { SCRAWL_PATH, SCRAWL_VIEWBOX } from '../scrawl'

/**
 * `inset` adds the padding the hero would otherwise supply, so the nav sits on
 * the same lines on a page that is not the hero. Without it a detail page's nav
 * lands flush against the top-left corner — see DESIGN.md §9.12.
 *
 * `spread` IS THE SITE'S NAV, on every page (Urvi, 2026-12-28: "the nav bar
 * should be consistent on all pages"). The links are pushed out across the
 * full measure, equidistant from the logo and from each other, and the last
 * one is a filled pill, after the reference.
 *
 * The plain variant is what every page but the landing used to have: a
 * right-aligned cluster of small caps. It is still here, still styled, and
 * nothing renders it. It is not dead code to delete on sight; it is the
 * fallback if the spread nav ever turns out not to work on a long page.
 *
 * THE LABEL IS WRAPPED IN A SPAN on the three plain links, and a scrawl SVG
 * sits behind it. Both are needed for the hover in src/scrawl.js: the SVG is
 * the ink, and the span is what has to stay readable while the ink covers it.
 * The pill gets neither, because it is already filled.
 */
export default function Nav({ inset = false, spread = false }) {
  const cls = ['nav', inset && 'nav--inset', spread && 'nav--spread'].filter(Boolean).join(' ')
  const last = content.nav.length - 1

  return (
    <nav className={cls}>
      <Link className="mark" to="/" aria-label={content.nameRoman}>
        {content.logo}
      </Link>

      <div className="nav-links">
        {content.nav.map((item, i) => {
          const isPill = spread && i === last
          return (
            <Link key={item.label} to={item.href} className={isPill ? 'nav-pill' : undefined}>
              {spread && !isPill && (
                <svg
                  className="nav-scrawl"
                  viewBox={SCRAWL_VIEWBOX}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d={SCRAWL_PATH} pathLength="100" />
                </svg>
              )}
              {spread && !isPill ? <span className="nav-label">{item.label}</span> : item.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
