// Procedural can labels. Every flavour is painted twice on two canvases with
// the same drawing code:
//   colour pass -> the printed artwork (sRGB map)
//   orm pass    -> R = glow mask, G = roughness, B = metalness (linear)
// so bare-aluminium stripes really are metal, matte inks really are matte,
// and neon inks can glow. The label wraps the full 360° of the body:
// u = 0.5 faces the camera, u = 0 / 1 is the back seam.
import * as THREE from 'three'
import { drawEmblem } from '../../lib/emblem'
import { CAN } from './canGeometry'

export const LABEL_ASPECT = (2 * Math.PI * CAN.radius) / CAN.labelHeight

const ANTON = 'Anton, Impact, "Arial Narrow", sans-serif'
const ARCHIVO = '"Archivo Variable", "Archivo", Arial, sans-serif'

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const orm = ({ g = 0, r = 0.3, m = 0.2 }) =>
  `rgb(${Math.round(g * 255)},${Math.round(r * 255)},${Math.round(m * 255)})`

// Material vocabulary for the orm pass
const SILVER = { r: 0.14, m: 1 }
const SATIN_SILVER = { r: 0.3, m: 1 }
const METAL_INK = { r: 0.2, m: 0.78 }
const WHITE_INK = { r: 0.32, m: 0.05 }

// Per-flavour print palette
const PRINT = {
  original: { word1: '#f4f7fb', word2: '#2a95ff', bull: 'silver', small: '#c8d4e4', name: '#2a95ff' },
  zero: { word1: '#f2f5f2', word2: '#39ff6a', bull: 'silver', small: '#b8c8bc', name: '#39ff6a' },
  tropical: { word1: '#fff6ea', word2: '#ff8a1f', bull: 'silver', small: '#f3d9bd', name: '#ffb02e' },
  berry: { word1: '#f6f0ff', word2: '#b45cff', bull: 'silver', small: '#dcc8f0', name: '#ff3dbb' },
  ice: { word1: '#0d1828', word2: '#1f8fd8', bull: 'navy', small: '#20324a', name: '#1f8fd8' },
}

const TAG = {
  original: 'ENERGY DRINK',
  zero: 'ZERO SUGAR',
  tropical: 'TROPICAL ENERGY',
  berry: 'DARK BERRY ENERGY',
  ice: 'ICE COLD ENERGY',
}

/** Draw one label pass. Coordinates are in colour-canvas pixels. */
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

function printFor(f) {
  if (PRINT[f.id]) return PRINT[f.id]
  if (f.art === 'frost') return { word1: '#0d1828', word2: f.palette[3], bull: 'navy', small: '#20324a', name: f.palette[3] }
  return { word1: '#f6f7fa', word2: f.accent, bull: 'silver', small: '#d0d5dc', name: f.accent2 }
}

