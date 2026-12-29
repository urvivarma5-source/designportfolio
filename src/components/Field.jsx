import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useNavigate } from 'react-router-dom'
import { Rig } from '../three/kit'
import { Voxel } from '../three/voxel'
import { FIELD, FIELD_NARROW, LINKS } from '../three/layout'
import { content } from '../content'

// THE FIELD
// ---------------------------------------------------------------------------
// Fourteen 3D objects around a name, on one WebGL canvas. One canvas and not
// fourteen: a browser caps WebGL contexts at about sixteen, and fourteen of
// them would each pay for their own render loop and their own copy of the
// lighting.
//
// Hover does three things at once, and they are one idea rather than three
// effects: the object you point at turns, lifts and sharpens, while the rest
// of the field fades back. Blurring the others, as the reference site does,
// is a DOM filter and there is no per-object equivalent inside a single
// canvas, so the others fade instead. The name block is real DOM and does get
// the real blur.
//
// See DESIGN.md §12.13.

const NARROW = 900

// How far in from the frustum edge the outermost object sits, per axis, in
// world units.
//
// Two numbers and not one, because the desktop frustum is far wider than it
// is tall and a margin generous enough sideways leaves a dead band of white
// across the bottom third. Capped as a fraction too, because the phone
// frustum is only about 3.3 units wide and a flat 0.74 either side eats half
// the page: that is what put the name under the compass.
const MARGIN_X = 0.74
const MARGIN_Y = 0.74
const MARGIN_MAX = 0.12

// How far off square an object stands at rest, in radians, before its own
// sway is added. Enough to show the extrusion, not enough to read as skewed.
const REST_YAW = 0.2

function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  )
  useEffect(() => {
    const q = window.matchMedia(query)
    const on = () => setMatches(q.matches)
    on()
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [query])
  return matches
}

function Thing({ def, hot, anyHot, still, onHover, onClick }) {
  const [name, nx, ny, s, seed] = def
  const group = useRef()
  const inner = useRef()
  const spin = useRef(0)
  const fade = useRef(1)
  const lift = useRef(0)
  const mat = useRef(null)
  const [norm, setNorm] = useState(1)
  const { viewport } = useThree()

  const hw = Math.max(viewport.width / 2 - Math.min(MARGIN_X, viewport.width * MARGIN_MAX), 0.6)
  const hh = Math.max(viewport.height / 2 - Math.min(MARGIN_Y, viewport.height * MARGIN_MAX), 0.6)
  const x = nx * hw
  const y = ny * hh

  useLayoutEffect(() => {
    // Measure the object and bring it to the origin at a known size.
    //
    // The sprites are trimmed to their own ink, so they arrive at whatever
    // size and offset they were drawn at: 63x27 for the glasses, 34x53 for
    // the books. Measuring is what makes the `s` column in layout.js mean
    // anything, since without it those two at the same scale are nowhere
    // near the same size on screen.
    const g = inner.current
    if (!g) return
    g.traverse((o) => { if (o.material && !mat.current) mat.current = o.material })
    g.position.set(0, 0, 0)
    g.updateWorldMatrix(true, true)
    const box = new THREE.Box3().setFromObject(g)
    if (box.isEmpty()) return
    const c = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    g.position.set(-c.x, -c.y, -c.z)
    setNorm(1 / Math.max(size.x, size.y, 0.001))
  }, [])

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    const d = Math.min(dt, 0.1)

    // Idle: a slow bob and an even slower sway, each object on its own phase
    // so the field never pulses in time with itself. The sway sits on a
    // standing yaw, different per object, because fourteen extruded sprites
    // all facing exactly front read as fourteen stickers; a few degrees off
    // square is what shows the columns have depth before anyone touches
    // anything.
    const bob = still ? 0 : Math.sin(t * 0.52 + seed) * 0.042
    const rest = REST_YAW * Math.sin(seed * 2.7)
    const sway = rest + (still ? 0 : Math.sin(t * 0.37 + seed * 1.4) * 0.09)

    // Hover: a measured turn that holds, not a turntable.
    //
    // A continuous spin was the first attempt and it is the obvious way to
    // say "this is 3D", but a second in it you are looking at the back of a
    // passport, and the matryoshka has no face. Every one of the fourteen is
    // drawn to read from one angle. So it turns far enough to show that it
    // has sides, then settles and breathes there.
    const turn = hot ? 0.52 + (still ? 0 : Math.sin(t * 0.8 + seed) * 0.13) : 0
    spin.current = THREE.MathUtils.damp(spin.current, turn, 4.5, d)

    fade.current = THREE.MathUtils.damp(fade.current, anyHot && !hot ? 0 : 1, 7, d)
    lift.current = THREE.MathUtils.damp(lift.current, hot ? 1 : 0, 8, d)

    g.position.set(x, y + bob + lift.current * 0.1, lift.current * 0.85)
    g.rotation.y = sway * (1 - lift.current * 0.6) + spin.current
    g.rotation.z = still ? 0 : Math.sin(t * 0.29 + seed * 2.1) * 0.025 * (1 - lift.current)
    const scale = s * norm * (1 + lift.current * 0.1)
    g.scale.setScalar(scale)

    // Push the rest of the field back by washing it toward the page, not by
    // fading it.
    //
    // Opacity was the first attempt and it is wrong for voxels: a half
    // transparent object shows you its own interior faces, so twenty five
    // thousand cubes turn into static. Raising emissive and dropping the
    // colour leaves every object fully opaque and walks it toward white.
    const f = fade.current
    const back = 1 - f
    const m = mat.current
    if (m && Math.abs(m.emissive.r - back * 0.6) > 0.004) {
      m.emissive.setScalar(back * 0.6)
      m.color.setScalar(1 - back * 0.5)
    }
  })

  return (
    <group
      ref={group}
      userData={{ fieldName: name }}
      onPointerMove={(e) => { e.stopPropagation(); onHover(name) }}
      onClick={(e) => { e.stopPropagation(); onClick(name) }}
    >
      <group ref={inner}>
        <Voxel name={name} />
      </group>
    </group>
  )
}

