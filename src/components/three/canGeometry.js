// Geometry for a slim 250 ml can (53 mm x 134 mm, 1 unit = 50 mm).
// Built from lathe profiles so the shoulder, neck, rim curl and the
// domed base are smooth, plus a label cylinder whose UVs wrap 360°.
import * as THREE from 'three'

export const CAN = {
  radius: 0.53,
  labelBottom: -1.14,
  labelTop: 0.98,
  get labelHeight() {
    return this.labelTop - this.labelBottom
  },
  lidY: 1.258,
}

function smoothProfile(points, divisions) {
  const curve = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)))
  return curve.getSpacedPoints(divisions)
}

export function createCanGeometries(segments = 96) {
  const R = CAN.radius

  // label body: open cylinder, u = 0.5 faces +Z (the camera)
  const label = new THREE.CylinderGeometry(R, R, CAN.labelHeight, segments, 1, true, Math.PI, Math.PI * 2)
  label.translate(0, (CAN.labelTop + CAN.labelBottom) / 2, 0)

  // shoulder, neck and rim curl (bare aluminium)
  const top = new THREE.LatheGeometry(
    smoothProfile(
      [
        [R, CAN.labelTop],
        [R, CAN.labelTop + 0.04],
        [0.515, 1.07],
        [0.47, 1.16],
        [0.445, 1.215],
        [0.44, 1.255],
        [0.452, 1.29],
        [0.455, 1.312],
        [0.443, 1.326],
        [0.428, 1.318],
        [0.42, 1.3],
        [0.41, 1.262],
        [0.4, 1.248],
        [0.388, 1.256],
      ],
      90,
    ),
    segments,
  )

  // domed base with standing ring
  const bottom = new THREE.LatheGeometry(
    smoothProfile(
      [
        [0.0, -1.235],
        [0.18, -1.24],
        [0.3, -1.27],
        [0.37, -1.318],
        [0.405, -1.338],
        [0.44, -1.334],
        [0.475, -1.305],
        [0.505, -1.255],
        [0.524, -1.195],
        [R, -1.15],
        [R, CAN.labelBottom],
      ],
      70,
    ),
    segments,
  )

  // flat lid panel with planar UVs for the bump map
  const lid = new THREE.CircleGeometry(0.392, segments)
  lid.rotateX(-Math.PI / 2)
  lid.translate(0, CAN.lidY, 0)

  // pull tab: rounded body with finger hole, lying on the lid
  const tabShape = new THREE.Shape()
  roundedRect(tabShape, -0.1, -0.095, 0.4, 0.19, 0.09)
  const hole = new THREE.Path()
  roundedRect(hole, 0.07, -0.058, 0.2, 0.116, 0.055, true)
  tabShape.holes.push(hole)
  const slot = new THREE.Path()
  roundedRect(slot, -0.065, -0.05, 0.035, 0.1, 0.015, true)
  tabShape.holes.push(slot)
  const tab = new THREE.ExtrudeGeometry(tabShape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.006,
    bevelSegments: 3,
    curveSegments: 24,
  })
  tab.rotateX(-Math.PI / 2)
  // tab points away from the viewer, rivet sits at the lid centre
  tab.rotateY(Math.PI / 2)
  tab.translate(0, CAN.lidY + 0.012, 0.0)

  const rivet = new THREE.CylinderGeometry(0.03, 0.034, 0.02, 24)
  rivet.translate(0, CAN.lidY + 0.018, 0)

  return { label, top, bottom, lid, tab, rivet }
}

function roundedRect(path, x, y, w, h, r, reverse = false) {
  const pts = [
    [x + r, y],
    [x + w - r, y],
    [x + w, y, x + w, y + r],
    [x + w, y + h - r],
    [x + w, y + h, x + w - r, y + h],
    [x + r, y + h],
    [x, y + h, x, y + h - r],
    [x, y + r],
    [x, y, x + r, y],
  ]
  if (!reverse) {
    path.moveTo(pts[0][0], pts[0][1])
    for (const p of pts.slice(1)) {
      if (p.length === 2) path.lineTo(p[0], p[1])
      else path.quadraticCurveTo(p[0], p[1], p[2], p[3])
    }
  } else {
    // holes go the other way round
    path.moveTo(x + r, y)
    path.quadraticCurveTo(x, y, x, y + r)
    path.lineTo(x, y + h - r)
    path.quadraticCurveTo(x, y + h, x + r, y + h)
    path.lineTo(x + w - r, y + h)
    path.quadraticCurveTo(x + w, y + h, x + w, y + h - r)
    path.lineTo(x + w, y + r)
    path.quadraticCurveTo(x + w, y, x + w - r, y)
    path.lineTo(x + r, y)
  }
}
