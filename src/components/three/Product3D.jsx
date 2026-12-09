import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { getPackage } from './packages'
import { createLabelTextures, createLidBumpMap, createBrushedMap, createDropletNormalMap } from './CanLabel'

const labelCache = new Map()
function getLabel(f, format, aspect, width, aniso) {
  const key = `${f.id}|${format}|${width}`
  if (!labelCache.has(key)) labelCache.set(key, createLabelTextures(f, width, aniso, aspect))
  return labelCache.get(key)
}

let shared = null
function getShared() {
  if (!shared) {
    const brushed = createBrushedMap()
    brushed.repeat.set(1, 6)
    shared = { brushed, lidBump: createLidBumpMap(512), droplets: createDropletNormalMap(256) }
  }
  return shared
}

function makeMaterials(f, label, kind) {
  const s = getShared()
  const accent = new THREE.Color(f.accent)
  const L = {
    label: new THREE.MeshPhysicalMaterial({
      map: label.map,
      roughnessMap: label.orm,
      metalnessMap: label.orm,
      roughness: 1,
      metalness: 1,
      clearcoat: f.label.clearcoat,
      clearcoatRoughness: 0.08,
      clearcoatNormalMap: s.droplets,
      clearcoatNormalScale: new THREE.Vector2(0.18, 0.18),
      envMapIntensity: 1.2,
      side: kind === 'pouch' ? THREE.DoubleSide : THREE.FrontSide,
    }),
    metal: new THREE.MeshPhysicalMaterial({
      color: '#dfe4ea',
      metalness: 1,
      roughness: 1,
      roughnessMap: s.brushed,
      envMapIntensity: 1.3,
      side: THREE.DoubleSide,
    }),
    lid: new THREE.MeshPhysicalMaterial({ color: '#cfd5dc', metalness: 1, roughness: 0.24, bumpMap: s.lidBump, bumpScale: 1.2 }),
    tab: new THREE.MeshPhysicalMaterial({ color: accent.clone().lerp(new THREE.Color('#d9dee4'), 0.5), metalness: 1, roughness: 0.2 }),
    // fake (non-transmissive) glass: clear, tinted and glossy, so the
    // coloured drink inside reads through it
    glass: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(f.palette[2]).lerp(new THREE.Color('#ffffff'), 0.55),
      metalness: 0,
      roughness: 0.03,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      envMapIntensity: 2.2,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      specularIntensity: 1,
    }),
    plastic: new THREE.MeshPhysicalMaterial({
      color: '#eef6ff',
      metalness: 0,
      roughness: 0.08,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      envMapIntensity: 1.8,
      clearcoat: 1,
    }),
    plasticOpaque: new THREE.MeshPhysicalMaterial({ color: '#0d0f14', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 }),
    liquid: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(f.palette[1]).lerp(new THREE.Color(f.palette[0]), 0.25),
      roughness: 0.12,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      emissive: new THREE.Color(f.palette[1]).multiplyScalar(0.18),
    }),
    cap: new THREE.MeshPhysicalMaterial({ color: accent, metalness: 0.85, roughness: 0.28, clearcoat: 0.6 }),
    capAccent: new THREE.MeshPhysicalMaterial({ color: f.palette[6], roughness: 0.4, clearcoat: 0.3 }),
  }
  L.foil = L.label
  return L
}

/** One product of the range in its own pack format, auto-fitted to `height`. */
export function Product3D({ flavour, height = 2.9, quality = 'high' }) {
  const gl = useThree((s) => s.gl)
  const group = useRef()
  const born = useRef(0)
  const pkg = useMemo(() => getPackage(flavour.format, quality === 'low' ? 64 : 112), [flavour.format, quality])
  const label = useMemo(
    () => getLabel(flavour, flavour.format, pkg.aspect, quality === 'low' ? 1024 : 2048, Math.min(8, gl.capabilities.getMaxAnisotropy())),
    [flavour, pkg, quality, gl],
  )
  const kind = flavour.format === 'pouch200' ? 'pouch' : 'other'
  const mats = useMemo(() => makeMaterials(flavour, label, kind), [flavour, label, kind])
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])

  // fit: scale the pack so its height matches, and centre it
  const fit = useMemo(() => {
    const box = new THREE.Box3()
    for (const p of pkg.parts) {
      p.geo.computeBoundingBox()
      box.union(p.geo.boundingBox)
    }
    const size = box.getSize(new THREE.Vector3())
    const centre = box.getCenter(new THREE.Vector3())
    const k = height / size.y
    return { k, cy: -centre.y * k }
  }, [pkg, height])

  useEffect(() => {
    born.current = 0
  }, [flavour.id])

  useFrame((_, dt) => {
    born.current = Math.min(1, born.current + dt * 1.6)
    const e = 1 - Math.pow(1 - born.current, 4)
    const g = group.current
    g.scale.setScalar(fit.k * (0.6 + 0.4 * e))
    g.rotation.y = (1 - e) * -2.4
    g.position.y = fit.cy + (1 - e) * -0.6
  })

  return (
    <group ref={group}>
      {pkg.parts.map((p, i) => (
        <mesh key={i} geometry={p.geo} material={mats[p.role]} renderOrder={p.role === 'glass' || p.role === 'plastic' ? 2 : 0} />
      ))}
    </group>
  )
}
