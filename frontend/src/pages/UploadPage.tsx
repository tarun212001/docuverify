import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { documentsApi } from '../api/documents'

type UploadState = 'idle' | 'uploading' | 'processing' | 'error'

export default function UploadPage() {
  const navigate = useNavigate()
  const [state, setState] = useState<UploadState>('idle')
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    setState('uploading')
    setError(null)

    try {
      setState('processing')
      const res = await documentsApi.upload(file)
      navigate(`/review/${res.data.id}`)
    } catch (err) {
      setState('error')
      setError('Upload failed. Please try again.')
    }
  }, [navigate])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png'], 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: state === 'uploading' || state === 'processing',
  })

  return (
    <div style={{ maxWidth: 600, margin: '60px auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>Upload Document</h1>
      <p style={{ color: '#888', marginBottom: 32 }}>
        Supported: Driver's License, Passport, Student ID, Power of Attorney
      </p>

      <div
        {...getRootProps()}
        style={{
          border: `2px dashed ${isDragActive ? '#4f8ef7' : '#333'}`,
          borderRadius: 12,
          padding: '60px 40px',
          textAlign: 'center',
          cursor: state === 'idle' ? 'pointer' : 'default',
          background: isDragActive ? '#0d1a2e' : '#111',
          transition: 'all 0.2s',
        }}
      >
        <input {...getInputProps()} />

        {state === 'idle' && (
          <>
            <div style={{ fontSize: 40, marginBottom: 16 }}>📄</div>
            <p style={{ fontSize: 16, marginBottom: 8 }}>
              {isDragActive ? 'Drop the file here' : 'Drag & drop a document here'}
            </p>
            <p style={{ color: '#666', fontSize: 14 }}>or click to browse files</p>
          </>
        )}

        {(state === 'uploading' || state === 'processing') && (
          <>
            <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
            <p style={{ fontSize: 16, marginBottom: 8 }}>
              {state === 'uploading' ? 'Uploading...' : 'AI is processing your document...'}
            </p>
            <p style={{ color: '#666', fontSize: 14 }}>This may take a few seconds</p>
          </>
        )}

        {state === 'error' && (
          <>
            <div style={{ fontSize: 40, marginBottom: 16 }}>❌</div>
            <p style={{ fontSize: 16, marginBottom: 8, color: '#f87171' }}>{error}</p>
            <p style={{ color: '#666', fontSize: 14 }}>Click to try again</p>
          </>
        )}
      </div>
    </div>
  )
}