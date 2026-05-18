// src/features/cards/process/primitives/_PrimitiveConfigBase.tsx
// Shared field renderer for all primitive config components.
import * as React from 'react'
import { Field } from '@/primitives/field'
import { CardLinkPicker } from '@/primitives/card-link-picker'
import { useBoardStore } from '@/stores/board.store'
import type { FieldValue, FieldLink } from '../../../../../llm/contracts/card.types'
import type { PrimitiveFieldDef } from '../../../../constants/card-primitives'
import type { PickerCard } from '@/primitives/card-link-picker'

export interface PrimitiveConfigBaseProps {
  fieldDefs: PrimitiveFieldDef[]
  fields: Record<string, FieldValue>
  onChange: (key: string, value: FieldValue) => void
}

function toPickerCards(cards: ReturnType<typeof useBoardStore.getState>['cards']): PickerCard[] {
  return Object.values(cards).map(c => ({
    id: c.id,
    type: c.type,
    title: c.title,
  }))
}

export function PrimitiveConfigBase({ fieldDefs, fields, onChange }: PrimitiveConfigBaseProps) {
  const { cards } = useBoardStore()
  const [editingKey, setEditingKey] = React.useState<string | null>(null)
  const [editingTextKey, setEditingTextKey] = React.useState<string | null>(null)

  const pickerCards = React.useMemo(() => toPickerCards(cards), [cards])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      {fieldDefs.map(def => (
        <div key={def.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{
            fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase',
            color: 'var(--color-text-tertiary)',
          }}>
            {def.label}
          </span>

          {def.type === 'card-link' ? (
            editingKey === def.key ? (
              <CardLinkPicker
                cards={pickerCards}
                onSelect={(link: FieldLink) => { onChange(def.key, link); setEditingKey(null) }}
                onClose={() => setEditingKey(null)}
              />
            ) : (
              <Field
                fieldType="card-link"
                value={fields[def.key] ?? null}
                isEditing={false}
                onChange={v => onChange(def.key, v)}
                onEditStart={() => setEditingKey(def.key)}
              />
            )
          ) : def.type === 'selection' && def.options ? (
            <select
              value={typeof fields[def.key] === 'string' ? String(fields[def.key]) : (def.options[0] ?? '')}
              onChange={e => onChange(def.key, e.target.value)}
              style={selectStyle}
            >
              {def.options.map(o => <option key={o}>{o}</option>)}
            </select>
          ) : (
            <Field
              fieldType={def.type as 'text' | 'number' | 'date' | 'url'}
              value={fields[def.key] ?? null}
              isEditing={editingTextKey === def.key}
              onChange={v => onChange(def.key, v)}
              onEditStart={() => setEditingTextKey(def.key)}
              onEditEnd={() => setEditingTextKey(null)}
            />
          )}
        </div>
      ))}
    </div>
  )
}

const selectStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
  color: 'var(--color-text-primary)',
  background: 'var(--color-background-secondary)',
  border: '1px solid var(--color-border-primary)',
  borderRadius: 'var(--border-radius-sm)',
  padding: '0.3rem 0.5rem',
  outline: 'none', width: '100%', cursor: 'pointer',
}
