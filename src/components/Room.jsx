import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import manifest from '../roomManifest.json'

// The pixel room. One background plate, then every object positioned over it
// as a percentage of the plate, so the whole scene scales with its container
// and nothing drifts out of place.
//
// The sprites and the manifest are generated, not hand written. The generator
// lives in tools/room; see DESIGN.md §12. Positions in the manifest are
// pixel coordinates inside a 720x440 plate and are turned into percentages
// here, which is why the two must never be edited apart.
//
// BASE_URL and not a bare path: the site has lived under /designportfolio/ and
// could again. See DESIGN.md §7.2.
const asset = (file) => `${import.meta.env.BASE_URL}room/${file}`

const { width: W, height: H, objects, figure, ambient, puppy, window: win } = manifest

const pct = (value, total) => `${(value / total) * 100}%`

// The label is centred on its object. Near either edge that would hang it off
// the plate, so the centre is held back from the sides. A few pixels of drift
// beats a title running off the page on a narrow viewport.
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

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

// One frame of a strip, positioned on the plate.
function Sprite({ src, frames, frame, box, className }) {
  return (
    <div className={className} style={box} aria-hidden="true">
      <span
        className="room__sprite"
        style={{
          backgroundImage: `url(${src})`,
          backgroundSize: `${frames * 100}% 100%`,
          backgroundPosition: `${(frame / (frames - 1)) * 100}% 0`,
        }}
      />
    </div>
  )
}

// The view through the window. The sky is one strip twice the tile period
// wide, slid left by exactly half itself and wrapped, so the clouds drift for
// ever off one image. The glazing bars sit over the top so the clouds pass
// behind them.
function Window({ w, still }) {
  return (
    <div
      className="room__item room__item--idle room__window"
      style={{ left: pct(w.x, W), top: pct(w.y, H), width: pct(w.w, W), height: pct(w.h, H) }}
      aria-hidden="true"
    >
      <img
        className="room__sky"
        src={asset(w.sky)}
        alt=""
        style={{
          width: `${((w.period * 2) / w.w) * 100}%`,
          animationDuration: `${w.driftMs}ms`,
          animationPlayState: still ? 'paused' : 'running',
        }}
      />
      <img className="room__mullions" src={asset(w.mullions)} alt="" />
    </div>
  )
}

// A plant, swaying on its own loop.
function Ambient({ item, still }) {
  const frame = useFrames(item.frames, item.ms, !still, item.start || 0)
  return (
    <Sprite
      className="room__item room__item--idle"
      src={asset(item.sheet)}
      frames={item.frames}
      frame={frame}
      box={{
        left: pct(item.x, W),
        top: pct(item.y, H),
        width: pct(item.w, W),
        height: pct(item.h, H),
      }}
    />
  )
}

// The puppy crosses the floor, stops to wag, turns, and goes back.
//
// His position advances on the same tick as his walk frame, not on every
// animation frame. Two reasons: a pixel sprite should move in whole pixels
// rather than slide through fractions of one, and it keeps this to about
// eleven updates a second instead of sixty.
function Puppy({ p, still }) {
  const [s, setS] = useState({ x: p.from, dir: 1, mode: 'walk', f: 0, wait: 0 })

  useEffect(() => {
    if (still) return undefined
    const id = setTimeout(
      () => {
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
            return {
              x: c.dir > 0 ? p.to : p.from,
              dir: c.dir,
              mode: 'stand',
              f: 0,
              wait: Math.max(1, Math.round(p.pauseMs / p.standMs)),
            }
          }
          return { ...c, x: nx, f: (c.f + 1) % p.frames }
        })
      },
      s.mode === 'walk' ? p.walkMs : p.standMs
    )
    return () => clearTimeout(id)
  }, [s, p, still])

  const walking = s.mode === 'walk'
  const frames = walking ? p.frames : p.standFrames
  return (
    <div
      className="room__item room__item--idle room__puppy"
      style={{
        left: pct(s.x, W),
        top: pct(p.y, H),
        width: pct(p.w, W),
        height: pct(p.h, H),
        // he is only drawn facing right; going back is the same sprite flipped
        transform: s.dir < 0 ? 'scaleX(-1)' : 'none',
      }}
      aria-hidden="true"
    >
      <span
        className="room__sprite"
        style={{
          backgroundImage: `url(${asset(walking ? p.sheet : p.stand)})`,
          backgroundSize: `${frames * 100}% 100%`,
          backgroundPosition: `${(s.f / (frames - 1)) * 100}% 0`,
        }}
      />
    </div>
  )
}

