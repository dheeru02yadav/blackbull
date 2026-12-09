// The extended BLACKBULL range: 20 more flavours across 8 pack formats.
// Palettes are derived from one base colour so every flavour gets a
// coherent 7-colour set (no clashing hand-picked hues).

export const FORMATS = {
  slim250: { name: 'Slim can', size: '250 ml', kind: 'can' },
  can355: { name: 'Classic can', size: '355 ml', kind: 'can' },
  tall500: { name: 'Tall can', size: '500 ml', kind: 'can' },
  glass330: { name: 'Long-neck glass', size: '330 ml', kind: 'glass' },
  contour275: { name: 'Contour glass', size: '275 ml', kind: 'glass' },
  sport500: { name: 'Sport bottle', size: '500 ml', kind: 'plastic' },
  shot60: { name: 'Energy shot', size: '60 ml', kind: 'plastic' },
  pouch200: { name: 'Stand-up pouch', size: '200 ml', kind: 'pouch' },
}

/* ------------------------------------------------------------ colour math */
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
  }
  return [h, s, l]
}
export function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360
  s = Math.max(0, Math.min(1, s))
  l = Math.max(0, Math.min(1, l))
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  const to = (x) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0')
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`
}

/** 7 harmonious colours from one base: deep, base, two analogues, light, accent, tint. */
export function makePalette(base) {
  const [h, s, l] = hexToHsl(base)
  const S = Math.max(0.6, s)
  return [
    hsl(h, S * 0.7, 0.09),
    hsl(h, S, Math.min(0.58, Math.max(0.45, l))),
    hsl(h + 28, S, 0.56),
    hsl(h - 28, S * 0.95, 0.5),
    hsl(h + 8, S * 0.9, 0.72),
    hsl(h + 180, S * 0.75, 0.55),
    hsl(h, S * 0.6, 0.93),
  ]
}

/* --------------------------------------------------------------- flavours */
const R = [
  ['mango-rush', 'MANGO RUSH', '#ffb000', 'tall500', 'fronds', 'Ripe Alphonso mango with a sunny, sticky-sweet rush.', ['Alphonso mango', 'Orange blossom', 'Sunny finish']],
  ['watermelon', 'WATERMELON STRIKE', '#ff3b5c', 'can355', 'bubbles', 'Juicy summer watermelon with a cool cucumber snap.', ['Watermelon', 'Cucumber', 'Sea salt']],
  ['cherry-bolt', 'CHERRY BOLT', '#e0002f', 'glass330', 'circuit', 'Black cherry and cola spice, struck by lightning.', ['Black cherry', 'Cola spice', 'Vanilla']],
  ['blue-razz', 'BLUE RAZZ', '#2f6bff', 'sport500', 'neon', 'Electric blue raspberry, tart, loud and unapologetic.', ['Blue raspberry', 'Lemon sherbet', 'Fizz']],
  ['peach-storm', 'PEACH STORM', '#ff8f5a', 'pouch200', 'waves', 'Soft white peach that hits like summer thunder.', ['White peach', 'Apricot', 'Honey']],
  ['lemon-volt', 'LEMON VOLT', '#f2e600', 'shot60', 'neon', 'A concentrated Sicilian-lemon jolt in one sharp shot.', ['Sicilian lemon', 'Lime peel', 'Ginger']],
  ['grape-thunder', 'GRAPE THUNDER', '#7b2cff', 'slim250', 'berries', 'Dark Concord grape with a rumbling, juicy body.', ['Concord grape', 'Blackberry', 'Plum']],
  ['coco-lime', 'COCO LIME', '#7ddc4f', 'contour275', 'frost', 'Creamy coconut water and a cold squeeze of lime.', ['Coconut water', 'Key lime', 'Mint']],
  ['dragon-fruit', 'DRAGON FRUIT', '#ff2fa0', 'pouch200', 'bubbles', 'Hot-pink pitaya, exotic, bright and electric.', ['Pitaya', 'Lychee', 'Pink grapefruit']],
  ['cola-noir', 'COLA NOIR', '#b5651d', 'contour275', 'circuit', 'A dark, smoky cola with vanilla and burnt-sugar depth.', ['Cola nut', 'Vanilla', 'Burnt sugar']],
  ['ginger-fire', 'GINGER FIRE', '#ff6a00', 'shot60', 'waves', 'Fiery root ginger and chilli in a 60 ml punch.', ['Root ginger', 'Chilli', 'Turmeric']],
  ['matcha-focus', 'MATCHA FOCUS', '#5faa2e', 'slim250', 'waves', 'Ceremonial matcha for calm, clean, long focus.', ['Matcha', 'Yuzu', 'Jasmine']],
  ['coffee-charge', 'COFFEE CHARGE', '#a0703c', 'tall500', 'circuit', 'Cold-brew coffee energy with a caramel edge.', ['Cold brew', 'Caramel', 'Cocoa']],
  ['passion-sunrise', 'PASSION SUNRISE', '#ff5f3d', 'sport500', 'fronds', 'Passion fruit and blood orange at first light.', ['Passion fruit', 'Blood orange', 'Guava']],
  ['kiwi-surge', 'KIWI SURGE', '#8bd61a', 'can355', 'bubbles', 'Zingy green kiwi with a fizzy, tongue-tingling surge.', ['Kiwi', 'Green apple', 'Lime']],
  ['pomegranate', 'POMEGRANATE', '#c4123f', 'glass330', 'berries', 'Ruby pomegranate, tart, deep and seriously grown-up.', ['Pomegranate', 'Cranberry', 'Rose']],
  ['lychee-rose', 'LYCHEE ROSE', '#ff8fb8', 'pouch200', 'waves', 'Delicate lychee and rose petal, soft but charged.', ['Lychee', 'Rose petal', 'White tea']],
  ['citrus-sunset', 'CITRUS SUNSET', '#ff8a00', 'tall500', 'fronds', 'Orange, tangerine and pink grapefruit at golden hour.', ['Tangerine', 'Pink grapefruit', 'Orange']],
  ['arctic-mint', 'ARCTIC MINT', '#2ee6d0', 'sport500', 'frost', 'Ice-cold spearmint that resets your whole head.', ['Spearmint', 'Eucalyptus', 'Lime frost']],
  ['sour-apple', 'SOUR APPLE', '#9dff2e', 'shot60', 'neon', 'Puckering sour green apple in an acid-bright shot.', ['Green apple', 'Sour candy', 'Lime']],
]

function makeFlavour([id, name, base, format, art, desc, notes], i) {
  const palette = makePalette(base)
  const sugar = format === 'shot60' ? '0' : String(8 + ((i * 7) % 20))
  const kcal = sugar === '0' ? '4' : String(Number(sugar) * 4 + 6)
  return {
    id,
    name,
    index: String(i + 6).padStart(2, '0'),
    format,
    art,
    accent: palette[1],
    accent2: palette[4],
    deep: palette[0],
    glow: palette[1],
    light: palette[6],
    palette,
    label: {
      base: art === 'frost' ? '#0b1220' : palette[0],
      rough: art === 'neon' ? 0.55 : 0.3,
      metal: art === 'neon' ? 0.1 : 0.2,
      clearcoat: 0.85,
      glow: art === 'neon' ? 1.1 : 0.4,
    },
    lines: [desc.split(',')[0].replace(/\.$/, '') + '.'],
    description: desc,
    notes,
    stats: [
      { k: 'Caffeine', v: format === 'shot60' ? '200' : format === 'tall500' || format === 'sport500' ? '160' : '80', u: 'mg' },
      { k: 'Sugar', v: sugar, u: 'g' },
      { k: 'Energy', v: kcal, u: 'kcal' },
    ],
    tag: FORMATS[format].name.toUpperCase(),
  }
}

export const RANGE = R.map(makeFlavour)
