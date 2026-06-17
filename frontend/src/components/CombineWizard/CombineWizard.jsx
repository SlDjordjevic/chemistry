import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import WizardStep1_AtomCount from './WizardStep1_AtomCount'
import WizardStep2_PickElement from './WizardStep2_PickElement'
import WizardStep3_AtomCountWithPreviews from './WizardStep3_AtomCountWithPreviews'
import WizardResult from './WizardResult'

/**
 * CombineWizard orchestrates the step-by-step reaction builder.
 *
 * State shape:
 *   composition: { "H": 4, "C": 1, ... }   ← partial composition built so far
 *   history: [...]                            ← for breadcrumb display
 *   step: 'count' | 'pick' | 'count2' | 'result'
 *   pendingElement: string | null            ← element selected in step 2
 *   resultId: number | null                  ← compound id when complete
 */
export default function CombineWizard({ baseElement, allElements, onClose }) {
  const navigate = useNavigate()

  // Start: base element already selected, ask for its count
  const [step, setStep] = useState('count')          // 'count' | 'pick' | 'count2' | 'result'
  const [composition, setComposition] = useState({}) // partial: we fill in step 1
  const [pendingElement, setPendingElement] = useState(null)
  const [resultCompounds, setResultCompounds] = useState([])
  const [history, setHistory] = useState([])          // [{symbol, count}]
  const [confidenceFilter, setConfidenceFilter] = useState(null)

  // Format composition as "H₂O" style string for breadcrumb
  const compositionLabel = Object.entries(composition)
    .map(([sym, n]) => `${sym}${n > 1 ? n : ''}`)
    .join('')

  // ── Step 1: user picks atom count for base element ──────────────────
  function handleBaseCount(count) {
    const newComp = { [baseElement.symbol]: count }
    setComposition(newComp)
    setHistory([{ symbol: baseElement.symbol, count }])
    setStep('pick')
  }

  // ── Step 2: user picks next element ────────────────────────────────
  function handlePickElement(symbol) {
    setPendingElement(symbol)
    setStep('count2')
  }

  // ── Step 3: user picks atom count for next element ──────────────────
  function handleNextCount(count, compounds, isComplete) {
    const newComp = { ...composition, [pendingElement]: count }
    setComposition(newComp)
    setHistory(prev => [...prev, { symbol: pendingElement, count }])

    if (isComplete) {
      // This count completes one or more compounds exactly
      setResultCompounds(compounds.filter(c => c.is_complete))
      setStep('result')
    } else {
      // Can continue adding more elements
      setPendingElement(null)
      setStep('pick')
    }
  }

  function handleViewCompound(id) {
    onClose()
    navigate(`/compounds/${id}`)
  }

  function handleReset() {
    setStep('count')
    setComposition({})
    setHistory([])
    setPendingElement(null)
    setResultCompounds([])
  }

  function handleFinishAnyway() {
    // User wants to see result even if not complete
    setResultCompounds([])
    setStep('result')
  }

  return (
    <div className="wizard-overlay" onClick={onClose}>
      <div className="wizard-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="wizard-header">
          <span style={{ fontSize: '1.4rem' }}>⚗️</span>
          <h2>Napravi jedinjenje — {baseElement.name_sr} ({baseElement.symbol})</h2>
          <button className="wizard-close" onClick={onClose}>×</button>
        </div>

        {/* Breadcrumb */}
        <div className="wizard-breadcrumb">
          {history.map((h, i) => (
            <span key={i} className="crumb">
              {i > 0 && <span className="crumb-sep">+</span>}
              <span className="crumb-tag">{h.symbol}{h.count > 1 ? h.count : ''}</span>
            </span>
          ))}
          {pendingElement && (
            <span className="crumb">
              <span className="crumb-sep">+</span>
              <span className="crumb-tag" style={{ opacity: 0.5 }}>{pendingElement}?</span>
            </span>
          )}
          {history.length === 0 && step === 'count' && (
            <span className="crumb active">Izaberi broj atoma {baseElement.symbol}</span>
          )}

          {/* Confidence filter toggle */}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tipovi jedinjenja:</span>
            <div style={{ display: 'flex', gap: 6, fontSize: '0.75rem' }}>
              {[null, 'confirmed', 'theoretical'].map(f => (
                <button
                  key={String(f)}
                  className={`filter-btn${confidenceFilter === f ? ' active' : ''}`}
                  style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                  onClick={() => setConfidenceFilter(f)}
                >
                  {f === null ? 'Sva' : f === 'confirmed' ? '✓ Potvrđena' : '~ Teorijska'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Wizard body */}
        <div className="wizard-body">
          {step === 'count' && (
            <WizardStep1_AtomCount
              element={baseElement}
              onSelect={handleBaseCount}
            />
          )}

          {step === 'pick' && (
            <WizardStep2_PickElement
              composition={composition}
              allElements={allElements}
              confidenceFilter={confidenceFilter}
              onSelect={handlePickElement}
            />
          )}

          {step === 'count2' && (
            <WizardStep3_AtomCountWithPreviews
              composition={composition}
              element={pendingElement}
              allElements={allElements}
              confidenceFilter={confidenceFilter}
              onSelect={handleNextCount}
            />
          )}

          {step === 'result' && (
            <WizardResult
              composition={composition}
              compounds={resultCompounds}
              onViewCompound={handleViewCompound}
              onContinue={() => { setPendingElement(null); setStep('pick') }}
            />
          )}
        </div>

        {/* Footer */}
        <div className="wizard-footer">
          <button className="btn btn-ghost" onClick={handleReset}>↺ Reset</button>
          {step === 'pick' && (
            <button className="btn btn-ghost" onClick={handleFinishAnyway}>
              Pogledaj rezultat
            </button>
          )}
          <button className="btn btn-ghost" onClick={onClose}>Zatvori</button>
        </div>

      </div>
    </div>
  )
}
