import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { C, M, Lathe, Slab, Tube, roundedRect } from './kit'

// THE OBJECT SET, AS SMOOTH SOLIDS  --  PARKED, NOT LIVE
// ---------------------------------------------------------------------------
// This was the first answer to "make the objects 3D": model all fourteen from
// lathes, bevelled slabs and swept tubes. It works and it renders well, but
// it was the wrong answer. Smooth solids do not read as the same family as
// the pixel set; they read as clay, and next to the rest of the site they
// read as somebody else's icons.
//
// What shipped instead extrudes the pixel sprites themselves into voxels:
// src/three/voxel.jsx, built by tools/three/voxelize.cjs. These are kept
// because the modelling is real work and the next idea may want it, and
// because /lab/clay still renders them for comparison. Nothing on the live
// page imports this file.
// ---------------------------------------------------------------------------
// Fourteen objects, one per project, modelled from primitives. Each is built
// to fit roughly a one-unit box centred on the origin and facing +Z, so the
// scatter can place them without knowing anything about their insides.
//
// Conventions that are worth keeping:
//
//  * No zero-radius edges. RoundedBox or Slab's bevel, never a bare box. The
//    highlight that runs along a bevel is most of what reads as solid, and a
//    sharp cube reads as a placeholder however well it is lit.
//  * Four materials only, from kit.jsx. See the note there.
//  * Detail goes where the eye goes. These are seen at about 160 pixels, so a
//    drawer handle earns its geometry and a screw head does not.
//
// See DESIGN.md §12.13.

const dim = (c, k = 0.82) => new THREE.Color(c).multiplyScalar(k).getStyle()

// 1. Two nesting dolls. The sensor station's screens nest the same way: each
//    one opens the next.
export function Matryoshka() {
  const doll = (s, tilt, pos, body, scarf) => (
    <group position={pos} rotation={[0, 0, tilt]} scale={s}>
      {/* the body, turned from a profile: wide hip, narrow shoulder, domed head */}
      <Lathe
        profile={[[0.02, -0.48], [0.2, -0.47], [0.3, -0.34], [0.33, -0.12],
                  [0.3, 0.1], [0.24, 0.24], [0.19, 0.3], [0.2, 0.38],
                  [0.16, 0.46], [0.02, 0.5]]}
      >
        <meshStandardMaterial {...M.enamel(body)} />
      </Lathe>
      {/* The face. The hair goes on first and slightly larger, so the face
          sits inside it: the first version was a bare cream dome on a
          coloured head and read as a blob of paint, not a face. */}
      <mesh position={[0, 0.305, 0.12]} scale={[1.08, 1.22, 0.58]}>
        <sphereGeometry args={[0.145, 24, 20]} />
        <meshStandardMaterial {...M.matte(C.oak)} />
      </mesh>
      <mesh position={[0, 0.295, 0.155]} scale={[1, 1.1, 0.42]}>
        <sphereGeometry args={[0.125, 24, 20]} />
        <meshStandardMaterial {...M.matte('#f0ddc4')} />
      </mesh>
      {[-0.048, 0.048].map((x) => (
        <mesh key={x} position={[x, 0.315, 0.205]}>
          <sphereGeometry args={[0.016, 12, 10]} />
          <meshStandardMaterial {...M.plastic(C.ink)} />
        </mesh>
      ))}
      {[-0.085, 0.085].map((x) => (
        <mesh key={x} position={[x, 0.272, 0.19]} scale={[1, 0.7, 0.3]}>
          <sphereGeometry args={[0.028, 14, 12]} />
          <meshStandardMaterial {...M.matte('#e08f84')} />
        </mesh>
      ))}
      {/* a half torus turned over, so the arc opens upward and reads as a
          smile rather than a frown */}
      <mesh position={[0, 0.262, 0.2]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.025, 0.008, 8, 18, Math.PI]} />
        <meshStandardMaterial {...M.matte('#b4625a')} />
      </mesh>
      {/* the apron, a flattened disc floated just off the belly */}
      <mesh position={[0, -0.12, 0.26]} rotation={[0, 0, 0]} scale={[1, 1.25, 0.25]}>
        <sphereGeometry args={[0.15, 24, 20]} />
        <meshStandardMaterial {...M.matte(C.cream)} />
      </mesh>
      <mesh position={[0, 0.17, 0.12]} rotation={[0.3, 0, 0]}>
        <torusGeometry args={[0.185, 0.028, 10, 28, Math.PI]} />
        <meshStandardMaterial {...M.enamel(scarf)} />
      </mesh>
    </group>
  )
  return (
    <group>
      {doll(1, -0.05, [-0.17, 0, 0], C.coral, C.straw)}
      {doll(0.66, 0.09, [0.26, -0.16, 0.08], C.sky, C.off)}
    </group>
  )
}

