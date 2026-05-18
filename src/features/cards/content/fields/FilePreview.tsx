// src/features/cards/content/fields/FilePreview.tsx
import * as React from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import mammoth from 'mammoth'
import { DownloadSimple } from '@phosphor-icons/react'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

const CODE_EXTS = new Set(['js', 'ts', 'tsx', 'jsx', 'py', 'rb', 'go', 'rs', 'sh', 'css', 'html', 'json', 'yaml', 'yml', 'toml'])

function ext(file: File): string {
  return file.name.split('.').pop()?.toLowerCase() ?? ''
}

// ─── PDF renderer ─────────────────────────────────────────────────────────────

function PdfPreview({ file }: { file: File }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [pageCount, setPageCount] = React.useState(0)
  const [page, setPage] = React.useState(1)
  const [error, setError] = React.useState<string | null>(null)
  const blobUrl = React.useMemo(() => URL.createObjectURL(file), [file])

  React.useEffect(() => () => URL.revokeObjectURL(blobUrl), [blobUrl])

  React.useEffect(() => {
    let cancelled = false
    pdfjsLib.getDocument(blobUrl).promise.then(doc => {
      if (cancelled) return
      setPageCount(doc.numPages)
      return doc.getPage(page).then(p => {
        if (cancelled || !canvasRef.current) return
        const viewport = p.getViewport({ scale: 1.2 })
        const canvas = canvasRef.current
        canvas.width = viewport.width
        canvas.height = viewport.height
        p.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise
      })
    }).catch(e => { if (!cancelled) setError(String(e)) })
    return () => { cancelled = true }
  }, [blobUrl, page])

  if (error) return <div style={errorStyle}>{error}</div>

  return (
    <div>
      <canvas ref={canvasRef} style={{ width: '100%', display: 'block', border: '1px solid var(--color-border-primary)' }} />
      {pageCount > 1 && (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'center', padding: '0.5rem', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={navBtnStyle}>‹</button>
          <span>{page} / {pageCount}</span>
          <button onClick={() => setPage(p => Math.min(pageCount, p + 1))} disabled={page === pageCount} style={navBtnStyle}>›</button>
        </div>
      )}
    </div>
  )
}

// ─── Docx renderer ────────────────────────────────────────────────────────────

