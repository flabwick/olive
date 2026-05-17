// src/primitives/field/renderers/SearchResultField.tsx
import type { FieldComponentProps } from '../Field.types'

type Props = Pick<FieldComponentProps, 'value'>

export function SearchResultField({ value }: Props) {
  const text = typeof value === 'string' ? value : ''

  return (
    <div style={{
      border: '1px solid var(--color-border-primary)',
      borderRadius: 'var(--border-radius-sm)',
      padding: '0.625rem 0.75rem',
      background: 'var(--color-background-warning)',
    }}>
      <div style={{
        fontFamily: 'var(--font-sans)',
        fontSize: '0.6875rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--color-text-warning)',
        marginBottom: '0.375rem',
      }}>
        Search Result
      </div>
      <div style={{
        fontFamily: 'var(--font-serif)',
        fontSize: '0.9375rem',
        lineHeight: 1.5,
        color: 'var(--color-text-primary)',
      }}>
        {text || <span style={{ color: 'var(--color-text-tertiary)' }}>No result</span>}
      </div>
    </div>
  )
}
