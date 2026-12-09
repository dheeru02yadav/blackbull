import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { pointer } from '../../lib/pointer'

/**
 * Idle zero-gravity float, layered on top of whatever transform its parent
 * has (the scroll rig). Layered sines at unrelated frequencies so the motion
 * never visibly loops, plus a gentle lean toward the pointer and a lag-lean
 * against fast scroll moves (`velocityRef` = parent's world velocity).
 */
export function FloatingAnimation({ children, amplitude = 1, seed = 0, velocityRef, pointerInfluence = 1 }) {
  const g = useRef()
  const lean = useRef(new THREE.Vector2())
  const look = useRef(new THREE.Vector2())

  useFrame((state, dt) => {
    if (!g.current) return
    const t = state.clock.elapsedTime + seed * 13.7
    const A = amplitude
    const o = g.current
    o.position.set(
      (Math.sin(t * 0.43) * 0.05 + Math.sin(t * 0.17 + 1.3) * 0.03) * A,
      (Math.sin(t * 0.9) * 0.085 + Math.sin(t * 0.37 + 0.7) * 0.045) * A,
      (Math.sin(t * 0.31 + 2.1) * 0.12) * A,
    )

    // lean opposite to the direction of travel, like a body with inertia
    const k = 1 - Math.exp(-dt * 3)
    const vx = velocityRef?.current ? velocityRef.current.x : 0
    const vy = velocityRef?.current ? velocityRef.current.y : 0
    lean.current.x += (THREE.MathUtils.clamp(-vx * 0.06, -0.3, 0.3) - lean.current.x) * k
    lean.current.y += (THREE.MathUtils.clamp(vy * 0.05, -0.25, 0.25) - lean.current.y) * k
    look.current.x += (pointer.x * 0.12 * pointerInfluence - look.current.x) * (1 - Math.exp(-dt * 2))
    look.current.y += (pointer.y * 0.08 * pointerInfluence - look.current.y) * (1 - Math.exp(-dt * 2))

    o.rotation.set(
      (Math.sin(t * 0.52 + 1.0) * 0.045 + Math.sin(t * 0.23) * 0.02) * A - look.current.y + lean.current.y,
      (Math.sin(t * 0.29) * 0.14 + Math.sin(t * 0.11 + 0.5) * 0.06) * A + look.current.x,
      (Math.sin(t * 0.61 + 0.4) * 0.04 + Math.sin(t * 0.19 + 2.0) * 0.025) * A + lean.current.x,
    )
  })

  return <group ref={g}>{children}</group>
}