// 2. A paint fan opened out. The sensor library is a fan deck: you hold the
//    options side by side and compare them.
export function SwatchFan() {
  const hues = [C.red, C.coral, C.gold, C.lime, C.green, C.sky, C.denim, C.orchid]
  return (
    <group rotation={[0, 0, -0.42]}>
      {hues.map((hue, i) => {
        // every blade pivots about the same rivet at the bottom
        const a = -0.62 + (i / (hues.length - 1)) * 1.24
        return (
          <group key={hue + i} rotation={[0, 0, a]}>
            <RoundedBox args={[0.17, 0.78, 0.016]} radius={0.028} smoothness={4}
                        position={[0, 0.39, i * 0.004]}>
              <meshStandardMaterial {...M.matte(hue)} />
            </RoundedBox>
          </group>
        )
      })}
      {/* the rivet, front and back, so the stack reads as held together */}
      {[0.03, -0.03].map((z) => (
        <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.022, 20]} />
          <meshStandardMaterial {...M.metal(C.silver)} />
        </mesh>
      ))}
    </group>
  )
}

// 3. A ring binder, half open. The process map lived as nine diagrams in a
//    binder before it was a workflow.
export function RingBinder() {
  const cover = (ry, z) => (
    <group rotation={[0, ry, 0]} position={[0, 0, z]}>
      <Slab shape={roundedRect(0.58, 0.82, 0.03)} depth={0.035} bevel={0.01}
            position={[0.29, 0, 0]}>
        <meshStandardMaterial {...M.matte(C.navy)} />
      </Slab>
    </group>
  )
  return (
    <group rotation={[0, 0.5, 0]} position={[-0.1, 0, 0]}>
      {cover(0.26, 0)}
      {cover(-0.26, 0)}
      {/* the paper block, inset so the covers overhang it as real ones do */}
      <group rotation={[0, -0.26, 0]}>
        <RoundedBox args={[0.52, 0.76, 0.1]} radius={0.006} smoothness={2}
                    position={[0.3, 0, 0.06]}>
          <meshStandardMaterial {...M.matte(C.off)} />
        </RoundedBox>
        {/* tabbed dividers standing proud of the page edge */}
        {[[0.22, C.coral], [0.0, C.gold], [-0.22, C.sky]].map(([y, hue]) => (
          <RoundedBox key={y} args={[0.075, 0.16, 0.055]} radius={0.012} smoothness={3}
                      position={[0.58, y, 0.06]}>
            <meshStandardMaterial {...M.matte(hue)} />
          </RoundedBox>
        ))}
      </group>
      {/* the rings: open tori, hinged on the spine */}
      {[0.25, 0, -0.25].map((y) => (
        <mesh key={y} position={[0.02, y, 0.06]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.075, 0.016, 10, 28]} />
          <meshStandardMaterial {...M.metal(C.pale)} />
        </mesh>
      ))}
      <RoundedBox args={[0.055, 0.84, 0.17]} radius={0.022} smoothness={4} position={[0, 0, 0.06]}>
        <meshStandardMaterial {...M.matte(dim(C.navy, 0.8))} />
      </RoundedBox>
    </group>
  )
}

