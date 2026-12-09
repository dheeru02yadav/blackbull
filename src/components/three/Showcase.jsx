import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { EnergyCan } from './EnergyCan'
import { FloatingAnimation } from './FloatingAnimation'
import { rig } from '../../lib/rig'

// The final line-up. The hero can (ICE by then) holds the centre; the other
// four rise into an arc behind it as the camera pulls back.
const SLOTS = [
  { flavour: 0, x: -3.0, z: -2.2, ry: 0.5 },
  { flavour: 1, x: -1.55, z: -0.9, ry: 0.3 },
  { flavour: 2, x: 1.55, z: -0.9, ry: -0.3 },
  { flavour: 3, x: 3.0, z: -2.2, ry: -0.5 },
]

function Slot({ slot, i, layout, quality }) {
  const g = useRef()
  useFrame(() => {
    const o = g.current
    const narrow = layout === 'mobile' ? 0.5 : layout === 'tablet' ? 0.72 : 1
    // staggered rise
    const s = THREE.MathUtils.clamp(rig.showcase * 1.6 - i * 0.15, 0, 1)
    const e = 1 - Math.pow(1 - s, 3)
    o.visible = s > 0.001
    o.position.set(slot.x * narrow, -5.5 + e * (5.5 + (layout === 'mobile' ? 0.05 : -0.25)), slot.z)
    o.rotation.set(0.04, slot.ry + (1 - e) * 2.2 * Math.sign(slot.x), 0)
    o.scale.setScalar((0.88 - Math.abs(slot.z) * 0.03) * (layout === 'mobile' ? 0.84 : 1))
  })
  return (
    <group ref={g} visible={false}>
      <FloatingAnimation seed={i + 1} amplitude={0.8} pointerInfluence={0.4}>
        <EnergyCan flavour={slot.flavour} quality={quality} />
      </FloatingAnimation>
    </group>
  )
}

export function Showcase({ layout, quality }) {
  return SLOTS.map((s, i) => <Slot key={s.flavour} slot={s} i={i} layout={layout} quality={quality} />)
}
