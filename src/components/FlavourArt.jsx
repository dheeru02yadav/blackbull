// Large, faint, flavour-specific graphics behind each section's copy.
// They move on their own parallax layer (data-speed).
export function FlavourArt({ id }) {
  switch (id) {
    case 'original':
      return (
        <svg className="art" viewBox="0 0 600 600" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={`M${40 + i * 60} 600 L${40 + i * 60} ${420 - i * 25} L${100 + i * 60} ${360 - i * 25} L${100 + i * 60} ${120 + (i % 3) * 40}`} />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <circle key={i} cx={100 + i * 60} cy={120 + (i % 3) * 40} r="5" />
            ))}
          </g>
          <path d="M330 40 L250 300 L310 300 L260 560 L400 230 L335 230 L390 40 Z" fill="currentColor" opacity="0.18" />
        </svg>
      )
    case 'zero':
      return (
        <svg className="art" viewBox="0 0 600 600" aria-hidden="true">
          <ellipse cx="300" cy="300" rx="190" ry="270" fill="none" stroke="currentColor" strokeWidth="34" />
          <ellipse cx="300" cy="300" rx="232" ry="300" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M120 560 L480 40" stroke="currentColor" strokeWidth="18" />
        </svg>
      )
    case 'tropical':
      return (
        <svg className="art" viewBox="0 0 600 600" aria-hidden="true">
          <g fill="currentColor">
            {Array.from({ length: 7 }, (_, i) => (
              <path
                key={i}
                transform={`rotate(${-70 + i * 22} 300 600)`}
                d="M300 600 C292 460 296 330 300 180 C304 330 308 460 300 600 Z M300 260 C250 250 220 230 200 200 C240 215 270 225 300 235 Z M300 320 C245 318 210 295 185 265 C230 285 265 295 300 300 Z M300 260 C350 250 380 230 400 200 C360 215 330 225 300 235 Z M300 320 C355 318 390 295 415 265 C370 285 335 295 300 300 Z M300 390 C250 390 215 370 190 340 C235 360 265 370 300 372 Z M300 390 C350 390 385 370 410 340 C365 360 335 370 300 372 Z"
              />
            ))}
          </g>
          <circle cx="470" cy="130" r="70" fill="none" stroke="currentColor" strokeWidth="3" />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d="M470 130 L470 66" stroke="currentColor" strokeWidth="2" transform={`rotate(${i * 36} 470 130)`} />
          ))}
        </svg>
      )
    case 'berry':
      return (
        <svg className="art" viewBox="0 0 600 600" aria-hidden="true">
          {[
            [300, 300, 70], [210, 250, 55], [390, 240, 58], [250, 390, 60], [370, 380, 64], [300, 180, 48], [180, 350, 42], [430, 330, 45],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="currentColor" strokeWidth="2" />
          ))}
          <path d="M40 500 C200 380 380 620 560 450" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
          <path d="M300 120 C290 80 300 50 340 30" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        </svg>
      )
    case 'ice':
      return (
        <svg className="art" viewBox="0 0 600 600" aria-hidden="true">
          <g stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none">
            {Array.from({ length: 6 }, (_, k) => (
              <g key={k} transform={`rotate(${k * 60} 300 300)`}>
                <path d="M300 300 L300 60" />
                <path d="M300 160 L250 115 M300 160 L350 115 M300 220 L265 190 M300 220 L335 190 M300 100 L275 78 M300 100 L325 78" />
              </g>
            ))}
          </g>
          <polygon points="300,250 343,275 343,325 300,350 257,325 257,275" fill="currentColor" opacity="0.3" />
        </svg>
      )
    default:
      return null
  }
}