// 4. Two volumes, one leaning. The Guide's search shipped in two parts.
// Turned three-quarters on, so the spine shows. Square on, two books are two
// coloured slabs and nothing says book at all; the spine, the page block and
// the overhang are the whole reading.
export function GuideVolumes() {
  const book = (w, h, d, hue, pos, rot) => (
    <group position={pos} rotation={rot}>
      <Slab shape={roundedRect(w, h, 0.016)} depth={d} bevel={0.012}>
        <meshStandardMaterial {...M.matte(hue)} />
      </Slab>
      {/* the page block, narrower and shorter so the cover overhangs it on
          three sides the way a bound book does */}
      <RoundedBox args={[w - 0.05, h - 0.035, d - 0.03]} radius={0.004} smoothness={2}
                  position={[0.025, 0, 0]}>
        <meshStandardMaterial {...M.matte('#f4efe3')} />
      </RoundedBox>
      {/* the spine: two bands and a panel between them, stood proud */}
      {[[h * 0.3, 0.03], [h * 0.06, 0.145], [-h * 0.3, 0.03]].map(([y, bh]) => (
        <RoundedBox key={y} args={[0.026, bh, d - 0.05]} radius={0.006} smoothness={3}
                    position={[-w / 2 + 0.001, y, 0]}>
          <meshStandardMaterial {...M.metal(C.straw)} roughness={0.45} />
        </RoundedBox>
      ))}
    </group>
  )
  return (
    <group rotation={[0, 0.62, 0]}>
      {book(0.34, 0.92, 0.19, C.denim, [-0.13, 0, 0.0], [0, 0, 0])}
      {book(0.3, 0.84, 0.15, C.moss, [0.16, -0.04, 0.08], [0, -0.1, 0.12])}
    </group>
  )
}

// 5. A mechanical twist timer. The ADHD co-design sessions ran on one.
//
// Built in lathe space, with the dial on +Y, and then the whole group is
// tipped forward so the face meets the camera. Laying the dial out in the
// turned object's own axis is the only way the ticks stay concentric; the
// first version placed them in world space and the timer photographed as a
// red blob with its face pointing at the ceiling.
export function TwistTimer() {
  return (
    <group rotation={[Math.PI / 2 - 0.34, 0, 0]} position={[0, -0.04, 0]}>
      <Lathe
        profile={[[0.02, -0.34], [0.26, -0.35], [0.4, -0.24], [0.45, -0.04], [0.44, 0.1], [0.42, 0.17]]}
      >
        <meshStandardMaterial {...M.enamel(C.red)} />
      </Lathe>
      {/* the knurled rim, a ring of facets rather than a smooth cylinder */}
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.08, 64]} />
        <meshStandardMaterial {...M.metal(C.silver)} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.225, 0]}>
        <cylinderGeometry args={[0.385, 0.385, 0.02, 48]} />
        <meshStandardMaterial {...M.matte(C.cream)} />
      </mesh>
      {/* twelve ticks, the quarters long */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        const long = i % 3 === 0
        return (
          <mesh key={i} position={[Math.sin(a) * 0.31, 0.238, Math.cos(a) * 0.31]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.022, 0.008, long ? 0.095 : 0.05]} />
            <meshStandardMaterial {...M.matte(C.ink)} />
          </mesh>
        )
      })}
      {/* the hand, wound round to about eight minutes */}
      <group rotation={[0, -0.85, 0]}>
        <mesh position={[0, 0.248, 0.1]}>
          <boxGeometry args={[0.026, 0.012, 0.25]} />
          <meshStandardMaterial {...M.enamel(C.ink)} />
        </mesh>
      </group>
      <mesh position={[0, 0.258, 0]}>
        <sphereGeometry args={[0.038, 18, 14]} />
        <meshStandardMaterial {...M.metal(C.grey)} />
      </mesh>
    </group>
  )
}