function drawLabel(ctx, f, pass, W, H) {
  const col = pass === 'color'
  const p = printFor(f)
  const base = { r: f.label.rough, m: f.label.metal }
  // ink(colourStyle, ormMaterial): picks the right style for this pass
  const ink = (c, o = base) => (col ? (typeof c === 'function' ? c(ctx) : c) : orm(o))
  const cx = W * 0.5
  const R = rng(f.id.length * 977 + f.id.charCodeAt(0) * 31)

  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // 1. base coat
  ctx.fillStyle = ink(f.label.base)
  ctx.fillRect(0, 0, W, H)

  // 2. flavour artwork
  ART[ART_ALIAS[f.art] || f.art || f.id]({ ctx, col, ink, W, H, cx, R, f, base })

  // 3. diagonal speed stripes across the front (accent band + bare metal pin line)
  const band = (x0, x1, w, style, o) => {
    ctx.fillStyle = ink(style, o)
    ctx.beginPath()
    ctx.moveTo(x0, H)
    ctx.lineTo(x0 + w, H)
    ctx.lineTo(x1 + w, 0)
    ctx.lineTo(x1, 0)
    ctx.closePath()
    ctx.fill()
  }
  const stripeA = (c) => {
    const g = c.createLinearGradient(0, H, 0, 0)
    g.addColorStop(0, f.accent)
    g.addColorStop(0.55, f.accent2)
    g.addColorStop(1, f.accent)
    return g
  }
  band(cx - 0.03 * W, cx + 0.085 * W, 0.034 * W, stripeA, METAL_INK)
  band(cx + 0.012 * W, cx + 0.127 * W, 0.007 * W, '#d9dee5', SILVER)
  band(cx - 0.06 * W, cx + 0.055 * W, 0.004 * W, '#d9dee5', SILVER)

  // 4. vertical wordmark, reading bottom -> top
  const wx = cx - 0.068 * W
  ctx.save()
  ctx.translate(wx, H * 0.5)
  ctx.rotate(-Math.PI / 2)
  let F = H * 0.2
  ctx.font = `${F}px ${ANTON}`
  const total = ctx.measureText('BLACKBULL').width
  F *= (H * 0.86) / total
  ctx.font = `${F}px ${ANTON}`
  const wBlack = ctx.measureText('BLACK').width
  const wBull = ctx.measureText('BULL').width
  const start = -(wBlack + wBull) / 2
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  if (col) {
    ctx.shadowColor = 'rgba(0,0,0,0.55)'
    ctx.shadowBlur = F * 0.08
  }
  ctx.fillStyle = ink(p.word1, WHITE_INK)
  ctx.fillText('BLACK', start, 0)
  ctx.fillStyle = ink(p.word2, f.id === 'zero' ? { g: 0.55, r: 0.4, m: 0.1 } : METAL_INK)
  ctx.fillText('BULL', start + wBlack, 0)
  ctx.shadowBlur = 0
  // fine print beside the wordmark
  ctx.font = `600 ${H * 0.026}px ${ARCHIVO}`
  ctx.fillStyle = ink(p.small, WHITE_INK)
  ctx.textAlign = 'center'
  setSpacing(ctx, H * 0.006)
  ctx.fillText(`PREMIUM ENERGY  •  250 ML`, 0, F * 0.52)
  setSpacing(ctx, 0)
  ctx.restore()

  // 5. emblem over a dark backing disc
  const ex = cx + 0.098 * W
  const ey = H * 0.42
  const ew = 0.16 * W
  if (col) {
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, ew * 0.55)
    g.addColorStop(0, f.id === 'ice' ? 'rgba(220,232,244,0.9)' : 'rgba(0,0,0,0.75)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(ex - ew, ey - ew, ew * 2, ew * 2)
  }
  const silverBull = (c) => {
    const g = c.createLinearGradient(0, 0, 0, 110)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.5, '#b9c2cc')
    g.addColorStop(1, '#7d8792')
    return g
  }
  drawEmblem(ctx, ex, ey, ew, (part) => {
    if (part === 'ring') return ink(f.accent, f.id === 'zero' ? { g: 0.9, r: 0.35, m: 0.1 } : METAL_INK)
    if (part === 'bull') return p.bull === 'navy' ? ink('#0f1c2e', { r: 0.25, m: 0.4 }) : ink(silverBull, SILVER)
    if (part === 'facet') return ink(p.bull === 'navy' ? '#3d5a7a' : 'rgba(20,26,34,0.55)', SATIN_SILVER)
    return ink(f.accent2, { g: f.label.glow > 0.5 ? 0.9 : 0.35, r: 0.25, m: 0.6 })
  })

  // 6. flavour name + tag under the emblem
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  let nameSize = H * (f.name.length > 6 ? 0.075 : 0.095)
  ctx.font = `${nameSize}px ${ANTON}`
  const nw = ctx.measureText(f.name).width
  if (nw > W * 0.2) {
    nameSize *= (W * 0.2) / nw
    ctx.font = `${nameSize}px ${ANTON}`
  }
  setSpacing(ctx, nameSize * 0.06)
  ctx.fillStyle = ink(p.name, f.id === 'zero' ? { g: 1, r: 0.4, m: 0.1 } : METAL_INK)
  if (col && f.label.glow > 0.5) {
    ctx.shadowColor = p.name
    ctx.shadowBlur = nameSize * 0.35
  }
  ctx.fillText(f.name, ex, H * 0.69)
  ctx.shadowBlur = 0
  ctx.font = `700 ${H * 0.027}px ${ARCHIVO}`
  setSpacing(ctx, H * 0.008)
  ctx.fillStyle = ink(p.small, WHITE_INK)
  ctx.fillText(TAG[f.id] || f.tag || 'ENERGY DRINK', ex, H * 0.74)
  setSpacing(ctx, 0)

  // 7. right side panel: outlined flavour name + taglines
  sidePanel({ ctx, ink, col, f, p, W, H, x: 0.75 * W })
  // 8. left side panel: energy facts
  factsPanel({ ctx, ink, f, p, W, H, x: 0.255 * W })
  // 9. back: nutrition box, barcode, recycling
  backPanel({ ctx, ink, f, p, W, H })

  // 10. bare-metal rims at top and bottom of the print
  ctx.fillStyle = ink('#c9cfd6', SILVER)
  ctx.fillRect(0, 0, W, H * 0.022)
  ctx.fillRect(0, H * 0.978, W, H * 0.022)
  ctx.fillStyle = ink(f.accent, METAL_INK)
  ctx.fillRect(0, H * 0.022, W, H * 0.006)
  ctx.fillRect(0, H * 0.972, W, H * 0.006)

  ctx.restore()
}

function setSpacing(ctx, px) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`
}

function sidePanel({ ctx, ink, col, f, p, W, H, x }) {
  ctx.save()
  ctx.translate(x - 0.03 * W, H * 0.5)
  ctx.rotate(-Math.PI / 2)
  let F = H * 0.3
  ctx.font = `${F}px ${ANTON}`
  const w = ctx.measureText(f.name).width
  F = Math.min(F, (F * H * 0.8) / w)
  ctx.font = `${F}px ${ANTON}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = Math.max(2, F * 0.025)
  ctx.strokeStyle = ink(f.accent, { g: f.label.glow > 0.5 ? 0.8 : 0.2, r: 0.22, m: 0.75 })
  if (col && f.label.glow > 0.5) {
    ctx.shadowColor = f.accent
    ctx.shadowBlur = F * 0.12
  }
  ctx.strokeText(f.name, 0, 0)
  ctx.restore()

  ctx.save()
  ctx.textAlign = 'left'
  const tx = x + 0.02 * W
  ctx.font = `800 ${H * 0.05}px ${ARCHIVO}`
  ctx.fillStyle = ink(p.word1, WHITE_INK)
  let y = H * 0.3
  for (const line of f.lines) {
    const words = line.toUpperCase().split(' ')
    let cur = ''
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w
      if (ctx.measureText(t).width > W * 0.2 && cur) {
        ctx.fillText(cur, tx, y)
        y += H * 0.062
        cur = w
      } else cur = t
    }
    ctx.fillText(cur, tx, y)
    y += H * 0.062
  }
  ctx.fillStyle = ink(f.accent, METAL_INK)
  ctx.fillRect(tx, y - H * 0.02, W * 0.05, H * 0.008)
  ctx.font = `600 ${H * 0.03}px ${ARCHIVO}`
  ctx.fillStyle = ink(p.small, WHITE_INK)
  y += H * 0.05
  for (const n of f.notes) {
    ctx.fillText(`—  ${n.toUpperCase()}`, tx, y)
    y += H * 0.045
  }
  ctx.restore()
}

