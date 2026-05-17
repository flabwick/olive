// src/dev/entries/card-mention.tsx
import * as React from 'react'
import { CardMentionInput } from '@/primitives/card-mention'
import type { CardRef } from '@/primitives/card-mention'

const ALL_CARDS: CardRef[] = [
  { id: 'c1', title: 'Field Notes',        cardType: 'content'   },
  { id: 'c2', title: 'Research Group',     cardType: 'container' },
  { id: 'c3', title: 'Literature Review',  cardType: 'content'   },
  { id: 'c4', title: 'Citation Extractor', cardType: 'process'   },
  { id: 'c5', title: 'Topic Classifier',   cardType: 'process'   },
  { id: 'c6', title: 'Source Index',       cardType: 'content'   },
  { id: 'c7', title: 'Weekly Summary',     cardType: 'content'   },
  { id: 'c8', title: 'Experiment Log',     cardType: 'content'   },
  { id: 'c9', title: 'Data Pipeline',      cardType: 'process'   },
]

function row(label: string, children: React.ReactNode) {
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{
        fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700,
        letterSpacing: '0.08em', textTransform: 'uppercase',
        color: 'var(--color-text-tertiary)', marginBottom: '0.5rem',
      }}>
        {label}
      </div>
      {children}
    </div>
  )
}

function InteractiveDemo() {
  const [value, setValue] = React.useState<CardRef[]>([
    { id: 'c1', title: 'Field Notes', cardType: 'content' },
  ])

  return row('Live — type @ to search', (
    <div style={{ maxWidth: 360 }}>
      <CardMentionInput value={value} onChange={setValue} cards={ALL_CARDS} />
      {value.length > 0 && (
        <div style={{
          marginTop: '0.5rem',
          fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
          color: 'var(--color-text-tertiary)',
        }}>
          {value.map(c => `${c.cardType}:${c.id}`).join(', ')}
        </div>
      )}
    </div>
  ))
}

function EmptyDemo() {
  const [value, setValue] = React.useState<CardRef[]>([])
  return row('Empty state', (
    <div style={{ maxWidth: 360 }}>
      <CardMentionInput value={value} onChange={setValue} cards={ALL_CARDS} />
    </div>
  ))
}

function PrefilledDemo() {
  const [value, setValue] = React.useState<CardRef[]>([
    { id: 'c3', title: 'Literature Review',  cardType: 'content' },
    { id: 'c9', title: 'Data Pipeline',      cardType: 'process' },
  ])
  return row('Pre-filled (multiple inputs)', (
    <div style={{ maxWidth: 360 }}>
      <CardMentionInput value={value} onChange={setValue} cards={ALL_CARDS} />
    </div>
  ))
}

export function CardMentionEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        CardMentionInput
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        Chip input for linking board cards. Type <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8125rem' }}>@</code> to open inline search — arrow keys to navigate, Enter or click to select, Backspace to remove last chip.
      </p>

      <InteractiveDemo />
      <EmptyDemo />
      <PrefilledDemo />
    </div>
  )
}
