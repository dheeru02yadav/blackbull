import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Hand } from 'lucide-react'
import { RANGE, FORMATS } from '../data/range'
import { FLAVOURS } from '../data/flavours'
import { PackIcon, PackIconDefs } from './PackIcon'

gsap.registerPlugin(ScrollTrigger)

const RangeViewer = lazy(() => import('./three/RangeViewer'))

// the five signature flavours join the range in their slim can
const ALL = [...FLAVOURS.map((f) => ({ ...f, format: 'slim250', tag: 'SIGNATURE' })), ...RANGE]

export function RangeSection({ layout, ready }) {
  const root = useRef()
  const [format, setFormat] = useState('all')
  const [sel, setSel] = useState(RANGE[0].id)
  const [near, setNear] = useState(false)
  const low = layout === 'mobile'

  const list = useMemo(() => (format === 'all' ? ALL : ALL.filter((f) => f.format === format)), [format])
  const f = ALL.find((x) => x.id === sel) || ALL[0]
  const fmt = FORMATS[f.format]

  // only spin up the second WebGL canvas when the section is close
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      gsap.from('.range-head > *', {
        y: 40,
        opacity: 0,
        stagger: 0.08,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%', toggleActions: 'play none none reverse' },
      })
    }, root)
    return () => ctx.revert()
  }, [ready])

  const P = f.palette
  const stageBg = `radial-gradient(70% 60% at 50% 45%, ${P[1]}66, transparent 70%),
     radial-gradient(50% 40% at 15% 15%, ${P[2]}55, transparent 70%),
     radial-gradient(50% 45% at 90% 85%, ${P[3]}55, transparent 70%),
     linear-gradient(160deg, ${P[0]}, #05060a 75%)`

  return (
    <section id="range" ref={root} className="range" style={{ '--accent': f.accent, '--accent2': f.accent2 }}>
      <PackIconDefs />
      <div className="range-head">
        <p className="eyebrow">The full range · {ALL.length} flavours · 8 formats</p>
        <h2>
          More flavours.
          <br />
          <span>More ways to charge.</span>
        </h2>
        <p className="range-sub">
          Twenty new BLACKBULL flavours in cans, glass, sport bottles, shots and pouches. Pick one, then drag the 3D pack to turn it.
        </p>
        <div className="format-chips" role="tablist" aria-label="Pack format">
          <button className={format === 'all' ? 'is-on' : ''} onClick={() => setFormat('all')}>
            All
          </button>
          {Object.entries(FORMATS).map(([k, v]) => (
            <button key={k} className={format === k ? 'is-on' : ''} onClick={() => setFormat(k)}>
              {v.name}
            </button>
          ))}
        </div>
      </div>

      <div className="range-body">
        <div className="range-stage" style={{ background: stageBg }}>
          <div className="stage-3d">
            {near && (
              <Suspense fallback={null}>
                <RangeViewer flavour={f} low={low} />
              </Suspense>
            )}
          </div>
          <div className="stage-info">
            <span className="stage-index">{f.index}</span>
            <h3>{f.name}</h3>
            <p className="stage-format">
              {fmt.name} · {fmt.size}
            </p>
            <p className="stage-desc">{f.description}</p>
            <div className="stage-notes">
              {f.notes.map((n, i) => (
                <span key={n} style={{ '--c': P[(i % 5) + 1] }}>
                  {n}
                </span>
              ))}
            </div>
            <div className="stage-stats">
              {f.stats.map((s) => (
                <div key={s.k}>
                  <b>
                    {s.v}
                    <small>{s.u}</small>
                  </b>
                  <span>{s.k}</span>
                </div>
              ))}
            </div>
            <div className="stage-palette">
              {P.map((c, i) => (
                <i key={c + i} style={{ background: c }} />
              ))}
            </div>
          </div>
          {!low && (
            <span className="stage-hint">
              <Hand size={14} /> Drag to rotate
            </span>
          )}
        </div>

        <div className="range-grid">
          {list.map((x) => (
            <button
              key={x.id}
              className={`range-card ${x.id === f.id ? 'is-on' : ''}`}
              style={{ '--c': x.accent, '--c2': x.palette[3], '--d': x.palette[0] }}
              onClick={() => setSel(x.id)}
              aria-pressed={x.id === f.id}
            >
              <PackIcon format={x.format} palette={x.palette} id={x.id} />
              <span className="rc-name">{x.name}</span>
              <span className="rc-format">
                {FORMATS[x.format].name} · {FORMATS[x.format].size}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