function factsPanel({ ctx, ink, f, p, W, H, x }) {
  ctx.save()
  ctx.textAlign = 'center'
  // small emblem
  drawEmblem(ctx, x, H * 0.2, W * 0.075, (part) =>
    part === 'bull' || part === 'facet' ? ink(p.small, SATIN_SILVER) : ink(f.accent, METAL_INK),
  )
  ctx.font = `${H * 0.15}px ${ANTON}`
  ctx.fillStyle = ink(p.word1, WHITE_INK)
  ctx.fillText(f.stats[0].v, x - W * 0.018, H * 0.47)
  ctx.font = `${H * 0.05}px ${ANTON}`
  ctx.fillStyle = ink(f.accent, METAL_INK)
  ctx.fillText('MG', x + W * 0.042, H * 0.42)
  ctx.font = `700 ${H * 0.026}px ${ARCHIVO}`
  setSpacing(ctx, H * 0.006)
  ctx.fillStyle = ink(p.small, WHITE_INK)
  ctx.fillText('CAFFEINE PER CAN', x, H * 0.52)
  ctx.fillStyle = ink(f.accent, METAL_INK)
  ctx.fillRect(x - W * 0.04, H * 0.555, W * 0.08, H * 0.006)
  ctx.font = `600 ${H * 0.024}px ${ARCHIVO}`
  ctx.fillStyle = ink(p.small, WHITE_INK)
  const lines = ['VITALISES BODY', 'AND MIND.', '', 'TAURINE  •  B-VITAMINS', 'CAFFEINE  •  ELECTROLYTES']
  lines.forEach((l, i) => ctx.fillText(l, x, H * 0.62 + i * H * 0.04))
  setSpacing(ctx, 0)
  ctx.restore()
}

function backPanel({ ctx, ink, f, p, W, H }) {
  ctx.save()
  // nutrition box
  const bx = W * 0.028
  const bw = W * 0.105
  const by = H * 0.2
  const bh = H * 0.56
  ctx.strokeStyle = ink(p.small, WHITE_INK)
  ctx.lineWidth = Math.max(1.5, H * 0.003)
  ctx.strokeRect(bx, by, bw, bh)
  ctx.font = `800 ${H * 0.028}px ${ARCHIVO}`
  ctx.fillStyle = ink(p.word1, WHITE_INK)
  ctx.textAlign = 'left'
  ctx.fillText('NUTRITION', bx + bw * 0.08, by + H * 0.045)
  ctx.font = `500 ${H * 0.019}px ${ARCHIVO}`
  ctx.fillText('per 250 ml can', bx + bw * 0.08, by + H * 0.075)
  ctx.fillRect(bx + bw * 0.08, by + H * 0.09, bw * 0.84, H * 0.004)
  const rows = [
    ['Energy', f.stats[2].v + ' kcal'],
    ['Fat', '0 g'],
    ['Carbohydrate', f.stats[1].v === '0' ? '1.1 g' : f.stats[1].v + '.5 g'],
    ['of which sugars', f.stats[1].v + ' g'],
    ['Protein', '0 g'],
    ['Salt', '0.25 g'],
    ['Caffeine', f.stats[0].v + ' mg'],
    ['Taurine', '1000 mg'],
    ['Vitamin B6', '2.0 mg'],
    ['Vitamin B12', '2.0 µg'],
  ]
  ctx.font = `500 ${H * 0.021}px ${ARCHIVO}`
  rows.forEach(([k, v], i) => {
    const y = by + H * 0.13 + i * H * 0.04
    ctx.textAlign = 'left'
    ctx.fillText(k, bx + bw * 0.08, y)
    ctx.textAlign = 'right'
    ctx.fillText(v, bx + bw * 0.92, y)
  })

  // barcode
  const R = rng(4242 + f.id.length)
  const gx = W * 0.885
  const gy = H * 0.58
  const gw = W * 0.075
  const gh = H * 0.16
  ctx.fillStyle = ink('#f2f2f2', WHITE_INK)
  ctx.fillRect(gx - gw * 0.08, gy - gh * 0.1, gw * 1.16, gh * 1.35)
  ctx.fillStyle = ink('#0a0a0a', { r: 0.4, m: 0.05 })
  let x = gx
  while (x < gx + gw) {
    const bw2 = (1 + Math.floor(R() * 3)) * W * 0.0007
    ctx.fillRect(x, gy, bw2, gh)
    x += bw2 + (1 + Math.floor(R() * 3)) * W * 0.0007
  }
  ctx.font = `500 ${H * 0.02}px ${ARCHIVO}`
  ctx.textAlign = 'center'
  ctx.fillText('9 501101 53' + (f.index || '01') + '24', gx + gw / 2, gy + gh * 1.18)

  // recycle mark + maker line
  ctx.strokeStyle = ink(p.small, WHITE_INK)
  ctx.lineWidth = H * 0.006
  const rx = W * 0.925
  const ry = H * 0.36
  const rr = H * 0.045
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2
    ctx.beginPath()
    ctx.arc(rx, ry, rr, a + 0.25, a + Math.PI * 0.55)
    ctx.stroke()
    const ax = rx + Math.cos(a + Math.PI * 0.55) * rr
    const ay = ry + Math.sin(a + Math.PI * 0.55) * rr
    ctx.beginPath()
    ctx.arc(ax, ay, H * 0.008, 0, Math.PI * 2)
    ctx.fillStyle = ink(p.small, WHITE_INK)
    ctx.fill()
  }
  ctx.font = `600 ${H * 0.017}px ${ARCHIVO}`
  ctx.fillText('ALUMINIUM • RECYCLE ME', rx, ry + rr * 1.9)
  ctx.fillText('BLACKBULL BEVERAGE CO.', W * 0.08, H * 0.84)
  ctx.fillText('NOT RECOMMENDED FOR CHILDREN', W * 0.08, H * 0.87)
  ctx.restore()
}