// 6. A three-drawer filing cabinet, one drawer out. Paper records, before the
//    phone.
export function FilingCabinet() {
  return (
    <group rotation={[0, -0.42, 0]}>
      <RoundedBox args={[0.62, 0.95, 0.5]} radius={0.03} smoothness={4}>
        <meshStandardMaterial {...M.enamel(C.steel)} />
      </RoundedBox>
      {[0.3, 0, -0.3].map((y, i) => {
        const out = i === 1 ? 0.12 : 0       // the middle one is pulled out
        return (
          <group key={y} position={[0, y, 0.25 + out]}>
            <RoundedBox args={[0.58, 0.27, 0.06]} radius={0.016} smoothness={4}>
              <meshStandardMaterial {...M.enamel(C.silver)} />
            </RoundedBox>
            {/* the pull: a bar on two stand-offs, not a decal */}
            <mesh position={[0, -0.03, 0.055]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.018, 0.018, 0.26, 14]} />
              <meshStandardMaterial {...M.metal(C.grey)} />
            </mesh>
            <mesh position={[0, 0.07, 0.04]}>
              <boxGeometry args={[0.2, 0.055, 0.012]} />
              <meshStandardMaterial {...M.matte(C.cream)} />
            </mesh>
          </group>
        )
      })}
      {/* folders standing up out of the open drawer */}
      {[-0.06, 0.0, 0.06].map((o, i) => (
        <RoundedBox key={o} args={[0.4, 0.2, 0.012]} radius={0.008} smoothness={2}
                    position={[o * 1.4, 0.12, 0.3 + i * 0.03]} rotation={[0.12, 0, 0.02 * i]}>
          <meshStandardMaterial {...M.matte(i === 1 ? C.wheat : C.cream)} />
        </RoundedBox>
      ))}
    </group>
  )
}

// 7. A brass pocket compass, lid open. PeacePath was about finding a way
//    through, with the instrument doing part of the thinking.
export function BrassCompass() {
  // Same lesson as the timer: turned in its own axis, then tipped. A compass
  // read flat-on is a brass disc; the whole point is the dial, so it is tipped
  // far enough to show the face and still read as an object with a lid.
  const needle = (len, r, hue) => (
    <mesh position={[0, 0, len / 2 - 0.01]} rotation={[-Math.PI / 2, 0, 0]}>
      <coneGeometry args={[r, len, 4]} />
      <meshStandardMaterial {...M.enamel(hue)} />
    </mesh>
  )
  return (
    <group rotation={[Math.PI / 2 - 0.62, 0, 0.12]} position={[0, -0.06, 0]}>
      <Lathe profile={[[0.02, -0.16], [0.34, -0.17], [0.42, -0.1], [0.44, 0.02], [0.41, 0.08]]}>
        <meshStandardMaterial {...M.metal(C.amber)} />
      </Lathe>
      <mesh position={[0, 0.085, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.02, 48]} />
        <meshStandardMaterial {...M.matte('#f3e9d2')} />
      </mesh>
      {/* eight points, the cardinals long */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.sin(a) * 0.28, 0.097, Math.cos(a) * 0.28]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.018, 0.007, i % 2 ? 0.05 : 0.095]} />
            <meshStandardMaterial {...M.matte(C.ink)} />
          </mesh>
        )
      })}
      {/* the needle: two halves on one pin, red to the north */}
      <group rotation={[0, 0.6, 0]} position={[0, 0.115, 0]}>
        {needle(0.3, 0.035, C.red)}
        <group rotation={[0, Math.PI, 0]}>{needle(0.3, 0.035, C.pale)}</group>
      </group>
      <mesh position={[0, 0.135, 0]}>
        <sphereGeometry args={[0.035, 18, 14]} />
        <meshStandardMaterial {...M.metal(C.gold)} />
      </mesh>
      {/* the lid, hinged at the back edge and swung open past vertical */}
      <group position={[0, 0.02, -0.42]} rotation={[1.9, 0, 0]}>
        <Lathe profile={[[0.02, -0.04], [0.34, -0.04], [0.42, 0.02], [0.44, 0.08], [0.02, 0.09]]}
               position={[0, 0, 0.42]}>
          <meshStandardMaterial {...M.metal(dim(C.amber, 0.88))} />
        </Lathe>
      </group>
    </group>
  )
}

