// src/features/cards/transient/subtypes/WebSearchSubtype.tsx
import * as React from 'react'
import { MagnifyingGlass, ArrowRight } from '@phosphor-icons/react'
import { useBoardStore } from '@/stores/board.store'
import type { ContentCard } from '../../../../../llm/contracts/card.types'

interface WebSearchSubtypeProps {
  streamId: string
  boardId: string
  compact?: boolean
}

export function WebSearchSubtype({ streamId, boardId, compact }: WebSearchSubtypeProps) {
  const { addCard } = useBoardStore()
  const [url, setUrl] = React.useState('')
  const [submitted, setSubmitted] = React.useState(false)

  const handleSubmit = () => {
    if (!url.trim()) return
    const now = new Date().toISOString()
    const card: ContentCard = {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      type: 'content',
      title: url,
      fieldType: 'web-result',
      value: url,
      streamId,
      boardId,
      position: Date.now(),
      createdAt: now,
      updatedAt: now,
    }
    addCard(card)
    setSubmitted(true)
    setUrl('')
    setTimeout(() => setSubmitted(false), 2000)
  }

  if (compact) {
    return (
      <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
        <input
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          placeholder="Paste a URL…"
          style={compactInputStyle}
        />
        <button onClick={handleSubmit} disabled={!url.trim()} style={iconBtnStyle}>
          <ArrowRight size={13} weight="bold" />
        </button>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
        <MagnifyingGlass size={14} style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }} />
        <input
          autoFocus
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          placeholder="Paste a URL to fetch…"
          style={fullInputStyle}
        />
        <button onClick={handleSubmit} disabled={!url.trim()} style={submitBtnStyle(!!url.trim())}>
          Fetch
        </button>
      </div>
      {submitted && (
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-success)' }}>
          Web result card created. Actual fetch wires in Phase 8.
        </div>
      )}
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
        Creates a web-result content card. Live fetching wires in Phase 8.
      </div>
    </div>
  )
}

const compactInputStyle: React.CSSProperties = {
  flex: 1, minWidth: 0, background: 'transparent',
  border: '1px solid var(--color-border-primary)',
  borderRadius: 'var(--border-radius-sm)',
  padding: '0.25rem 0.5rem',
  fontFamily: 'var(--font-sans)', fontSize: '0.75rem',
  color: 'var(--color-text-primary)', outline: 'none',
}

const fullInputStyle: React.CSSProperties = {
  flex: 1, minWidth: 0,
  background: 'var(--color-background-secondary)',
  border: '2px solid var(--color-text-secondary)',
  borderRadius: 'var(--border-radius-sm)',
  padding: '0.375rem 0.625rem',
  fontFamily: 'var(--font-sans)', fontSize: '0.875rem',
  color: 'var(--color-text-primary)', outline: 'none',
}

const iconBtnStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center',
  background: 'none', border: 'none',
  padding: '0.125rem', cursor: 'pointer',
  color: 'var(--color-text-tertiary)',
}

function submitBtnStyle(enabled: boolean): React.CSSProperties {
  return {
    fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', fontWeight: 600,
    padding: '0.375rem 0.75rem',
    background: enabled ? 'var(--color-brand-teal)' : 'var(--color-background-tertiary)',
    color: enabled ? '#fff' : 'var(--color-text-tertiary)',
    border: 'none', borderRadius: 'var(--border-radius-sm)',
    cursor: enabled ? 'pointer' : 'default',
    transition: 'background 0.15s',
    flexShrink: 0,
  }
}
