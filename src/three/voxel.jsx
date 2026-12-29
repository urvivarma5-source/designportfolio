import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import voxels from '../voxels.json'

// VOXEL OBJECTS
// ---------------------------------------------------------------------------
// One InstancedMesh per object, one cube per drawn pixel, depths baked by
// tools/three/voxelize.cjs. The art is the pixel art: nothing here invents a
// shape or picks a colour.
//
// Instanced and not merged, because 25,000 cubes across fourteen objects is
// fourteen draw calls this way and would be fourteen large static buffers the
// other. Instanced is also what lets one material per object carry the hover
// fade, which the field sets on material.opacity.
//
// Interior faces are not culled. They could be, and a greedy mesher would cut
// the triangle count by most of it, but at this size the page already holds
// sixty frames a second with room to spare, and a mesher is a lot of code to
// own for a win nobody can see.
//
// See DESIGN.md §12.13.

const UNIT = new THREE.BoxGeometry(1, 1, 1)

function bytes(b64) {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

// Build the per-instance transforms and colours once per object. The result
// is pure data, so it survives a re-render and costs nothing to keep.
function build(rec) {
  const { w, h } = rec
  const cells = bytes(rec.cells)
  const depth = bytes(rec.depth)
  const palette = rec.palette.map((hex) => new THREE.Color(hex))

  const m = new THREE.Matrix4()
  const matrices = new Float32Array(rec.count * 16)
  const colors = new Float32Array(rec.count * 3)

  let n = 0
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const k = cells[i]
      if (!k) continue
      const d = depth[i]
      // Image space runs down the screen; world space runs up it.
      m.makeScale(1, 1, d)
      m.setPosition(x + 0.5 - w / 2, h / 2 - (y + 0.5), 0)
      m.toArray(matrices, n * 16)
      const c = palette[k - 1]
      colors[n * 3] = c.r
      colors[n * 3 + 1] = c.g
      colors[n * 3 + 2] = c.b
      n++
    }
  }
  return { count: n, matrices, colors }
}

const CACHE = new Map()
function built(name) {
  if (!CACHE.has(name)) {
    const rec = voxels[name]
    if (!rec) throw new Error(`no voxel record for ${name}`)
    CACHE.set(name, build(rec))
  }
  return CACHE.get(name)
}

export function Voxel({ name, ...props }) {
  const ref = useRef()
  const { count, matrices, colors } = useMemo(() => built(name), [name])

  useLayoutEffect(() => {
    const mesh = ref.current
    mesh.instanceMatrix.array.set(matrices)
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor = new THREE.InstancedBufferAttribute(Float32Array.from(colors), 3)
    mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingBox()
    mesh.computeBoundingSphere()
  }, [matrices, colors])

  return (
    <instancedMesh ref={ref} args={[UNIT, undefined, count]} {...props}>
      {/* Matte, because pixel art is matte, but not dead: a little sheen is
          what tells you the side of a column is turned away from the key. */}
      <meshStandardMaterial roughness={0.58} metalness={0.02} />
    </instancedMesh>
  )
}

export const VOXEL_NAMES = Object.keys(voxels)
