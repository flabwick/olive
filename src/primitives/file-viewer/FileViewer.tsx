// src/primitives/file-viewer/FileViewer.tsx
import * as React from 'react'
import { DownloadSimple, Warning, Spinner } from '@phosphor-icons/react'
import '@/styles/fileviewer.css'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface FileViewerProps {
  file: File
  maxHeight?: string
}

type ViewerType = 'text' | 'markdown' | 'pdf' | 'html' | 'csv' | 'code' | 'epub' | 'unknown'

// ─── File type detection ──────────────────────────────────────────────────────

const EXT_MAP: Record<string, ViewerType> = {
  txt: 'text', log: 'text', conf: 'text', ini: 'text', env: 'text',
  md: 'markdown', mdx: 'markdown', markdown: 'markdown',
  pdf: 'pdf',
  html: 'html', htm: 'html',
  csv: 'csv', tsv: 'csv',
  epub: 'epub',
  js: 'code', ts: 'code', tsx: 'code', jsx: 'code',
  py: 'code', rb: 'code', go: 'code', rs: 'code',
  java: 'code', c: 'code', cpp: 'code', cs: 'code', php: 'code', swift: 'code', kt: 'code',
  json: 'code', yaml: 'code', yml: 'code', toml: 'code',
  sh: 'code', bash: 'code', zsh: 'code', fish: 'code',
  css: 'code', scss: 'code', sql: 'code', xml: 'code',
}

function detectType(name: string): ViewerType {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  return EXT_MAP[ext] ?? 'unknown'
}

