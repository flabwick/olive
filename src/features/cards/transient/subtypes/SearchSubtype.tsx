// src/features/cards/transient/subtypes/SearchSubtype.tsx
import * as React from 'react'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { useBoardStore } from '@/stores/board.store'
import type { Card } from '../../../../../llm/contracts/card.types'

interface SearchSubtypeProps {
  compact?: boolean
}

export function SearchSubtype({ compact }: SearchSubtypeProps) {
  const { cards } = useBoardStore()
  const [query, setQuery] = React.useState('')

  const results = React.useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return Object.values(cards)
      .filter(c => c.title.toLowerCase().includes(q))
      .slice(0, 8)
  }, [cards, query])

  if (compact) {
    return (
      <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
        <MagnifyingGlass size={12} style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search cards…"
          style={{
            flex: 1, minWidth: 0, background: 'transparent',
            border: 'none', outline: 'none',
            fontFamily: 'var(--font-sans)', fontSize: '0.75rem',
            color: 'var(--color-text-primary)',
          }}
        />
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      <div style={{
        display: 'flex', gap: '0.375rem', alignItems: 'center',
        padding: '0.375rem 0.625rem',
        background: 'var(--color-background-secondary)',
        border: '2px solid var(--color-text-secondary)',
        borderRadius: 'var(--border-radius-sm)',
      }}>
        <MagnifyingGlass size={14} style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }} />
        <input
          autoFocus
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search all cards…"
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            fontFamily: 'var(--font-sans)', fontSize: '0.875rem',
            color: 'var(--color-text-primary)',
          }}
        />
      </div>

      {query.trim() && results.length === 0 && (
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-tertiary)', textAlign: 'center', padding: '0.5rem' }}>
          No cards match "{query}". Full-text search wires in Phase 7.
        </div>
      )}

      {results.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {results.map(card => (
            <ResultRow key={card.id} card={card} />
          ))}
        </div>
      )}

      {!query.trim() && (
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
          Searches by title. Full-text search over card content wires in Phase 7.
        </div>
      )}
    </div>
  )
}

function ResultRow({ card }: { card: Card }) {
  const TYPE_COLORS: Record<string, string> = {
    content:   'var(--color-brand-amber)',
    container: 'var(--color-brand-aubergine)',
    process:   'var(--color-brand-teal)',
    transient: 'var(--color-brand-terracotta)',
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0.375rem',
      padding: '0.375rem 0.5rem',
      background: 'var(--color-background-tertiary)',
      border: '1px solid var(--color-border-primary)',
      borderRadius: 'var(--border-radius-sm)',
      cursor: 'default',
    }}>
      <span style={{
        fontFamily: 'var(--font-sans)', fontSize: '0.5625rem', fontWeight: 700,
        letterSpacing: '0.08em', textTransform: 'uppercase',
        color: TYPE_COLORS[card.type] ?? 'var(--color-text-tertiary)',
        flexShrink: 0,
      }}>
        {card.type}
      </span>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-primary)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {card.title}
      </span>
    </div>
  )
}
