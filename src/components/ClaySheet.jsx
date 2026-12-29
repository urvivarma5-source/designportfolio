import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Rig } from '../three/kit'
import { OBJECTS } from '../three/objects'

// The parked smooth-solid object set, on /lab/clay, so the direction that was
// rejected can still be looked at beside the voxel one on /lab/objects.
// See the header of src/three/objects.jsx.
const COLS = 5
const GAP = 1.5
const names = Object.keys(OBJECTS)

export default function ClaySheet() {
  const rows = Math.ceil(names.length / COLS)
  return (
    <div style={{ height: '100vh', background: '#fff' }}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 11], fov: 30 }}>
        <Rig />
        {names.map((name, i) => {
          const Obj = OBJECTS[name]
          const x = ((i % COLS) - (COLS - 1) / 2) * GAP
          const y = -(Math.floor(i / COLS) - (rows - 1) / 2) * GAP
          return <group key={name} position={[x, y, 0]}><Obj /></group>
        })}
        <OrbitControls makeDefault enablePan={false} />
      </Canvas>
    </div>
  )
}
