import { useEffect, useState } from 'react'
import { getAtomCounts } from '../../utils/api'

export default function WizardStep1_AtomCount({ element, onSelect }) {
  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    // For step 1 we ask: for this element alone, which atom counts exist in known compounds?
    getAtomCounts({}, element.symbol)
      .then(r => setOptions(r.data.options || []))
      .catch(() => setOptions([]))
      .finally(() => setLoading(false))
  }, [element.symbol])

  if (loading) {
    return <div className="loading"><div className="spinner" /> Tražim moguće brojeve atoma...</div>
  }

  if (options.length === 0) {
    return (
      <div>
        <h3>Za element <strong>{element.name_sr}</strong> ({element.symbol}) trenutno nema podržanih jedinjenja u bazi.</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 8 }}>
          Kombinatorika nije dostupna dok se ne unesu jedinjenja koja sadrže ovaj element.
        </p>
      </div>
    )
  }

  return (
    <div className="atom-count-input-wrap">
      <h3>Koliko atoma <strong>{element.name_sr}</strong> ({element.symbol})?</h3>

      <div className="atom-count-quick-btns">
        {options.map(opt => (
          <button
            key={opt.count}
            className="count-btn"
            onClick={() => onSelect(opt.count)}
            title={
              opt.compounds?.length
                ? `Primeri: ${opt.compounds.slice(0, 3).map(c => c.formula).join(', ')}`
                : ''
            }
          >
            {opt.count}
          </button>
        ))}
      </div>

      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        Prikazani su samo brojevi atoma koji postoje u poznatim jedinjenjima za {element.symbol}.
      </div>
    </div>
  )
}
