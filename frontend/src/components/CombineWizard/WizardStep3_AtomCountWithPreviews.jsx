import { useEffect, useState } from 'react'
import { getAtomCounts } from '../../utils/api'

export default function WizardStep3_AtomCountWithPreviews({
  composition, element, allElements, confidenceFilter, onSelect
}) {
  const [options, setOptions] = useState([])
  const [loading, setLoading]  = useState(true)

  const elInfo = allElements.find(e => e.symbol === element)

  useEffect(() => {
    setLoading(true)
    getAtomCounts(composition, element, confidenceFilter)
      .then(r => setOptions(r.data.options))
      .catch(() => setOptions([]))
      .finally(() => setLoading(false))
  }, [JSON.stringify(composition), element, confidenceFilter])

  if (loading) return <div className="loading"><div className="spinner" /> Tražim moguća jedinjenja...</div>

  if (options.length === 0) {
    return (
      <div>
        <h3>Nema dostupnih jedinjenja za <strong>{element}</strong> sa trenutnom kompozicijom.</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 8 }}>
          Pokušajte sa drugim elementom ili promenite filter poverenja.
        </p>
      </div>
    )
  }

  const partialLabel = Object.entries(composition).map(([s,n]) => `${s}${n>1?n:''}`).join('')

  return (
    <div>
      <h3>
        Izaberi broj atoma <strong>{elInfo?.name_sr || element}</strong> ({element}) za jedinjenje sa <code style={{ color: 'var(--accent-2)', fontFamily: 'var(--mono)' }}>{partialLabel}</code>
      </h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: 12 }}>
        Kliknite na red da izaberete broj atoma. Prikazana su jedinjenja koja bi nastala.
        <span style={{ color: 'var(--accent-2)' }}> ✓ Kompletno</span> = ne treba više elemenata.
        <span style={{ color: 'var(--text-muted)' }}> ⊕ Može se proširiti</span> = možete dodati još elemenata.
      </p>

      <div className="count-options-list">
        {options.map(opt => (
          <div
            key={opt.count}
            className="count-option-row"
            onClick={() => {
              const hasComplete = opt.compounds.some(c => c.is_complete)
              onSelect(opt.count, opt.compounds, hasComplete)
            }}
          >
            <div className="count-num">{opt.count}</div>
            <div className="count-compounds">
              {opt.compounds.length === 0 && (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Nema poznatih jedinjenja</span>
              )}
              {opt.compounds.map(c => (
                <div key={c.id} className="compound-preview-chip">
                  <div
                    className={`confidence-dot${c.confidence_level === 'theoretical' ? ' theoretical' : ''}`}
                    title={c.confidence_level}
                  />
                  <span className="formula-text">{c.formula}</span>
                  <span className="name-text">{c.name_sr || c.name}</span>
                  {c.is_complete
                    ? <span className="is-complete-badge">✓ Kompletno</span>
                    : <span className="not-complete-badge">⊕ Može se proširiti</span>
                  }
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

