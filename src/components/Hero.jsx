import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown } from 'lucide-react'
import { FLAVOURS } from '../data/flavours'
import { scrollToId } from '../lib/scroll'

gsap.registerPlugin(ScrollTrigger)

export function Hero({ ready }) {
  const root = useRef()

  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      // intro
      gsap.from('.hero-line > span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.12, delay: 0.15 })
      gsap.from('.hero-fade', { y: 24, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, delay: 0.6 })
      // brand title drifts away as the can moves in
      gsap.to('.hero-copy', {
        yPercent: -35,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '70% top', scrub: true },
      })
      gsap.to('.hero-rail', {
        y: 60,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: '5% top', end: '45% top', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [ready])

  return (
    <section id="home" className="section hero" ref={root} style={{ '--accent': FLAVOURS[0].accent }}>
      <div className="hero-copy">
        <p className="eyebrow hero-fade">BLACKBULL · Energy drink · 250 ml</p>
        <h1 className="hero-title">
          <span className="hero-line"><span>UNLEASH</span></span>
          <span className="hero-line"><span>YOUR ENERGY.</span></span>
        </h1>
        <p className="hero-sub hero-fade">A new breed of energy.</p>
        <p className="hero-small hero-fade">Scroll to discover the BLACKBULL collection.</p>
        <button className="scroll-cue hero-fade" onClick={() => scrollToId('original')}>
          <ArrowDown size={16} strokeWidth={1.8} />
          <span className="scroll-cue-label">SCROLL TO DISCOVER</span>
          <span className="scroll-cue-track"><span /></span>
        </button>
      </div>

      <div className="hero-rail hero-fade" role="list" aria-label="Flavours">
        {FLAVOURS.map((f) => (
          <button key={f.id} role="listitem" className="rail-chip" style={{ '--c': f.accent }} onClick={() => scrollToId(f.id)}>
            <i />
            {f.name}
          </button>
        ))}
      </div>
    </section>
  )
}
