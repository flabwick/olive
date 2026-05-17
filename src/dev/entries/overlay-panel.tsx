// src/dev/entries/overlay-panel.tsx
import * as React from 'react'
import { OverlayPanel, Breadcrumb } from '@/primitives/overlay'

type Size = 'sm' | 'md' | 'lg' | 'fullscreen'
type Anchor = 'center' | 'right'

export function OverlayPanelEntry() {
  const [isOpen, setIsOpen] = React.useState(false)
  const [size, setSize] = React.useState<Size>('md')
  const [anchor, setAnchor] = React.useState<Anchor>('center')
  const [nestedOpen, setNestedOpen] = React.useState(false)

  function open(s: Size, a: Anchor) {
    setSize(s)
    setAnchor(a)
    setIsOpen(true)
  }

  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>OverlayPanel</h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        Floating panel with Framer Motion enter/exit. Used for transient expansion, output view, and vault item preview.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.625rem' }}>
            Center anchor
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {(['sm', 'md', 'lg', 'fullscreen'] as Size[]).map(s => (
              <button
                key={s}
                onClick={() => open(s, 'center')}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  padding: '0.375rem 0.875rem',
                  background: 'var(--color-background-secondary)',
                  border: '2px solid var(--color-text-secondary)',
                  borderRadius: 'var(--border-radius-sm)',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.625rem' }}>
            Right anchor (slide-in panel)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {(['sm', 'md', 'lg'] as Size[]).map(s => (
              <button
                key={s}
                onClick={() => open(s, 'right')}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  padding: '0.375rem 0.875rem',
                  background: 'var(--color-background-secondary)',
                  border: '2px solid var(--color-text-secondary)',
                  borderRadius: 'var(--border-radius-sm)',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {s} · right
              </button>
            ))}
          </div>
        </div>
      </div>

      <OverlayPanel
        isOpen={isOpen}
        onClose={() => { setIsOpen(false); setNestedOpen(false) }}
        size={size}
        anchor={anchor}
        breadcrumb={
          <Breadcrumb items={[
            { label: 'Board', onClick: () => { setIsOpen(false); setNestedOpen(false) } },
            { label: 'Overlay Demo' },
          ]} />
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', lineHeight: 1.6, color: 'var(--color-text-primary)' }}>
            <p>This is an overlay panel rendered into <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.875rem', background: 'var(--color-background-tertiary)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>document.body</code> via a React portal.</p>
            <p style={{ marginTop: '0.75rem' }}>Size: <strong>{size}</strong> · Anchor: <strong>{anchor}</strong></p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {(['sm', 'md', 'lg'] as Size[]).map(s => (
              <button
                key={s}
                onClick={() => { setSize(s); setAnchor('center') }}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  padding: '0.25rem 0.625rem',
                  background: size === s && anchor === 'center' ? 'var(--color-brand-amber)' : 'var(--color-background-tertiary)',
                  color: size === s && anchor === 'center' ? '#fff' : 'var(--color-text-secondary)',
                  border: '1px solid var(--color-border-primary)',
                  borderRadius: 'var(--border-radius-sm)',
                  cursor: 'pointer',
                }}
              >
                Switch to {s}
              </button>
            ))}
          </div>

          <button
            onClick={() => setNestedOpen(true)}
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.875rem',
              fontWeight: 600,
              padding: '0.5rem 1rem',
              background: 'var(--color-brand-aubergine)',
              color: '#fff',
              border: '2px solid var(--color-brand-aubergine)',
              borderRadius: 'var(--border-radius-sm)',
              cursor: 'pointer',
              alignSelf: 'flex-start',
            }}
          >
            Open nested overlay →
          </button>
        </div>
      </OverlayPanel>

      <OverlayPanel
        isOpen={nestedOpen}
        onClose={() => setNestedOpen(false)}
        size="sm"
        anchor="center"
        breadcrumb={
          <Breadcrumb items={[
            { label: 'Board', onClick: () => { setIsOpen(false); setNestedOpen(false) } },
            { label: 'Overlay Demo', onClick: () => setNestedOpen(false) },
            { label: 'Nested Overlay' },
          ]} />
        }
      >
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '0.9375rem', color: 'var(--color-text-primary)', lineHeight: 1.6 }}>
          <p>This is a nested overlay. The breadcrumb shows the full navigation path.</p>
          <p style={{ marginTop: '0.75rem', color: 'var(--color-text-secondary)' }}>
            Press Escape or click outside to close.
          </p>
        </div>
      </OverlayPanel>
    </div>
  )
}
