// The 3D scene paints the five label artworks once; the page reuses the very
// same artwork (as image URLs) for its flat-label and pack mockups.
import { useSyncExternalStore } from 'react'

let images = null
const subs = new Set()

export function publishLabels(canvases) {
  const make = (c) =>
    new Promise((res) => {
      if (c.toBlob) c.toBlob((b) => res(b ? URL.createObjectURL(b) : c.toDataURL('image/jpeg', 0.86)), 'image/jpeg', 0.86)
      else res(c.toDataURL('image/jpeg', 0.86))
    })
  Promise.all(canvases.map(make)).then((urls) => {
    images = urls
    subs.forEach((f) => f())
  })
}

export function useLabelImages() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => images,
  )
}
