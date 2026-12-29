import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import manifest from '../shelfManifest.json'

// THE SHELF STRIP
// ---------------------------------------------------------------------------
// One long bench you scroll sideways. The art is a transparent plate with the
// bench and its shadows on it; everything else is an overlay positioned as a
// percentage of that plate, so the whole thing scales with its height and
// nothing drifts.
//
// Geometry comes from src/shelfManifest.json, which tools/room/strip.cjs
// writes. Never edit one without the other. See DESIGN.md §12.
//
// BASE_URL and not a bare path: the site has lived under /designportfolio/ and
// could again. See DESIGN.md §7.2.
const asset = (file) => `${import.meta.env.BASE_URL}shelf/${file}`

const { width: W, height: H, objects, props, ambient, figure, puppy } = manifest

const pct = (value, total) => `${(value / total) * 100}%`
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

// Where an item sits on the plate. One place, so a change cannot drift.
const place = (o) => ({
  left: pct(o.x, W), top: pct(o.y, H),
  width: pct(o.w, W), height: pct(o.h, H),
  zIndex: o.z,
})

// Steps a sprite strip at a fixed interval. Returns the frame index.
function useFrames(count, ms, playing, start = 0) {
  const [i, setI] = useState(start % Math.max(1, count))
  useEffect(() => {
    if (!playing || count < 2) return undefined
    const id = setInterval(() => setI((n) => (n + 1) % count), ms)
    return () => clearInterval(id)
  }, [count, ms, playing])
  return playing ? i : start % Math.max(1, count)
}

// True when the viewer has asked for less movement. Everything ambient stops.
function useStillness() {
  const [still, setStill] = useState(false)
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)')
    setStill(q.matches)
    const on = () => setStill(q.matches)
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])
  return still
}

// One frame of a strip. No transition on background-position, or the frames
// smear into each other instead of cutting.
const frameStyle = (src, frames, frame) => ({
  backgroundImage: `url(${src})`,
  backgroundSize: `${frames * 100}% 100%`,
  backgroundPosition: `${(frame / (frames - 1)) * 100}% 0`,
})

// The plant, the mug and the pendant. Each on its own period and its own
// starting frame: two props on the same loop at the same speed move in
// lockstep, which looks mechanical.
function Ambient({ item, still }) {
  const frame = useFrames(item.frames, item.ms, !still, item.start || 0)
  return (
    <div className="shelf__item shelf__item--idle" style={place(item)} aria-hidden="true">
      <span className="shelf__sprite" style={frameStyle(asset(item.sheet), item.frames, frame)} />
    </div>
  )
}

// The puppy walks the length of the bench, stops to wag, turns, and goes back.
//
// His position advances on the same tick as his walk frame, not on every
// animation frame: a pixel sprite should move in whole pixels rather than
// slide through fractions of one, and it keeps this to about eleven updates a
// second instead of sixty.
function Puppy({ p, still }) {
  const [s, setS] = useState({ x: p.from, dir: 1, mode: 'walk', f: 0, wait: 0 })

  useEffect(() => {
    if (still) return undefined
    const id = setTimeout(() => {
      setS((c) => {
        if (c.mode === 'stand') {
          const wait = c.wait - 1
          if (wait <= 0) return { ...c, mode: 'walk', dir: -c.dir, f: 0, wait: 0 }
          return { ...c, f: (c.f + 1) % p.standFrames, wait }
        }
        const step = Math.max(1, Math.round((p.pxPerSec * p.walkMs) / 1000))
        const nx = c.x + c.dir * step
        const hitEnd = c.dir > 0 ? nx >= p.to : nx <= p.from
        if (hitEnd) {
          return { x: c.dir > 0 ? p.to : p.from, dir: c.dir, mode: 'stand', f: 0,
                   wait: Math.max(1, Math.round(p.pauseMs / p.standMs)) }
        }
        return { ...c, x: nx, f: (c.f + 1) % p.frames }
      })
    }, s.mode === 'walk' ? p.walkMs : p.standMs)
    return () => clearTimeout(id)
  }, [s, p, still])

  const walking = s.mode === 'walk'
  const frames = walking ? p.frames : p.standFrames
  return (
    <div
      className="shelf__item shelf__item--idle"
      style={{
        ...place({ ...p, x: s.x }),
        // he is only drawn facing right; going back is the same sprite flipped
        transform: s.dir < 0 ? 'scaleX(-1)' : 'none',
      }}
      aria-hidden="true"
    >
      <span
        className="shelf__sprite"
        style={frameStyle(asset(walking ? p.sheet : p.stand), frames, s.f)}
      />
    </div>
  )
}

// How long each frame of the wave holds. 70ms is about 14fps, which is where
// hand-drawn pixel animation usually sits; faster reads as jitter.
const FRAME_MS = 70

// Past this much pointer travel a press is a pan, not a click on an object.
const DRAG_SLOP = 6

