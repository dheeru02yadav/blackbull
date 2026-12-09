// Procedural pack shapes for the extended range. Each builder returns the
// meshes' geometry + material role, plus the label aspect so the label
// artwork is painted at the right proportions for that shape.
// Roles: label | metal | lid | tab | glass | liquid | cap | plastic | foil
import * as THREE from 'three'
import { createCanGeometries, CAN } from './canGeometry'

const V2 = (x, y) => new THREE.Vector2(x, y)

function spline(points, n) {
  return new THREE.SplineCurve(points.map(([x, y]) => V2(x, y))).getSpacedPoints(n)
}

/** Lathe with u = 0.5 facing +Z, like the can label. */
function lathe(points, seg) {
  return new THREE.LatheGeometry(points, seg, Math.PI, Math.PI * 2)
}

/** Lathe of a profile slice, used as a label that hugs a curved body. */
function labelLathe(profileFn, y0, y1, seg, offset = 0.004, rows = 40) {
  const pts = []
  for (let i = 0; i <= rows; i++) {
    const y = y0 + ((y1 - y0) * i) / rows
    pts.push(V2(profileFn(y) + offset, y))
  }
  return lathe(pts, seg)
}

function profileSampler(points) {
  // radius at height y from a (monotonic in y) list of [r, y]
  return (y) => {
    for (let i = 0; i < points.length - 1; i++) {
      const [r0, y0] = points[i]
      const [r1, y1] = points[i + 1]
      if (y >= y0 && y <= y1) return r0 + ((r1 - r0) * (y - y0)) / Math.max(1e-6, y1 - y0)
    }
    return points[points.length - 1][0]
  }
}

function ridgedCap(r, h, y, ridges = 36, seg = 72) {
  const g = new THREE.CylinderGeometry(r, r, h, seg, 1)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const a = Math.atan2(z, x)
    const rr = Math.hypot(x, z)
    if (rr > r * 0.98) {
      const k = 1 + 0.035 * Math.sign(Math.sin(a * ridges))
      pos.setX(i, x * k)
      pos.setZ(i, z * k)
    }
  }
  g.computeVertexNormals()
  g.translate(0, y + h / 2, 0)
  return g
}

/* ------------------------------------------------------------------ cans */
function canVariant(sx, sy, seg) {
  const g = createCanGeometries(seg)
  const parts = [
    ['label', g.label],
    ['metal', g.top],
    ['metal', g.bottom],
    ['lid', g.lid],
    ['tab', g.tab],
    ['lid', g.rivet],
  ].map(([role, geo]) => {
    const c = geo.clone()
    c.scale(sx, sy, sx)
    return { role, geo: c }
  })
  const aspect = (2 * Math.PI * CAN.radius * sx) / (CAN.labelHeight * sy)
  return { parts, aspect }
}

/* ---------------------------------------------------------------- bottles */
function bottle({ profile, labelY, capR, capH, capY, seg, kind, inner = 0.93, fill, extra = [] }) {
  const radius = profileSampler(profile)
  const pts = spline(profile, 160)
  const body = lathe(pts, seg)
  const label = labelLathe(radius, labelY[0], labelY[1], seg)
  const parts = [
    { role: kind, geo: body },
    { role: 'label', geo: label },
    { role: 'cap', geo: ridgedCap(capR, capH, capY, 40, seg) },
    ...extra,
  ]
  if (fill !== undefined) {
    const liquidPts = profile
      .filter(([, y]) => y <= fill)
      .map(([r, y]) => [Math.max(0.0, r * inner), y + 0.03])
    liquidPts.push([radius(fill) * inner, fill], [0, fill])
    const liq = lathe(
      liquidPts.map(([r, y]) => V2(r, y)),
      Math.max(32, seg / 2),
    )
    parts.push({ role: 'liquid', geo: liq })
  }
  const midR = radius((labelY[0] + labelY[1]) / 2)
  return { parts, aspect: (2 * Math.PI * midR) / (labelY[1] - labelY[0]) }
}

function glass330(seg) {
  return bottle({
    kind: 'glass',
    seg,
    profile: [
      [0.0, -1.45], [0.3, -1.45], [0.4, -1.42], [0.425, -1.32], [0.43, -1.0], [0.43, -0.2], [0.425, 0.05],
      [0.37, 0.35], [0.24, 0.7], [0.17, 0.98], [0.15, 1.2], [0.15, 1.36], [0.168, 1.4], [0.168, 1.46], [0.0, 1.47],
    ],
    labelY: [-1.0, -0.12],
    capR: 0.172,
    capH: 0.1,
    capY: 1.43,
    fill: 1.08,
  })
}

