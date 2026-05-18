// src/features/stream/components/StreamCardOverlay.tsx
import * as React from 'react'
import type { Card } from '../../../../llm/contracts/card.types'

const TYPE_LABELS: Record<Card['type'], string> = {
  content:   'Content',
  container: 'Container',
  process:   'Process',
  transient: 'Transient',
}

interface StreamCardOverlayProps {
  card: Card
}

export function StreamCardOverlay({ card }: StreamCardOverlayProps) {
  return (
    <div style={{
      width: card.type === 'container' ? 'var(--container-card-width, 520px)' : 'var(--card-width, 360px)',
      background: 'var(--color-background-secondary)',
      border: '2px solid var(--color-text-secondary)',
      borderRadius: 'var(--border-radius-md)',
      boxShadow: 'var(--shadow-md)',
      padding: '0.75rem 1rem',
      opacity: 0.88,
      fontFamily: 'var(--font-sans)',
      cursor: 'grabbing',
    }}>
      <div style={{
        fontSize: '0.625rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--color-text-tertiary)',
        marginBottom: '0.25rem',
      }}>
        {TYPE_LABELS[card.type]}
      </div>
      <div style={{
        fontSize: '0.875rem',
        fontWeight: 600,
        color: 'var(--color-text-primary)',
      }}>
        {card.title}
      </div>
    </div>
  )
}
