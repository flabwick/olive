// src/features/cards/content/ContentCardBack.tsx
import * as React from 'react'
import type { ContentCard } from '../../../../llm/contracts/card.types'

function formatDate(iso: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
      <span style={{
        fontFamily: 'var(--font-sans)', fontSize: '0.5625rem', fontWeight: 700,
        letterSpacing: '0.1em', textTransform: 'uppercase',
        color: 'var(--color-text-tertiary)',
      }}>
        {label}
      </span>
      <span style={{
        fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
        color: 'var(--color-text-secondary)',
      }}>
        {value}
      </span>
    </div>
  )
}

interface ContentCardBackProps {
  card: ContentCard
}

export function ContentCardBack({ card }: ContentCardBackProps) {
  return (
    <div style={{
      padding: '0.875rem 0.75rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.875rem',
    }}>
      <MetaRow label="Field type" value={card.fieldType} />
      <MetaRow label="Created" value={formatDate(card.createdAt)} />
      <MetaRow label="Last updated" value={formatDate(card.updatedAt)} />
      {card.value === null && (
        <div style={{
          marginTop: '0.5rem',
          padding: '0.625rem',
          background: 'var(--color-background-tertiary)',
          border: '1px solid var(--color-border-primary)',
          borderRadius: 'var(--border-radius-sm)',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.8125rem',
          color: 'var(--color-text-tertiary)',
        }}>
          No value set.
        </div>
      )}
    </div>
  )
}