/* ---------------------------------------------------------------- artwork */

function circuit({ ctx, ink, R, x0, x1, H, n, style, o, lw }) {
  ctx.strokeStyle = ink(style, o)
  ctx.fillStyle = ink(style, o)
  ctx.lineWidth = lw
  for (let i = 0; i < n; i++) {
    let x = x0 + R() * (x1 - x0)
    let y = H * (0.05 + R() * 0.9)
    ctx.beginPath()
    ctx.moveTo(x, y)
    const segs = 2 + Math.floor(R() * 4)
    for (let s = 0; s < segs; s++) {
      const len = H * (0.03 + R() * 0.12)
      const dir = Math.floor(R() * 3)
      if (dir === 0) y -= len
      else if (dir === 1) {
        x += len * 0.7
        y -= len * 0.7
      } else {
        x += len * 0.7
        y += len * 0.7
      }
      ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, y, lw * 2.2, 0, Math.PI * 2)
    ctx.fill()
  }
}

function hexGrid({ ctx, W, H, size, style, alpha }) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.strokeStyle = style
  ctx.lineWidth = 1.5
  const h = size * Math.sqrt(3)
  for (let row = -1; row < H / h + 1; row++) {
    for (let c = -1; c < W / (size * 1.5) + 1; c++) {
      const x = c * size * 1.5
      const y = row * h + (c % 2 ? h / 2 : 0)
      ctx.beginPath()
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2
        ctx.lineTo(x + Math.cos(a) * size * 0.95, y + Math.sin(a) * size * 0.95)
      }
      ctx.closePath()
      ctx.stroke()
    }
  }
  ctx.restore()
}

function frond(ctx, x, y, len, angle, curl, width) {
  // palm frond: curved spine with leaflets either side
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  const steps = 22
  for (let i = 0; i < steps; i++) {
    const t = i / steps
    const px = t * len
    const py = Math.sin(t * Math.PI * 0.9) * curl * len
    const t2 = (i + 1) / steps
    const qx = t2 * len
    const qy = Math.sin(t2 * Math.PI * 0.9) * curl * len
    const leaf = width * (1 - t * 0.75) * len
    for (const side of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.quadraticCurveTo(px + leaf * 0.5, py + side * leaf * 0.9, qx + leaf * 0.9, qy + side * leaf * 1.15)
      ctx.lineTo(qx, qy)
      ctx.closePath()
      ctx.fill()
    }
  }
  ctx.lineWidth = len * 0.012
  ctx.beginPath()
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    ctx.lineTo(t * len, Math.sin(t * Math.PI * 0.9) * curl * len)
  }
  ctx.stroke()
  ctx.restore()
}

function slice(ctx, ink, x, y, r, rind, flesh, o) {
  ctx.fillStyle = ink(rind, o)
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = ink(flesh, o)
  const seg = 9
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2 + 0.05
    const a1 = ((i + 1) / seg) * Math.PI * 2 - 0.05
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.arc(x, y, r * 0.84, a0, a1)
    ctx.closePath()
    ctx.fill()
  }
}

function snowflake(ctx, x, y, r) {
  ctx.beginPath()
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2
    const ex = x + Math.cos(a) * r
    const ey = y + Math.sin(a) * r
    ctx.moveTo(x, y)
    ctx.lineTo(ex, ey)
    for (const t of [0.45, 0.7]) {
      const bx = x + Math.cos(a) * r * t
      const by = y + Math.sin(a) * r * t
      for (const s of [-1, 1]) {
        ctx.moveTo(bx, by)
        ctx.lineTo(bx + Math.cos(a + s * 0.7) * r * 0.28, by + Math.sin(a + s * 0.7) * r * 0.28)
      }
    }
  }
  ctx.stroke()
}

