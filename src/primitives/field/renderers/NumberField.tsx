// src/primitives/field/renderers/NumberField.tsx
import type { FieldComponentProps } from '../Field.types'

type Props = Pick<FieldComponentProps, 'value' | 'isEditing' | 'onChange' | 'onEditStart' | 'onEditEnd'>

export function NumberField({ value, isEditing, onChange, onEditStart, onEditEnd }: Props) {
  const numValue = typeof value === 'number' ? value : null

  if (!isEditing) {
    return (
      <div
        onClick={onEditStart}
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '1rem',
          color: numValue !== null ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)',
          cursor: 'pointer',
        }}
      >
        {numValue !== null ? numValue.toLocaleString() : '—'}
      </div>
    )
  }

  return (
    <input
      type="number"
      autoFocus
      value={numValue ?? ''}
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '1rem',
        border: '2px solid var(--color-text-secondary)',
        borderRadius: 'var(--border-radius-sm)',
        padding: '0.25rem 0.5rem',
        background: 'var(--color-background-primary)',
        color: 'var(--color-text-primary)',
        width: '100%',
        outline: 'none',
      }}
      onChange={e => onChange(e.target.value === '' ? null : Number(e.target.value))}
      onBlur={onEditEnd}
    />
  )
}