function contour275(seg) {
  // curvy "waisted" glass bottle
  return bottle({
    kind: 'glass',
    seg,
    profile: [
      [0.0, -1.35], [0.28, -1.35], [0.37, -1.32], [0.39, -1.2], [0.4, -0.95], [0.34, -0.6], [0.32, -0.4],
      [0.38, -0.05], [0.4, 0.2], [0.34, 0.5], [0.22, 0.8], [0.15, 1.05], [0.14, 1.22], [0.158, 1.26], [0.158, 1.31], [0.0, 1.32],
    ],
    labelY: [-0.62, -0.02],
    capR: 0.162,
    capH: 0.09,
    capY: 1.29,
    fill: 0.95,
  })
}

function sport500(seg) {
  // grip rings moulded into the lower body
  const prof = [[0.0, -1.38], [0.34, -1.38], [0.44, -1.34], [0.47, -1.24]]
  for (let i = 0; i < 5; i++) {
    const y = -1.15 + i * 0.1
    prof.push([0.47, y], [0.445, y + 0.05])
  }
  prof.push(
    [0.47, -0.62], [0.47, -0.55], [0.47, 0.35], [0.45, 0.5], [0.36, 0.78], [0.24, 0.98], [0.2, 1.06], [0.2, 1.12], [0.0, 1.13],
  )
  // collar + sport cap with push-pull spout
  const collar = new THREE.CylinderGeometry(0.255, 0.255, 0.04, seg)
  collar.translate(0, 1.1, 0)
  const spout = new THREE.CylinderGeometry(0.09, 0.12, 0.16, seg)
  spout.translate(0, 1.5, 0)
  const spoutTip = new THREE.CylinderGeometry(0.06, 0.09, 0.06, seg)
  spoutTip.translate(0, 1.61, 0)
  return bottle({
    kind: 'plastic',
    seg,
    profile: prof,
    labelY: [-0.5, 0.3],
    capR: 0.23,
    capH: 0.3,
    capY: 1.12,
    fill: 0.62,
    inner: 0.95,
    extra: [
      { role: 'cap', geo: collar },
      { role: 'capAccent', geo: spout },
      { role: 'capAccent', geo: spoutTip },
    ],
  })
}

function shot60(seg) {
  return bottle({
    kind: 'plasticOpaque',
    seg,
    profile: [
      [0.0, -0.95], [0.36, -0.95], [0.44, -0.9], [0.46, -0.78], [0.46, 0.15], [0.44, 0.3], [0.3, 0.5], [0.2, 0.62], [0.19, 0.72], [0.0, 0.73],
    ],
    labelY: [-0.72, 0.12],
    capR: 0.225,
    capH: 0.32,
    capY: 0.68,
  })
}

/* ------------------------------------------------------------------ pouch */
function pouch200(seg) {
  const W = 1.7
  const H = 2.5
  const T = 0.2
  const nx = Math.max(24, seg / 3)
  const ny = Math.max(36, seg / 2)
  const side = (back) => {
    const g = new THREE.PlaneGeometry(W, H, nx, ny)
    const pos = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const ex = 1 - Math.pow(Math.abs(x) / (W / 2), 4)
      const yn = (y + H / 2) / H // 0 bottom .. 1 top
      // flat heat seal across the top, gusset bulge at the bottom
      const ey = yn > 0.88 ? 0 : Math.sin(Math.min(1, (0.88 - yn) / 0.88 + 0.06) * Math.PI * 0.5) * (yn < 0.12 ? 0.7 + yn * 2.5 : 1)
      pos.setZ(i, T * Math.sqrt(Math.max(0, ex)) * ey)
      // slightly wider at the gusset
      pos.setX(i, x * (1 + (1 - yn) * 0.05))
      // front shows the front design of the wrap, back shows the back
      const u = uv.getX(i)
      uv.setX(i, back ? 0.79 + u * 0.42 : 0.29 + u * 0.42)
    }
    g.computeVertexNormals()
    if (back) g.rotateY(Math.PI)
    return g
  }
  const spout = new THREE.CylinderGeometry(0.1, 0.12, 0.16, 48)
  spout.translate(0, H / 2 + 0.02, 0)
  const parts = [
    { role: 'foil', geo: side(false) },
    { role: 'foil', geo: side(true) },
    { role: 'plasticOpaque', geo: spout },
    { role: 'cap', geo: ridgedCap(0.16, 0.24, H / 2 + 0.1, 28, 48) },
  ]
  // the pouch label is the front 42% of a wrap label, painted at this aspect
  return { parts, aspect: (W / 0.42) / H, wrapU: true }
}

const BUILDERS = {
  slim250: (s) => canVariant(1, 1, s),
  can355: (s) => canVariant(1.24, 0.8, s),
  tall500: (s) => canVariant(1.1, 1.2, s),
  glass330,
  contour275,
  sport500,
  shot60,
  pouch200,
}

const cache = new Map()
export function getPackage(format, seg = 96) {
  const key = format + seg
  if (!cache.has(key)) cache.set(key, BUILDERS[format](seg))
  return cache.get(key)
}