const ART = {
  original({ ctx, col, ink, W, H, cx, R, f }) {
    if (col) {
      const g = ctx.createRadialGradient(cx + 0.1 * W, H * 0.45, 0, cx + 0.1 * W, H * 0.45, W * 0.3)
      g.addColorStop(0, rgba(f.glow, 0.5))
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
      hexGrid({ ctx, W, H, size: H * 0.05, style: f.accent, alpha: 0.07 })
    }
    ctx.save()
    ctx.globalAlpha = 0.7
    circuit({ ctx, ink, R, x0: cx + 0.04 * W, x1: cx + 0.22 * W, H, n: 46, style: f.accent, o: { g: 0.25, r: 0.2, m: 0.8 }, lw: H * 0.0045 })
    ctx.globalAlpha = 0.35
    circuit({ ctx, ink, R, x0: 0.15 * W, x1: 0.35 * W, H, n: 30, style: f.accent, o: { r: 0.22, m: 0.7 }, lw: H * 0.0035 })
    ctx.restore()
  },

  zero({ ctx, col, ink, W, H, cx, f }) {
    if (col) {
      ctx.save()
      ctx.globalAlpha = 0.07
      ctx.fillStyle = '#ffffff'
      for (let y = 0; y < H; y += H * 0.008) ctx.fillRect(0, y, W, H * 0.002)
      ctx.globalAlpha = 0.12
      ctx.fillStyle = f.accent
      for (let x = 0; x < W; x += W * 0.025) ctx.fillRect(x, 0, 1.5, H)
      ctx.restore()
    }
    // giant neon zero ring around the emblem
    ctx.save()
    ctx.lineWidth = W * 0.016
    ctx.strokeStyle = ink(f.accent, { g: 1, r: 0.4, m: 0.1 })
    if (col) {
      ctx.shadowColor = f.accent
      ctx.shadowBlur = W * 0.012
    }
    ctx.beginPath()
    ctx.ellipse(cx + 0.098 * W, H * 0.47, W * 0.105, H * 0.4, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.lineWidth = W * 0.003
    ctx.beginPath()
    ctx.ellipse(cx + 0.098 * W, H * 0.47, W * 0.122, H * 0.44, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
    // aggressive slash cuts
    ctx.fillStyle = ink(f.accent2, { g: 0.7, r: 0.4, m: 0.1 })
    for (let i = 0; i < 4; i++) {
      const x = cx - 0.2 * W + i * 0.022 * W
      ctx.beginPath()
      ctx.moveTo(x, H * 0.9)
      ctx.lineTo(x + 0.012 * W, H * 0.9)
      ctx.lineTo(x + 0.03 * W, H * 0.8)
      ctx.lineTo(x + 0.018 * W, H * 0.8)
      ctx.fill()
    }
    // repeated stencil column on the far side
    ctx.save()
    ctx.globalAlpha = 0.2
    ctx.fillStyle = ink(f.accent, { r: 0.5, m: 0.1 })
    ctx.font = `${H * 0.06}px ${ANTON}`
    ctx.textAlign = 'center'
    for (let i = 0; i < 12; i++) ctx.fillText(f.id === 'zero' ? '0 SUGAR' : f.name.split(' ')[0], 0.42 * W, H * 0.1 + i * H * 0.075)
    ctx.restore()
  },

  tropical({ ctx, col, ink, W, H, cx, R, f }) {
    if (col) {
      // sunburst behind the emblem
      ctx.save()
      ctx.translate(cx + 0.098 * W, H * 0.42)
      ctx.globalAlpha = 0.16
      ctx.fillStyle = f.accent2
      for (let i = 0; i < 24; i++) {
        ctx.rotate((Math.PI * 2) / 24)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(W * 0.5, -W * 0.03)
        ctx.lineTo(W * 0.5, W * 0.03)
        ctx.fill()
      }
      ctx.restore()
    }
    // wavy orange-gold band around the lower can
    const grad = (c) => {
      const g = c.createLinearGradient(0, H, 0, H * 0.5)
      g.addColorStop(0, f.palette ? f.palette[1] : '#ff4d1f')
      g.addColorStop(0.5, f.accent)
      g.addColorStop(1, f.accent2)
      return g
    }
    ctx.fillStyle = ink(grad, { r: 0.24, m: 0.72 })
    ctx.beginPath()
    ctx.moveTo(0, H)
    for (let x = 0; x <= W; x += W / 200) {
      const t = (x / W) * Math.PI * 2
      ctx.lineTo(x, H * 0.68 + Math.sin(t * 3) * H * 0.05 + Math.sin(t * 7 + 1) * H * 0.02)
    }
    ctx.lineTo(W, H)
    ctx.closePath()
    ctx.fill()
    // fruit slices sitting in the band
    const sl = f.id === 'tropical' ? ['#ffd27a', '#ff9a1f', '#fff0b8', '#ffcc33', '#ff7a18'] : [f.palette[6], f.palette[2], f.palette[4], f.palette[1], f.palette[3]]
    slice(ctx, ink, cx - 0.17 * W, H * 0.84, H * 0.09, sl[0], sl[1], { r: 0.3, m: 0.4 })
    slice(ctx, ink, 0.66 * W, H * 0.9, H * 0.11, sl[2], sl[3], { r: 0.3, m: 0.4 })
    slice(ctx, ink, 0.18 * W, H * 0.88, H * 0.08, sl[0], sl[4], { r: 0.3, m: 0.4 })
    // black palm fronds cutting through
    ctx.fillStyle = ink('#070403', { r: 0.35, m: 0.1 })
    ctx.strokeStyle = ink('#070403', { r: 0.35, m: 0.1 })
    const fr = [
      [cx + 0.2 * W, H * 1.02, H * 0.6, -2.3, 0.18],
      [cx + 0.24 * W, H * 1.05, H * 0.5, -1.4, -0.16],
      [cx - 0.22 * W, H * 1.04, H * 0.55, -1.1, 0.2],
      [0.85 * W, H * 1.03, H * 0.45, -2.0, 0.15],
      [0.05 * W, H * 1.03, H * 0.5, -1.3, -0.14],
    ]
    for (const [x, y, len, a, c] of fr) frond(ctx, x, y, len, a, c, 0.06)
    // fine orange fronds on the dark upper half
    ctx.save()
    ctx.globalAlpha = 0.45
    ctx.fillStyle = ink(f.accent, { r: 0.25, m: 0.6 })
    ctx.strokeStyle = ink(f.accent, { r: 0.25, m: 0.6 })
    frond(ctx, cx - 0.2 * W, H * 0.02, H * 0.42, 0.7, 0.14, 0.05)
    frond(ctx, cx + 0.3 * W, H * -0.02, H * 0.4, 2.4, -0.15, 0.05)
    ctx.restore()
    // gold speckles
    if (col) {
      ctx.fillStyle = rgba(f.accent2, 0.5)
      for (let i = 0; i < 160; i++) ctx.fillRect(R() * W, R() * H * 0.6, 3, 3)
    }
  },

  berry({ ctx, col, ink, W, H, cx, R, f }) {
    if (col) {
      for (const [x, y, r, c] of [
        [cx + 0.1 * W, H * 0.45, W * 0.22, rgba(f.accent, 0.5)],
        [0.75 * W, H * 0.8, W * 0.15, rgba(f.accent2, 0.25)],
        [0.2 * W, H * 0.3, W * 0.12, rgba(f.accent, 0.3)],
      ]) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, c)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
      }
    }
    // magenta swirls
    ctx.strokeStyle = ink(f.accent2, { g: 0.35, r: 0.22, m: 0.75 })
    for (let i = 0; i < 7; i++) {
      ctx.lineWidth = H * (0.004 + R() * 0.01)
      ctx.globalAlpha = 0.5 + R() * 0.4
      ctx.beginPath()
      const y = H * (0.1 + R() * 0.8)
      ctx.moveTo(-10, y)
      ctx.bezierCurveTo(W * 0.3, y - H * (0.3 * R()), W * 0.6, y + H * 0.4 * (R() - 0.5), W + 10, y)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    // berry clusters
    const berry = (x, y, r) => {
      const g = (c) => {
        const gg = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r)
        gg.addColorStop(0, f.id === 'berry' ? '#d98cff' : f.accent2)
        gg.addColorStop(0.35, f.accent)
        gg.addColorStop(1, f.id === 'berry' ? '#2a0748' : f.palette[0])
        return gg
      }
      ctx.fillStyle = ink(g, { r: 0.18, m: 0.65 })
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = ink('rgba(255,255,255,0.85)', { r: 0.1, m: 0.2 })
      ctx.beginPath()
      ctx.arc(x - r * 0.35, y - r * 0.38, r * 0.16, 0, Math.PI * 2)
      ctx.fill()
    }
    const cluster = (x, y, s) => {
      for (let i = 0; i < 9; i++) {
        const a = R() * Math.PI * 2
        const d = R() * s * 1.4
        berry(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, s * (0.45 + R() * 0.25))
      }
    }
    cluster(cx + 0.19 * W, H * 0.82, H * 0.06)
    cluster(cx - 0.19 * W, H * 0.16, H * 0.05)
    cluster(0.9 * W, H * 0.15, H * 0.045)
    cluster(0.33 * W, H * 0.86, H * 0.05)
    // sparks
    ctx.fillStyle = ink(f.accent2, { g: 1, r: 0.3, m: 0.2 })
    for (let i = 0; i < 40; i++) {
      const x = R() * W
      const y = R() * H
      const s = H * (0.004 + R() * 0.01)
      ctx.beginPath()
      ctx.moveTo(x, y - s * 2)
      ctx.lineTo(x + s * 0.4, y)
      ctx.lineTo(x, y + s * 2)
      ctx.lineTo(x - s * 0.4, y)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(x - s * 2, y)
      ctx.lineTo(x, y + s * 0.4)
      ctx.lineTo(x + s * 2, y)
      ctx.lineTo(x, y - s * 0.4)
      ctx.fill()
    }
  },

  ice({ ctx, col, ink, W, H, cx, R, f }) {
    // brushed silver upper body
    const silver = (c) => {
      const g = c.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, '#eef4fa')
      g.addColorStop(0.5, '#c4d2e0')
      g.addColorStop(1, '#9fb4c8')
      return g
    }
    ctx.fillStyle = ink(silver, { r: 0.2, m: 1 })
    ctx.fillRect(0, 0, W, H)
    if (col) {
      ctx.save()
      ctx.globalAlpha = 0.08
      ctx.fillStyle = '#ffffff'
      for (let i = 0; i < 500; i++) ctx.fillRect(0, R() * H, W, 1)
      ctx.restore()
    }
    // dark glacier band with cracked ice edge
    const navy = (c) => {
      const g = c.createLinearGradient(0, H * 0.55, 0, H)
      g.addColorStop(0, f.id === 'ice' ? '#16304d' : f.palette[3])
      g.addColorStop(1, '#070d18')
      return g
    }
    ctx.fillStyle = ink(navy, { r: 0.24, m: 0.35 })
    ctx.beginPath()
    ctx.moveTo(0, H)
    let x = 0
    while (x < W) {
      ctx.lineTo(x, H * (0.62 + R() * 0.12))
      x += W * (0.01 + R() * 0.02)
    }
    ctx.lineTo(W, H * 0.68)
    ctx.lineTo(W, H)
    ctx.closePath()
    ctx.fill()
    // crack lines in the silver
    ctx.strokeStyle = ink(f.id === 'ice' ? 'rgba(60,140,210,0.55)' : rgba(f.accent, 0.55), { r: 0.12, m: 1 })
    ctx.lineWidth = H * 0.0025
    for (let i = 0; i < 40; i++) {
      let px = R() * W
      let py = R() * H * 0.6
      ctx.beginPath()
      ctx.moveTo(px, py)
      for (let s = 0; s < 4; s++) {
        px += (R() - 0.5) * H * 0.12
        py += (R() - 0.3) * H * 0.08
        ctx.lineTo(px, py)
      }
      ctx.stroke()
    }
    // snowflakes
    ctx.strokeStyle = ink('rgba(255,255,255,0.9)', { g: 0.35, r: 0.15, m: 0.6 })
    ctx.lineWidth = H * 0.004
    for (let i = 0; i < 18; i++) {
      snowflake(ctx, R() * W, H * (0.72 + R() * 0.22), H * (0.02 + R() * 0.035))
    }
    ctx.strokeStyle = ink(f.id === 'ice' ? 'rgba(31,143,216,0.6)' : rgba(f.accent, 0.6), { r: 0.15, m: 0.9 })
    for (let i = 0; i < 10; i++) {
      snowflake(ctx, R() * W, H * (0.08 + R() * 0.5), H * (0.02 + R() * 0.03))
    }
    // frost speckle along the top
    if (col) {
      for (let i = 0; i < 1400; i++) {
        const y = Math.pow(R(), 3) * H * 0.3
        ctx.fillStyle = `rgba(255,255,255,${0.25 + R() * 0.5})`
        ctx.fillRect(R() * W, y + H * 0.03, 2, 2)
      }
    }
    // accent stripe is light on this can
    void f
  },
}

