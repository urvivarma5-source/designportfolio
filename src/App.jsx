import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Banner from './components/Banner'
import CursorFollower from './components/CursorFollower'
import Home from './pages/Home'
// The lab routes are a workbench, not part of the site, and between them
// they pull in three.js, every parked direction and all their sprites. Load
// them only when one is actually opened, or the landing page pays for all of
// it: statically imported, they put three into the main chunk and took it
// from 552kB to 1.58MB.
const Lab = lazy(() => import('./pages/Lab'))
import About from './pages/About'
import Stub from './pages/Stub'
import Project from './pages/Project'

// Scroll to the hash target on navigation, otherwise to the top.
function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <CursorFollower />
      <Banner />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route
            path="/photography"
            element={<Stub title="Photography" note="Film work, coming soon." />}
          />
          <Route
            path="/contact"
            element={<Stub title="Get in touch" note="Contact details, coming soon." />}
          />
          {/* The landing-page directions, side by side. Not linked from
              anywhere; see src/pages/Lab.jsx. These must stay above the
              catch-all or Project swallows them. */}
          {/* each wrapped so the lazy chunk has a boundary to suspend on */}
          <Route path="/lab/scatter" element={<Suspense fallback={null}><Lab view="scatter" /></Suspense>} />
          <Route path="/lab/shelf" element={<Suspense fallback={null}><Lab view="shelf" /></Suspense>} />
          <Route path="/lab/room" element={<Suspense fallback={null}><Lab view="room" /></Suspense>} />
          <Route path="/lab/objects" element={<Suspense fallback={null}><Lab view="objects" /></Suspense>} />
          <Route path="/lab/field" element={<Suspense fallback={null}><Lab view="field" /></Suspense>} />
          <Route path="/lab/clay" element={<Suspense fallback={null}><Lab view="clay" /></Suspense>} />
          <Route path="/work/:slug" element={<Project />} />
          <Route path="*" element={<Project />} />
        </Routes>
      </main>
    </>
  )
}
