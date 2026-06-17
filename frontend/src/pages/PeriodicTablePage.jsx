import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getElements } from '../utils/api'
import ElementCard from '../components/ElementCard'
import ElementDetailPanel from '../components/ElementDetailPanel'
import CombineWizard from '../components/CombineWizard/CombineWizard'
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../utils/elementColors'

// F-block element ranges: lanthanides 57-71, actinides 89-103
const LANTHANIDE_RANGE = [57, 71]
const ACTINIDE_RANGE   = [89, 103]

function isLanthanide(el) { return el.atomic_number >= LANTHANIDE_RANGE[0] && el.atomic_number <= LANTHANIDE_RANGE[1] }
function isActinide(el)   { return el.atomic_number >= ACTINIDE_RANGE[0]   && el.atomic_number <= ACTINIDE_RANGE[1] }

// Legend component
function Legend() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '8px 4px', marginBottom: 4 }}>
      {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
        <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          <span style={{ width: 12, height: 12, borderRadius: 2, background: CATEGORY_COLORS[key], display: 'inline-block', flexShrink: 0 }} />
          {label}
        </div>
      ))}
    </div>
  )
}

export default function PeriodicTablePage() {
  const [elements, setElements]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [selectedSymbol, setSelected] = useState(null)
  const [wizardEl, setWizardEl]       = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getElements()
      .then(r => setElements(r.data))
      .finally(() => setLoading(false))
  }, [])

  // Separate main-table elements from f-block
  const mainElements     = elements.filter(el => !isLanthanide(el) && !isActinide(el))
  const lanthanides      = elements.filter(isLanthanide)
  const actinides        = elements.filter(isActinide)

  function handleElementClick(el) {
    setSelected(el.symbol === selectedSymbol ? null : el.symbol)
  }

  function handleCombine(el) {
    setSelected(null)
    setWizardEl(el)
  }

  return (
    <div>
      {/* Nav */}
      <nav className="top-nav">
        <h1>⚗️ Hemija — Periodni Sistem</h1>
        <div className="nav-links">
          <Link to="/search">
            <button className="nav-btn">🔍 Pretraga jedinjenja</button>
          </Link>
        </div>
      </nav>

      <div className="page-wide">
        {loading && <div className="loading"><div className="spinner" />Učitavam...</div>}

        {!loading && (
          <>
            <Legend />

            {/* Main periodic table grid — 18 cols × 7 rows */}
            <div className="periodic-grid">
              {mainElements.map(el => (
                <ElementCard
                  key={el.symbol}
                  element={el}
                  isSelected={el.symbol === selectedSymbol}
                  onClick={handleElementClick}
                />
              ))}
            </div>

            {/* F-block separator */}
            <div className="periodic-grid" style={{ marginTop: 8 }}>
              <div className="f-block-label">Lantanidi (57–71)</div>
              {lanthanides.map(el => (
                <ElementCard
                  key={el.symbol}
                  element={{ ...el, grid_row: 1 }}
                  isSelected={el.symbol === selectedSymbol}
                  onClick={handleElementClick}
                />
              ))}
              <div className="f-block-label">Aktinidi (89–103)</div>
              {actinides.map(el => (
                <ElementCard
                  key={el.symbol}
                  element={{ ...el, grid_row: 1 }}
                  isSelected={el.symbol === selectedSymbol}
                  onClick={handleElementClick}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Element detail panel */}
      {selectedSymbol && (
        <ElementDetailPanel
          symbol={selectedSymbol}
          onClose={() => setSelected(null)}
          onCombine={handleCombine}
        />
      )}

      {/* Combine Wizard */}
      {wizardEl && (
        <CombineWizard
          baseElement={wizardEl}
          allElements={elements}
          onClose={() => setWizardEl(null)}
        />
      )}
    </div>
  )
}