const ART_ALIAS = { circuit: 'original', neon: 'zero', fronds: 'tropical', berries: 'berry', frost: 'ice' }

ART.waves = ({ ctx, col, ink, W, H, R, f }) => {
  // flowing metallic ribbons in the flavour palette
  const P = f.palette
  for (let b = 0; b < 6; b++) {
    const y0 = H * (0.15 + b * 0.14)
    const amp = H * (0.04 + R() * 0.05)
    const freq = 2 + Math.floor(R() * 3)
    const th = H * (0.03 + R() * 0.05)
    ctx.fillStyle = ink(P[1 + (b % 5)], { g: b === 2 ? 0.3 : 0, r: 0.22, m: 0.72 })
    ctx.globalAlpha = 0.55 + R() * 0.35
    ctx.beginPath()
    for (let x = 0; x <= W; x += W / 160) {
      const t = (x / W) * Math.PI * 2 * freq
      ctx.lineTo(x, y0 + Math.sin(t + b) * amp)
    }
    for (let x = W; x >= 0; x -= W / 160) {
      const t = (x / W) * Math.PI * 2 * freq
      ctx.lineTo(x, y0 + Math.sin(t + b + 0.4) * amp + th)
    }
    ctx.closePath()
    ctx.fill()
  }
  ctx.globalAlpha = 1
  if (col) {
    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, 'rgba(0,0,0,0.35)')
    g.addColorStop(0.5, 'rgba(0,0,0,0)')
    g.addColorStop(1, 'rgba(0,0,0,0.35)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
  }
}