// An invisible plane behind everything, purely so that moving the pointer off
// an object and onto empty space is an event. Without it the last hovered
// object stays lit until the pointer finds another one.
function Backdrop({ onHover }) {
  const { viewport } = useThree()
  return (
    <mesh position={[0, 0, -3]} onPointerMove={() => onHover(null)}>
      <planeGeometry args={[viewport.width * 3, viewport.height * 3]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

// Development only. DESIGN.md §10 is blunt that a screenshot of a live
// canvas is not evidence, and that goes double here: whether an object is
// clipped at the frustum edge is a question about numbers, so this hands the
// scene to the console and tools/three/measure.js answers it.
function DevProbe() {
  const state = useThree()
  useEffect(() => {
    window.__field = state
    window.__THREE = THREE
    return () => { delete window.__field; delete window.__THREE }
  }, [state])
  return null
}

export default function Field() {
  const navigate = useNavigate()
  const [hot, setHot] = useState(null)
  const narrow = useMediaQuery(`(max-width: ${NARROW - 1}px)`)
  const still = useMediaQuery('(prefers-reduced-motion: reduce)')

  const field = narrow ? FIELD_NARROW : FIELD
  const link = hot ? LINKS[hot] : null

  // On a pointer device the caption has already been read by the time
  // anyone clicks, because hovering is what shows it. A touch has no hover,
  // so a tap would navigate off a page the visitor never saw a label on.
  // First tap lights the object and names it, second tap goes.
  const choose = (name) => {
    if (narrow && hot !== name) { setHot(name); return }
    navigate(LINKS[name][0])
  }

  return (
    <section
      className={`field${hot ? ' is-hot' : ''}`}
      onPointerLeave={() => setHot(null)}
    >
      <Canvas
        className="field__canvas"
        dpr={[1, 2]}
        camera={{ position: [0, 0, 12], fov: 30 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Rig />
        {import.meta.env.DEV && <DevProbe />}
        <Backdrop onHover={setHot} />
        {field.map((def) => (
          <Thing
            key={def[0]}
            def={def}
            hot={hot === def[0]}
            anyHot={hot !== null}
            still={still}
            onHover={setHot}
            onClick={choose}
          />
        ))}
      </Canvas>

      <div className="field__name">
        <h1 className="field__title">{content.field.name}</h1>
        <p className="field__bio">{content.field.bio}</p>
      </div>

      <div className="field__caption" aria-hidden="true">
        <span className="field__caption-title">{link ? link[1] : ''}</span>
        <span className="field__caption-blurb">{link ? link[2] : ''}</span>
      </div>

      {/* The canvas is not reachable by keyboard or by a screen reader, so the
          same fourteen destinations exist as real links underneath it. They
          are visually hidden, not display:none, so they still take focus. */}
      <nav className="field__index" aria-label="Projects">
        <ul>
          {field.map(([name]) => (
            <li key={name}>
              <a href={LINKS[name][0]}
                 onClick={(e) => { e.preventDefault(); navigate(LINKS[name][0]) }}>
                {LINKS[name][1]}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  )
}
