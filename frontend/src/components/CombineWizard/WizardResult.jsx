import { useEffect, useState } from 'react'
import { resolveCompound } from '../../utils/api'

export default function WizardResult({ composition, compounds: initialCompounds, onViewCompound, onContinue }) {
  const [compounds, setCompounds] = useState(initialCompounds || [])
  const [loading, setLoading]     = useState(initialCompounds?.length === 0)

  const compLabel = Object.entries(composition).map(([s,n]) => `${s}${n>1?n:''}`).join('')

  useEffect(() => {
    if (initialCompounds?.length > 0) return
    setLoading(true)
    resolveCompound(composition)
      .then(r => setCompounds(r.data.compounds))
      .catch(() => setCompounds([]))
      .finally(() => setLoading(false))
  }, [JSON.stringify(composition)])

  if (loading) return <div className="loading"><div className="spinner" /> Tražim jedinjenje...</div>

  return (
    <div>
      <h3>Rezultat za kompoziciju <code style={{ color: 'var(--accent-2)', fontFamily: 'var(--mono)', fontSize: '1.1rem' }}>{compLabel}</code></h3>

      {compounds.length === 0 && (
        <div className="error-box" style={{ marginTop: 12 }}>
          Nema pronađenih jedinjenja za ovu kompoziciju u bazi.
          <br/><small>Možete dodati još elemenata ili promeniti filter poverenja.</small>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
        {compounds.map(c => (
          <div
            key={c.id}
            style={{
              padding: '16px',
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              cursor: 'pointer',
              transition: 'border-color 0.12s',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            onClick={() => onViewCompound(c.id)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-2)' }}>
                {c.formula}
              </span>
              <div>
                <div style={{ fontWeight: 600 }}>{c.name_sr || c.name}</div>
                {c.name_sr && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.name}</div>}
              </div>
              <div style={{ marginLeft: 'auto' }}>
                <span className={`confidence-badge ${c.confidence_level}`}>
                  {c.confidence_level === 'confirmed' ? '✓ Potvrđeno' : '~ Teorijsko'}
                </span>
              </div>
            </div>
            {c.molar_mass && (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Molarna masa: {c.molar_mass} g/mol
              </div>
            )}
            <div style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--accent)' }}>
              Kliknite za detalje →
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 16 }}>
        <button
          className="btn btn-ghost"
          style={{ width: '100%' }}
          onClick={onContinue}
        >
          ⊕ Dodaj još elemenata
        </button>
      </div>
    </div>
  )
}

