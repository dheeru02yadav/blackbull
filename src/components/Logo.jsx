import { BULL_PATH, EAR_PATH, BOLT_PATH, RING, EMBLEM_W, EMBLEM_H } from '../lib/emblem'

export function Emblem({ className, accent = 'var(--accent)' }) {
  return (
    <svg className={className} viewBox={`0 0 ${EMBLEM_W} ${EMBLEM_H}`} aria-hidden="true">
      <path
        d={describeArc(RING.cx, RING.cy, RING.r, 0.62 * 180, 2.38 * 180)}
        fill="none"
        stroke={accent}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <g transform="translate(6 16)" fill="currentColor">
        <path d={BULL_PATH} fillRule="evenodd" />
        <path d={EAR_PATH} />
      </g>
      <g transform={`translate(${EMBLEM_W - 6} 16) scale(-1 1)`} fill="currentColor">
        <path d={BULL_PATH} fillRule="evenodd" />
        <path d={EAR_PATH} />
      </g>
      <path d={BOLT_PATH} fill={accent} />
    </svg>
  )
}

function describeArc(cx, cy, r, a0, a1) {
  const p = (deg) => {
    const a = (deg * Math.PI) / 180
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  }
  const [x0, y0] = p(a0)
  const [x1, y1] = p(a1)
  return `M${x0} ${y0} A${r} ${r} 0 1 1 ${x1} ${y1}`
}

export function Logo({ onClick }) {
  return (
    <a href="#home" className="logo" onClick={onClick} aria-label="BLACKBULL home">
      <span className="logo-word">BLACKBULL</span>
      <Emblem className="logo-emblem" />
    </a>
  )
}
