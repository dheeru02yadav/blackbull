import { Zap, FlaskConical, Leaf, Recycle, Camera, Play, AtSign } from 'lucide-react'
import { Emblem } from './Logo'
import { FLAVOURS } from '../data/flavours'
import { scrollToId } from '../lib/scroll'

const PILLARS = [
  { icon: Zap, title: '80 mg caffeine', text: 'A clean, measured hit in every 250 ml can. No crash-and-burn cocktail.' },
  { icon: FlaskConical, title: 'Taurine + B-vitamins', text: 'B6 and B12 to back up the charge, taurine for the long haul.' },
  { icon: Leaf, title: 'Real fruit flavour', text: 'Natural fruit extracts in every recipe. Zero is sweetened without sugar.' },
  { icon: Recycle, title: 'Infinitely recyclable', text: 'Aluminium cans that come back as new cans in about sixty days.' },
]

export function Footer() {
  const go = (id) => (e) => {
    e.preventDefault()
    scrollToId(id)
  }
  return (
    <>
      <section id="energy" className="energy">
        <div className="energy-head">
          <p className="eyebrow">Our energy</p>
          <h2>
            Built like a bull.
            <br />
            <span>Balanced like a blade.</span>
          </h2>
        </div>
        <div className="pillars">
          {PILLARS.map(({ icon: Icon, title, text }) => (
            <article key={title} className="pillar">
              <Icon size={22} strokeWidth={1.6} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <div className="footer-brand">
          <Emblem className="footer-emblem" accent="#1e8bff" />
          <span className="footer-word">BLACKBULL</span>
          <p>A new breed of energy.</p>
        </div>
        <nav className="footer-cols" aria-label="Footer">
          <div>
            <h4>Flavours</h4>
            {FLAVOURS.map((f) => (
              <a key={f.id} href={`#${f.id}`} onClick={go(f.id)}>
                {f.name.charAt(0) + f.name.slice(1).toLowerCase()}
              </a>
            ))}
          </div>
          <div>
            <h4>Explore</h4>
            <a href="#home" onClick={go('home')}>Home</a>
            <a href="#energy" onClick={go('energy')}>Our Energy</a>
            <a href="#discover" onClick={go('discover')}>Discover</a>
          </div>
          <div>
            <h4>Follow</h4>
            <div className="socials">
              <a href="#home" aria-label="Instagram" onClick={go('home')}><Camera size={18} /></a>
              <a href="#home" aria-label="YouTube" onClick={go('home')}><Play size={18} /></a>
              <a href="#home" aria-label="X" onClick={go('home')}><AtSign size={18} /></a>
            </div>
          </div>
        </nav>
        <div className="footer-legal">
          <span>© 2026 BLACKBULL Beverage Co. — a fictional brand.</span>
          <span className="footer-credit">
            Designed &amp; developed by <b>Dheeru Yadav</b>
          </span>
          <span>High caffeine content. Not recommended for children or pregnant women.</span>
        </div>
      </footer>
    </>
  )
}
