// Taste profile bars, nutrition stats and colour identity for one flavour.
export function ProductInfo({ f }) {
  return (
    <div className="product-info">
      <div className="pi-block reveal">
        <h4>Taste profile</h4>
        <ul className="taste">
          {f.taste.map((t) => (
            <li key={t.k}>
              <span>{t.k}</span>
              <span className="bar">
                <span className="bar-fill" style={{ '--v': t.v / 100 }} />
              </span>
              <b>{t.v}</b>
            </li>
          ))}
        </ul>
      </div>
      <div className="pi-row reveal">
        {f.stats.map((s) => (
          <div className="stat" key={s.k}>
            <b>
              {s.v}
              <small>{s.u}</small>
            </b>
            <span>{s.k}</span>
          </div>
        ))}
      </div>
      <div className="pi-block reveal">
        <h4>Colour identity</h4>
        <div className="swatches">
          {f.swatches.map((c) => (
            <span key={c} style={{ background: c }} title={c} />
          ))}
          <em>{f.notes.join(' · ')}</em>
        </div>
      </div>
    </div>
  )
}
