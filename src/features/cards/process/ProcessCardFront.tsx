// src/features/cards/process/ProcessCardFront.tsx
import * as React from 'react'
import type { ProcessCard, FieldValue, TriggerType } from '../../../../llm/contracts/card.types'
import type { ProcessPrimitive } from '../../../constants/card-primitives'
import { GetConfig } from './primitives/GetConfig'
import { SplitConfig } from './primitives/SplitConfig'
import { MakeConfig } from './primitives/MakeConfig'
import { CompareConfig } from './primitives/CompareConfig'
import { CheckConfig } from './primitives/CheckConfig'
import { SaveConfig } from './primitives/SaveConfig'

const PRIMITIVE_LABELS: Record<ProcessPrimitive, string> = {
  get:     'Get',
  split:   'Split',
  make:    'Make',
  compare: 'Compare',
  check:   'Check',
  save:    'Save',
}

const TRIGGER_LABELS: Record<TriggerType, string> = {
  manual:    'Manual',
  scheduled: 'Scheduled',
  event:     'On card change',
}

interface ProcessCardFrontProps {
  card: ProcessCard
  onFieldChange: (key: string, value: FieldValue) => void
}

export function ProcessCardFront({ card, onFieldChange }: ProcessCardFrontProps) {
  const ConfigComponent = CONFIGS[card.primitive]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {/* Primitive badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
        <span style={{
          fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700,
          letterSpacing: '0.1em', textTransform: 'uppercase',
          color: 'var(--color-brand-teal)',
          padding: '0.125rem 0.375rem',
          border: '1px solid var(--color-brand-teal)',
          borderRadius: 'var(--border-radius-sm)',
        }}>
          {PRIMITIVE_LABELS[card.primitive]}
        </span>
      </div>

      {/* Primitive config */}
      <ConfigComponent
        fields={card.fields}
        onChange={onFieldChange}
      />

      {/* Trigger info */}
      <div style={{
        fontFamily: 'var(--font-sans)', fontSize: '0.75rem',
        color: 'var(--color-text-tertiary)',
        borderTop: '1px solid var(--color-border-secondary)',
        paddingTop: '0.5rem',
      }}>
        Trigger: <strong style={{ color: 'var(--color-text-secondary)' }}>{TRIGGER_LABELS[card.trigger]}</strong>
        {card.outputs[0] && (
          <> · Last run {formatRelative(card.outputs[0].runAt)}</>
        )}
      </div>
    </div>
  )
}

const CONFIGS: Record<ProcessPrimitive, React.ComponentType<{ fields: Record<string, FieldValue>; onChange: (key: string, value: FieldValue) => void }>> = {
  get:     GetConfig,
  split:   SplitConfig,
  make:    MakeConfig,
  compare: CompareConfig,
  check:   CheckConfig,
  save:    SaveConfig,
}

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}
