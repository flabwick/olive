// src/primitives/field/renderers/UrlField.tsx
import type { FieldComponentProps } from '../Field.types'

type Props = Pick<FieldComponentProps, 'value' | 'isEditing' | 'onChange' | 'onEditStart' | 'onEditEnd'>

export function UrlField({ value, isEditing, onChange, onEditStart, onEditEnd }: Props) {
  const urlStr = value instanceof URL ? value.toString() : typeof value === 'string' ? value : ''

  if (!isEditing) {
    return (
      <div onClick={onEditStart} style={{ cursor: 'pointer' }}>
        {urlStr ? (
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8125rem',
            color: 'var(--color-brand-teal)',
            border: '1px solid var(--color-border-primary)',
            borderRadius: 'var(--border-radius-sm)',
            padding: '0.25rem 0.5rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {urlStr}
          </div>
        ) : (
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--color-text-tertiary)' }}>
            Add URL
          </span>
        )}
      </div>
    )
  }

  return (
    <input
      type="url"
      autoFocus
      value={urlStr}
      placeholder="https://"
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '0.875rem',
        border: '2px solid var(--color-text-secondary)',
        borderRadius: 'var(--border-radius-sm)',
        padding: '0.25rem 0.5rem',
        background: 'var(--color-background-primary)',
        color: 'var(--color-text-primary)',
        width: '100%',
        outline: 'none',
      }}
      onChange={e => {
        try { onChange(new URL(e.target.value)) }
        catch { onChange(e.target.value) }
      }}
      onBlur={onEditEnd}
    />
  )
}
