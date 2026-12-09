import { useEffect, useState } from 'react'

function read() {
  const w = window.innerWidth
  const h = window.innerHeight
  if (w < 768 || w / h < 0.8) return 'mobile'
  if (w < 1100 || w / h < 1.25) return 'tablet'
  return 'desktop'
}

/** 'desktop' | 'tablet' | 'mobile' — drives camera framing, quality and copy layout. */
export function useLayout() {
  const [layout, setLayout] = useState(read)
  useEffect(() => {
    let t
    const on = () => {
      clearTimeout(t)
      t = setTimeout(() => setLayout(read()), 150)
    }
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return layout
}
