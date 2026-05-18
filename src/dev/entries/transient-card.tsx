// src/dev/entries/transient-card.tsx
import * as React from 'react'
import { TransientCard } from '@/features/cards'
import { useBoardStore } from '@/stores/board.store'
import type { TransientCard as TransientCardType, TransientSubtype } from '../../../llm/contracts/card.types'

const NOW = new Date().toISOString()

const TRANSIENT_CARDS: TransientCardType[] = [
  {
    id: 'demo-transient-upload',
    type: 'transient',
    title: 'Upload files',
    subtype: 'upload',
    isExpanded: false,
    spawnedBy: null,
    streamId: 'demo',
    boardId: 'demo',
    position: 0,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'demo-transient-web',
    type: 'transient',
    title: 'Fetch from web',
    subtype: 'web-search',
    isExpanded: false,
    spawnedBy: null,
    streamId: 'demo',
    boardId: 'demo',
    position: 1,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'demo-transient-search',
    type: 'transient',
    title: 'Search cards',
    subtype: 'search',
    isExpanded: false,
    spawnedBy: null,
    streamId: 'demo',
    boardId: 'demo',
    position: 2,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'demo-transient-select',
    type: 'transient',
    title: 'Select a card',
    subtype: 'select',
    isExpanded: false,
    spawnedBy: null,
    streamId: 'demo',
    boardId: 'demo',
    position: 3,
    createdAt: NOW,
    updatedAt: NOW,
  },
]

const SUBTYPE_DESCRIPTIONS: Record<TransientSubtype, string> = {
  upload:       'Drop PDF, DOCX, image, or text files — each creates a ContentCard',
  'web-search': 'Paste a URL to create a web-result ContentCard (fetch wires in Phase 8)',
  search:       'Title search across all cards in the store (full-text wires in Phase 7)',
  select:       'CardLinkPicker embedded inline — fires onSelect callback',
}

function Seeder() {
  const { addCard, cards } = useBoardStore()
  React.useEffect(() => {
    TRANSIENT_CARDS.forEach(c => { if (!cards[c.id]) addCard(c) })
  }, [])
  return null
}

function TransientDemo({ id }: { id: string }) {
  const { cards } = useBoardStore()
  const card = cards[id] as TransientCardType | undefined
  if (!card) return null

  return (
    <div>
      <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.25rem' }}>
        {card.subtype}
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem', fontFamily: 'var(--font-sans)' }}>
        {SUBTYPE_DESCRIPTIONS[card.subtype]}
      </div>
      <TransientCard
        card={card}
        onClose={() => {}}
        onSelect={link => console.log('selected:', link)}
      />
    </div>
  )
}

export function TransientCardEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <Seeder />
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        TransientCard
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        Source cards — four subtypes via the icon strip. ↗ expands into OverlayPanel. Upload creates real ContentCards in the store. Subtype switcher updates card state.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start' }}>
        {TRANSIENT_CARDS.map(c => (
          <TransientDemo key={c.id} id={c.id} />
        ))}
      </div>
    </div>
  )
}
