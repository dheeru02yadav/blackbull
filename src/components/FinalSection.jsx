import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'
import { FLAVOURS } from '../data/flavours'
import { scrollToId } from '../lib/scroll'

export function FinalSection({ ready }) {
  const root = useRef()
  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top 45%', toggleActions: 'play none none reverse' } })
        .from('.final-title > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.1 })
        .from('.final-fade', { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, '-=0.6')
    }, root)
    return () => ctx.revert()
  }, [ready])

  return (
    <section id="discover" ref={root} className="section final" style={{ '--accent': '#e9eef5' }}>
      <div className="final-copy">
        <p className="eyebrow final-fade">The full herd · five flavours</p>
        <h2 className="final-title">
          <span>FUEL YOUR</span>
          <span>NEXT MOVE.</span>
        </h2>
      </div>
      <div className="final-bottom">
        <ul className="final-names final-fade">
          {FLAVOURS.map((f) => (
            <li key={f.id} style={{ '--c': f.accent }}>
              <button onClick={() => scrollToId(f.id)}>
                <i />
                {f.name}
              </button>
            </li>
          ))}
        </ul>
        <button className="cta final-fade" onClick={() => scrollToId('range')}>
          DISCOVER BLACKBULL
          <ArrowUpRight size={18} strokeWidth={2} />
        </button>
      </div>
    </section>
  )
}
