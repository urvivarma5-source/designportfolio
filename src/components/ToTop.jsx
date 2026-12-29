import { useEffect, useState } from 'react'
import Mark from './Mark'

// THE CASE STUDY'S OWN SYMBOL, AS THE WAY BACK UP. Urvi asked for it on
// 2026-12-29: "in each case study, add its corresponding symbol, small
// floating right bottom as a scroll to top button, with the same hover
// effect". See DESIGN.md §13.13.
//
// It is the same `Mark` the landing grid and the work cards draw, so the
// three places a symbol appears are one component and cannot drift. The
// hover is the site's single mark hover, `color: var(--m-hot)`, reached by
// the `.totop--<tint>` class rather than re-stated here.
//
// IT SAYS WHAT IT DOES. Urvi, 2026-12-29: "this should say go to top in text
// below". A mark on its own is a rebus: the reader has to work out that this
// particular dot pattern means the top of the page, and the symbol is the
// project's, so it does not even hint at scrolling.
//
// WHY IT WAITS FOR A SCROLL. Drawn from the top it would sit over the hero,
// which is the one screen that already carries the project's artwork, and
// offer to scroll to where the reader already is. It fades in after most of
// a viewport, which is also the point at which "back to top" starts to mean
// something.
//
// Native smooth scrolling honours prefers-reduced-motion on its own in every
// engine this site supports, so there is no media query here.
export default function ToTop({ mark }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!mark) return null

  return (
    <button
      type="button"
      className={`totop totop--${mark.tint}${shown ? ' is-shown' : ''}`}
      // Hidden from the keyboard and from assistive tech until it is drawn,
      // so tabbing from the top of a case study does not land on a control
      // nobody can see.
      tabIndex={shown ? 0 : -1}
      aria-hidden={shown ? undefined : true}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <Mark sym={mark.sym} className="totop__mark" />
      {/* The visible words ARE the accessible name, which is why there is no
          aria-label here any more. An aria-label would have overridden this
          text for a screen reader, leaving someone using voice control
          saying "back to top" at a control labelled "go to top". */}
      <span className="totop__label">Go to top</span>
    </button>
  )
}
