// src/dev/entries/chip.tsx
import * as React from 'react'
import { Chip } from '@/components/ui/chip'

export function ChipEntry() {
  const [chips, setChips] = React.useState(['React', 'TypeScript', 'Olive'])

  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '2rem' }}>
        Chip
      </h1>

      <div style={{ marginBottom: '2rem' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.75rem' }}>
          Variant — default
        </p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Chip label="Default" />
          <Chip label="Active" variant="default" />
          <Chip label="Tag" variant="default" />
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.75rem' }}>
          Variant — muted
        </p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Chip label="Muted" variant="muted" />
          <Chip label="Inactive" variant="muted" />
          <Chip label="Filter" variant="muted" />
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.75rem' }}>
          With onRemove (dismissible)
        </p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Chip label="Removable" onRemove={() => console.log('remove')} />
          <Chip label="Muted + remove" variant="muted" onRemove={() => console.log('remove')} />
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.75rem' }}>
          Live dismissible row
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {chips.map(chip => (
            <Chip
              key={chip}
              label={chip}
              onRemove={() => setChips(prev => prev.filter(c => c !== chip))}
            />
          ))}
          {chips.length === 0 && (
            <span style={{ fontSize: 13, color: 'var(--color-text-tertiary)' }}>All chips removed</span>
          )}
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.75rem' }}>
          Inline with other elements
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>Filter by:</span>
          <Chip label="Knowledge" onRemove={() => console.log('remove')} />
          <Chip label="Q2 2025" onRemove={() => console.log('remove')} />
          <span style={{ fontSize: 13, color: 'var(--color-text-tertiary)' }}>2 active</span>
        </div>
      </div>
    </div>
  )
}
