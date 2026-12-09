import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FLAVOURS } from './data/flavours'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { FlavourSection } from './components/FlavourSection'
import { FinalSection } from './components/FinalSection'
import { Footer } from './components/Footer'
import { ProgressRail } from './components/ProgressRail'
import { Loader } from './components/Loader'
import { RangeSection } from './components/RangeSection'
import { Credit } from './components/Credit'
import { useLayout } from './lib/useLayout'

const Experience = lazy(() => import('./components/three/Experience'))

// Label artwork is painted with web fonts, so wait for them first.
function useFonts() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    let alive = true
    Promise.all([
      document.fonts.load('100px Anton'),
      document.fonts.load('700 40px "Archivo Variable"'),
      document.fonts.load('800 40px "Archivo Variable"'),
    ])
      .catch(() => {})
      .then(() => alive && setOk(true))
    const t = setTimeout(() => alive && setOk(true), 3000)
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [])
  return ok
}

export default function App() {
  const layout = useLayout()
  const fonts = useFonts()
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => {
    setReady(true)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [])

  // pause the hero scene while the page is past the scroll journey
  const [stageOn, setStageOn] = useState(true)
  useEffect(() => {
    const el = document.getElementById('journey')
    const io = new IntersectionObserver(([e]) => setStageOn(e.isIntersecting), { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <Loader done={ready} />
      {fonts && (
        <Suspense fallback={null}>
          {/* re-mount on layout change so quality + keyframes match the device */}
          <Experience key={layout} layout={layout} onReady={onReady} active={stageOn} />
        </Suspense>
      )}
      <div className="grain" aria-hidden="true" />
      <Navbar />
      <ProgressRail ready={ready} />
      <main id="journey">
        <Hero ready={ready} />
        {FLAVOURS.map((f, i) => (
          <FlavourSection key={f.id} f={f} index={i} side={i % 2 === 0 ? 'right' : 'left'} ready={ready} />
        ))}
        <FinalSection ready={ready} />
      </main>
      <RangeSection layout={layout} ready={ready} />
      <Credit ready={ready} />
      <Footer />
    </>
  )
}
