// src/features/cards/transient/TransientCard.tsx
import * as React from 'react'
import { CardShell } from '@/primitives/card-shell'
import { OverlayPanel, Breadcrumb } from '@/primitives/overlay'
import { useBoardStore } from '@/stores/board.store'
import { UploadSimple, MagnifyingGlass, Globe, Intersect } from '@phosphor-icons/react'
import type { TransientSubtype, FieldLink } from '../../../../llm/contracts/card.types'
import type { TransientCardProps } from '../types'
import { UploadSubtype } from './subtypes/UploadSubtype'
import { WebSearchSubtype } from './subtypes/WebSearchSubtype'
import { SearchSubtype } from './subtypes/SearchSubtype'
import { SelectSubtype } from './subtypes/SelectSubtype'

const SUBTYPES: { id: TransientSubtype; icon: React.ReactNode; label: string }[] = [
  { id: 'upload',     icon: <UploadSimple size={13} weight="bold" />,    label: 'Upload' },
  { id: 'web-search', icon: <Globe size={13} weight="bold" />,           label: 'Web' },
  { id: 'search',     icon: <MagnifyingGlass size={13} weight="bold" />, label: 'Search' },
  { id: 'select',     icon: <Intersect size={13} weight="bold" />,       label: 'Select' },
]

export function TransientCard({
  card,
  onClose,
  onSelect,
  isDragging,
  dragHandleProps,
}: TransientCardProps) {
  const { updateCard } = useBoardStore()
  const [subtype, setSubtype] = React.useState<TransientSubtype>(card.subtype)
  const [isExpanded, setIsExpanded] = React.useState(card.isExpanded)

  const handleTitleChange = (title: string) => {
    updateCard(card.id, { title, updatedAt: new Date().toISOString() })
  }

  const handleSubtypeChange = (next: TransientSubtype) => {
    setSubtype(next)
    updateCard(card.id, { subtype: next, updatedAt: new Date().toISOString() })
  }

  const handleExpand = () => {
    setIsExpanded(true)
    updateCard(card.id, { isExpanded: true, updatedAt: new Date().toISOString() })
  }

  const handleCollapse = () => {
    setIsExpanded(false)
    updateCard(card.id, { isExpanded: false, updatedAt: new Date().toISOString() })
  }

  const handleSelect = (link: FieldLink) => {
    onSelect?.(link)
  }

  const subtypeSwitcher = (
    <div style={{ display: 'flex', gap: '0.125rem', marginBottom: '0.5rem' }}>
      {SUBTYPES.map(s => (
        <button
          key={s.id}
          onClick={() => handleSubtypeChange(s.id)}
          title={s.label}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.25rem',
            padding: '0.25rem 0.5rem',
            background: subtype === s.id ? 'var(--color-background-tertiary)' : 'transparent',
            border: `1px solid ${subtype === s.id ? 'var(--color-border-primary)' : 'transparent'}`,
            borderRadius: 'var(--border-radius-sm)',
            cursor: 'pointer',
            color: subtype === s.id ? 'var(--color-text-secondary)' : 'var(--color-text-tertiary)',
            fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: subtype === s.id ? 600 : 400,
            transition: 'all 0.1s',
          }}
        >
          {s.icon}
          {s.label}
        </button>
      ))}
      <div style={{ flex: 1 }} />
      <button
        onClick={handleExpand}
        title="Expand"
        style={{
          display: 'flex', alignItems: 'center',
          padding: '0.25rem 0.375rem',
          background: 'none', border: 'none',
          cursor: 'pointer', color: 'var(--color-text-tertiary)',
          fontSize: '0.75rem',
        }}
      >
        ↗
      </button>
    </div>
  )

  const compactSubtype = renderSubtype(subtype, card, true, handleSelect)

  const front = (
    <div>
      {subtypeSwitcher}
      {compactSubtype}
    </div>
  )

  const back = (
    <div style={{ padding: '0.875rem 0.75rem', fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-tertiary)' }}>
      Sourced via: <strong style={{ color: 'var(--color-text-secondary)' }}>{subtype}</strong>
      {card.spawnedBy && <div style={{ marginTop: '0.5rem' }}>Spawned by: {card.spawnedBy}</div>}
    </div>
  )

  return (
    <>
      <CardShell
        cardType="transient"
        typeLabel="Source"
        title={card.title}
        onTitleChange={handleTitleChange}
        front={front}
        back={back}
        onClose={onClose}
        isDragging={isDragging}
        dragHandleProps={dragHandleProps}
      />

      {isExpanded && (
        <OverlayPanel
          isOpen={isExpanded}
          size="md"
          anchor="center"
          onClose={handleCollapse}
          breadcrumb={<Breadcrumb items={[{ label: card.title || 'Source' }]} />}
        >
          <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem' }}>
              {SUBTYPES.map(s => (
                <button
                  key={s.id}
                  onClick={() => handleSubtypeChange(s.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.375rem',
                    padding: '0.375rem 0.75rem',
                    background: subtype === s.id ? 'var(--color-brand-amber)' : 'var(--color-background-secondary)',
                    color: subtype === s.id ? '#fff' : 'var(--color-text-secondary)',
                    border: '1px solid var(--color-border-primary)',
                    borderRadius: 'var(--border-radius-sm)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', fontWeight: 600,
                  }}
                >
                  {s.icon}
                  {s.label}
                </button>
              ))}
            </div>
            {renderSubtype(subtype, card, false, handleSelect)}
          </div>
        </OverlayPanel>
      )}
    </>
  )
}

function renderSubtype(
  subtype: TransientSubtype,
  card: { streamId: string; boardId: string },
  compact: boolean,
  onSelect: (link: FieldLink) => void,
): React.ReactNode {
  switch (subtype) {
    case 'upload':     return <UploadSubtype streamId={card.streamId} boardId={card.boardId} compact={compact} />
    case 'web-search': return <WebSearchSubtype streamId={card.streamId} boardId={card.boardId} compact={compact} />
    case 'search':     return <SearchSubtype compact={compact} />
    case 'select':     return <SelectSubtype onSelect={onSelect} compact={compact} />
  }
}