function getExt(name: string): string {
  return (name.split('.').pop()?.toUpperCase() ?? 'FILE')
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// ─── Markdown converter ───────────────────────────────────────────────────────

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function inlineFmt(escaped: string): string {
  return escaped
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/_([^_\s][^_]*)_/g, '<em>$1</em>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2"/>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
}

function markdownToHtml(md: string): string {
  const savedBlocks: string[] = []

  // Protect fenced code blocks
  let s = md.replace(/```(\w*)[ \t]*\n([\s\S]*?)```/gm, (_m: string, lang: string, code: string) => {
    const i = savedBlocks.length
    const langSpan = lang ? `<span class="fv-code-lang">${escapeHtml(lang)}</span>` : ''
    savedBlocks.push(
      `<div class="fv-code-block">${langSpan}<pre><code>${escapeHtml(code.trimEnd())}</code></pre></div>`
    )
    return `\x00B${i}\x00`
  })

  const lines = s.split('\n')
  const out: string[] = []
  let listType: 'ul' | 'ol' | null = null
  const listBuf: string[] = []

  function flushList() {
    if (listType) {
      out.push(`<${listType}>${listBuf.join('')}</${listType}>`)
      listBuf.length = 0
      listType = null
    }
  }

  for (const raw of lines) {
    // Restore saved block
    const blockMatch = raw.match(/^\x00B(\d+)\x00$/)
    if (blockMatch) {
      flushList()
      out.push(savedBlocks[Number(blockMatch[1] ?? '0')] ?? '')
      continue
    }

    const line = raw

    // Heading
    const hm = line.match(/^(#{1,6})\s+(.+)$/)
    if (hm) {
      flushList()
      const lvl = (hm[1] ?? '#').length
      out.push(`<h${lvl}>${inlineFmt(escapeHtml(hm[2] ?? ''))}</h${lvl}>`)
      continue
    }

    // Horizontal rule
    if (/^[-*_]{3,}\s*$/.test(line)) {
      flushList()
      out.push('<hr/>')
      continue
    }

    // Blockquote
    const bq = line.match(/^>\s*(.*)$/)
    if (bq) {
      flushList()
      out.push(`<blockquote>${inlineFmt(escapeHtml(bq[1] ?? ''))}</blockquote>`)
      continue
    }

    // Unordered list item
    const ul = line.match(/^[-*+]\s+(.+)$/)
    if (ul) {
      if (listType !== 'ul') { flushList(); listType = 'ul' }
      listBuf.push(`<li>${inlineFmt(escapeHtml(ul[1] ?? ''))}</li>`)
      continue
    }

    // Ordered list item
    const ol = line.match(/^\d+\.\s+(.+)$/)
    if (ol) {
      if (listType !== 'ol') { flushList(); listType = 'ol' }
      listBuf.push(`<li>${inlineFmt(escapeHtml(ol[1] ?? ''))}</li>`)
      continue
    }

    // Empty line
    if (!line.trim()) {
      flushList()
      continue
    }

    // Paragraph
    flushList()
    out.push(`<p>${inlineFmt(escapeHtml(line))}</p>`)
  }

  flushList()
  return out.join('\n')
}

// ─── CSV parser ───────────────────────────────────────────────────────────────

function parseCsv(text: string): string[][] {
  return text
    .trim()
    .split('\n')
    .map(line =>
      line.split(',').map(cell => cell.trim().replace(/^["']|["']$/g, ''))
    )
}

// ─── Header ───────────────────────────────────────────────────────────────────

const TYPE_COLOR: Record<ViewerType, string> = {
  text:     'var(--color-brand-amber)',
  markdown: 'var(--color-brand-teal)',
  pdf:      'var(--color-brand-terracotta)',
  html:     'var(--color-brand-amber)',
  csv:      'var(--color-brand-teal)',
  code:     'var(--color-brand-aubergine)',
  epub:     'var(--color-brand-terracotta)',
  unknown:  'var(--color-text-tertiary)',
}

interface HeaderProps { file: File; type: ViewerType; lineCount?: number }

function ViewerHeader({ file, type, lineCount }: HeaderProps) {
  const ext = getExt(file.name)
  const color = TYPE_COLOR[type]

  function handleDownload() {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      contentEditable={false}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.35rem 0.625rem',
        background: 'rgba(255,255,255,0.04)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        userSelect: 'none',
        flexShrink: 0,
      }}
    >
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '0.6875rem',
        fontWeight: 700,
        letterSpacing: '0.06em',
        color,
      }}>
        {ext}
      </span>
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '0.75rem',
        color: 'rgba(232,228,220,0.65)',
        flex: 1,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {file.name}
      </span>
      {lineCount !== undefined && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6875rem', color: 'rgba(232,228,220,0.3)', flexShrink: 0 }}>
          {lineCount}L
        </span>
      )}
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6875rem', color: 'rgba(232,228,220,0.3)', flexShrink: 0 }}>
        {formatSize(file.size)}
      </span>
      <button
        onClick={handleDownload}
        title="Download file"
        style={{
          display: 'flex', alignItems: 'center', background: 'none', border: 'none',
          cursor: 'pointer', padding: '2px', borderRadius: 3,
          color: 'rgba(232,228,220,0.4)', lineHeight: 1, flexShrink: 0,
        }}
        onMouseEnter={e => (e.currentTarget.style.color = 'rgba(232,228,220,0.85)')}
        onMouseLeave={e => (e.currentTarget.style.color = 'rgba(232,228,220,0.4)')}
      >
        <DownloadSimple size={13} weight="bold" />
      </button>
    </div>
  )
}

// ─── Content panes ────────────────────────────────────────────────────────────

const INNER_SCROLL: React.CSSProperties = { overflowY: 'auto', overflowX: 'hidden' }
const PAD: React.CSSProperties = { padding: '0.875rem 1rem' }

function TextPane({ content }: { content: string }) {
  return (
    <pre style={{
      ...PAD,
      margin: 0,
      fontFamily: 'var(--font-mono)',
      fontSize: '0.8125rem',
      lineHeight: 1.65,
      color: 'var(--color-code-text)',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      overflowX: 'auto',
    }}>
      {content}
    </pre>
  )
}

function CodePane({ content, ext }: { content: string; ext: string }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <pre style={{
        ...PAD,
        margin: 0,
        fontFamily: 'var(--font-mono)',
        fontSize: '0.8125rem',
        lineHeight: 1.65,
        color: 'var(--color-code-text)',
        whiteSpace: 'pre',
        minWidth: 'max-content',
      }}>
        <code data-ext={ext}>{content}</code>
      </pre>
    </div>
  )
}

