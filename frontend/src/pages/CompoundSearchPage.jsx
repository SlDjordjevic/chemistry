import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { searchCompounds } from '../utils/api'

const CONFIDENCE_OPTIONS = [
  { value: null,          label: 'Sva jedinjenja' },
  { value: 'confirmed',   label: '✓ Potvrđena' },
  { value: 'theoretical', label: '~ Teorijska' },
]

export default function CompoundSearchPage() {
  const [q, setQ]               = useState('')
  const [confidence, setConf]   = useState(null)
  const [results, setResults]   = useState([])
  const [total, setTotal]       = useState(0)
  const [loading, setLoading]   = useState(false)
  const [offset, setOffset]     = useState(0)
  const LIMIT = 50

  const doSearch = useCallback((newOffset = 0) => {
    setLoading(true)
    searchCompounds({ q: q || undefined, confidence: confidence || undefined, limit: LIMIT, offset: newOffset })
      .then(r => {
        setResults(r.data.items)
        setTotal(r.data.total)
        setOffset(newOffset)
      })
      .finally(() => setLoading(false))
  }, [q, confidence])

  useEffect(() => { doSearch(0) }, [confidence])

  function handleKeyDown(e) {
    if (e.key === 'Enter') doSearch(0)
  }

  return (
    <div className="search-page">
      <Link to="/" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>← Periodni sistem</Link>
      <h1 style={{ margin: '12px 0 16px', fontSize: '1.4rem' }}>Pretraga jedinjenja</h1>

      <div className="search-bar">
        <input
          className="search-input"
          placeholder="Pretraži po formuli, nazivu ili srpskom nazivu... (Enter)"
          value={q}
          onChange={e => setQ(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button className="btn btn-primary" onClick={() => doSearch(0)}>Traži</button>
      </div>

      <div className="filter-row">
        {CONFIDENCE_OPTIONS.map(opt => (
          <button
            key={String(opt.value)}
            className={`filter-btn${confidence === opt.value ? ' active' : ''}`}
            onClick={() => setConf(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading && <div className="loading"><div className="spinner" />Tražim...</div>}

      {!loading && (
        <>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 10 }}>
            {total} jedinjenja pronađeno
            {q && ` za "${q}"`}
          </div>

          <div className="compounds-list">
            {results.map(c => (
              <Link key={c.id} to={`/compounds/${c.id}`} className="compound-list-row">
                <span className="row-formula">{c.formula}</span>
                <span className="row-name">
                  {c.name_sr || c.name}
                  {c.name_sr && <small>{c.name}</small>}
                </span>
                <span className={`confidence-badge ${c.confidence_level}`} style={{ whiteSpace: 'nowrap' }}>
                  {c.confidence_level === 'confirmed' ? '✓' : '~'}
                </span>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {total > LIMIT && (
            <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'center' }}>
              <button
                className="btn btn-ghost"
                disabled={offset === 0}
                onClick={() => doSearch(Math.max(0, offset - LIMIT))}
              >← Prethodna</button>
              <span style={{ padding: '8px 12px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {offset + 1}–{Math.min(offset + LIMIT, total)} od {total}
              </span>
              <button
                className="btn btn-ghost"
                disabled={offset + LIMIT >= total}
                onClick={() => doSearch(offset + LIMIT)}
              >Sledeća →</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

