// src/primitives/field/renderers/FileField.tsx
import * as React from 'react'
import { Eye, EyeSlash } from '@phosphor-icons/react'
import { FileViewer } from '@/primitives/file-viewer'
import type { FieldComponentProps } from '../Field.types'

type Props = Pick<FieldComponentProps, 'value'>

export function FileField({ value }: Props) {
  const [previewing, setPreviewing] = React.useState(false)
  const file = value instanceof File ? value : null

  if (!file) {
    return (
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--color-text-tertiary)' }}>
        No file attached
      </span>
    )
  }

  const sizeKB = (file.size / 1024).toFixed(1)
  const ext = file.name.split('.').pop()?.toUpperCase() ?? 'FILE'

  return (
    <div>
      {/* Row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.625rem',
        border: '1px solid var(--color-border-primary)',
        borderRadius: previewing ? 'var(--border-radius-sm) var(--border-radius-sm) 0 0' : 'var(--border-radius-sm)',
        padding: '0.375rem 0.625rem',
        background: 'var(--color-background-secondary)',
      }}>
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.6875rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--color-brand-amber)',
          background: 'var(--color-background-warning)',
          padding: '0.125rem 0.375rem',
          borderRadius: 'var(--border-radius-sm)',
          border: '1px solid var(--color-border-primary)',
          flexShrink: 0,
        }}>
          {ext}
        </span>
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.875rem',
          fontWeight: 500,
          color: 'var(--color-text-primary)',
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {file.name}
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--color-text-tertiary)', flexShrink: 0 }}>
          {sizeKB} KB
        </span>
        <button
          onClick={() => setPreviewing(p => !p)}
          title={previewing ? 'Close preview' : 'Preview file'}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.25rem',
            fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600,
            letterSpacing: '0.04em', textTransform: 'uppercase',
            background: previewing ? 'var(--color-brand-amber)' : 'transparent',
            color: previewing ? '#fff' : 'var(--color-text-tertiary)',
            border: `1px solid ${previewing ? 'var(--color-brand-amber)' : 'var(--color-border-primary)'}`,
            borderRadius: 'var(--border-radius-sm)',
            padding: '0.15rem 0.5rem',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'background 0.1s, color 0.1s',
          }}
        >
          {previewing ? <EyeSlash size={11} weight="bold" /> : <Eye size={11} weight="bold" />}
          {previewing ? 'Close' : 'View'}
        </button>
      </div>

      {/* Inline viewer */}
      {previewing && (
        <div style={{ marginTop: '-1px' }}>
          <FileViewer file={file} maxHeight="45vh" />
        </div>
      )}
    </div>
  )
}
