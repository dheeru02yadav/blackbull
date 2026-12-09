import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollToId } from '../lib/scroll'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  { id: 'home', label: 'Intro', accent: '#1e8bff' },
  { id: 'original', label: 'Original', accent: '#1e8bff' },
  { id: 'zero', label: 'Zero', accent: '#39ff6a' },
  { id: 'tropical', label: 'Tropical', accent: '#ff7a18' },
  { id: 'berry', label: 'Berry', accent: '#a447ff' },
  { id: 'ice', label: 'Ice', accent: '#8fdcff' },
  { id: 'discover', label: 'Discover', accent: '#e9eef5' },
]

/** Section dots on the right; also sets the page-wide --accent colour. */
export function ProgressRail({ ready }) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    if (!ready) return
    const triggers = STEPS.map((s, i) =>
      ScrollTrigger.create({
        trigger: `#${s.id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => {
          if (!self.isActive) return
          setActive(i)
          document.documentElement.style.setProperty('--page-accent', s.accent)
        },
      }),
    )
    return () => triggers.forEach((t) => t.kill())
  }, [ready])

  return (
    <nav className="rail" aria-label="Sections">
      {STEPS.map((s, i) => (
        <button key={s.id} className={i === active ? 'is-active' : ''} onClick={() => scrollToId(s.id)} aria-label={s.label}>
          <span className="rail-num">{String(i + 1).padStart(2, '0')}</span>
          <span className="rail-dot" />
        </button>
      ))}
    </nav>
  )
}
