import { useMemo, useEffect, forwardRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { FLAVOURS } from '../../data/flavours'
import { createCanGeometries } from './canGeometry'
import {
  createLabelTextures,
  createDropletNormalMap,
  createLidBumpMap,
  createBrushedMap,
} from './CanLabel'
import { createLabelMaterial } from './labelMaterial'
import { rig } from '../../lib/rig'
import { publishLabels } from '../../lib/labelStore'

// Shared, built once: geometry + all five labels + aluminium maps.
let ASSETS = null
export function getCanAssets(gl, quality) {
  if (ASSETS && ASSETS.quality === quality) return ASSETS
  const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy())
  const width = quality === 'low' ? 1024 : 2048
  const labels = FLAVOURS.map((f) => createLabelTextures(f, width, aniso))
  const brushed = createBrushedMap()
  brushed.repeat.set(1, 6)
  ASSETS = {
    quality,
    labels,
    geo: createCanGeometries(quality === 'low' ? 64 : 112),
    droplets: createDropletNormalMap(quality === 'low' ? 256 : 512),
    lidBump: createLidBumpMap(512),
    brushed,
  }
  publishLabels(labels.map((l) => l.canvas))
  return ASSETS
}

function makeAluminium(a, tint = '#dfe4ea') {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    metalness: 1,
    roughness: 1,
    roughnessMap: a.brushed,
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.25,
    side: THREE.DoubleSide,
  })
}

const tmpA = new THREE.Color()
const tmpB = new THREE.Color()
const SILVER = new THREE.Color('#d9dee4')

/**
 * The BLACKBULL can. With `flavour` it wears one fixed label; without it,
 * it follows rig.label and re-prints between flavours with the wipe shader.
 */
export const EnergyCan = forwardRef(function EnergyCan({ flavour, quality = 'high' }, ref) {
  const gl = useThree((s) => s.gl)
  const a = useMemo(() => getCanAssets(gl, quality), [gl, quality])

  const mats = useMemo(() => {
    const label =
      flavour === undefined
        ? createLabelMaterial({ labels: a.labels, droplets: a.droplets })
        : new THREE.MeshPhysicalMaterial({
            map: a.labels[flavour].map,
            roughnessMap: a.labels[flavour].orm,
            metalnessMap: a.labels[flavour].orm,
            roughness: 1,
            metalness: 1,
            clearcoat: FLAVOURS[flavour].label.clearcoat,
            clearcoatRoughness: 0.1,
            envMapIntensity: 1.1,
          })
    const metal = makeAluminium(a)
    const lid = makeAluminium(a, '#cfd5dc')
    lid.roughnessMap = null
    lid.roughness = 0.24
    lid.bumpMap = a.lidBump
    lid.bumpScale = 1.2
    const tab = makeAluminium(a)
    tab.roughnessMap = null
    tab.roughness = 0.2
    if (flavour !== undefined) tab.color.set(FLAVOURS[flavour].accent).lerp(SILVER, 0.55)
    return { label, metal, lid, tab }
  }, [a, flavour])

  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => m.dispose())
    },
    [mats],
  )

  useFrame((state) => {
    if (flavour !== undefined) return
    const u = mats.label.userData.uniforms
    const L = THREE.MathUtils.clamp(rig.label, 0, FLAVOURS.length - 1)
    const i = Math.min(Math.floor(L), FLAVOURS.length - 2)
    const mix = L - i
    const A = a.labels[i]
    const B = a.labels[i + 1]
    if (mats.label.map !== A.map) {
      mats.label.map = A.map
      mats.label.roughnessMap = A.orm
      mats.label.metalnessMap = A.orm
    }
    u.mapB.value = B.map
    u.ormB.value = B.orm
    u.uMix.value = mix
    u.uTime.value = state.clock.elapsedTime
    u.uEdge.value.set(FLAVOURS[i + 1].accent)
    u.uGlowA.value = FLAVOURS[i].label.glow
    u.uGlowB.value = FLAVOURS[i + 1].label.glow
    const fa = FLAVOURS[i].label
    const fb = FLAVOURS[i + 1].label
    mats.label.clearcoat = THREE.MathUtils.lerp(fa.clearcoat, fb.clearcoat, mix)
    const wet = rig.wet
    mats.label.clearcoatNormalScale.set(wet * 0.6, wet * 0.6)
    // anodised tab picks up the flavour colour
    tmpA.set(FLAVOURS[i].accent)
    tmpB.set(FLAVOURS[i + 1].accent)
    mats.tab.color.copy(tmpA).lerp(tmpB, mix).lerp(SILVER, 0.55)
  })

  return (
    <group ref={ref} dispose={null}>
      <mesh geometry={a.geo.label} material={mats.label} castShadow />
      <mesh geometry={a.geo.top} material={mats.metal} castShadow />
      <mesh geometry={a.geo.bottom} material={mats.metal} castShadow />
      <mesh geometry={a.geo.lid} material={mats.lid} />
      <mesh geometry={a.geo.tab} material={mats.tab} />
      <mesh geometry={a.geo.rivet} material={mats.lid} />
    </group>
  )
})
