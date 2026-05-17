// src/primitives/card-link-picker/CardLinkPicker.tsx
import * as React from 'react'
import Fuse from 'fuse.js'
import { MagnifyingGlass, Check } from '@phosphor-icons/react'
import type { CardType, FieldLink } from '../../../llm/contracts/card.types'

export interface PickerCard {
  id: string
  type: CardType
  title: string
}

export interface CardLinkPickerProps {
  cards: PickerCard[]
  onSelect: (link: FieldLink) => void
  onClose: () => void
}

type OutputConditionMode = 'most-recent' | 'status' | 'value'

const TYPE_LABELS: Record<CardType, string> = {
  content: 'Content',
  container: 'Container',
  process: 'Process',
  transient: 'Transient',
}

const TYPE_COLORS: Record<CardType, string> = {
  content: 'var(--color-brand-amber)',
  container: 'var(--color-brand-aubergine)',
  process: 'var(--color-brand-teal)',
  transient: 'var(--color-brand-terracotta)',
}

export function CardLinkPicker({ cards, onSelect, onClose }: CardLinkPickerProps) {
  const [query, setQuery] = React.useState('')
  const [selected, setSelected] = React.useState<PickerCard | null>(null)
  const [conditionMode, setConditionMode] = React.useState<OutputConditionMode>('most-recent')
  const [conditionValue, setConditionValue] = React.useState('')

  const fuse = React.useMemo(
    () => new Fuse(cards, { keys: ['title', 'type'], threshold: 0.3 }),
    [cards],
  )

  const results = query.trim() ? fuse.search(query).map(r => r.item) : cards

  function handleConfirm() {
    if (!selected) return
    let outputCondition: FieldLink['outputCondition']
    if (conditionMode === 'most-recent') outputCondition = 'most-recent'
    else if (conditionMode === 'status') outputCondition = { status: conditionValue || 'success' }
    else outputCondition = { value: conditionValue }
    onSelect({ cardId: selected.id, outputCondition })
    onClose()
  }

  if (selected) {
    return (
      <div style={{ fontFamily: 'var(--font-sans)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.625rem', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-border-primary)' }}>
          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)', flex: 1 }}>{selected.title}</span>
          <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>Change</button>
        </div>

        <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', margin: 0 }}>
          Output condition
        </p>

        {(['most-recent', 'status', 'value'] as OutputConditionMode[]).map(mode => (
          <label key={mode} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="radio"
              name="condition"
              checked={conditionMode === mode}
              onChange={() => setConditionMode(mode)}
              style={{ marginTop: '0.2rem', accentColor: 'var(--color-brand-amber)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--color-text-primary)', fontWeight: conditionMode === mode ? 600 : 400 }}>
                {mode === 'most-recent' && 'Most recent output'}
                {mode === 'status' && 'When status is'}
                {mode === 'value' && 'Specific value'}
              </span>
              {conditionMode === mode && mode !== 'most-recent' && (
                <input
                  autoFocus
                  type="text"
                  value={conditionValue}
                  onChange={e => setConditionValue(e.target.value)}
                  placeholder={mode === 'status' ? 'success / error' : 'Enter value…'}
                  style={{
                    fontSize: '0.875rem',
                    fontFamily: 'var(--font-sans)',
                    border: '2px solid var(--color-text-secondary)',
                    borderRadius: 'var(--border-radius-sm)',
                    padding: '0.25rem 0.5rem',
                    background: 'var(--color-background-primary)',
                    color: 'var(--color-text-primary)',
                    outline: 'none',
                    width: '100%',
                    boxSizing: 'border-box',
                  }}
                />
              )}
            </div>
          </label>
        ))}

        <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.25rem' }}>
          <button
            onClick={handleConfirm}
            style={{
              flex: 1,
              fontFamily: 'var(--font-sans)',
              fontSize: '0.875rem',
              fontWeight: 600,
              background: 'var(--color-brand-amber)',
              color: '#fff',
              border: '2px solid var(--color-brand-amber)',
              borderRadius: 'var(--border-radius-sm)',
              padding: '0.375rem 1rem',
              cursor: 'pointer',
            }}
          >
            Link card
          </button>
          <button
            onClick={onClose}
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.875rem',
              fontWeight: 600,
              background: 'none',
              color: 'var(--color-text-secondary)',
              border: '2px solid var(--color-border-primary)',
              borderRadius: 'var(--border-radius-sm)',
              padding: '0.375rem 0.75rem',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ fontFamily: 'var(--font-sans)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '2px solid var(--color-text-secondary)', borderRadius: 'var(--border-radius-sm)', padding: '0.375rem 0.625rem', background: 'var(--color-background-primary)' }}>
        <MagnifyingGlass size={14} weight="bold" color="var(--color-text-tertiary)" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search cards…"
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.875rem',
            background: 'transparent',
            color: 'var(--color-text-primary)',
          }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem', maxHeight: '240px', overflowY: 'auto' }}>
        {results.length === 0 && (
          <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: '0.875rem' }}>
            No cards found
          </div>
        )}
        {results.map(card => (
          <button
            key={card.id}
            onClick={() => setSelected(card)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.625rem',
              padding: '0.5rem 0.625rem',
              background: 'transparent',
              border: '1px solid transparent',
              borderRadius: 'var(--border-radius-sm)',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background 0.1s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-background-secondary)'; e.currentTarget.style.borderColor = 'var(--color-border-primary)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent' }}
          >
            <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-primary)' }}>
              {card.title}
            </span>
            <span style={{
              fontSize: '0.625rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: TYPE_COLORS[card.type],
              background: 'var(--color-background-tertiary)',
              padding: '0.125rem 0.375rem',
              borderRadius: 'var(--border-radius-sm)',
              border: '1px solid var(--color-border-primary)',
              flexShrink: 0,
            }}>
              {TYPE_LABELS[card.type]}
            </span>
            <Check size={12} weight="bold" style={{ color: 'transparent' }} />
          </button>
        ))}
      </div>
    </div>
  )
}