// 8. A rolled campus map. The wayfinding study was a map problem before it
//    was a signage problem.
// The first version swept the sheet as an arc of a radius-1.5 cylinder, which
// put almost all of it outside the frame and left the route hanging in space
// over nothing. A scroll reads from the roll, not the curve: one flat sheet
// standing up, one roll along the bottom.
export function ScrollMap() {
  const block = (x, y, w, h, hue) => (
    <mesh key={`${x},${y}`} position={[x, y, 0.004]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial {...M.matte(hue)} />
    </mesh>
  )
  return (
    <group rotation={[0.04, -0.14, 0.03]}>
      <Slab shape={roundedRect(0.8, 0.8, 0.02)} depth={0.035} bevel={0.008} position={[0, 0.14, 0]}>
        <meshStandardMaterial {...M.matte('#f2e9d2')} />
      </Slab>
      {/* what is printed on it: a few blocks for ground, then the route over
          the top, then two pins. Drawn in that order so the route reads as
          crossing the plan rather than sitting beside it. */}
      <group position={[0, 0.14, 0.019]}>
        {block(-0.2, 0.21, 0.26, 0.17, '#dfe7dc')}
        {block(0.17, 0.26, 0.22, 0.12, '#dfe7dc')}
        {block(0.21, -0.03, 0.2, 0.22, '#e3e9ef')}
        {block(-0.24, -0.15, 0.18, 0.14, '#dfe7dc')}
        {block(0, 0.02, 0.76, 0.045, '#e9e2cd')}
        <Tube radius={0.013}
              points={[[-0.3, -0.26, 0.01], [-0.12, -0.05, 0.015], [0.06, -0.12, 0.015], [0.29, 0.2, 0.01]]}>
          <meshStandardMaterial {...M.matte(C.coral)} />
        </Tube>
        {[[-0.3, -0.26, C.denim], [0.29, 0.2, C.moss]].map(([x, y, hue]) => (
          <group key={x} position={[x, y, 0.03]}>
            <mesh><sphereGeometry args={[0.042, 18, 14]} /><meshStandardMaterial {...M.enamel(hue)} /></mesh>
          </group>
        ))}
      </group>
      {/* the roll the sheet comes off, with the dowel out of each end */}
      <group position={[0, -0.33, 0.01]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.105, 0.105, 0.84, 36]} />
          <meshStandardMaterial {...M.matte('#e8dcbd')} />
        </mesh>
        {[-0.47, 0.47].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.038, 0.038, 0.14, 20]} />
            <meshStandardMaterial {...M.matte(C.tan)} />
          </mesh>
        ))}
        {[-0.54, 0.54].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <sphereGeometry args={[0.062, 18, 14]} />
            <meshStandardMaterial {...M.enamel(C.oak)} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

// 9. A Swiss army knife, three tools out. Mapping what the Intuit staff
//    actually reached for.
export function SwissArmyKnife() {
  const tool = (a, len, w, hue, rough) => (
    <group rotation={[0, 0, a]}>
      <Slab shape={roundedRect(w, len, w * 0.45)} depth={0.022} bevel={0.008}
            position={[0, len / 2 - 0.04, 0]}>
        <meshStandardMaterial {...(rough ? M.matte(hue) : M.metal(hue))} />
      </Slab>
    </group>
  )
  return (
    <group rotation={[0, 0, 0.1]} position={[0, -0.18, 0]}>
      {tool(-0.34, 0.66, 0.08, C.pale)}
      {tool(0.0, 0.72, 0.07, C.silver)}
      {tool(0.33, 0.6, 0.1, C.grey)}
      {/* the handle last, so it sits in front of where the tools fold in */}
      <Slab shape={roundedRect(0.78, 0.26, 0.11)} depth={0.19} bevel={0.028}
            rotation={[0, 0, Math.PI / 2]} position={[0, 0.04, 0]}>
        <meshStandardMaterial {...M.enamel(C.red)} />
      </Slab>
      {/* the cross, raised rather than printed */}
      {[[0.1, 0.036], [0.036, 0.1]].map(([w, h], i) => (
        <RoundedBox key={i} args={[w, h, 0.02]} radius={0.008} smoothness={3} position={[0, 0.04, 0.1]}>
          <meshStandardMaterial {...M.matte(C.off)} />
        </RoundedBox>
      ))}
    </group>
  )
}

// 10. Reading glasses. ElderEase was about what people can actually see.
export function ReadingGlasses() {
  const lens = (x) => (
    <group key={x} position={[x, 0, 0]}>
      <mesh>
        <torusGeometry args={[0.26, 0.028, 14, 44]} />
        <meshStandardMaterial {...M.enamel(C.amber)} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.26, 44]} />
        <meshStandardMaterial {...M.glass()} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
  return (
    <group rotation={[0.3, 0, 0]} position={[0, 0.05, 0]}>
      {[-0.3, 0.3].map(lens)}
      {/* the bridge */}
      <Tube points={[[-0.06, 0.06, 0], [0, 0.11, 0], [0.06, 0.06, 0]]} radius={0.022}>
        <meshStandardMaterial {...M.enamel(C.amber)} />
      </Tube>
      {/* the arms, folding back and down as they do on a face */}
      {[-1, 1].map((s) => (
        <Tube key={s} radius={0.02}
              points={[[s * 0.54, 0.1, 0], [s * 0.62, 0.12, -0.1],
                       [s * 0.6, 0.08, -0.42], [s * 0.56, -0.04, -0.6]]}>
          <meshStandardMaterial {...M.enamel(dim(C.amber, 0.88))} />
        </Tube>
      ))}
    </group>
  )
}

