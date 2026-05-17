// src/dev/entries/field.tsx
import * as React from 'react'
import { Field } from '@/primitives/field'
import type { FieldType } from '@/primitives/field'
import type { FieldValue } from '../../../llm/contracts/card.types'

const FIELD_TYPES: FieldType[] = [
  'text', 'number', 'date', 'url', 'selection',
  'file', 'web-result', 'search-result', 'card-link',
]

const INITIAL_VALUES: Record<FieldType, FieldValue> = {
  text: '<p>A handwritten note on <strong>research methodology</strong> — consider linking sources.</p>',
  number: 42.5,
  date: new Date('2026-03-15'),
  url: new URL('https://www.anthropic.com'),
  selection: 'In Progress',
  file: null,
  'web-result': 'The quick brown fox jumps over the lazy dog. This result was fetched from an external source and is read-only.',
  'search-result': 'Relevant document found: "On the Epistemology of Knowledge Systems" — Smith, 2024.',
  'card-link': { cardId: 'card-abc-123', outputCondition: 'most-recent' },
}

export function FieldEntry() {
  const [activeType, setActiveType] = React.useState<FieldType>('text')
  const [isEditing, setIsEditing] = React.useState(false)
  const [values, setValues] = React.useState<Record<FieldType, FieldValue>>(INITIAL_VALUES)

  function handleChange(v: FieldValue) {
    setValues(prev => ({ ...prev, [activeType]: v }))
  }

  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>Field</h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        Dispatcher that renders any FieldValue type. Click a field to edit, or toggle editing below.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '1.25rem' }}>
        {FIELD_TYPES.map(type => (
          <button
            key={type}
            onClick={() => { setActiveType(type); setIsEditing(false) }}
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              fontWeight: activeType === type ? 700 : 500,
              padding: '0.25rem 0.625rem',
              background: activeType === type ? 'var(--color-brand-amber)' : 'var(--color-background-secondary)',
              color: activeType === type ? '#fff' : 'var(--color-text-secondary)',
              border: activeType === type ? '2px solid var(--color-brand-amber)' : '2px solid var(--color-border-primary)',
              borderRadius: 'var(--border-radius-sm)',
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            {type}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            View mode
          </div>
          <div style={{
            border: '2px solid var(--color-text-secondary)',
            borderRadius: 'var(--border-radius-md)',
            padding: '0.75rem',
            background: 'var(--color-background-secondary)',
            boxShadow: 'var(--shadow-card)',
            minHeight: '3rem',
          }}>
            <Field
              fieldType={activeType}
              value={values[activeType]}
              isEditing={false}
              onChange={handleChange}
              onEditStart={() => setIsEditing(true)}
            />
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)', marginTop: '0.375rem' }}>
            Click the field to switch to edit mode →
          </p>
        </div>

        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            Edit mode
          </div>
          <div style={{
            border: '2px solid var(--color-brand-amber)',
            borderRadius: 'var(--border-radius-md)',
            padding: '0.75rem',
            background: 'var(--color-background-secondary)',
            boxShadow: 'var(--shadow-card)',
            minHeight: '3rem',
          }}>
            <Field
              fieldType={activeType}
              value={values[activeType]}
              isEditing={true}
              onChange={handleChange}
              onEditEnd={() => setIsEditing(false)}
            />
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1.5rem', padding: '0.75rem', background: 'var(--color-background-secondary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--border-radius-md)' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
          Current value: {JSON.stringify(
            values[activeType] instanceof Date ? (values[activeType] as Date).toISOString() :
            values[activeType] instanceof URL ? (values[activeType] as URL).toString() :
            values[activeType]
          , null, 2)}
        </span>
      </div>
    </div>
  )
}
