import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { documentsApi } from '../api/documents'
import type { Document } from '../types'

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [document, setDocument] = useState<Document | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    documentsApi.getById(id)
      .then(res => {
        setDocument(res.data)
        const flat = flattenObject(res.data.aiExtractedFields ?? {})
        setFields(flat)
      })
      .catch(() => setError('Failed to load document.'))
      .finally(() => setLoading(false))
  }, [id])

  const handleChange = (key: string, value: string) => {
    setFields(prev => ({ ...prev, [key]: value }))
  }

  const handleConfirm = async () => {
    if (!id) return
    setSaving(true)
    try {
      await documentsApi.confirm(id, { confirmedFields: fields })
      navigate('/')
    } catch {
      setError('Failed to confirm. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleReviewLater = () => {
    navigate('/')
  }

  if (loading) return <div style={styles.center}>Loading document...</div>
  if (error)   return <div style={{ ...styles.center, color: '#f87171' }}>{error}</div>
  if (!document) return null

  const isAlreadyConfirmed = document.status === 'CONFIRMED'

  return (
    <div style={{ maxWidth: 700, margin: '40px auto', padding: '0 24px' }}>

      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 4 }}>Review Document</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={styles.badge}>{document.documentType.replace(/_/g, ' ')}</span>
          <span style={{ color: '#888', fontSize: 14 }}>{document.originalFilename}</span>
          {isAlreadyConfirmed && (
            <span style={styles.confirmedBadge}>✓ Confirmed</span>
          )}
        </div>
      </div>

      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: '#aaa' }}>
          Extracted Fields — verify and correct if needed
        </h2>

        {Object.keys(fields).length === 0 ? (
          <p style={{ color: '#666' }}>No fields were extracted.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Object.entries(fields).map(([key, value]) => (
              <div key={key} style={styles.fieldRow}>
                <label style={styles.label}>{formatLabel(key)}</label>
                <input
                  style={{ ...styles.input, ...(isAlreadyConfirmed ? { color: '#64748b' } : {}) }}
                  value={value ?? ''}
                  onChange={e => handleChange(key, e.target.value)}
                  readOnly={isAlreadyConfirmed}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {!isAlreadyConfirmed && (
          <>
            <button
              onClick={handleConfirm}
              disabled={saving}
              style={styles.primaryBtn}
            >
              {saving ? 'Saving...' : '✓ Confirm & Save'}
            </button>
            <button
              onClick={handleReviewLater}
              style={styles.reviewLaterBtn}
            >
              ⏱ Review Later
            </button>
          </>
        )}
        <button
          onClick={() => navigate('/')}
          style={styles.secondaryBtn}
        >
          {isAlreadyConfirmed ? '← Back to Dashboard' : 'Cancel'}
        </button>
      </div>

    </div>
  )
}


function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(acc, flattenObject(value as Record<string, unknown>, fullKey))
    } else {
      acc[fullKey] = value == null ? '' : String(value)
    }
    return acc
  }, {} as Record<string, string>)
}

function formatLabel(key: string): string {
  return key
    .split('.').pop()!
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
}


const styles = {
  center: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '60vh',
    fontSize: 16,
    color: '#888',
  } as React.CSSProperties,

  badge: {
    background: '#1a2a4a',
    color: '#4f8ef7',
    padding: '4px 12px',
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 500,
  } as React.CSSProperties,

  confirmedBadge: {
    background: '#10b98122',
    color: '#10b981',
    padding: '4px 12px',
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 500,
    border: '1px solid #10b98144',
  } as React.CSSProperties,

  fieldRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    background: '#111',
    borderRadius: 8,
    padding: '10px 16px',
  } as React.CSSProperties,

  label: {
    width: 180,
    flexShrink: 0,
    fontSize: 13,
    color: '#888',
  } as React.CSSProperties,

  input: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid #333',
    color: '#e8edf5',
    fontSize: 14,
    padding: '4px 0',
    outline: 'none',
  } as React.CSSProperties,

  primaryBtn: {
    background: '#4f8ef7',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '12px 28px',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
  } as React.CSSProperties,

  reviewLaterBtn: {
    background: 'transparent',
    color: '#f59e0b',
    border: '1px solid #f59e0b55',
    borderRadius: 8,
    padding: '12px 24px',
    fontSize: 15,
    cursor: 'pointer',
  } as React.CSSProperties,

  secondaryBtn: {
    background: 'transparent',
    color: '#888',
    border: '1px solid #333',
    borderRadius: 8,
    padding: '12px 24px',
    fontSize: 15,
    cursor: 'pointer',
  } as React.CSSProperties,
}