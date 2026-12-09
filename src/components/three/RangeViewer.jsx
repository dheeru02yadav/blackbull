import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, ContactShadows, Float } from '@react-three/drei'
import * as THREE from 'three'
import { Product3D } from './Product3D'

/** Drag-to-rotate studio for the extended range. */
export default function RangeViewer({ flavour, low }) {
  return (
    <Canvas
      className="range-canvas"
      dpr={[1, low ? 1.5 : 1.75]}
      camera={{ position: [0, 0.35, 8.2], fov: 30 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      shadows={false}
    >
      <Suspense fallback={null}>
        <Environment key={flavour.id} resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 6, 2]} scale={[10, 4, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={4} color={flavour.accent} position={[-5, 0.5, 2]} scale={[1.4, 10, 1]} rotation-y={Math.PI / 2} />
          <Lightformer form="rect" intensity={3} color={flavour.palette[4]} position={[5, 0.5, -1]} scale={[1, 10, 1]} rotation-y={-Math.PI / 2} />
          <Lightformer form="rect" intensity={1} position={[-2, 1, 7]} scale={[5, 7, 1]} />
          <Lightformer form="ring" intensity={2} color={flavour.palette[2]} position={[0, 0, -7]} scale={4} />
        </Environment>
        <ambientLight intensity={0.15} />
        <spotLight position={[-4, 6, 6]} angle={0.5} penumbra={1} intensity={60} />
        <directionalLight position={[-5, 1, -4]} intensity={4} color={flavour.accent} />
        <directionalLight position={[5, 2, -3]} intensity={3} color={flavour.palette[4]} />

        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6} floatingRange={[-0.08, 0.08]}>
          <Product3D key={flavour.id} flavour={flavour} quality={low ? 'low' : 'high'} />
        </Float>
        <ContactShadows position={[0, -1.75, 0]} opacity={0.55} scale={6} blur={2.6} far={3} resolution={512} color="#000" />
      </Suspense>
      <OrbitControls
        enablePan={false}
        enableRotate={!low}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={1.2}
        minPolarAngle={Math.PI * 0.32}
        maxPolarAngle={Math.PI * 0.62}
        enableDamping
      />
    </Canvas>
  )
}
