import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Mark, { markFor } from './Mark'
import { getCaseStudy } from '../caseStudies'
import { categories } from '../projects'
import { SCRAWL_PATH, SCRAWL_VIEWBOX } from '../scrawl'

// A grid of cards under a row of category tabs, after the reference's own
// index: a tall cover, then one line of title and discipline, then a grey
// line of context. See DESIGN.md §4.5.
//
// THE COVER IS THE PROJECT'S MARK, the same symbol it has in the landing
// grid, drawn large on the landing's own paper grey. That is the whole point
// of the change Urvi asked for on 2026-12-28: the twelve marks are the index,
// so a card has to be recognisably the thing you just hovered upstairs, not a
// screenshot of the work. It also hovers the same way, filling with its
// hover colour (§13.8), and carries the cursor's "view" pill (§4.8).
//
// The tabs are a real WAI-ARIA tablist rather than a row of buttons: arrow
// keys move between them and only the selected tab is in the tab order, so the
// whole control is one stop. A pill row that answers clicks alone is a
// mouse-only control.

const TABS = [{ id: 'all', label: 'All' }, ...categories.map((c) => ({ id: c.id, label: c.label }))]

// Flattened once, carrying the category down so a card can print it as its
// eyebrow and the tabs can filter on it.
const ALL = categories.flatMap((c) =>
  c.projects.map((p) => ({ ...p, category: c.label, categoryId: c.id })),
)

/** Projects for a tab, finished case studies first. Array.sort is stable, so
 *  each group keeps its projects.js order. */
const forTab = (tabId) => {
  const list = tabId === 'all' ? ALL : ALL.filter((p) => p.categoryId === tabId)
  const ready = (p) => (getCaseStudy(p.slug) ? 0 : 1)
  return [...list].sort((a, b) => ready(a) - ready(b))
}

function Card({ project }) {
  const mark = markFor(project.slug)
  // "Coming soon" is derived, never stored: publishing a case study flips its
  // card with no edit to projects.js, and a card can never promise a page that
  // does not exist.
  const study = Boolean(getCaseStudy(project.slug))
  const href = study ? `/work/${project.slug}` : null

  // The grey line under the title. The reference prints the client there; the
  // nearest true thing here is the context (Guide App, NGMA Mumbai) and the
  // part label, and failing both the leading method, so the line is never
  // empty and never invented. Years are deliberately absent: projects.js does
  // not record them, and a guessed date on a case study is worse than none.
  const sub = [project.note, project.context, !project.context && project.tags?.[0]]
    .filter(Boolean)
    .slice(0, 2)

  const cover = (
    <>
      {mark ? (
        // THE "VIEW" BADGE BELONGS TO THE SYMBOL, NOT THE CARD. Urvi,
        // 2026-12-29: it "should expand only when you hover on the symbols
        // not the background of the card". The whole cover is still the
        // link, so the click target is unchanged and nothing gets harder to
        // hit; only the cursor's swell is narrowed to the artwork.
        <Mark className="wcard__mark" sym={mark.sym} data-cursor="view" />
      ) : (
        <span className="wcard__mark wcard__mark--none" aria-hidden="true" />
      )}
      {!study && <span className="wcard__soon">Coming soon</span>}
    </>
  )

  return (
    <article className={`wcard${mark ? ` wcard--${mark.tint}` : ''}`}>
      {href ? (
        <Link className="wcard__cover" to={href} aria-label={project.title}>
          {cover}
        </Link>
      ) : (
        <span className="wcard__cover wcard__cover--flat">{cover}</span>
      )}

      <div className="wcard__line">
        <h3 className="wcard__title">
          {href ? (
            <Link className="wcard__link" to={href}>
              {project.title}
            </Link>
          ) : (
            project.title
          )}
        </h3>
        <span className="wcard__cat">{project.category}</span>
      </div>

      {sub.length > 0 && (
        <p className="wcard__sub">
          {sub.map((bit) => (
            <span key={bit}>{bit}</span>
          ))}
        </p>
      )}
    </article>
  )
}

export default function WorkGrid() {
  // Opens on the first real category rather than "All": Product Design is the
  // work Urvi wants seen first (2026-09-24). "All" stays as a tab.
  const [active, setActive] = useState(categories[0].id)
  const tabRefs = useRef([])

  // Arrow keys move and select in one step, which is the expected behaviour
  // for a tablist whose panels are cheap to render.
  const onKeyDown = (event) => {
    const last = TABS.length - 1
    const i = TABS.findIndex((t) => t.id === active)
    let next = null

    if (event.key === 'ArrowRight') next = i === last ? 0 : i + 1
    else if (event.key === 'ArrowLeft') next = i === 0 ? last : i - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    else return

    event.preventDefault()
    setActive(TABS[next].id)
    tabRefs.current[next]?.focus()
  }

  const shown = forTab(active)

  return (
    <div className="work">
      <div className="work-tabs" role="tablist" aria-label="Project categories" onKeyDown={onKeyDown}>
        {TABS.map((tab, i) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`work-tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls="work-panel"
            tabIndex={active === tab.id ? 0 : -1}
            ref={(el) => (tabRefs.current[i] = el)}
            className="work-tab"
            onClick={() => setActive(tab.id)}
          >
            {/* The selected tab is already solid ink, so it gets no scrawl:
                there is nothing left for the pen to fill. Same reason the
                nav's last item, the contact pill, goes without one. */}
            {active !== tab.id && (
              <svg
                className="work-scrawl"
                viewBox={SCRAWL_VIEWBOX}
                preserveAspectRatio="none"
                aria-hidden="true"
                focusable="false"
              >
                <path d={SCRAWL_PATH} pathLength="100" />
              </svg>
            )}
            <span className="work-tab__label">{tab.label}</span>
          </button>
        ))}
      </div>

      <ul className="work-list" id="work-panel" role="tabpanel" aria-labelledby={`work-tab-${active}`}>
        {shown.map((project) => (
          <li key={project.slug}>
            <Card project={project} />
          </li>
        ))}
      </ul>
    </div>
  )
}