ART.bubbles = ({ ctx, col, ink, W, H, R, f }) => {
  const P = f.palette
  if (col) {
    const g = ctx.createLinearGradient(0, H, 0, 0)
    g.addColorStop(0, rgba(P[1], 0.7))
    g.addColorStop(0.6, rgba(P[3], 0.15))
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
  }
  for (let i = 0; i < 140; i++) {
    const x = R() * W
    const y = H * Math.pow(R(), 0.7)
    const r = H * (0.006 + Math.pow(R(), 3) * 0.05)
    ctx.lineWidth = Math.max(1.5, r * 0.18)
    ctx.strokeStyle = ink(P[2 + (i % 4)], { r: 0.2, m: 0.75 })
    ctx.globalAlpha = 0.45 + R() * 0.5
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    if (R() > 0.6) {
      ctx.fillStyle = ink(P[1 + (i % 5)], { r: 0.2, m: 0.7 })
      ctx.fill()
    } else ctx.stroke()
  }
  ctx.globalAlpha = 1
}

/* ----------------------------------------------------------- texture API */

/** Build the colour + orm textures for one flavour. */
export function createLabelTextures(f, width = 2048, anisotropy = 8, aspect = LABEL_ASPECT) {
  const W = width
  const H = Math.round(W / aspect)
  const color = document.createElement('canvas')
  color.width = W
  color.height = H
  drawLabel(color.getContext('2d'), f, 'color', W, H)

  const o = document.createElement('canvas')
  o.width = W / 2
  o.height = Math.round(H / 2)
  const octx = o.getContext('2d')
  octx.scale(0.5, 0.5)
  drawLabel(octx, f, 'orm', W, H)

  const map = new THREE.CanvasTexture(color)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = anisotropy
  map.wrapS = THREE.RepeatWrapping
  const ormTex = new THREE.CanvasTexture(o)
  ormTex.colorSpace = THREE.NoColorSpace
  ormTex.anisotropy = anisotropy
  ormTex.wrapS = THREE.RepeatWrapping
  return { map, orm: ormTex, canvas: color }
}

