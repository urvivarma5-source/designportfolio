import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Nav from '../components/Nav'
import ToTop from '../components/ToTop'
import { markFor } from '../components/Mark'
import { getCaseStudy } from '../caseStudies'
import { resolveProject } from '../projects'

// Projects with a case study in src/caseStudies render it; the rest still show
// a title only, until their content exists.
//
// A PROJECT CAN HAVE PARTS. Guide is one project whose work ran twice, before
// and after the product pivoted, and Urvi asked for it as one card with two
// tabs inside rather than two cards (2026-12-29). `parts` in projects.js is
// what declares that; see the note there. Everything below is the only place
// that reads it.
export default function Project() {
  const { slug } = useParams()
  const { project, part } = resolveProject(slug)
  const parts = project?.parts

  // Which tab is open. Seeded from the URL, so /work/<part slug> opens on
  // that part and a link into Part 2 still lands on Part 2, and re-seeded
  // when the slug changes, because react-router keeps this component mounted
  // across a navigation between two slugs on the same route.
  const [open, setOpen] = useState(part?.slug)
  useEffect(() => setOpen(part?.slug), [part?.slug])

  const shown = parts ? (parts.find((x) => x.slug === open) ?? parts[0]) : null
  const CaseStudy = getCaseStudy(shown ? shown.slug : slug)

  // The project's slug, not the part's: Guide's two parts share one mark,
  // and `markFor` would reach it through its `-<number>` fallback anyway,
  // but asking for the project is the honest question.
  const mark = markFor(project?.slug ?? slug)

  return (
    <>
      <Nav inset spread />
      <article className="project">
        <Link className="project__back" to="/#work">
          &larr; Work
        </Link>

        {/* A REAL TABLIST, not a row of links. Switching parts is not a
            navigation: both parts are one project, the page does not scroll
            back to the top, and the browser's Back button should return to
            the work grid rather than walk the tabs. Arrow keys move between
            them, which is what the role promises. */}
        {parts && (
          <div className="ptabs" role="tablist" aria-label={project.title}>
            {parts.map((p) => (
              <button
                key={p.slug}
                type="button"
                role="tab"
                id={`ptab-${p.slug}`}
                className="ptabs__tab"
                aria-selected={p.slug === shown.slug}
                aria-controls="ptabs-panel"
                tabIndex={p.slug === shown.slug ? 0 : -1}
                onClick={() => setOpen(p.slug)}
                onKeyDown={(e) => {
                  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
                  if (!d) return
                  e.preventDefault()
                  const i = parts.findIndex((x) => x.slug === shown.slug)
                  const next = parts[(i + d + parts.length) % parts.length]
                  setOpen(next.slug)
                  document.getElementById(`ptab-${next.slug}`)?.focus()
                }}
              >
                <span className="ptabs__label">{p.label}</span>
                <span className="ptabs__sub">{p.title}</span>
              </button>
            ))}
          </div>
        )}

        {CaseStudy ? (
          <div
            id={parts ? 'ptabs-panel' : undefined}
            role={parts ? 'tabpanel' : undefined}
            aria-labelledby={parts ? `ptab-${shown.slug}` : undefined}
            tabIndex={parts ? -1 : undefined}
          >
            {/* Keyed, so switching parts remounts the case study instead of
                reconciling one into the other. The two pages have different
                section counts and their own scroll-linked art; reusing the
                tree between them leaves the second showing the first's
                measurements. */}
            <CaseStudy key={shown ? shown.slug : slug} mark={mark} />
          </div>
        ) : (
          <>
            <h1 className="project__title">{project ? project.title : 'Not found'}</h1>
            {!project && (
              <p className="project__note">No project matches &ldquo;{slug}&rdquo;.</p>
            )}
          </>
        )}
      </article>
      {/* Only on a page that has a case study to scroll. A stub is one
          screen, so the button would be offering to go nowhere. */}
      {CaseStudy && <ToTop mark={mark} />}
    </>
  )
}
