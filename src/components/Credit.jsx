import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Sparkles } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

const RAINBOW = ['#1e8bff', '#39ff6a', '#ffb02e', '#ff7a18', '#ff2fb2', '#a447ff', '#8fdcff']

/** Shout-out band for the site's creator. */
export function Credit({ ready }) {
  const root = useRef()
  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      gsap.from('.credit-name span', {
        yPercent: 110,
        opacity: 0,
        stagger: 0.035,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%', toggleActions: 'play none none reverse' },
      })
      gsap.from('.credit-fade', {
        y: 24,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%', toggleActions: 'play none none reverse' },
      })
    }, root)
    return () => ctx.revert()
  }, [ready])

  const name = 'DHEERU YADAV'
  return (
    <section id="credit" className="credit" ref={root}>
      <div className="credit-glow" aria-hidden="true" />
      <p className="eyebrow credit-fade">
        <Sparkles size={14} /> Shout-out
      </p>
      <p className="credit-lead credit-fade">Designed, directed &amp; developed by</p>
      <h2 className="credit-name" aria-label="Dheeru Yadav">
        {name.split('').map((ch, i) => (
          <span key={i} style={{ color: ch === ' ' ? 'transparent' : RAINBOW[i % RAINBOW.length] }}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </h2>
      <p className="credit-text credit-fade">
        Every can, bottle, pouch, label and camera move on this page was built in code: 3D modelled, painted and animated from scratch. Big
        respect to Dheeru Yadav for bringing BLACKBULL to life.
      </p>
    </section>
  )
}
