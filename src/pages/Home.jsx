import { content } from '../content'
import Nav from '../components/Nav'
import Marks from '../components/Marks'
import Section from '../components/Section'
import WorkGrid from '../components/WorkGrid'

// The landing page is the nav, the symbol grid and the work, and nothing else.
// About, Photography and Contact used to be placeholder sections in this
// scroll; they are their own routes now. See DESIGN.md §7.1.
//
// Hero is no longer on this page. It carried the sparkle particle name, and
// the marks block already ends in the name set large, so the two put Urvi's
// name on the landing page twice at display size. Hero.jsx is untouched and
// still builds; DESIGN.md §13.8 lists what came off the page with it.
//
// The landing directions tried before the marks (a pixel living room, a
// scrolling bench of objects, a scatter, a 3D object field) were parked on
// /lab routes for a while and deleted on 2026-12-29. DESIGN.md §12 keeps what
// each one taught; the code is in git history.
export default function Home() {
  return (
    <>
      {/* .landing is one viewport minus the banner, and it is the first of
          the two scroll-snap points; #work is the other. The magnet is CSS,
          not script: see the .landing block in global.css. */}
      <div className="landing">
        <Nav inset spread />
        <Marks />
      </div>
      <Section id="work" title={content.workTitle}>
        <WorkGrid />
      </Section>
    </>
  )
}
