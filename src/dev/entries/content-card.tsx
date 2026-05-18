// src/dev/entries/content-card.tsx
import * as React from 'react'
import { ContentCard } from '@/features/cards'
import { useBoardStore } from '@/stores/board.store'
import type { ContentCard as ContentCardType } from '../../../llm/contracts/card.types'

const NOW = new Date().toISOString()

function makeCard(overrides: Partial<ContentCardType>): ContentCardType {
  return {
    id: `demo-content-${Math.random().toString(36).slice(2)}`,
    type: 'content',
    title: 'Untitled',
    fieldType: 'text',
    value: null,
    streamId: 'demo-stream',
    boardId: 'demo-board',
    position: 0,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  }
}

const DEMO_CARDS: ContentCardType[] = [
  makeCard({
    id: 'demo-content-text',
    title: 'Field Notes',
    fieldType: 'text',
    value: '<p>Notes on <em>methodology</em> from the field visit. The sample size was <strong>48</strong> participants across three sites.</p>',
  }),
  makeCard({
    id: 'demo-content-number',
    title: 'Sample Size',
    fieldType: 'number',
    value: 48,
  }),
  makeCard({
    id: 'demo-content-url',
    title: 'Source Reference',
    fieldType: 'url',
    value: 'https://example.com/paper',
  }),
  makeCard({
    id: 'demo-content-date',
    title: 'Field Date',
    fieldType: 'date',
    value: new Date('2026-04-22'),
  }),
  makeCard({
    id: 'demo-content-selection',
    title: 'Status',
    fieldType: 'selection',
    value: 'In progress',
  }),
  makeCard({
    id: 'demo-content-empty',
    title: 'Empty Card',
    fieldType: 'text',
    value: null,
  }),
]

function Demo({ card }: { card: ContentCardType }) {
  const { addCard, cards } = useBoardStore()
  const live = cards[card.id] as ContentCardType | undefined

  React.useEffect(() => {
    if (!cards[card.id]) addCard(card)
  }, [])

  if (!live) return null

  return (
    <div>
      <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
        {card.fieldType}
      </div>
      <ContentCard
        card={live}
        onClose={() => {}}
        onEdit={async text => console.log('AI edit:', text)}
      />
    </div>
  )
}

export function ContentCardEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        ContentCard
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        Single typed value card. Flip to see timestamps. Edit bar → sliders to change field type. All values live in the store.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start' }}>
        {DEMO_CARDS.map(card => (
          <Demo key={card.id} card={card} />
        ))}
      </div>
    </div>
  )
}
