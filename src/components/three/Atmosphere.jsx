import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { FLAVOURS } from '../../data/flavours'
import { rig } from '../../lib/rig'

// Live theme colours, blended from rig.theme every frame.
export const theme = {
  accent: new THREE.Color(),
  accent2: new THREE.Color(),
  glow: new THREE.Color(),
  deep: new THREE.Color(),
  p1: new THREE.Color(),
  p2: new THREE.Color(),
  p3: new THREE.Color(),
  p4: new THREE.Color(),
  p5: new THREE.Color(),
}
const PAL = FLAVOURS.map((f) => ({
  p1: new THREE.Color(f.palette[1]),
  p2: new THREE.Color(f.palette[2]),
  p3: new THREE.Color(f.palette[3]),
  p4: new THREE.Color(f.palette[4]),
  p5: new THREE.Color(f.palette[5]),
  accent: new THREE.Color(f.accent),
  accent2: new THREE.Color(f.accent2),
  glow: new THREE.Color(f.glow),
  deep: new THREE.Color(f.deep),
}))
function updateTheme() {
  const T = THREE.MathUtils.clamp(rig.theme, 0, PAL.length - 1)
  const i = Math.min(Math.floor(T), PAL.length - 2)
  const m = T - i
  for (const k of Object.keys(theme)) theme[k].copy(PAL[i][k]).lerp(PAL[i + 1][k], m)
}

