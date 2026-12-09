import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo } from './Logo'
import { scrollToId } from '../lib/scroll'

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'original', label: 'Flavours' },
  { id: 'range', label: 'Full Range' },
  { id: 'energy', label: 'Our Energy' },
  { id: 'discover', label: 'Discover' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  const go = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    scrollToId(id)
  }

  return (
    <>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
        <Logo onClick={go('home')} />
        <nav className="nav-links" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={go(l.id)}>
              {l.label}
            </a>
          ))}
        </nav>
        <button className="nav-menu" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Menu size={22} strokeWidth={1.6} />
        </button>
      </header>

      <div className={`menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <button className="menu-close" aria-label="Close menu" onClick={() => setOpen(false)}>
          <X size={26} strokeWidth={1.5} />
        </button>
        <nav className="menu-links">
          {[...LINKS, { id: 'zero', label: 'Zero' }, { id: 'tropical', label: 'Tropical' }, { id: 'berry', label: 'Berry' }, { id: 'ice', label: 'Ice' }].map(
            (l, i) => (
              <a key={l.id} href={`#${l.id}`} onClick={go(l.id)} style={{ transitionDelay: `${open ? 80 + i * 45 : 0}ms` }}>
                <span>0{i + 1}</span>
                {l.label}
              </a>
            ),
          )}
        </nav>
      </div>
    </>
  )
}
