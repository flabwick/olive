// src/primitives/field/renderers/SelectionField.tsx
import type { FieldComponentProps } from '../Field.types'

type Props = Pick<FieldComponentProps, 'value' | 'isEditing' | 'onChange' | 'onEditStart' | 'onEditEnd'>

export function SelectionField({ value, isEditing, onChange, onEditStart, onEditEnd }: Props) {
  const selected = typeof value === 'string' ? value : ''

  if (!isEditing) {
    return (
      <div onClick={onEditStart} style={{ cursor: 'pointer' }}>
        {selected ? (
          <span style={{
            display: 'inline-block',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.8125rem',
            fontWeight: 500,
            padding: '0.1875rem 0.625rem',
            background: 'var(--color-background-tertiary)',
            border: '1px solid var(--color-border-primary)',
            borderRadius: 'var(--border-radius-sm)',
            color: 'var(--color-text-secondary)',
          }}>
            {selected}
          </span>
        ) : (
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--color-text-tertiary)' }}>
            Select…
          </span>
        )}
      </div>
    )
  }

  return (
    <input
      type="text"
      autoFocus
      value={selected}
      placeholder="Type a value…"
      style={{
        fontFamily: 'var(--font-sans)',
        fontSize: '0.875rem',
        border: '2px solid var(--color-text-secondary)',
        borderRadius: 'var(--border-radius-sm)',
        padding: '0.25rem 0.5rem',
        background: 'var(--color-background-primary)',
        color: 'var(--color-text-primary)',
        width: '100%',
        outline: 'none',
      }}
      onChange={e => onChange(e.target.value)}
      onBlur={onEditEnd}
    />
  )
}
