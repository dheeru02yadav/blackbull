import { useEffect, useState } from 'react'
import { Emblem } from './Logo'

export function Loader({ done }) {
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setGone(true), 1100)
    return () => clearTimeout(t)
  }, [done])
  if (gone) return null
  return (
    <div className={`loader ${done ? 'is-done' : ''}`} role="status" aria-label="Loading">
      <Emblem className="loader-emblem" accent="#1e8bff" />
      <span className="loader-word">BLACKBULL</span>
      <span className="loader-bar"><span /></span>
      <span className="loader-credit">a Dheeru Yadav creation</span>
    </div>
  )
}
