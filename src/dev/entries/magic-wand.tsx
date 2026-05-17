// src/dev/entries/magic-wand.tsx
import * as React from 'react'
import { MagicWandInput } from '@/primitives/magic-wand'

export function MagicWandEntry() {
  const [isLoading, setIsLoading] = React.useState(false)
  const [log, setLog] = React.useState<string[]>([])

  async function handleSubmit(description: string) {
    setIsLoading(true)
    await new Promise(r => setTimeout(r, 1500))
    setLog(prev => [`"${description}" — submitted at ${new Date().toLocaleTimeString()}`, ...prev])
    setIsLoading(false)
  }

  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>MagicWandInput</h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        AI description input. Collapsed by default — click the wand icon to expand. Phase 8 wires the real AI callback.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            Collapsed (in card header)
          </div>
          <div style={{
            border: '2px solid var(--color-text-secondary)',
            borderRadius: 'var(--border-radius-md)',
            background: 'var(--color-background-secondary)',
            boxShadow: 'var(--shadow-card)',
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              padding: '0.5rem 0.625rem',
              borderBottom: '1px solid var(--color-border-primary)',
              background: 'var(--color-background-tertiary)',
            }}>
              <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', flex: 1 }}>
                Content · Research Notes
              </span>
              <MagicWandInput
                onSubmit={handleSubmit}
                isLoading={isLoading}
              />
            </div>
            <div style={{ padding: '0.75rem', fontFamily: 'var(--font-serif)', fontSize: '0.9375rem', color: 'var(--color-text-secondary)' }}>
              Click the wand ✦ in the header…
            </div>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            Expanded state (inside card)
          </div>
          <div style={{
            border: '2px solid var(--color-text-secondary)',
            borderRadius: 'var(--border-radius-md)',
            background: 'var(--color-background-secondary)',
            boxShadow: 'var(--shadow-card)',
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              padding: '0.5rem 0.625rem',
              borderBottom: '1px solid var(--color-border-primary)',
              background: 'var(--color-background-tertiary)',
            }}>
              <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', flex: 1 }}>
                Content · Draft Analysis
              </span>
            </div>
            <div style={{ padding: '0.75rem' }}>
              <MagicWandInput
                onSubmit={handleSubmit}
                isLoading={isLoading}
                placeholder="Describe what kind of analysis to generate…"
              />
            </div>
          </div>
        </div>
      </div>

      {log.length > 0 && (
        <div style={{ marginTop: '1.5rem' }}>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            Submission log
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {log.map((entry, i) => (
              <div key={i} style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8125rem',
                color: 'var(--color-text-secondary)',
                padding: '0.375rem 0.625rem',
                background: 'var(--color-background-secondary)',
                border: '1px solid var(--color-border-primary)',
                borderRadius: 'var(--border-radius-sm)',
              }}>
                {entry}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
