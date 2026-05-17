// src/primitives/output-history/OutputTab.tsx
import type { ProcessCardOutput } from '../../../llm/contracts/card.types'

const STATUS_COLORS: Record<ProcessCardOutput['status'], { bg: string; text: string; label: string }> = {
  pending: { bg: 'var(--color-background-tertiary)', text: 'var(--color-text-tertiary)', label: 'Pending' },
  running: { bg: 'var(--color-background-warning)', text: 'var(--color-text-warning)', label: 'Running' },
  success: { bg: 'var(--color-background-success)', text: 'var(--color-text-success)', label: 'Done' },
  error:   { bg: 'var(--color-background-danger)',  text: 'var(--color-text-danger)',  label: 'Error' },
}

export interface OutputTabProps {
  output: ProcessCardOutput
  isActive: boolean
  onClick: () => void
  index: number
}

export function OutputTab({ output, isActive, onClick, index }: OutputTabProps) {
  const s = STATUS_COLORS[output.status]
  const date = new Date(output.runAt)
  const time = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  const dateStr = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: '0.25rem',
        padding: '0.5rem 0.625rem',
        background: isActive ? 'var(--color-background-primary)' : 'transparent',
        border: 'none',
        borderBottom: isActive ? '2px solid var(--color-brand-amber)' : '2px solid transparent',
        cursor: 'pointer',
        fontFamily: 'var(--font-sans)',
        flexShrink: 0,
        transition: 'background 0.1s',
      }}
    >
      <span style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)' }}>
        Run {index + 1}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
          {dateStr} · {time}
        </span>
        <span style={{
          fontSize: '0.625rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          padding: '0.1rem 0.3rem',
          borderRadius: 'var(--border-radius-sm)',
          background: s.bg,
          color: s.text,
        }}>
          {s.label}
        </span>
      </div>
    </button>
  )
}