/* ------------------------------------------------------------ backdrop */
function Backdrop() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uGlow: { value: new THREE.Color() },
          uDeep: { value: new THREE.Color() },
          uAccent: { value: new THREE.Color() },
          uP1: { value: new THREE.Color() },
          uP2: { value: new THREE.Color() },
          uP3: { value: new THREE.Color() },
          uP4: { value: new THREE.Color() },
          uPos: { value: new THREE.Vector2(0.6, 0.5) },
          uAspect: { value: 1 },
          uIntensity: { value: 1 },
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform vec3 uGlow; uniform vec3 uDeep; uniform vec3 uAccent;
          uniform vec3 uP1; uniform vec3 uP2; uniform vec3 uP3; uniform vec3 uP4;
          float blob(vec2 p, vec2 c, float r){ vec2 d = p - c; return exp(-dot(d, d) / (r * r)); }
          uniform vec2 uPos; uniform float uAspect; uniform float uIntensity; uniform float uTime;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
          void main(){
            vec2 p = vUv; vec2 d = p - uPos; d.x *= uAspect;
            float r = length(d);
            vec3 col = vec3(0.008, 0.009, 0.013);
            col = mix(col, uDeep * 0.9, smoothstep(1.3, 0.0, r) * 0.9);
            col += uGlow * pow(max(0.0, 1.0 - r * 1.35), 2.6) * 0.55 * uIntensity;
            // drifting colour clouds from the flavour's palette
            float tt = uTime * 0.05;
            vec2 q = vec2(p.x * uAspect, p.y);
            float A = uAspect;
            col += uP1 * blob(q, vec2(A * (0.15 + 0.08 * sin(tt * 1.3)), 0.85 + 0.06 * cos(tt)), 0.42) * 0.30;
            col += uP2 * blob(q, vec2(A * (0.88 + 0.06 * cos(tt * 1.1)), 0.78 + 0.08 * sin(tt * 0.9)), 0.38) * 0.24;
            col += uP3 * blob(q, vec2(A * (0.78 + 0.1 * sin(tt * 0.7)), 0.12 + 0.05 * cos(tt * 1.4)), 0.45) * 0.22;
            col += uP4 * blob(q, vec2(A * (0.22 + 0.07 * cos(tt * 0.8)), 0.1 + 0.06 * sin(tt * 1.2)), 0.4) * 0.22;
            // soft volumetric beam from the top
            float beam = smoothstep(0.45, 0.0, abs((p.x - uPos.x) * uAspect + (p.y - 1.0) * 0.25)) * smoothstep(0.1, 1.0, p.y);
            col += uAccent * beam * 0.05 * uIntensity;
            // faint horizon pool
            col += uGlow * smoothstep(0.35, 0.0, abs(p.y - 0.12)) * 0.06;
            // vignette
            vec2 v = vUv - 0.5; v.x *= uAspect * 0.7;
            col *= smoothstep(1.05, 0.25, length(v));
            // dither against banding
            col += (hash(vUv * 1024.0 + uTime) - 0.5) / 255.0;
            gl_FragColor = vec4(max(col, 0.0), 1.0);
          }`,
      }),
    [],
  )
  const size = useThree((s) => s.size)
  const camera = useThree((s) => s.camera)
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame((state) => {
    const u = mat.uniforms
    u.uGlow.value.copy(theme.glow)
    u.uDeep.value.copy(theme.deep)
    u.uAccent.value.copy(theme.accent)
    u.uP1.value.copy(theme.p1)
    u.uP2.value.copy(theme.p2)
    u.uP3.value.copy(theme.p3)
    u.uP4.value.copy(theme.p4)
    u.uAspect.value = size.width / size.height
    u.uIntensity.value = rig.intensity
    u.uTime.value = state.clock.elapsedTime % 1000
    v.set(rig.px, rig.py, rig.pz).project(camera)
    u.uPos.value.lerp({ x: v.x * 0.5 + 0.5, y: v.y * 0.5 + 0.5 }, 0.08)
  })
  return (
    <mesh renderOrder={-10} frustumCulled={false} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}

/* -------------------------------------------------- studio environment */
// A tiny light-studio scene rendered into a cube map. The two strip lights
// are tinted by the current flavour so the aluminium reflects its colour.
function StudioEnvironment({ resolution = 256 }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const env = useMemo(() => {
    const rt = new THREE.WebGLCubeRenderTarget(resolution, { type: THREE.HalfFloatType })
    const cam = new THREE.CubeCamera(0.1, 100, rt)
    const s = new THREE.Scene()
    s.background = new THREE.Color('#030304')
    const card = (w, h, color, pos, look) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false }),
      )
      m.position.set(...pos)
      m.lookAt(...look)
      s.add(m)
      return m
    }
    const top = card(12, 5, new THREE.Color(1, 1, 1).multiplyScalar(2.4), [0, 7, 1], [0, 0, 0])
    const left = card(1.4, 12, new THREE.Color(), [-6, 0.5, 2], [0, 0.5, 0])
    const right = card(1.0, 12, new THREE.Color(), [6, 0.5, -1.5], [0, 0.5, 0])
    const front = card(5, 7, new THREE.Color(0.6, 0.62, 0.66), [-2.5, 1, 7], [0, 0, 0])
    const back = card(14, 6, new THREE.Color(), [0, 1, -9], [0, 0, 0])
    const kicker = card(8, 0.6, new THREE.Color(1.6, 1.6, 1.7), [2, -3.5, 4], [0, 0, 0])
    void top
    void front
    void kicker
    return { rt, cam, s, left, right, back, last: new THREE.Color(-1, 0, 0) }
  }, [resolution])

  useEffect(() => {
    scene.environment = env.rt.texture
    return () => {
      scene.environment = null
      env.rt.dispose()
    }
  }, [env, scene])

  useFrame(() => {
    // only re-render the cube map while the colour is actually changing
    const c = theme.accent
    const changed = Math.abs(c.r - env.last.r) + Math.abs(c.g - env.last.g) + Math.abs(c.b - env.last.b) > 0.004
    if (!changed) return
    env.last.copy(c)
    env.left.material.color.copy(theme.accent).multiplyScalar(3.2)
    env.right.material.color.copy(theme.accent2).lerp(new THREE.Color(1, 1, 1), 0.5).multiplyScalar(2.6)
    env.back.material.color.copy(theme.glow).multiplyScalar(0.5)
    env.cam.update(gl, env.s)
  })
  return null
}

/* -------------------------------------------------------------- lights */
function Lights({ shadows }) {
  const key = useRef()
  const rimL = useRef()
  const rimR = useRef()
  const top = useRef()
  useFrame(() => {
    const I = rig.intensity
    key.current.intensity = 1.6 + 0.8 * I
    rimL.current.color.copy(theme.accent)
    rimL.current.intensity = 6 * I
    rimR.current.color.copy(theme.accent2)
    rimR.current.intensity = 4.5 * I
    top.current.intensity = 1.2 + 0.6 * I
    // key light keeps aiming at the can
    key.current.target.position.set(rig.px, rig.py, rig.pz)
    key.current.target.updateMatrixWorld()
  })
  return (
    <>
      <ambientLight intensity={0.05} />
      <spotLight
        ref={key}
        position={[-5, 6, 7]}
        angle={0.5}
        penumbra={1}
        intensity={2.2}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <directionalLight ref={rimL} position={[-6, 1.5, -4]} intensity={5} />
      <directionalLight ref={rimR} position={[6, 2.5, -3]} intensity={4} />
      <directionalLight ref={top} position={[0, 8, 2]} intensity={1.4} color="#f2f4ff" />
    </>
  )
}

/* ----------------------------------------------------------- particles */
function Particles({ count }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color() },
          uColor2: { value: new THREE.Color() },
          uPixel: { value: 1 },
          uDensity: { value: 1 },
        },
        vertexShader: /* glsl */ `
          attribute vec4 seed;
          uniform float uTime; uniform float uPixel;
          varying float vA; varying float vMix;
          void main(){
            vec3 p = position;
            float t = uTime * (0.04 + seed.x * 0.08);
            p.y = mod(p.y + t * 6.0 + 7.0, 14.0) - 7.0;
            p.x += sin(uTime * 0.3 + seed.y * 6.28) * 0.25;
            p.z += cos(uTime * 0.2 + seed.z * 6.28) * 0.25;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float size = (0.6 + seed.w * 2.4);
            gl_PointSize = size * uPixel * (14.0 / max(0.5, -mv.z));
            float edge = smoothstep(7.0, 5.5, abs(p.y));
            vA = (0.25 + 0.75 * (0.5 + 0.5 * sin(uTime * (0.8 + seed.y * 2.0) + seed.x * 30.0))) * edge;
            vMix = seed.z;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform vec3 uColor2; uniform float uDensity;
          varying float vA; varying float vMix;
          void main(){
            vec2 c = gl_PointCoord - 0.5;
            float d = length(c);
            float a = smoothstep(0.5, 0.0, d);
            a = a * a * vA * uDensity;
            if (a < 0.003) discard;
            gl_FragColor = vec4(mix(uColor, uColor2, vMix) * a, a);
          }`,
      }),
    [],
  )
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14
      pos[i * 3 + 2] = -8 + Math.random() * 12
      for (let k = 0; k < 4; k++) seed[i * 4 + k] = Math.random()
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 4))
    return g
  }, [count])
  const dpr = useThree((s) => s.viewport.dpr)
  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uColor.value.copy(theme.accent)
    mat.uniforms.uColor2.value.copy(theme.accent2)
    mat.uniforms.uPixel.value = dpr
    // berry gets denser motes, the hero stays calm
    const berry = 1 - Math.min(1, Math.abs(rig.theme - 3))
    mat.uniforms.uDensity.value = 0.55 + 0.45 * rig.intensity + berry * 0.6
  })
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

/* ------------------------------------------------------------ ice mist */
function Mist({ count = 14 }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const ctx = c.getContext('2d')
    for (let i = 0; i < 26; i++) {
      const x = 60 + Math.random() * 136
      const y = 60 + Math.random() * 136
      const r = 40 + Math.random() * 70
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, 'rgba(255,255,255,0.09)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 256, 256)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  const puffs = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 12,
        y: -2.6 + Math.random() * 4,
        z: -3 + Math.random() * 4,
        s: 3 + Math.random() * 4,
        sp: 0.05 + Math.random() * 0.1,
        r: Math.random() * Math.PI,
      })),
    [count],
  )
  const group = useRef()
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        color: '#cfefff',
        opacity: 0,
      }),
    [tex],
  )
  useFrame((state) => {
    mat.opacity = rig.mist * 0.16
    group.current.visible = rig.mist > 0.01
    const t = state.clock.elapsedTime
    group.current.children.forEach((m, i) => {
      const p = puffs[i]
      m.position.set(((p.x + t * p.sp + 6) % 12) - 6, p.y + Math.sin(t * 0.2 + i) * 0.2, p.z)
      m.quaternion.copy(state.camera.quaternion)
      m.rotateZ(p.r + t * 0.02)
    })
  })
  return (
    <group ref={group}>
      {puffs.map((p, i) => (
        <mesh key={i} material={mat} scale={p.s}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------------------------------------------- floor glow + soft shadow */
function FloorShadow() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const ctx = c.getContext('2d')
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.4, 'rgba(255,255,255,0.45)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
  const glow = useRef()
  const shadow = useRef()
  useFrame(() => {
    const y = -2.25 + rig.py * 0.25
    for (const m of [glow.current, shadow.current]) {
      m.position.set(rig.px, y, rig.pz)
    }
    const lift = THREE.MathUtils.clamp(1 - (rig.py + 0.2) * 0.4, 0.35, 1)
    shadow.current.material.opacity = 0.75 * lift
    shadow.current.scale.set(2.2 / lift, 0.55 / lift, 1)
    glow.current.material.color.copy(theme.glow)
    glow.current.material.opacity = 0.32 * rig.intensity
    glow.current.scale.set(5.5, 1.5, 1)
  })
  return (
    <>
      <mesh ref={glow} rotation={[-Math.PI / 2 + 0.3, 0, 0]} renderOrder={-2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={shadow} position={[0, 0, 0.01]} rotation={[-Math.PI / 2 + 0.3, 0, 0]} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} color="#000" transparent depthWrite={false} />
      </mesh>
    </>
  )
}

export function Atmosphere({ quality }) {
  useFrame(updateTheme, -10)
  const low = quality === 'low'
  return (
    <>
      <Backdrop />
      <StudioEnvironment resolution={low ? 128 : 256} />
      <Lights shadows={false} />
      <Particles count={low ? 380 : 1300} />
      <Mist count={low ? 7 : 14} />
      <FloorShadow />
    </>
  )
}
