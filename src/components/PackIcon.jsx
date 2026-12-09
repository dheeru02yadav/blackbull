// Flat silhouettes of each pack format, filled with the flavour's palette.
const SHAPES = {
  slim250: 'M20 6h20l3 6v96l-3 6H20l-3-6V12z',
  can355: 'M13 18h34l4 6v78l-4 6H13l-4-6V24z',
  tall500: 'M15 2h30l4 7v101l-4 8H15l-4-8V9z',
  glass330: 'M26 2h8v4h-1v18l7 16c3 6 4 9 4 14v58c0 4-2 6-6 6H22c-4 0-6-2-6-6V54c0-5 1-8 4-14l7-16V6h-1z',
  contour275: 'M26 4h8v18l6 12c4 7 4 12 1 20c-3 7-3 11 0 18c4 9 4 16 2 34c-1 6-3 8-7 8H24c-4 0-6-2-7-8c-2-18-2-25 2-34c3-7 3-11 0-18c-3-8-3-13 1-20l6-12z',
  sport500: 'M27 0h6v6h3v6h3v10l7 14v72c0 6-3 8-8 8H22c-5 0-8-2-8-8V36l7-14V12h3V6h3z',
  shot60: 'M24 30h12v10l8 10v60c0 4-2 6-6 6H22c-4 0-6-2-6-6V50l8-10z',
  pouch200: 'M27 4h6v6h12c2 0 3 1 3 3v94c0 4-3 7-7 7H19c-4 0-7-3-7-7V13c0-2 1-3 3-3h12z',
}

export function PackIcon({ format, palette, id }) {
  const gid = `pk-${id}`
  return (
    <svg viewBox="0 0 60 120" className="pack-icon" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette[4]} />
          <stop offset="0.45" stopColor={palette[1]} />
          <stop offset="1" stopColor={palette[3]} />
        </linearGradient>
      </defs>
      <path d={SHAPES[format]} fill={`url(#${gid})`} />
      <path d={SHAPES[format]} fill="url(#pk-shine)" opacity="0.5" />
    </svg>
  )
}

/** shared highlight gradient, render once on the page */
export function PackIconDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="pk-shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
      </defs>
    </svg>
  )
}
