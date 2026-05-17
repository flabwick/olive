// src/dev/entries/tokens.tsx
import type { ReactNode } from 'react'

interface SwatchProps {
  varName: string
  label: string
}

function Swatch({ varName, label }: SwatchProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div
        style={{
          width: 64,
          height: 40,
          borderRadius: 'var(--border-radius-sm)',
          background: `var(${varName})`,
          border: '1px solid var(--color-border-primary)',
        }}
      />
      <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', textAlign: 'center', maxWidth: 80 }}>
        {label}
      </span>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '1rem' }}>
        {title}
      </h2>
      {children}
    </div>
  )
}

export function TokensEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '2rem' }}>
        Design Tokens
      </h1>

      <Section title="Background">
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <Swatch varName="--color-background-primary" label="primary" />
          <Swatch varName="--color-background-secondary" label="secondary" />
          <Swatch varName="--color-background-tertiary" label="tertiary" />
          <Swatch varName="--color-background-info" label="info" />
          <Swatch varName="--color-background-danger" label="danger" />
          <Swatch varName="--color-background-success" label="success" />
          <Swatch varName="--color-background-warning" label="warning" />
        </div>
      </Section>

      <Section title="Text">
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          {[
            ['--color-text-primary', 'primary'],
            ['--color-text-secondary', 'secondary'],
            ['--color-text-tertiary', 'tertiary'],
            ['--color-text-info', 'info'],
            ['--color-text-danger', 'danger'],
            ['--color-text-success', 'success'],
            ['--color-text-warning', 'warning'],
          ].map(([varName, label]) => (
            <div key={varName} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: `var(${varName})`, border: '1px solid var(--color-border-primary)' }} />
              <span style={{ fontSize: 13, color: `var(${varName})` }}>{label}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Border">
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          {[
            ['--color-border-primary', 'primary'],
            ['--color-border-secondary', 'secondary'],
            ['--color-border-tertiary', 'tertiary'],
          ].map(([varName, label]) => (
            <div key={varName} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 64, height: 40, borderRadius: 'var(--border-radius-sm)', background: 'var(--color-background-primary)', border: `2px solid var(${varName})` }} />
              <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>{label}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography">
        {[
          { family: 'var(--font-sans)', label: 'Sans (Inter) — UI chrome, labels, buttons' },
          { family: 'var(--font-serif)', label: 'Serif (Literata) — Card text, wiki entries' },
          { family: 'var(--font-mono)', label: 'Mono (JetBrains Mono) — Code, URLs, numbers' },
        ].map(({ family, label }) => (
          <div key={family} style={{ marginBottom: '1.25rem' }}>
            <p style={{ fontSize: 11, color: 'var(--color-text-tertiary)', marginBottom: 6 }}>{label}</p>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'baseline' }}>
              {[300, 400, 500, 700].map(weight => (
                <span key={weight} style={{ fontFamily: family, fontWeight: weight, fontSize: 15, color: 'var(--color-text-primary)' }}>
                  {weight} — The quick brown fox
                </span>
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section title="Border Radius">
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          {[
            ['--border-radius-sm', 'sm (4px)'],
            ['--border-radius-md', 'md (8px)'],
            ['--border-radius-lg', 'lg (12px)'],
            ['--border-radius-xl', 'xl (16px)'],
          ].map(([varName, label]) => (
            <div key={varName} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 64, height: 64, background: 'var(--color-background-tertiary)', border: '1px solid var(--color-border-primary)', borderRadius: `var(${varName})` }} />
              <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>{label}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
