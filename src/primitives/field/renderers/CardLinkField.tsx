// src/primitives/field/renderers/CardLinkField.tsx
import type { FieldLink } from '../../../../llm/contracts/card.types'
import type { FieldComponentProps } from '../Field.types'

type Props = Pick<FieldComponentProps, 'value' | 'onEditStart'>

function isFieldLink(v: FieldComponentProps['value']): v is FieldLink {
  if (v === null || typeof v !== 'object') return false
  if (v instanceof Date || v instanceof File) return false
  return 'cardId' in (v as unknown as Record<string, unknown>)
}

function formatCondition(cond: FieldLink['outputCondition']): string {
  if (cond === 'most-recent') return 'Most recent'
  if (typeof cond === 'object' && 'status' in cond) return `Status: ${cond.status}`
  if (typeof cond === 'object' && 'value' in cond) return `Value: ${String(cond.value)}`
  return '—'
}

export function CardLinkField({ value, onEditStart }: Props) {
  const link = isFieldLink(value) ? value : null

  return (
    <div
      onClick={onEditStart}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        cursor: 'pointer',
        border: '1px solid var(--color-border-primary)',
        borderRadius: 'var(--border-radius-sm)',
        padding: '0.375rem 0.625rem',
        background: 'var(--color-background-secondary)',
      }}
    >
      {link ? (
        <>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-primary)', flex: 1 }}>
            {link.cardId}
          </span>
          <span style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '0.6875rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            fontWeight: 600,
            color: 'var(--color-brand-aubergine)',
            background: 'var(--color-background-tertiary)',
            padding: '0.125rem 0.375rem',
            borderRadius: 'var(--border-radius-sm)',
            border: '1px solid var(--color-border-primary)',
            flexShrink: 0,
          }}>
            {formatCondition(link.outputCondition)}
          </span>
        </>
      ) : (
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', color: 'var(--color-text-tertiary)' }}>
          Link a card…
        </span>
      )}
    </div>
  )
}