// How long each frame of the wave holds. 70ms is about 14fps, which is the
// range hand-drawn pixel animation usually sits in; faster reads as jitter.
const FRAME_MS = 70

export default function Room() {
  const [hot, setHot] = useState(null)
  const [frame, setFrame] = useState(0)
  const navigate = useNavigate()
  const waving = hot === 'figure'
  const still = useStillness()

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

  // The label follows whatever is lit. The figure is a target like any object.
  const lit =
    hot === 'figure'
      ? figure
      : objects.find((o, i) => `${o.name}-${i}` === hot) || null

  const go = (href) => {
    if (href) navigate(href)
  }

  // Enter and Space already fire click on a button, so only the pointer and
  // focus handlers need wiring.
  const bind = (name) => ({
    onMouseEnter: () => setHot(name),
    onMouseLeave: () => setHot(null),
    onFocus: () => setHot(name),
    onBlur: () => setHot(null),
  })

  return (
    <div className={`room${hot ? ' is-hot' : ''}`}>
      <img className="room__bg" src={asset('room-bg.png')} alt="" />

      {/* A warm veil: clear where you are looking, amber toward the edges. It
          replaces fading the scene out toward the page white, which read cold.
          Centred on the lit object, so it works as a spotlight. */}
      <div
        className="room__scrim"
        style={{
          '--lit-x': lit ? pct(lit.x + lit.w / 2, W) : '50%',
          '--lit-y': lit ? pct(lit.y + lit.h / 2, H) : '50%',
        }}
      />

      {/* Scenery that moves on its own. Behind the objects, in front of the
          plate, and dimmed by the scrim along with everything else. */}
      <Window w={win} still={still} />
      {ambient.map((a) => (
        <Ambient key={a.name} item={a} still={still} />
      ))}
      <Puppy p={puppy} still={still} />

      {objects.map((o, i) => {
        // book-stack repeats across shelves, so the key is name plus position.
        const id = `${o.name}-${i}`
        const box = {
          left: pct(o.x, W),
          top: pct(o.y, H),
          width: pct(o.w, W),
          height: pct(o.h, H),
        }
        const classes = `room__item${o.href ? ' room__item--link' : ''}${
          hot === id ? ' is-lit' : ''
        }`

        // Objects without a project are scenery: they dim with everything else
        // but they are not targets, so they stay out of the tab order.
        if (!o.href) {
          return (
            <div key={id} className={classes} style={box} aria-hidden="true">
              <img src={asset(o.file)} alt="" />
            </div>
          )
        }

        return (
          <button
            key={id}
            type="button"
            className={classes}
            style={box}
            onClick={() => go(o.href)}
            {...bind(id)}
          >
            <img src={asset(o.file)} alt="" />
            <span className="u-visually-hidden">{o.title}</span>
          </button>
        )
      })}

      <button
        type="button"
        className={`room__item room__item--link room__figure${
          hot === 'figure' ? ' is-lit' : ''
        }`}
        style={{
          left: pct(figure.x, W),
          top: pct(figure.y, H),
          width: pct(figure.w, W),
          height: pct(figure.h, H),
        }}
        onClick={() => go('/about')}
        {...bind('figure')}
      >
        {/* One strip of every pose, shifted along x a frame at a time. */}
        <span
          className="room__sprite"
          style={{
            backgroundImage: `url(${asset(figure.sheet)})`,
            backgroundSize: `${figure.frames * 100}% 100%`,
            backgroundPosition: `${(frame / (figure.frames - 1)) * 100}% 0`,
          }}
        />
        <span className="u-visually-hidden">{figure.title}</span>
      </button>

      {lit && (
        // Objects low in the scene would push their label past the floor and
        // onto whatever follows, so those labels sit above the object instead.
        <div
          className={`room__label${
            (lit.y + lit.h) / H > 0.72 ? ' room__label--above' : ''
          }`}
          style={{
            left: `${clamp(((lit.x + lit.w / 2) / W) * 100, 17, 83)}%`,
            top: pct((lit.y + lit.h) / H > 0.72 ? lit.y : lit.y + lit.h, H),
          }}
        >
          <p className="room__label-title">{lit.title}</p>
          <p className="room__label-blurb">{lit.blurb}</p>
        </div>
      )}
    </div>
  )
}
