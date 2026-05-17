// src/dev/entries/card-link-picker.tsx
import * as React from 'react'
import { CardLinkPicker } from '@/primitives/card-link-picker'
import type { PickerCard } from '@/primitives/card-link-picker'
import type { FieldLink } from '../../../llm/contracts/card.types'

const SAMPLE_CARDS: PickerCard[] = [
  { id: 'card-001', type: 'content', title: 'Field Notes — March' },
  { id: 'card-002', type: 'process', title: 'Web Fetch' },
  { id: 'card-003', type: 'content', title: 'Literature Review' },
  { id: 'card-004', type: 'process', title: 'Sentiment Analysis' },
  { id: 'card-005', type: 'container', title: 'Q4 Research Cluster' },
  { id: 'card-006', type: 'process', title: 'Monthly Report Generator' },
  { id: 'card-007', type: 'transient', title: 'Web Search Results' },
  { id: 'card-008', type: 'content', title: 'Interview Transcript — Dr. Park' },
  { id: 'card-009', type: 'process', title: 'Compare Outputs' },
]

export function CardLinkPickerEntry() {
  const [selected, setSelected] = React.useState<FieldLink | null>(null)
  const [showPicker, setShowPicker] = React.useState(true)

  function handleSelect(link: FieldLink) {
    setSelected(link)
    setShowPicker(false)
  }

  const selectedCard = selected ? SAMPLE_CARDS.find(c => c.id === selected.cardId) : null

  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>CardLinkPicker</h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        Fuse.js-powered picker for selecting a card and output condition. Used in CardLinkField, command palette, and TransientCard select subtype.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '2rem', alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            Picker ({SAMPLE_CARDS.length} cards)
          </div>
          <div style={{
            border: '2px solid var(--color-text-secondary)',
            borderRadius: 'var(--border-radius-md)',
            background: 'var(--color-background-secondary)',
            boxShadow: 'var(--shadow-card)',
            padding: '0.75rem',
          }}>
            {showPicker ? (
              <CardLinkPicker
                cards={SAMPLE_CARDS}
                onSelect={handleSelect}
                onClose={() => setShowPicker(false)}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '0.75rem' }}>
                  Picker closed.
                </p>
                <button
                  onClick={() => { setShowPicker(true); setSelected(null) }}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    padding: '0.375rem 0.875rem',
                    background: 'var(--color-background-tertiary)',
                    border: '2px solid var(--color-border-primary)',
                    borderRadius: 'var(--border-radius-sm)',
                    cursor: 'pointer',
                  }}
                >
                  Reset picker
                </button>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
              Selected FieldLink
            </div>
            <pre style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8125rem',
              lineHeight: 1.6,
              color: 'var(--color-text-primary)',
              background: 'var(--color-background-tertiary)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--border-radius-sm)',
              padding: '0.75rem',
              margin: 0,
              whiteSpace: 'pre-wrap',
              minHeight: '80px',
            }}>
              {selected
                ? JSON.stringify(selected, null, 2)
                : '// no card linked yet'}
            </pre>
          </div>

          {selectedCard && (
            <div style={{
              padding: '0.75rem',
              background: 'var(--color-background-success)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--border-radius-sm)',
            }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-success)', marginBottom: '0.375rem' }}>
                Resolved card
              </div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>{selectedCard.title}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>{selectedCard.type} · {selectedCard.id}</div>
            </div>
          )}

          <div style={{ padding: '0.75rem', background: 'var(--color-background-secondary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--border-radius-sm)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
              <strong style={{ color: 'var(--color-text-primary)' }}>Try:</strong> Search "analysis", "web", or "report" to see Fuse.js fuzzy matching in action.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
