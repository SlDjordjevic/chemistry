import { useEffect, useState } from 'react'
import { getCompatibleElements } from '../../utils/api'
import { CATEGORY_COLORS } from '../../utils/elementColors'

function buildNoReactionReason(composition, allElements) {
  const entries = Object.entries(composition)
  if (entries.length !== 1) {
    return 'Za ovu kompoziciju trenutno nema poznatih jedinjenja u bazi. Moguće je da je odnos atoma nestabilan ili da jedinjenje nije uneto u dataset.'
  }

  const [symbol] = entries[0]
  const el = allElements.find(e => e.symbol === symbol)
  if (!el) {
    return 'Trenutno nema dostupnih reakcija za izabrani element u bazi.'
  }

  if (el.category === 'noble_gas') {
    if (symbol === 'He' || symbol === 'Ne') {
      return 'Ovaj plemeniti gas praktično ne reaguje u normalnim uslovima jer ima popunjenu valentnu ljusku i vrlo visoku jonizacionu energiju.'
    }
    return 'Plemeniti gasovi su uglavnom inertni (popunjena valentna ljuska). Reaguju samo u specifičnim uslovima, najčešće sa fluorom i jakim oksidansima.'
  }

  return 'Za izabrani broj atoma trenutno nema poznatih reakcija u bazi. Razlog može biti nestabilna stehiometrija ili to što jedinjenje još nije uneto.'
}

export default function WizardStep2_PickElement({ composition, allElements, confidenceFilter, onSelect }) {
  const [available, setAvailable] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    setLoading(true)
    getCompatibleElements(composition, confidenceFilter)
      .then(r => setAvailable(r.data.elements))
      .catch(() => setAvailable([]))
      .finally(() => setLoading(false))
  }, [JSON.stringify(composition), confidenceFilter])

  // Build a Set for O(1) lookup
  const availableSet = new Set(available)

  if (loading) return <div className="loading"><div className="spinner" /> Tražim kompatibilne elemente...</div>

  if (available.length === 0) {
    const reason = buildNoReactionReason(composition, allElements)
    return (
      <div>
        <h3>Nema više kompatibilnih elemenata za trenutnu kompoziciju.</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 8 }}>
          {reason}
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 8 }}>
          Možete promeniti filter poverenja ili kliknuti "Pogledaj rezultat".
        </p>
      </div>
    )
  }

  return (
    <div>
      <h3>Izaberi sledeći element za kombinovanje</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 12 }}>
        Označeni elementi mogu reagovati sa trenutnom kompozicijom
        {Object.entries(composition).map(([s,n]) => ` ${s}${n>1?n:''}`).join('')}.
      </p>

      <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
        <div className="mini-periodic-grid" style={{ minWidth: 520 }}>
          {allElements.map(el => {
            const isAvail = availableSet.has(el.symbol)
            const bg = CATEGORY_COLORS[el.category] || '#636e72'
            return (
              <div
                key={el.symbol}
                className={`mini-el-cell${isAvail ? ' available' : ' unavailable'}`}
                style={{
                  gridRow: el.grid_row,
                  gridColumn: el.grid_col,
                  background: bg + (isAvail ? 'cc' : '33'),
                }}
                onClick={() => isAvail && onSelect(el.symbol)}
                title={isAvail ? `${el.name_sr} (${el.symbol})` : undefined}
              >
                <span className="ms">{el.symbol}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Also show available as chips for easy clicking */}
      <div style={{ marginTop: 16 }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>Jedinjenja moguca sa sledecim elementima:</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {available.map(sym => {
            const el = allElements.find(e => e.symbol === sym)
            const bg = el ? (CATEGORY_COLORS[el.category] || '#636e72') : '#555'
            return (
              <button
                key={sym}
                onClick={() => onSelect(sym)}
                style={{
                  padding: '4px 12px',
                  background: bg + '33',
                  border: `1px solid ${bg}66`,
                  borderRadius: 20,
                  color: '#fff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontFamily: 'var(--mono)',
                  fontSize: '0.9rem',
                  transition: 'background 0.12s',
                }}
                onMouseEnter={e => e.target.style.background = bg + '99'}
                onMouseLeave={e => e.target.style.background = bg + '33'}
              >
                {sym}
                {el && <span style={{ fontWeight: 300, marginLeft: 4, fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)' }}>{el.name_sr}</span>}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
