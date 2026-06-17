import { useEffect, useState } from 'react'
import { getElement, getCompatibleElements } from '../utils/api'
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../utils/elementColors'

function PropItem({ label, value, unit = '' }) {
  if (value == null) return null
  return (
    <div className="prop-item">
      <div className="label">{label}</div>
      <div className="value">{typeof value === 'number' ? value.toLocaleString('sr-RS') : value}{unit && <span style={{color:'var(--text-muted)',fontSize:'0.75rem'}}> {unit}</span>}</div>
    </div>
  )
}

export default function ElementDetailPanel({ symbol, onClose, onCombine }) {
  const [el, setEl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [canCombine, setCanCombine] = useState(false)
  const [checkingCombine, setCheckingCombine] = useState(true)
  const [compatibleSymbols, setCompatibleSymbols] = useState([])

  useEffect(() => {
    setLoading(true)
    getElement(symbol)
      .then(r => setEl(r.data))
      .finally(() => setLoading(false))
  }, [symbol])

  useEffect(() => {
    if (!el?.symbol) {
      setCanCombine(false)
      setCompatibleSymbols([])
      setCheckingCombine(false)
      return
    }

    setCheckingCombine(true)
    // Check whether there is at least one valid next element for X1 composition.
    getCompatibleElements({ [el.symbol]: 1 })
      .then(r => {
        const symbols = r.data.elements || []
        setCompatibleSymbols(symbols)
        setCanCombine(symbols.length > 0)
      })
      .catch(() => {
        setCompatibleSymbols([])
        setCanCombine(false)
      })
      .finally(() => setCheckingCombine(false))
  }, [el?.symbol])

  const bg = el ? (CATEGORY_COLORS[el.category] || '#636e72') : '#444'

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-panel" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>

        {loading && <div className="loading"><div className="spinner" /> Učitavam...</div>}

        {el && <>
          <div className="el-header">
            <div className="el-badge" style={{ background: bg + 'dd' }}>
              <span className="num">{el.atomic_number}</span>
              <span className="sym">{el.symbol}</span>
              <span className="nam">{el.name_sr}</span>
            </div>
            <div>
              <h2>{el.name_sr}</h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{el.name}</div>
              <span className="category-badge" style={{ marginTop: 6, display: 'inline-block' }}>
                {CATEGORY_LABELS[el.category] || el.category}
              </span>
            </div>
          </div>

          <div className="props-grid">
            <PropItem label="Atomski broj" value={el.atomic_number} />
            <PropItem label="Atomska masa" value={el.atomic_weight} unit="u" />
            <PropItem label="Protoni" value={el.protons} />
            <PropItem label="Elektroni" value={el.electrons} />
            <PropItem label="Neutroni" value={el.neutrons} />
            <PropItem label="Valentni e⁻" value={el.valence_electrons} />
            <PropItem label="Elektronegativnost" value={el.electronegativity} unit="(Pauling)" />
            <PropItem label="Atomski radijus" value={el.atomic_radius_pm} unit="pm" />
            <PropItem label="Tačka topljenja" value={el.melting_point_k} unit="K" />
            <PropItem label="Tačka ključanja" value={el.boiling_point_k} unit="K" />
            <PropItem label="Gustina" value={el.density_g_cm3} unit="g/cm³" />
            <PropItem label="Stanje (STP)" value={el.state_at_stp} />
            <PropItem label="Perioda" value={el.period} />
            <PropItem label="Grupa" value={el.group} />
          </div>

          {el.electron_shells?.length > 0 && (
            <div>
              <div className="prop-item" style={{ gridColumn: 'span 2', marginBottom: 4 }}>
                <div className="label">Elektronske ljuske (K→Q)</div>
              </div>
              <div className="electron-shells-display">
                {['K','L','M','N','O','P','Q'].slice(0, el.electron_shells.length).map((shell, i) => (
                  <div className="shell-badge" key={i}>
                    {shell}: {el.electron_shells[i]}
                  </div>
                ))}
              </div>
              {el.electron_configuration && (
                <div style={{ marginTop: 8, fontFamily: 'var(--mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {el.electron_configuration}
                </div>
              )}
            </div>
          )}

          {el.oxidation_states?.length > 0 && (
            <div>
              <div className="prop-item">
                <div className="label">Oksidaciona stanja</div>
                <div className="value" style={{ fontSize: '0.85rem' }}>{el.oxidation_states.join(', ')}</div>
              </div>
            </div>
          )}

          {el.description && (
            <div>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 6 }}>Opis</div>
              <p className="desc-text">{el.description}</p>
            </div>
          )}

          {el.wikipedia_url && (
            <a href={el.wikipedia_url} target="_blank" rel="noopener" style={{ fontSize: '0.82rem' }}>
              Wikipedia →
            </a>
          )}

          <button
            className="combine-btn"
            onClick={() => onCombine(el)}
            disabled={checkingCombine || !canCombine}
            title={
              checkingCombine
                ? 'Provera dostupnih reakcija...'
                : !canCombine
                  ? 'Pravljenje jedinjenja nije podržano za ovaj element u trenutnoj bazi jedinjenja.'
                  : ''
            }
            style={{
              opacity: (checkingCombine || !canCombine) ? 0.6 : 1,
              cursor: (checkingCombine || !canCombine) ? 'not-allowed' : 'pointer',
            }}
          >
            {checkingCombine ? '⏳ Provera reakcija...' : `⚗️ Napravi jedinjenje sa ${el.symbol}`}
          </button>

          {!checkingCombine && !canCombine && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.5 }}>
              Za ovaj element trenutno nema podržanog pravljenja jedinjenja u bazi.
              Ako je plemeniti gas, razlog je uglavnom hemijska inertnost u normalnim uslovima.
            </p>
          )}

          {!checkingCombine && compatibleSymbols.length > 0 && (
            <div>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 6 }}>
                Jedinjenja moguca sa sledecim elementima
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {compatibleSymbols.map(sym => (
                  <span
                    key={sym}
                    style={{
                      padding: '3px 10px',
                      borderRadius: 20,
                      border: '1px solid var(--border)',
                      background: 'var(--bg)',
                      fontFamily: 'var(--mono)',
                      fontSize: '0.8rem',
                    }}
                  >
                    {sym}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>}
      </div>
    </div>
  )
}
