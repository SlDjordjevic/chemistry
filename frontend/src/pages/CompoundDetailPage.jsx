import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getCompound } from '../utils/api'

function Section({ title, children }) {
  if (!children) return null
  return (
    <div className="compound-section">
      <h3>{title}</h3>
      {typeof children === 'string' ? <p>{children}</p> : children}
    </div>
  )
}

function PropRow({ label, value, unit = '' }) {
  if (value == null) return null
  return (
    <div className="prop-item">
      <div className="label">{label}</div>
      <div className="value">{typeof value === 'number' ? value.toLocaleString('sr-RS') : value}{unit && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}> {unit}</span>}</div>
    </div>
  )
}

export default function CompoundDetailPage() {
  const { id } = useParams()
  const [compound, setCompound] = useState(null)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  useEffect(() => {
    setLoading(true)
    getCompound(id)
      .then(r => setCompound(r.data))
      .catch(() => setError('Jedinjenje nije pronađeno.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="loading" style={{ marginTop: 60 }}><div className="spinner" />Učitavam...</div>
  if (error)   return <div className="compound-page"><div className="error-box">{error}</div></div>
  if (!compound) return null

  return (
    <div className="compound-page">
      <Link to="/" className="back-link">← Periodni sistem</Link>

      {/* Hero */}
      <div className="compound-hero">
        <div className="compound-formula-box">
          <div className="big-formula">{compound.formula}</div>
          <div className="big-name">{compound.name_sr || compound.name}</div>
          {compound.molar_mass && (
            <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              M = {compound.molar_mass} g/mol
            </div>
          )}
        </div>

        <div className="compound-info">
          <h1>{compound.name_sr || compound.name}</h1>
          {compound.name_sr && <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 8 }}>{compound.name}</div>}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
            <span className={`confidence-badge ${compound.confidence_level}`}>
              {compound.confidence_level === 'confirmed' ? '✓ Potvrđeno jedinjenje' : '~ Teorijsko jedinjenje'}
            </span>
            {compound.state_at_stp && (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Stanje (STP): {compound.state_at_stp}
              </span>
            )}
          </div>

          {/* Physical props */}
          <div className="props-grid">
            <PropRow label="Tačka topljenja" value={compound.melting_point_k} unit="K" />
            <PropRow label="Tačka ključanja" value={compound.boiling_point_k} unit="K" />
            <PropRow label="Boja"            value={compound.color} />
            <PropRow label="Izvor podataka"  value={compound.confidence_source} />
          </div>
        </div>
      </div>

      {/* Composition */}
      <Section title="Sastav jedinjenja">
        <div className="composition-tags">
          {Object.entries(compound.composition).map(([sym, count]) => (
            <Link key={sym} to={`/?el=${sym}`} className="composition-tag" style={{ textDecoration: 'none', color: 'var(--text)' }}>
              <span className="el-sym-sm" style={{ color: 'var(--accent)' }}>{sym}</span>
              <span className="el-count">× {count}</span>
            </Link>
          ))}
        </div>
      </Section>

      {/* Image */}
      {(compound.image_url || compound.images?.[0]) && (
        <Section title="Struktura">
          <img
            src={compound.image_url || compound.images[0]}
            alt={`Struktura ${compound.formula}`}
            className="compound-image"
            onError={e => e.target.style.display = 'none'}
          />
        </Section>
      )}

      <Section title="Opis">{compound.description}</Section>
      <Section title="Struktura molekula">{compound.structure_description}</Section>
      <Section title="Primena">{compound.uses}</Section>

      {compound.tags?.length > 0 && (
        <Section title="Oznake">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {compound.tags.map(t => (
              <span key={t} style={{
                padding: '2px 10px',
                borderRadius: 20,
                background: 'rgba(88,166,255,0.1)',
                border: '1px solid rgba(88,166,255,0.2)',
                fontSize: '0.75rem',
                color: 'var(--accent)',
              }}>{t}</span>
            ))}
          </div>
        </Section>
      )}

      {compound.wikipedia_url && (
        <div style={{ marginTop: 8 }}>
          <a href={compound.wikipedia_url} target="_blank" rel="noopener" style={{ fontSize: '0.85rem' }}>
            Više na Wikipediji →
          </a>
        </div>
      )}
    </div>
  )
}

