// The scroll "rig": one plain object that GSAP ScrollTrigger scrubs and the
// 3D scene reads every frame. Scroll owns the big moves (position, rotation,
// camera, theme, label); idle floating is layered on top in the scene.
import { FLAVOURS } from '../data/flavours'

export const rig = {
  px: 0, py: 0, pz: 0,
  rx: 0, ry: 0, rz: 0,
  scale: 1,
  camX: 0, camY: 0, camZ: 9,
  lookY: 0,
  label: 0, // 0..4, fractional part = re-print wipe progress
  theme: 0, // 0..4, colour atmosphere blend
  intensity: 0.6, // lighting drama
  mist: 0, // ice mist opacity
  wet: 0.3, // condensation strength
  showcase: 0, // final line-up of all five cans
  spin: 0, // 0..1 slow 360° turn while a chapter holds
  progress: 0,
}

const TAU = Math.PI * 2

/**
 * Keyframes per section for the given viewport. t = section index (0..6).
 * `layout` is 'desktop' | 'tablet' | 'mobile'.
 */
export function buildKeys(layout, aspect) {
  const m = layout === 'mobile'
  const t = layout === 'tablet'
  // horizontal spread shrinks with narrower screens
  const sx = m ? 0 : t ? 0.62 : Math.min(1.12, Math.max(0.78, aspect / 1.78))
  const X = (v) => v * sx
  const camZ = m ? 11.2 : t ? 10.2 : 9
  const up = m ? 0.95 : 0 // on phones the can sits in the upper half
  const sc = m ? 0.84 : 1

  return [
    // 0 HERO — upright, centre-right
    { t: 0, px: X(1.75), py: -0.05 + up, pz: 0, rx: 0.05, ry: -0.6, rz: -0.07, camX: 0, camY: 0.15, camZ, lookY: 0, scale: sc, intensity: 0.55 },
    // hero -> original: sweeps through centre, closer to camera
    { t: 0.5, px: X(0.25), py: 0.12 + up, pz: m ? 0.8 : 1.5, rx: 0.12, ry: 0, rz: 0.04, camX: X(0.4), camY: 0.35, camZ: camZ - 0.4, lookY: 0.05, scale: sc, intensity: 1 },
    // 1 ORIGINAL — left, slow turn, camera swings round
    { t: 1, px: X(-1.75), py: 0 + up, pz: 0.5, rx: 0.03, ry: -0.08, rz: 0.06, camX: X(1.1), camY: 0.2, camZ, lookY: 0, scale: sc, intensity: 1 },
    // -> ZERO: rises, diagonal tilt, full 360 spin while it re-prints
    { t: 1.5, px: X(-0.2), py: 0.85 + up * 0.6, pz: 0.6, rx: 0.4, ry: Math.PI, rz: -0.62, camX: X(0.2), camY: 0.6, camZ: camZ - 0.3, lookY: 0.3, scale: sc, intensity: 1.1 },
    // 2 ZERO — right
    { t: 2, px: X(1.75), py: 0.15 + up, pz: 0.3, rx: 0.06, ry: TAU - 0.62, rz: -0.12, camX: X(-0.6), camY: 0.1, camZ, lookY: 0.05, scale: sc, intensity: 1.15 },
    // -> TROPICAL: cinematic diagonal roll toward centre
    { t: 2.5, px: X(0.3), py: -0.25 + up, pz: 1.1, rx: -0.35, ry: TAU + Math.PI, rz: 0.7, camX: X(-1.4), camY: -0.2, camZ: camZ - 0.2, lookY: -0.1, scale: sc, intensity: 1.15 },
    // 3 TROPICAL — centre-left, camera orbits to the other side
    { t: 3, px: X(-1.45), py: -0.05 + up, pz: 0.6, rx: 0.08, ry: TAU * 2 - 0.08, rz: 0.2, camX: X(0.9), camY: 0.25, camZ, lookY: 0, scale: sc, intensity: 1.1 },
    // -> BERRY: pushes in toward the lens
    { t: 3.5, px: X(0.4), py: 0.1 + up, pz: 2.2, rx: 0.15, ry: TAU * 2 + Math.PI, rz: -0.3, camX: X(0.2), camY: 0.3, camZ: camZ - 0.2, lookY: 0.05, scale: sc, intensity: 1.2 },
    // 4 BERRY — close-up, right
    { t: 4, px: X(1.3), py: 0 + up, pz: m ? 1.4 : 2.3, rx: 0.08, ry: TAU * 3 - 0.6, rz: -0.1, camX: X(-0.5), camY: 0.1, camZ, lookY: 0, scale: sc, intensity: 1.25 },
    // -> ICE: rotates back upright, drifts away
    { t: 4.5, px: X(0), py: 0.3 + up, pz: 0.2, rx: -0.12, ry: TAU * 3, rz: 0.25, camX: X(0.3), camY: 0.3, camZ: camZ + 0.3, lookY: 0.1, scale: sc, intensity: 1 },
    // 5 ICE — far, upright, left
    { t: 5, px: X(-1.55), py: 0.05 + up, pz: -1.1, rx: 0, ry: TAU * 3 - 0.1, rz: 0.0, camX: X(0.7), camY: 0.15, camZ: camZ + 0.2, lookY: 0, scale: sc, intensity: 0.95 },
    // -> FINAL: back to centre with one last cinematic turn
    { t: 5.5, px: X(0), py: 0.3 + up * 0.5, pz: 0.6, rx: 0.1, ry: TAU * 3 + Math.PI, rz: -0.15, camX: X(-0.4), camY: 0.4, camZ: camZ + 0.8, lookY: 0.2, scale: sc, intensity: 1.1 },
    // 6 FINAL — centre, camera pulled right back
    { t: 6, px: 0, py: m ? 0.3 : -0.12, pz: 0.8, rx: 0.02, ry: TAU * 4 - 0.3, rz: 0, camX: 0, camY: 0.9, camZ: camZ + (m ? 4.8 : 4.2), lookY: 0.05, scale: sc, intensity: 1.05 },
  ]
}

// Label/theme/atmosphere tracks: [start, duration, to] per channel.
// The re-print happens mid-transition, while the can is spinning.
export const TRACKS = {
  label: [
    [1.28, 0.5, 1],
    [2.3, 0.45, 2],
    [3.3, 0.45, 3],
    [4.3, 0.45, 4],
  ],
  theme: [
    [1.2, 0.7, 1],
    [2.2, 0.7, 2],
    [3.2, 0.7, 3],
    [4.2, 0.7, 4],
  ],
  mist: [
    [4.4, 0.6, 1],
    [5.5, 0.5, 0.35],
  ],
  wet: [
    [4.4, 0.6, 1],
    [5.4, 0.6, 0.5],
  ],
  showcase: [[5.35, 0.65, 1]],
}

export const SECTION_COUNT = 7
export const flavourAt = (i) => FLAVOURS[Math.max(0, Math.min(FLAVOURS.length - 1, i))]

// exposed for automated QA in dev builds
if (import.meta.env.DEV && typeof window !== 'undefined') window.__rig = rig
