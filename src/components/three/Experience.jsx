import { Suspense, useRef, useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor, AdaptiveDpr } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import { EnergyCan } from './EnergyCan'
import { FloatingAnimation } from './FloatingAnimation'
import { ScrollAnimation } from './ScrollAnimation'
import { Atmosphere } from './Atmosphere'
import { Showcase } from './Showcase'

function HeroCan({ layout, quality, reducedMotion }) {
  const scrollGroup = useRef()
  const velocity = useRef(new THREE.Vector2())
  return (
    <>
      <ScrollAnimation target={scrollGroup} velocityRef={velocity} layout={layout} />
      <group ref={scrollGroup}>
        <FloatingAnimation velocityRef={velocity} amplitude={reducedMotion ? 0.3 : 1}>
          <EnergyCan quality={quality} />
        </FloatingAnimation>
      </group>
    </>
  )
}

function Ready({ onReady }) {
  useEffect(() => {
    // first frame has been committed with all textures built
    const id = requestAnimationFrame(() => requestAnimationFrame(onReady))
    return () => cancelAnimationFrame(id)
  }, [onReady])
  return null
}

export default function Experience({ layout, onReady, active = true }) {
  const low = layout === 'mobile'
  const [quality] = useState(low ? 'low' : 'high')
  const [dpr, setDpr] = useState(low ? 1.5 : 1.75)
  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <Canvas
      className="stage"
      dpr={[1, dpr]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 9], fov: 32, near: 0.1, far: 60 }}
      gl={{
        antialias: !low,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      eventSource={undefined}
      style={{ pointerEvents: 'none' }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(low ? 1.5 : 1.75)} />
      <AdaptiveDpr pixelated={false} />
      <Suspense fallback={null}>
        <Atmosphere quality={quality} />
        <HeroCan layout={layout} quality={quality} reducedMotion={reducedMotion} />
        <Showcase layout={layout} quality={quality} />
        <Ready onReady={onReady} />
      </Suspense>
      {!low && (
        <EffectComposer multisampling={4} disableNormalPass>
          <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.82} luminanceSmoothing={0.2} radius={0.7} />
          <Vignette offset={0.25} darkness={0.55} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