// 11. A framed canvas. The NGMA redesign was a gallery site.
export function FramedCanvas() {
  return (
    <group rotation={[0, -0.26, 0.04]}>
      {/* the frame as a real rebate: an outer slab with the canvas sunk into it */}
      <Slab shape={roundedRect(0.86, 1.0, 0.02)} depth={0.1} bevel={0.016}>
        <meshStandardMaterial {...M.matte(C.tan)} />
      </Slab>
      <Slab shape={roundedRect(0.7, 0.84, 0.01)} depth={0.07} bevel={0.006} position={[0, 0, 0.03]}>
        <meshStandardMaterial {...M.matte('#f6f1e6')} />
      </Slab>
      {/* the painting: three flat shapes, floated forward in order */}
      <mesh position={[-0.13, 0.21, 0.08]}>
        <circleGeometry args={[0.11, 32]} />
        <meshStandardMaterial {...M.matte(C.gold)} />
      </mesh>
      <mesh position={[0.17, 0.2, 0.08]}>
        <planeGeometry args={[0.17, 0.17]} />
        <meshStandardMaterial {...M.matte(C.red)} />
      </mesh>
      <mesh position={[0, -0.17, 0.081]}>
        <planeGeometry args={[0.7, 0.34]} />
        <meshStandardMaterial {...M.matte(C.blue)} />
      </mesh>
      <mesh position={[-0.1, -0.26, 0.082]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.2, 0.22, 3]} />
        <meshStandardMaterial {...M.matte(C.moss)} />
      </mesh>
    </group>
  )
}

// 12. A sweet jar. Sugar Rush was a confectioner's identity.
export function SweetJar() {
  const sweets = Array.from({ length: 26 }, (_, i) => {
    // a fixed pseudo-random fill: a real random() would reshuffle every
    // hot reload and make a change impossible to judge
    const t = i * 2.399963
    const r = 0.22 * Math.sqrt(((i * 37) % 11) / 11)
    return {
      p: [Math.cos(t) * r, -0.3 + ((i * 29) % 13) / 13 * 0.5, Math.sin(t) * r],
      c: [C.coral, C.gold, C.lime, C.sky, C.pink][i % 5],
      s: 0.05 + ((i * 17) % 5) / 5 * 0.022,
    }
  })
  return (
    <group>
      {sweets.map((s, i) => (
        <mesh key={i} position={s.p} scale={s.s}>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial {...M.plastic(s.c)} />
        </mesh>
      ))}
      {/* the glass goes on after the sweets so it sorts over them */}
      <Lathe
        profile={[[0.02, -0.46], [0.26, -0.46], [0.31, -0.4], [0.33, -0.2],
                  [0.33, 0.12], [0.3, 0.26], [0.26, 0.32], [0.27, 0.36]]}
      >
        <meshStandardMaterial {...M.glass()} side={THREE.DoubleSide} />
      </Lathe>
      {/* the lid */}
      <Lathe profile={[[0.02, 0.36], [0.29, 0.36], [0.3, 0.42], [0.26, 0.47], [0.12, 0.5], [0.02, 0.52]]}>
        <meshStandardMaterial {...M.enamel(C.amber)} />
      </Lathe>
      <mesh position={[0, 0.55, 0]}>
        <sphereGeometry args={[0.055, 20, 16]} />
        <meshStandardMaterial {...M.enamel(C.amber)} />
      </mesh>
    </group>
  )
}