/** Tangent-space normal map of scattered condensation droplets. */
export function createDropletNormalMap(size = 512, seed = 7) {
  const R = rng(seed)
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  ctx.fillStyle = 'rgb(128,128,255)'
  ctx.fillRect(0, 0, size, size)
  // one droplet sprite encoded as a hemisphere normal
  const S = 64
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = S
  const sctx = sprite.getContext('2d')
  const img = sctx.createImageData(S, S)
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (x + 0.5) / (S / 2) - 1
      const dy = (y + 0.5) / (S / 2) - 1
      const d2 = dx * dx + dy * dy
      const i = (y * S + x) * 4
      if (d2 >= 1) {
        img.data[i + 3] = 0
        continue
      }
      const nz = Math.sqrt(1 - d2)
      img.data[i] = (dx * 0.5 + 0.5) * 255
      img.data[i + 1] = (-dy * 0.5 + 0.5) * 255
      img.data[i + 2] = nz * 255
      img.data[i + 3] = 255
    }
  }
  sctx.putImageData(img, 0, 0)
  for (let i = 0; i < 520; i++) {
    const r = size * (0.004 + Math.pow(R(), 3) * 0.022)
    const x = R() * size
    const y = R() * size
    const stretch = 1 + R() * 0.5
    ctx.drawImage(sprite, x - r, y - r * stretch, r * 2, r * 2 * stretch)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.NoColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 2.5)
  return tex
}

/** Bump map for the lid panel: rings, score line of the opening, rivet. */
export function createLidBumpMap(size = 512) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  const s = size / 2
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)
  ctx.translate(s, s)
  ctx.strokeStyle = '#a8a8a8'
  ctx.lineWidth = size * 0.012
  for (const r of [0.93, 0.86]) {
    ctx.beginPath()
    ctx.arc(0, 0, s * r, 0, Math.PI * 2)
    ctx.stroke()
  }
  // the opening score (teardrop) toward +y in texture = toward the front
  ctx.strokeStyle = '#5a5a5a'
  ctx.lineWidth = size * 0.008
  ctx.beginPath()
  ctx.moveTo(-s * 0.2, s * 0.12)
  ctx.quadraticCurveTo(-s * 0.36, s * 0.68, 0, s * 0.74)
  ctx.quadraticCurveTo(s * 0.36, s * 0.68, s * 0.2, s * 0.12)
  ctx.quadraticCurveTo(0, s * 0.02, -s * 0.2, s * 0.12)
  ctx.stroke()
  // raised panel around opening
  ctx.strokeStyle = '#9a9a9a'
  ctx.lineWidth = size * 0.02
  ctx.beginPath()
  ctx.ellipse(0, s * 0.42, s * 0.36, s * 0.42, 0, 0, Math.PI * 2)
  ctx.stroke()
  // rivet
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.08)
  g.addColorStop(0, '#d0d0d0')
  g.addColorStop(1, '#808080')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, s * 0.08, 0, Math.PI * 2)
  ctx.fill()
  // embossed letters on the far side
  ctx.fillStyle = '#9c9c9c'
  ctx.font = `700 ${size * 0.05}px ${ARCHIVO}`
  ctx.textAlign = 'center'
  ctx.fillText('BLACKBULL', 0, -s * 0.55)
  ctx.font = `600 ${size * 0.03}px ${ARCHIVO}`
  ctx.fillText('RECYCLE • 250 ML', 0, -s * 0.45)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.NoColorSpace
  return tex
}

/** Fine noise used as a roughness variation map on bare aluminium. */
export function createBrushedMap(size = 256, seed = 3) {
  const R = rng(seed)
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  // G = roughness, B = metalness (orm convention)
  for (let y = 0; y < size; y++) {
    const v = 0.17 + R() * 0.1
    ctx.fillStyle = `rgb(0,${Math.round(v * 255)},255)`
    ctx.fillRect(0, y, size, 1)
  }
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = `rgba(0,${Math.round((0.12 + R() * 0.25) * 255)},255,0.5)`
    ctx.fillRect(R() * size, R() * size, R() * 40, 1)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.NoColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}
