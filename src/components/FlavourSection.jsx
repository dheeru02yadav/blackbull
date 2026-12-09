import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Clock, Utensils, Snowflake, Quote } from 'lucide-react'
import { ProductInfo } from './ProductInfo'
import { FlavourArt } from './FlavourArt'
import { Mockups } from './Mockups'

gsap.registerPlugin(ScrollTrigger)

/**
 * One flavour chapter, three screens long:
 *   1. intro   — name, tagline, taste profile
 *   2. taste   — story, ingredients, flavour wheel, moments, pairing
 *   3. the can — poster, 4-pack and flat-label mockups
 * The copy sits on `side`; the 3D can holds the other side and slowly turns
 * a full 360° while the chapter scrolls (driven by the scroll rig).
 */
export function FlavourSection({ f, index, side, ready }) {
  const root = useRef()

  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      const intro = root.current.querySelector('.screen-intro')
      gsap
        .timeline({ scrollTrigger: { trigger: intro, start: 'top 62%', end: 'bottom 20%', toggleActions: 'play reverse play reverse' } })
        .from(intro.querySelectorAll('.fs-index, .fs-eyebrow'), { y: 20, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 })
        .from(intro.querySelectorAll('.fs-name > span'), { yPercent: 115, duration: 1.05, ease: 'expo.out', stagger: 0.08 }, '-=0.45')
        .from(intro.querySelectorAll('.fs-line'), { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.09 }, '-=0.7')
        .from(intro.querySelectorAll('.fs-desc, .reveal'), { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, '-=0.55')
        .from(intro.querySelectorAll('.bar-fill'), { scaleX: 0, duration: 1.1, ease: 'power3.out', stagger: 0.06 }, '-=0.8')

      // the other screens: each block rises in as it enters
      root.current.querySelectorAll('.screen-taste .reveal, .screen-can .reveal, .screen-can .can-head > *').forEach((el) => {
        gsap.from(el, {
          y: 50,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
        })
      })
      gsap.from(root.current.querySelectorAll('.wheel-seg'), {
        scale: 0.6,
        opacity: 0,
        duration: 1,
        ease: 'back.out(1.6)',
        stagger: 0.05,
        scrollTrigger: { trigger: root.current.querySelector('.wheel'), start: 'top 85%', toggleActions: 'play none none reverse' },
      })

      // parallax decoration across the whole chapter
      gsap.fromTo(
        root.current.querySelector('.art-wrap'),
        { yPercent: -10, rotate: side === 'left' ? -8 : 8 },
        {
          yPercent: 140,
          rotate: 0,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
      // colour-ticker drifts with scroll
      gsap.to(root.current.querySelector('.ticker-track'), {
        xPercent: -30,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [ready, side])

  const P = f.palette
  const wash = `radial-gradient(60% 50% at ${side === 'right' ? '75%' : '25%'} 30%, ${P[1]}33, transparent 70%),
    radial-gradient(45% 40% at ${side === 'right' ? '90%' : '10%'} 80%, ${P[2]}2e, transparent 70%),
    radial-gradient(40% 35% at 50% 100%, ${P[5]}26, transparent 70%)`

  return (
    <section
      id={f.id}
      ref={root}
      className={`chapter side-${side}`}
      style={{ '--accent': f.accent, '--accent2': f.accent2, ...Object.fromEntries(P.map((c, i) => [`--p${i}`, c])) }}
      aria-label={`BLACKBULL ${f.name}`}
    >
      <div className="chapter-wash" style={{ background: wash }} aria-hidden="true" />
      <div className="art-wrap" aria-hidden="true">
        <FlavourArt id={f.id} />
      </div>

      {/* 1 — intro */}
      <div className="section flavour screen-intro">
        <div className="fs-copy">
          <div className="fs-head">
            <span className="fs-index">{f.index} / 05</span>
            <span className="fs-eyebrow">BLACKBULL</span>
          </div>
          <h2 className="fs-name">
            <span>BLACKBULL</span>
            <span className="fs-name-flavour">{f.name}</span>
          </h2>
          <div className="fs-lines">
            {f.lines.map((l) => (
              <p className="fs-line" key={l}>
                {l}
              </p>
            ))}
          </div>
          <p className="fs-desc">{f.description}</p>
          <ProductInfo f={f} />
        </div>
      </div>

      {/* 2 — taste */}
      <div className="section flavour screen-taste">
        <div className="fs-copy fs-wide">
          <div className="ticker reveal" aria-hidden="true">
            <div className="ticker-track">
              {Array.from({ length: 4 }, (_, k) =>
                [...f.notes, f.name, ...f.moments.slice(0, 2)].map((w, i) => (
                  <span key={`${k}-${i}`} style={{ color: [f.accent, '#ffffff', f.accent2][(i + k) % 3] }}>
                    {w}
                    <i style={{ background: P[((i + k) % 5) + 1] }} />
                  </span>
                )),
              )}
            </div>
          </div>

          <p className="eyebrow reveal">The taste of {f.name.toLowerCase()}</p>
          <p className="story reveal">{f.story}</p>

          <div className="ingredients">
            {f.ingredients.map((ing, i) => (
              <article
                key={ing.name}
                className="ingredient reveal"
                style={{ background: `linear-gradient(150deg, ${P[1 + i]}, ${P[2 + i]})` }}
              >
                <span className="ing-num">0{i + 1}</span>
                <h3>{ing.name}</h3>
                <p>{ing.note}</p>
              </article>
            ))}
          </div>

          <div className="taste-row">
            <div className="wheel reveal" style={{ '--wheel': `conic-gradient(${P.map((c, i) => `${c} ${(i / 7) * 100}% ${((i + 1) / 7) * 100}%`).join(', ')})` }}>
              <div className="wheel-ring" />
              {P.map((c, i) => (
                <span key={c + i} className="wheel-seg" style={{ '--a': `${(i / 7) * 360 + 360 / 14}deg`, background: c }} />
              ))}
              <div className="wheel-core">
                <b>7</b>
                <span>colour palette</span>
              </div>
            </div>
            <div className="taste-meta">
              <div className="meta reveal">
                <Clock size={18} />
                <div>
                  <h4>Perfect moments</h4>
                  <div className="chips">
                    {f.moments.map((m, i) => (
                      <span key={m} style={{ '--c': P[(i % 6) + 1] }}>
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="meta reveal">
                <Utensils size={18} />
                <div>
                  <h4>Pairs with</h4>
                  <p>{f.pairing}</p>
                </div>
              </div>
              <div className="meta reveal">
                <Snowflake size={18} />
                <div>
                  <h4>Serve</h4>
                  <p>{f.serve}</p>
                </div>
              </div>
            </div>
          </div>

          <blockquote className="fs-quote reveal">
            <Quote size={22} />
            {f.quote}
          </blockquote>
        </div>
      </div>

      {/* 3 — the can */}
      <div className="section flavour screen-can">
        <div className="fs-copy fs-wide">
          <div className="can-head">
            <p className="eyebrow">The can · {f.name}</p>
            <h3 className="can-title">
              Dressed to <span>{f.id === 'ice' ? 'freeze' : f.id === 'tropical' ? 'burn' : f.id === 'berry' ? 'haunt' : f.id === 'zero' ? 'glow' : 'charge'}.</span>
            </h3>
          </div>
          <Mockups f={f} index={index} />
          <div className="palette-strip reveal">
            {P.map((c) => (
              <span key={c} style={{ background: c }}>
                <em>{c.toUpperCase()}</em>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