export default function Shelf() {
  const [hot, setHot] = useState(null)
  const [frame, setFrame] = useState(0)
  const [atEnd, setAtEnd] = useState({ left: true, right: false })
  const navigate = useNavigate()
  const waving = hot === 'figure'
  const still = useStillness()
  const scroller = useRef(null)
  const drag = useRef(null)
  const panned = useRef(false)

  // Frame 0 is the idle pose. 1..raise lift the arm, and everything after
  // that is the wave, looping. Letting go runs the raise backwards rather
  // than cutting, so the arm comes down instead of vanishing.
  useEffect(() => {
    if (still) {
      setFrame(waving ? figure.raise : 0)
      return undefined
    }
    if (!waving && frame === 0) return undefined
    const id = setTimeout(() => {
      setFrame((f) => {
        if (!waving) return f > figure.raise ? figure.raise : f - 1
        return f < figure.frames - 1 ? f + 1 : figure.raise + 1
      })
    }, FRAME_MS)
    return () => clearTimeout(id)
  }, [waving, frame, still])

  // Which edges are exhausted, so the fades can say which way there is more.
  const measure = useCallback(() => {
    const el = scroller.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setAtEnd({ left: el.scrollLeft <= 2, right: el.scrollLeft >= max - 2 })
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  // Click and drag to pan. Most desktop mice have no horizontal wheel, so
  // without this the only ways across are shift-wheel and the keyboard.
  const onPointerDown = (e) => {
    if (e.button !== 0) return
    const el = scroller.current
    drag.current = { x: e.clientX, left: el.scrollLeft }
    panned.current = false
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > DRAG_SLOP) panned.current = true
    scroller.current.scrollLeft = d.left - dx
  }
  const endDrag = () => { drag.current = null }

  // The label follows whatever is lit. The figure is a target like any object.
  const lit = hot === 'figure' ? figure : objects.find((o, i) => `${o.name}-${i}` === hot) || null

  const bind = (name) => ({
    onMouseEnter: () => setHot(name),
    onMouseLeave: () => setHot(null),
    onFocus: () => setHot(name),
    onBlur: () => setHot(null),
  })

  // A pan that ends over an object must not open it.
  const go = (href) => () => { if (!panned.current && href) navigate(href) }

  return (
    <section
      className={`shelf${hot ? ' is-hot' : ''}`}
      aria-label="Urvi Varma's work, on a shelf"
    >
      <div
        className={`shelf__scroller${atEnd.left ? ' is-at-start' : ''}${atEnd.right ? ' is-at-end' : ''}`}
        ref={scroller}
        onScroll={measure}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
      >
        <div className="shelf__stage" style={{ '--shelf-ratio': W / H }}>
          <div className="shelf__plate">
            {/* The bench and its shadows. Transparent everywhere else, so the
                page's own ground is the ground. */}
            <img className="shelf__bench" src={asset(manifest.bench)} alt="" draggable="false" />

            {/* Warm veil, clear at the object you are looking at. It replaces
                fading the scene toward the page white, which read cold. */}
            <div
              className="shelf__scrim"
              style={{
                '--lit-x': lit ? pct(lit.x + lit.w / 2, W) : '50%',
                '--lit-y': lit ? pct(lit.y + lit.h / 2, H) : '50%',
              }}
            />

            {props.map((o) => (
              <div key={o.name} className="shelf__item shelf__item--idle" style={place(o)} aria-hidden="true">
                <img src={asset(o.file)} alt="" draggable="false" />
              </div>
            ))}

            {ambient.map((a) => <Ambient key={a.name} item={a} still={still} />)}
            <Puppy p={puppy} still={still} />

            {objects.map((o, i) => {
              const id = `${o.name}-${i}`
              return (
                <button
                  key={id}
                  type="button"
                  className={`shelf__item shelf__item--link${hot === id ? ' is-lit' : ''}`}
                  style={place(o)}
                  onClick={go(o.href)}
                  {...bind(id)}
                >
                  <img src={asset(o.file)} alt="" draggable="false" />
                  <span className="u-visually-hidden">{o.title}</span>
                </button>
              )
            })}

            <button
              type="button"
              className={`shelf__item shelf__item--link${hot === 'figure' ? ' is-lit' : ''}`}
              style={place(figure)}
              onClick={go('/about')}
              {...bind('figure')}
            >
              {/* One strip of every pose, shifted along x a frame at a time. */}
              <span
                className="shelf__sprite"
                style={frameStyle(asset(figure.sheet), figure.frames, frame)}
              />
              <span className="u-visually-hidden">{figure.title}</span>
            </button>
          </div>

          {/* The caption lives under the plate, never over the art. The band
              above the bench is only as tall as the plant, so there is no room
              up there and a label that overlapped the objects was the first
              thing to read as broken. */}
          <div className="shelf__gutter">
            {lit && (
              <div
                className="shelf__label"
                style={{ left: `${clamp(((lit.x + lit.w / 2) / W) * 100, 6, 94)}%` }}
              >
                <p className="shelf__label-title">{lit.title}</p>
                <p className="shelf__label-blurb">{lit.blurb}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
