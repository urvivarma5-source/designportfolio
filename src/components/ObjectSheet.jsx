import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Rig } from '../three/kit'
import { Voxel, VOXEL_NAMES } from '../three/voxel'

// A contact sheet of every 3D object, five to a row, on one canvas. This is
// the render-and-look loop: change a number in src/three/objects.jsx, reload
// /lab/objects, look. Not shipped; it is the 3D equivalent of
// tools/room/run.cjs. Drag to orbit, so a silhouette can be checked from more
// than the one angle it was authored at.
const COLS = 5
const GAP = 1.5
const names = VOXEL_NAMES

export default function ObjectSheet() {
  const rows = Math.ceil(names.length / COLS)
  return (
    <div style={{ height: '100vh', background: '#fff' }}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 11], fov: 30 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <Rig />
        {names.map((name, i) => {
          const x = ((i % COLS) - (COLS - 1) / 2) * GAP
          const y = -(Math.floor(i / COLS) - (rows - 1) / 2) * GAP
          // the voxel objects are in pixel units, so bring them to about one
          // world unit before placing them on the grid
          return (
            <group key={name} position={[x, y, 0]} scale={1 / 52}>
              <Voxel name={name} />
            </group>
          )
        })}
        <OrbitControls makeDefault enablePan={false} />
      </Canvas>
      <ol style={{
        position: 'fixed', left: 12, bottom: 12, margin: 0, padding: 0,
        listStyle: 'none', font: '11px ui-monospace, monospace', color: '#667',
        columns: 3, columnGap: 20,
      }}>
        {names.map((n, i) => <li key={n}>{i + 1}. {n}</li>)}
      </ol>
    </div>
  )
}
