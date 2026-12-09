import { useLabelImages } from '../lib/labelStore'
import { Emblem } from './Logo'

/**
 * A CSS can that wears the real label artwork from the 3D scene. The label
 * image is the full 360° wrap, so the visible front is ~1/π of its width.
 */
export function MockCan({ img, accent, className = '', style }) {
  return (
    <div className={`mcan ${className}`} style={{ '--accent': accent, ...style }}>
      <span className="mcan-top" />
      <span className="mcan-label" style={{ backgroundImage: img ? `url(${img})` : undefined }} />
      <span className="mcan-bottom" />
      <span className="mcan-shade" />
    </div>
  )
}

export function Mockups({ f, index }) {
  const imgs = useLabelImages()
  const img = imgs?.[index]
  const grad = `linear-gradient(135deg, ${f.palette.slice(1, 6).join(', ')})`
  return (
    <div className="mockups">
      {/* poster */}
      <figure className="mock mock-poster reveal" style={{ background: grad }}>
        <div className="poster-noise" />
        <span className="poster-kicker">BLACKBULL · {f.index}</span>
        <h3 className="poster-name">{f.name}</h3>
        <MockCan img={img} accent={f.accent} className="poster-can" />
        <p className="poster-quote">{f.quote}</p>
        <figcaption>Campaign poster · A2</figcaption>
      </figure>

      {/* four-pack */}
      <figure className="mock mock-pack reveal">
        <div className="pack">
          {[0, 1, 2, 3].map((i) => (
            <MockCan key={i} img={img} accent={f.accent} className="pack-can" style={{ '--i': i }} />
          ))}
          <div className="pack-sleeve" style={{ background: grad }}>
            <Emblem className="pack-emblem" accent="#fff" />
            <span>BLACKBULL {f.name}</span>
            <small>4 × 250 ml</small>
          </div>
        </div>
        <figcaption>4-pack sleeve</figcaption>
      </figure>

      {/* flat label */}
      <figure className="mock mock-label reveal">
        <div className="label-flat" style={{ backgroundImage: img ? `url(${img})` : undefined }} />
        <div className="label-dims">
          <span>166 mm · full wrap</span>
          <span>106 mm</span>
        </div>
        <figcaption>Label artwork · printed on aluminium</figcaption>
      </figure>
    </div>
  )
}