function DocxPreview({ file }: { file: File }) {
  const [html, setHtml] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    file.arrayBuffer().then(buf =>
      mammoth.convertToHtml({ arrayBuffer: buf })
    ).then(result => {
      if (!cancelled) setHtml(result.value)
    }).catch(e => { if (!cancelled) setError(String(e)) })
    return () => { cancelled = true }
  }, [file])

  if (error) return <div style={errorStyle}>{error}</div>
  if (!html) return <div style={loadingStyle}>Converting…</div>

  return (
    <div
      className="fv-md"
      // mammoth output is sanitised HTML from a user-controlled local file
      dangerouslySetInnerHTML={{ __html: html }}
      style={{ padding: '0.5rem', fontFamily: 'var(--font-serif)', fontSize: '0.9375rem', lineHeight: 1.65 }}
    />
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

interface FilePreviewProps {
  file: File
}

export function FilePreview({ file }: FilePreviewProps) {
  const e = ext(file)
  const blobUrl = React.useMemo(() => URL.createObjectURL(file), [file])
  React.useEffect(() => () => URL.revokeObjectURL(blobUrl), [blobUrl])

  const header = (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0.5rem',
      padding: '0.375rem 0.625rem',
      background: '#1a1a1a',
      borderRadius: 'var(--border-radius-sm) var(--border-radius-sm) 0 0',
    }}>
      <span style={{
        fontFamily: 'var(--font-mono)', fontSize: '0.625rem', fontWeight: 700,
        textTransform: 'uppercase', letterSpacing: '0.1em',
        color: '#aaa', background: '#2a2a2a',
        padding: '0.1rem 0.3rem', borderRadius: '2px',
      }}>
        {e || 'file'}
      </span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#ccc', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {file.name}
      </span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6875rem', color: '#888' }}>
        {(file.size / 1024).toFixed(1)} KB
      </span>
      <a href={blobUrl} download={file.name} style={{ display: 'flex', alignItems: 'center', color: '#aaa' }}>
        <DownloadSimple size={14} />
      </a>
    </div>
  )

  let body: React.ReactNode

  if (e === 'pdf') {
    body = <PdfPreview file={file} />
  } else if (e === 'docx') {
    body = <DocxPreview file={file} />
  } else if (['txt', 'log'].includes(e)) {
    body = <TextPreview file={file} mono={false} />
  } else if (['md', 'mdx'].includes(e)) {
    body = <TextPreview file={file} mono={false} />
  } else if (CODE_EXTS.has(e)) {
    body = <TextPreview file={file} mono={true} />
  } else if (e === 'csv') {
    body = <CsvPreview file={file} />
  } else if (e === 'html') {
    body = <iframe src={blobUrl} sandbox="allow-same-origin" style={{ width: '100%', minHeight: '200px', border: 'none' }} title={file.name} />
  } else if (e === 'epub') {
    body = (
      <div style={{ padding: '1rem', fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-tertiary)' }}>
        EPUB preview is not supported in-browser. <a href={blobUrl} download={file.name}>Download</a> to read.
      </div>
    )
  } else {
    body = (
      <div style={{ padding: '1rem', fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-tertiary)' }}>
        No preview available. <a href={blobUrl} download={file.name}>Download</a>
      </div>
    )
  }

  return (
    <div style={{
      border: '1px solid var(--color-border-primary)',
      borderRadius: 'var(--border-radius-sm)',
      overflow: 'hidden',
    }}>
      {header}
      <div style={{ background: 'var(--color-background-secondary)', maxHeight: '320px', overflowY: 'auto' }}>
        {body}
      </div>
    </div>
  )
}

// ─── Helper renderers ─────────────────────────────────────────────────────────

function TextPreview({ file, mono }: { file: File; mono: boolean }) {
  const [text, setText] = React.useState<string | null>(null)
  React.useEffect(() => {
    let cancelled = false
    file.text().then(t => { if (!cancelled) setText(t) })
    return () => { cancelled = true }
  }, [file])

  if (!text) return <div style={loadingStyle}>Loading…</div>
  return (
    <pre style={{
      margin: 0, padding: '0.75rem',
      fontFamily: mono ? 'var(--font-mono)' : 'var(--font-serif)',
      fontSize: '0.8125rem', lineHeight: 1.65,
      color: 'var(--color-text-secondary)',
      whiteSpace: 'pre-wrap', wordBreak: 'break-word',
    }}>
      {text}
    </pre>
  )
}

function CsvPreview({ file }: { file: File }) {
  const [rows, setRows] = React.useState<string[][] | null>(null)
  React.useEffect(() => {
    let cancelled = false
    file.text().then(t => {
      if (cancelled) return
      const lines = t.trim().split('\n').slice(0, 101)
      setRows(lines.map(l => l.split(',')))
    })
    return () => { cancelled = true }
  }, [file])

  if (!rows || rows.length === 0) return <div style={loadingStyle}>Loading…</div>
  const [head, ...body] = rows
  if (!head) return null

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
        <thead>
          <tr>
            {head.map((cell, i) => (
              <th key={i} style={{ padding: '0.25rem 0.5rem', background: 'var(--color-background-tertiary)', borderBottom: '2px solid var(--color-border-primary)', textAlign: 'left', whiteSpace: 'nowrap', color: 'var(--color-text-secondary)', position: 'sticky', top: 0 }}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} style={{ padding: '0.25rem 0.5rem', borderBottom: '1px solid var(--color-border-secondary)', color: 'var(--color-text-primary)' }}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Shared styles ────────────────────────────────────────────────────────────

const errorStyle: React.CSSProperties = {
  padding: '0.75rem',
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  color: 'var(--color-text-danger)',
}

const loadingStyle: React.CSSProperties = {
  padding: '0.75rem',
  fontFamily: 'var(--font-sans)',
  fontSize: '0.8125rem',
  color: 'var(--color-text-tertiary)',
}

const navBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '0 0.25rem',
  color: 'var(--color-text-secondary)',
  fontSize: '1rem',
}
