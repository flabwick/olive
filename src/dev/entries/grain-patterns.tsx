// src/dev/entries/grain-patterns.tsx

const patternClasses = [
  'pattern-bamboo',
  'pattern-plus',
  'pattern-diagonal-lines',
  'pattern-diagonal-stripes',
  'pattern-rain',
  'pattern-texture',
] as const

export function GrainPatternsEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '2rem' }}>
        Grain & Patterns
      </h1>

      <h2 style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '1rem' }}>
        Hero Patterns
      </h2>
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
        {patternClasses.map(cls => (
          <div key={cls} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              className={cls}
              style={{
                width: 200,
                height: 120,
                borderRadius: 'var(--border-radius-md)',
                border: '1px solid var(--color-border-primary)',
                backgroundColor: 'var(--color-background-secondary)',
              }}
            />
            <code style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontFamily: 'var(--font-mono)' }}>
              .{cls}
            </code>
          </div>
        ))}
      </div>

      <h2 style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '1rem' }}>
        Grain Overlay
      </h2>
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div
            style={{
              width: 200,
              height: 120,
              borderRadius: 'var(--border-radius-md)',
              border: '1px solid var(--color-border-primary)',
              backgroundColor: '#8fa68e',
            }}
          />
          <code style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontFamily: 'var(--font-mono)' }}>flat colour, no grain</code>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div
            className="grain"
            style={{
              width: 200,
              height: 120,
              borderRadius: 'var(--border-radius-md)',
              border: '1px solid var(--color-border-primary)',
              backgroundColor: '#8fa68e',
            }}
          />
          <code style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontFamily: 'var(--font-mono)' }}>.grain overlay</code>
        </div>
      </div>
    </div>
  )
}
