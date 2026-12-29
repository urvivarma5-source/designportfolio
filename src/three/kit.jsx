import { useMemo } from 'react'
import * as THREE from 'three'

// THE 3D KIT
// ---------------------------------------------------------------------------
// Shared palette, materials, geometry helpers and the lighting rig for the
// object set in src/three/objects.jsx. See DESIGN.md §12.13.
//
// Every object is modelled in code. Nothing is loaded from a file, so there is
// no asset licence to clear and no model to go missing, and the same
// render-and-look loop that got the pixel objects good works here: change a
// number, screenshot /lab/objects, look.

// --- palette ---------------------------------------------------------------
// The mid-steps of the Apollo 46 ramps the pixel set used. Only the mid-steps:
// in pixel art the ramp IS the shading, and here the light does that job, so
// feeding it a pre-shaded dark would double up and go muddy.
export const C = {
  ink: '#202e37',
  slate: '#394a50',
  steel: '#577277',
  grey: '#819796',
  silver: '#a8b5b2',
  pale: '#c7cfcc',
  off: '#ebede9',

  red: '#a53030',
  coral: '#cf573c',
  rust: '#884b2b',

  amber: '#be772b',
  gold: '#de9e41',
  straw: '#e8c170',

  oak: '#7a4841',
  tan: '#ad7757',
  sand: '#c09473',
  wheat: '#d7b594',
  cream: '#e7d5b3',

  moss: '#468232',
  green: '#75a743',
  lime: '#a8ca58',

  navy: '#253a5e',
  denim: '#3c5e8b',
  blue: '#4f8fba',
  sky: '#73bed3',

  plum: '#7a367b',
  orchid: '#a23e8c',
  pink: '#c65197',
}

// --- material presets ------------------------------------------------------
// Four of them, and no more. A set reads as a set because the surfaces repeat:
// fourteen objects with fourteen bespoke materials look like fourteen objects
// from fourteen different places.
export const M = {
  // soft moulded plastic. The default for anything made this century.
  plastic: (color, o = {}) => ({ color, roughness: 0.42, metalness: 0.0, ...o }),
  // painted or enamelled metal: tighter highlight, still not a mirror.
  enamel: (color, o = {}) => ({ color, roughness: 0.26, metalness: 0.08, ...o }),
  // brass, steel, aluminium.
  metal: (color, o = {}) => ({ color, roughness: 0.3, metalness: 0.92, ...o }),
  // paper, card, cloth, matte board. No highlight at all.
  matte: (color, o = {}) => ({ color, roughness: 0.92, metalness: 0.0, ...o }),
  // glass. Thin, so it is not worth a transmission material's cost.
  glass: (color = '#dfeaf0', o = {}) => ({
    color, roughness: 0.08, metalness: 0.0,
    transparent: true, opacity: 0.34, ...o,
  }),
}

// --- geometry helpers ------------------------------------------------------

// A lathe turned from a 2D profile given as [radius, height] pairs. The
// profile is resampled with a Catmull-Rom curve first, so a handful of
// authored points gives a smooth silhouette instead of a faceted one.
export function Lathe({ profile, segments = 48, smooth = 7, ...props }) {
  const geometry = useMemo(() => {
    const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y))
    const curve = new THREE.SplineCurve(pts)
    const fine = curve.getPoints(Math.max(pts.length, pts.length * smooth))
    return new THREE.LatheGeometry(fine, segments)
  }, [profile, segments, smooth])
  return <mesh geometry={geometry} {...props} />
}

// A flat shape pushed back into depth with a rounded edge. This is what keeps
// the set from looking like cardboard: a real object has no zero-radius edge,
// and the highlight that runs along a bevel is most of what says "solid".
export function Slab({ shape, depth = 0.1, bevel = 0.012, curve = 3, ...props }) {
  const geometry = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: depth - bevel * 2,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: curve,
      curveSegments: 24,
    })
    g.translate(0, 0, -(depth - bevel * 2) / 2)
    g.computeVertexNormals()
    return g
  }, [shape, depth, bevel, curve])
  return <mesh geometry={geometry} {...props} />
}

// A rounded rectangle as a THREE.Shape, for Slab to extrude.
export function roundedRect(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

// A tube swept along a Catmull-Rom spline through the given points. Spectacle
// arms, handles, cord.
export function Tube({ points, radius = 0.02, segments = 48, radial = 10, ...props }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, segments, radius, radial, false)
  }, [points, radius, segments, radial])
  return <mesh geometry={geometry} {...props} />
}

// --- the lighting rig ------------------------------------------------------
// One rig for every object, which is half of why the set reads as a set.
// Lights only, no image-based environment.
//
// drei's <Environment> was here first and it did make the smooth solids look
// better. It was also the only reason the landing page's chunk carried drei
// at all: dropping it took that chunk from 257kB gzipped to 236kB, measured.
// Not the saving hoped for, since three itself is most of the weight, but
// what shipped is matte voxels with almost no specular for an environment to
// show, so 21kB bought nothing visible and a whole dependency went with it.
//
// Five lights rather than three. The two extra are doing the job the
// environment used to: a cool bounce from below so the underside of a
// voxel column never goes flat black, and a back rim so a dark object still
// has an edge against a white page.
export function Rig() {
  return (
    <>
      <hemisphereLight args={['#ffffff', '#c3d0e0', 0.62]} />
      {/* key, upper left and well forward */}
      <directionalLight position={[-3.2, 4.4, 5]} intensity={1.45} color="#fff6ea" />
      {/* fill, lower right, cool and weak */}
      <directionalLight position={[4.5, -1.4, 3.4]} intensity={0.5} color="#cfe0f0" />
      {/* bounce, straight up from below */}
      <directionalLight position={[0, -5, 1.5]} intensity={0.28} color="#e8eef6" />
      {/* rim, from behind, so a dark silhouette separates from white */}
      <directionalLight position={[0.6, 1.6, -4.5]} intensity={0.75} color="#ffffff" />
      {/* a touch straight down the lens, to keep the front faces readable */}
      <directionalLight position={[0, 0.4, 6]} intensity={0.34} color="#ffffff" />
    </>
  )
}
