// src/features/cards/container/ContainerCardBack.tsx
import * as React from 'react'
import type { ContainerCard } from '../../../../llm/contracts/card.types'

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
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
        {value}
      </span>
    </div>
  )
}

interface ContainerCardBackProps {
  card: ContainerCard
  totalCards: number
}

export function ContainerCardBack({ card, totalCards }: ContainerCardBackProps) {
  return (
    <div style={{ padding: '0.875rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      <MetaRow label="Tabs" value={String(card.tabs.length)} />
      <MetaRow label="Total cards" value={String(totalCards)} />
      <MetaRow label="Created" value={formatDate(card.createdAt)} />
      <MetaRow label="Last updated" value={formatDate(card.updatedAt)} />
      {card.tabs.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
          <span style={{
            fontFamily: 'var(--font-sans)', fontSize: '0.5625rem', fontWeight: 700,
            letterSpacing: '0.1em', textTransform: 'uppercase',
            color: 'var(--color-text-tertiary)',
          }}>
            Tabs
          </span>
          {card.tabs.map(tab => (
            <div key={tab.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
              color: 'var(--color-text-secondary)',
            }}>
              <span>{tab.label}</span>
              <span style={{ color: 'var(--color-text-tertiary)', fontSize: '0.75rem' }}>
                {tab.childIds.length}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
