import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { content } from '../content'
import manifest from '../scatterManifest.json'

// THE SCATTER
// ---------------------------------------------------------------------------
// Fourteen objects loose on a white field, after aryabhushan.com. No shelf,
// no room, no figure, no scenery, and nothing moves. See DESIGN.md §12.
//
// Positions are the object's CENTRE as a percentage of the viewport, and the
// drawn size is in pixels. That split is deliberate: the field stretches with
// the window, the objects do not. Sizing them as a percentage too made them
// enormous on a wide monitor.
//
// Geometry comes from src/scatterManifest.json, which tools/room/scatter.cjs
// writes. Never edit one without the other.
//
// BASE_URL and not a bare path: the site has lived under /designportfolio/ and
// could again. See DESIGN.md §7.2.
const asset = (file) => `${import.meta.env.BASE_URL}scatter/${file}`

const { objects, name: NAME } = manifest

export default function Scatter() {
  const [hot, setHot] = useState(null)
  const navigate = useNavigate()

  const bind = (n) => ({
    onMouseEnter: () => setHot(n),
    onMouseLeave: () => setHot(null),
    onFocus: () => setHot(n),
    onBlur: () => setHot(null),
  })

  return (
    <div className={`scatter${hot ? ' is-hot' : ''}`}>
      {/* The name block is a slot in the scatter, not a header. It blurs with
          everything else when an object is lit, exactly as the reference does:
          nothing on the page stays sharp except the thing you are pointing at. */}
      <div
        className="scatter__name"
        style={{ left: `${NAME.x}%`, top: `${NAME.y}%`, width: `${NAME.w}%` }}
      >
        <h1 className="scatter__name-title">{content.field.name}</h1>
        <p className="scatter__name-bio">{content.field.bio}</p>
      </div>

      {objects.map((o) => (
        <button
          key={o.name}
          type="button"
          className={`scatter__item${hot === o.name ? ' is-lit' : ''}`}
          style={{
            left: `${o.cx}%`,
            top: `${o.cy}%`,
            // The percentages place the object's centre, so half its own size
            // comes back off. Doing it here rather than with a translate keeps
            // the transform free for the hover lift.
            marginLeft: `${-o.w / 2}px`,
            marginTop: `${-o.h / 2}px`,
            width: `${o.w}px`,
            height: `${o.h}px`,
          }}
          onClick={() => navigate(o.href)}
          {...bind(o.name)}
        >
          <span className="scatter__badge" aria-hidden="true">{o.n}</span>
          <img src={asset(o.file)} alt="" draggable="false" />
          <span className="scatter__caption" aria-hidden="true">
            <span className="scatter__caption-title">{o.title}</span>
            <span className="scatter__caption-blurb">{o.blurb}</span>
          </span>
          <span className="u-visually-hidden">{o.title}</span>
        </button>
      ))}
    </div>
  )
}
