// src/primitives/field/renderers/DateField.tsx
import type { FieldComponentProps } from '../Field.types'

type Props = Pick<FieldComponentProps, 'value' | 'isEditing' | 'onChange' | 'onEditStart' | 'onEditEnd'>

function toInputDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function DateField({ value, isEditing, onChange, onEditStart, onEditEnd }: Props) {
  const dateValue = value instanceof Date ? value : null
  const inputDate = dateValue ? toInputDate(dateValue) : ''
  const displayDate = dateValue
    ? dateValue.toLocaleDateString(undefined, { dateStyle: 'long' })
    : ''

  if (!isEditing) {
    return (
      <div
        onClick={onEditStart}
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.9375rem',
          color: displayDate ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)',
          cursor: 'pointer',
        }}
      >
        {displayDate || 'Pick a date'}
      </div>
    )
  }

  return (
    <input
      type="date"
      autoFocus
      value={inputDate}
      style={{
        fontFamily: 'var(--font-sans)',
        fontSize: '0.9375rem',
        border: '2px solid var(--color-text-secondary)',
        borderRadius: 'var(--border-radius-sm)',
        padding: '0.25rem 0.5rem',
        background: 'var(--color-background-primary)',
        color: 'var(--color-text-primary)',
        width: '100%',
        outline: 'none',
      }}
      onChange={e => {
        if (!e.target.value) { onChange(null); return }
        const [y, m, d] = e.target.value.split('-').map(Number)
        onChange(new Date(y!, m! - 1, d!))
      }}
      onBlur={onEditEnd}
    />
  )
}