function MarkdownPane({ content }: { content: string }) {
  const html = React.useMemo(() => markdownToHtml(content), [content])
  return (
    <div
      className="fv-md"
      style={{
        ...PAD,
        background: 'var(--color-background-primary)',
        minHeight: '100%',
        overflowX: 'hidden',
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

function PdfPane({ url, height }: { url: string; height: string }) {
  return (
    <embed
      src={url}
      type="application/pdf"
      style={{ display: 'block', width: '100%', height, border: 'none' }}
    />
  )
}

function HtmlPane({ url, height }: { url: string; height: string }) {
  return (
    <iframe
      src={url}
      title="HTML preview"
      sandbox="allow-same-origin"
      style={{ display: 'block', width: '100%', height, border: 'none', background: '#fff' }}
    />
  )
}

function CsvPane({ content }: { content: string }) {
  const rows = React.useMemo(() => parseCsv(content), [content])
  const header = rows[0]
  const body = rows.slice(1)
  if (!header) return <div style={{ ...PAD, color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-sans)', fontSize: '0.875rem' }}>Empty file</div>

  return (
    <div className="fv-csv-wrap" style={{ ...PAD, background: 'var(--color-background-primary)', overflowX: 'auto' }}>
      <table className="fv-csv-table">
        <thead>
          <tr>{header.map((cell, i) => <th key={i}>{cell}</th>)}</tr>
        </thead>
        <tbody>
          {body.map((row, ri) => (
            <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EpubPane({ file }: { file: File }) {
  function handleDownload() {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url; a.download = file.name; a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div style={{ ...PAD, background: 'var(--color-background-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', justifyContent: 'center', minHeight: '8rem' }}>
      <Warning size={28} style={{ color: 'var(--color-brand-amber)', opacity: 0.7 }} />
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', margin: 0, textAlign: 'center' }}>
        EPUB viewing requires a dedicated reader app.
      </p>
      <button
        onClick={handleDownload}
        style={{
          display: 'flex', alignItems: 'center', gap: '0.375rem',
          fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', fontWeight: 600,
          color: 'var(--color-brand-teal)', background: 'none',
          border: '1px solid var(--color-brand-teal)', borderRadius: 'var(--border-radius-sm)',
          padding: '0.375rem 0.75rem', cursor: 'pointer',
        }}
      >
        <DownloadSimple size={14} weight="bold" /> Download EPUB
      </button>
    </div>
  )
}

function UnknownPane({ file }: { file: File }) {
  function handleDownload() {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url; a.download = file.name; a.click()
    URL.revokeObjectURL(url)
  }
  const ext = getExt(file.name)
  return (
    <div style={{ ...PAD, background: 'var(--color-background-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.625rem', justifyContent: 'center', minHeight: '8rem' }}>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', margin: 0, textAlign: 'center' }}>
        No viewer for <strong>.{ext.toLowerCase()}</strong> files.
      </p>
      <button
        onClick={handleDownload}
        style={{
          display: 'flex', alignItems: 'center', gap: '0.375rem',
          fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', fontWeight: 600,
          color: 'var(--color-brand-teal)', background: 'none',
          border: '1px solid var(--color-brand-teal)', borderRadius: 'var(--border-radius-sm)',
          padding: '0.375rem 0.75rem', cursor: 'pointer',
        }}
      >
        <DownloadSimple size={14} weight="bold" /> Download file
      </button>
    </div>
  )
}

function LoadingPane() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '6rem', background: 'var(--color-code-bg)' }}>
      <Spinner size={20} style={{ color: 'rgba(232,228,220,0.35)', animation: 'spin 0.9s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function FileViewer({ file, maxHeight = '60vh' }: FileViewerProps) {
  const type = detectType(file.name)
  const [textContent, setTextContent] = React.useState<string | null>(null)
  const [blobUrl, setBlobUrl] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'error'>('loading')

  React.useEffect(() => {
    setStatus('loading')
    setTextContent(null)
    setBlobUrl(null)

    let cleanup: (() => void) | undefined

    if (type === 'text' || type === 'markdown' || type === 'csv' || type === 'code') {
      const reader = new FileReader()
      reader.onload = e => { setTextContent((e.target?.result as string) ?? ''); setStatus('ready') }
      reader.onerror = () => setStatus('error')
      reader.readAsText(file)
    } else if (type === 'pdf' || type === 'html') {
      const url = URL.createObjectURL(file)
      setBlobUrl(url)
      setStatus('ready')
      cleanup = () => URL.revokeObjectURL(url)
    } else {
      setStatus('ready')
    }

    return () => cleanup?.()
  }, [file, type])

  const lineCount = textContent !== null ? textContent.split('\n').length : undefined
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  const isBinaryFrame = type === 'pdf' || type === 'html'

  return (
    <div style={{
      borderRadius: 'var(--border-radius-sm)',
      border: '1px solid rgba(255,255,255,0.08)',
      overflow: 'hidden',
      fontFamily: 'var(--font-mono)',
      background: 'var(--color-code-bg)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <ViewerHeader file={file} type={type} lineCount={lineCount} />

      {/* Content */}
      {status === 'loading' && <LoadingPane />}
      {status === 'error' && (
        <div style={{ ...PAD, color: 'var(--color-text-danger)', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', background: 'var(--color-background-danger)' }}>
          Failed to load file.
        </div>
      )}
      {status === 'ready' && (
        <div style={isBinaryFrame ? {} : { ...INNER_SCROLL, maxHeight }}>
          {type === 'text'     && <TextPane content={textContent ?? ''} />}
          {type === 'code'     && <CodePane content={textContent ?? ''} ext={ext} />}
          {type === 'markdown' && <MarkdownPane content={textContent ?? ''} />}
          {type === 'csv'      && <CsvPane content={textContent ?? ''} />}
          {type === 'pdf'      && blobUrl && <PdfPane url={blobUrl} height={maxHeight} />}
          {type === 'html'     && blobUrl && <HtmlPane url={blobUrl} height={maxHeight} />}
          {type === 'epub'     && <EpubPane file={file} />}
          {type === 'unknown'  && <UnknownPane file={file} />}
        </div>
      )}
    </div>
  )
}
