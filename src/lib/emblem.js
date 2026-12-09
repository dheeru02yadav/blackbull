// The BLACKBULL emblem: two angular, faceted bull heads squaring up to each
// other with a lightning bolt between them, inside a broken ring.
// One set of SVG path strings feeds both the HTML logo (<svg>) and the can
// label (canvas Path2D), so the mark is identical everywhere.

// A charging bull head in profile, facing right, in a 100 x 90 box.
export const BULL_PATH =
  'M0 42 L18 32 L36 29 L42 27 C46 16 54 8 68 3 C59 12 55 19 53 27 L61 30 L77 44 L90 61 L98 70 L92 79 L80 78 L71 86 L57 79 L41 83 L21 76 L0 81 Z M63 45 L73 48 L65 52 Z'
export const EAR_PATH = 'M37 30 L26 19 L44 28 Z'
// Facet lines that give the head its cut-metal look.
export const FACET_PATH = 'M36 29 L48 50 L41 83 M48 50 L77 44 M48 50 L71 86 M61 30 L48 50'

export const EMBLEM_W = 260
export const EMBLEM_H = 120
export const BOLT_PATH = 'M137 12 L115 66 L128 66 L119 110 L147 50 L134 50 L144 12 Z'
export const RING = { cx: 130, cy: 62, r: 47 }

/**
 * Draw the emblem on a canvas context, centred at (x, y), `w` wide.
 * `ink` decides the fill for each part so the same call can paint the colour
 * pass and the roughness/metalness pass of a label.
 */
export function drawEmblem(ctx, x, y, w, ink) {
  const s = w / EMBLEM_W
  const bull = new Path2D(BULL_PATH)
  const ear = new Path2D(EAR_PATH)
  const facets = new Path2D(FACET_PATH)
  ctx.save()
  ctx.translate(x - (EMBLEM_W * s) / 2, y - (EMBLEM_H * s) / 2)
  ctx.scale(s, s)

  // broken ring behind the bulls
  ctx.lineWidth = 7
  ctx.strokeStyle = ink('ring')
  ctx.beginPath()
  ctx.arc(RING.cx, RING.cy, RING.r, Math.PI * 0.62, Math.PI * 2.38)
  ctx.stroke()

  const head = (mirror) => {
    ctx.save()
    if (mirror) {
      ctx.translate(EMBLEM_W - 6, 16)
      ctx.scale(-1, 1)
    } else {
      ctx.translate(6, 16)
    }
    ctx.fillStyle = ink('bull')
    ctx.fill(bull, 'evenodd')
    ctx.fill(ear)
    ctx.lineWidth = 1.6
    ctx.strokeStyle = ink('facet')
    ctx.stroke(facets)
    ctx.restore()
  }
  head(false)
  head(true)

  ctx.fillStyle = ink('bolt')
  ctx.fill(new Path2D(BOLT_PATH))
  ctx.restore()
}