// 13. A 35mm film canister with the leader pulled out.
export function FilmCanister() {
  return (
    <group rotation={[0.1, -0.3, 0.1]}>
      <mesh>
        <cylinderGeometry args={[0.26, 0.26, 0.62, 40]} />
        <meshStandardMaterial {...M.enamel(C.ink)} />
      </mesh>
      {/* the label band */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.266, 0.266, 0.38, 40, 1, true]} />
        <meshStandardMaterial {...M.matte(C.gold)} side={THREE.DoubleSide} />
      </mesh>
      {[0.31, -0.31].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.03, 40]} />
          <meshStandardMaterial {...M.metal(C.grey)} />
        </mesh>
      ))}
      {/* the spool, out of the top */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.14, 20]} />
        <meshStandardMaterial {...M.metal(C.silver)} />
      </mesh>
      {/* The leader, out of the slot. It was a swept cylinder first and
          photographed as a brown swoosh with no reading of film about it.
          What says film is the sprocket holes, so the strip is flat and they
          get real geometry. */}
      <group position={[0.46, -0.07, 0.04]} rotation={[0, 0.25, -0.12]}>
        <Slab shape={roundedRect(0.46, 0.3, 0.012)} depth={0.014} bevel={0.004}>
          <meshStandardMaterial {...M.matte('#2b1f1c')} />
        </Slab>
        {[[-0.11, C.coral], [0.11, C.gold]].map(([x, hue]) => (
          <mesh key={x} position={[x, 0, 0.009]}>
            <planeGeometry args={[0.18, 0.145]} />
            <meshStandardMaterial {...M.matte(hue)} />
          </mesh>
        ))}
        {[-1, 1].map((s) => Array.from({ length: 5 }, (_, i) => (
          <mesh key={`${s}${i}`} position={[-0.17 + i * 0.085, s * 0.117, 0.009]}>
            <boxGeometry args={[0.035, 0.03, 0.006]} />
            <meshStandardMaterial {...M.matte('#efeae0')} />
          </mesh>
        )))}
      </group>
    </group>
  )
}

// 14. A passport. The about page.
export function Passport() {
  return (
    <group rotation={[0.1, -0.32, 0.06]}>
      {/* page block first, so the cover can overhang it on three sides */}
      <RoundedBox args={[0.6, 0.86, 0.1]} radius={0.006} smoothness={2} position={[0.012, 0, 0]}>
        <meshStandardMaterial {...M.matte('#f3eee2')} />
      </RoundedBox>
      <Slab shape={roundedRect(0.64, 0.9, 0.035)} depth={0.14} bevel={0.016}>
        <meshStandardMaterial {...M.matte(C.navy)} />
      </Slab>
      {/* the crest and the two rules under it, embossed in gold */}
      <mesh position={[0, 0.16, 0.072]}>
        <torusGeometry args={[0.12, 0.016, 12, 36]} />
        <meshStandardMaterial {...M.metal(C.gold)} />
      </mesh>
      <mesh position={[0, 0.16, 0.072]}>
        <torusGeometry args={[0.055, 0.013, 12, 28]} />
        <meshStandardMaterial {...M.metal(C.gold)} />
      </mesh>
      {[-0.1, -0.2].map((y, i) => (
        <RoundedBox key={y} args={[i ? 0.2 : 0.3, 0.028, 0.016]} radius={0.008} smoothness={3}
                    position={[0, y, 0.068]}>
          <meshStandardMaterial {...M.metal(C.gold)} />
        </RoundedBox>
      ))}
    </group>
  )
}

export const OBJECTS = {
  'matryoshka': Matryoshka,
  'swatch-fan': SwatchFan,
  'ring-binder': RingBinder,
  'guide-volumes': GuideVolumes,
  'twist-timer': TwistTimer,
  'filing-cabinet': FilingCabinet,
  'brass-compass': BrassCompass,
  'scroll-map': ScrollMap,
  'swiss-army-knife': SwissArmyKnife,
  'reading-glasses': ReadingGlasses,
  'framed-canvas': FramedCanvas,
  'sweet-jar': SweetJar,
  'film-canister': FilmCanister,
  'passport': Passport,
}
