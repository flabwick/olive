// src/features/cards/transient/subtypes/SelectSubtype.tsx
import * as React from 'react'
import { CardLinkPicker } from '@/primitives/card-link-picker'
import { useBoardStore } from '@/stores/board.store'
import type { FieldLink } from '../../../../../llm/contracts/card.types'
import type { PickerCard } from '@/primitives/card-link-picker'

interface SelectSubtypeProps {
  onSelect?: (link: FieldLink) => void
  compact?: boolean
}

export function SelectSubtype({ onSelect, compact }: SelectSubtypeProps) {
  const { cards } = useBoardStore()
  const [selected, setSelected] = React.useState<FieldLink | null>(null)

  const pickerCards: PickerCard[] = React.useMemo(
    () => Object.values(cards).map(c => ({ id: c.id, type: c.type, title: c.title })),
    [cards],
  )

  const handleSelect = (link: FieldLink) => {
    setSelected(link)
    onSelect?.(link)
  }

  if (compact) {
    return (
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
        {selected ? `Linked: ${selected.cardId}` : 'Select a card…'}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      {selected && (
        <div style={{
          padding: '0.375rem 0.625rem',
          background: 'var(--color-background-tertiary)',
          border: '1px solid var(--color-border-primary)',
          borderRadius: 'var(--border-radius-sm)',
          fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
          color: 'var(--color-text-secondary)',
          display: 'flex', alignItems: 'center', gap: '0.5rem',
        }}>
          <span style={{ flex: 1 }}>Linked: <strong>{selected.cardId}</strong></span>
          <button
            onClick={() => setSelected(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', padding: 0 }}
          >
            ×
          </button>
        </div>
      )}
      <CardLinkPicker
        cards={pickerCards}
        onSelect={handleSelect}
        onClose={() => {}}
      />
    </div>
  )
}
