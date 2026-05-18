// src/features/cards/content/ContentCard.tsx
import * as React from 'react'
import { CardShell } from '@/primitives/card-shell'
import { Field } from '@/primitives/field'
import type { FieldValue } from '../../../../llm/contracts/card.types'
import { useBoardStore } from '@/stores/board.store'
import type { ContentCardProps } from '../types'
import { ContentCardBack } from './ContentCardBack'
import { FilePreview } from './fields/FilePreview'

const FIELD_TYPE_LABELS: Record<string, string> = {
  text: 'Text',
  number: 'Number',
  date: 'Date',
  url: 'URL',
  selection: 'Selection',
  file: 'File',
  'web-result': 'Web result',
  'search-result': 'Search result',
}

const FIELD_TYPES = ['text', 'number', 'date', 'url', 'selection', 'file', 'web-result', 'search-result'] as const

export function ContentCard({
  card,
  onClose,
  onEdit,
  isDragging,
  dragHandleProps,
}: ContentCardProps) {
  const { updateCard } = useBoardStore()
  const [isEditing, setIsEditing] = React.useState(false)
  const [fieldType, setFieldType] = React.useState(card.fieldType)

  const handleValueChange = (value: FieldValue) => {
    updateCard(card.id, { value, updatedAt: new Date().toISOString() })
  }

  const handleTitleChange = (title: string) => {
    updateCard(card.id, { title, updatedAt: new Date().toISOString() })
  }

  const handleSave = () => {
    updateCard(card.id, {
      fieldType,
      updatedAt: new Date().toISOString(),
    })
  }

  const front = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {card.fieldType === 'file' && card.value instanceof File ? (
        <FilePreview file={card.value} />
      ) : (
        <Field
          fieldType={card.fieldType}
          value={card.value}
          isEditing={isEditing}
          onChange={handleValueChange}
          onEditStart={() => setIsEditing(true)}
          onEditEnd={() => setIsEditing(false)}
        />
      )}
    </div>
  )

  const editFields = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <span style={labelStyle}>Field type</span>
        <select
          value={fieldType}
          onChange={e => setFieldType(e.target.value as typeof card.fieldType)}
          style={selectStyle}
        >
          {FIELD_TYPES.map(t => (
            <option key={t} value={t}>{FIELD_TYPE_LABELS[t]}</option>
          ))}
        </select>
      </div>
    </div>
  )

  return (
    <CardShell
      cardType="content"
      typeLabel="Content"
      title={card.title}
      onTitleChange={handleTitleChange}
      front={front}
      back={<ContentCardBack card={card} />}
      editFields={editFields}
      onClose={onClose}
      onSave={handleSave}
      onEdit={onEdit}
      isDragging={isDragging}
      dragHandleProps={dragHandleProps}
    />
  )
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '0.625rem',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--color-text-tertiary)',
}

const selectStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '0.8125rem',
  color: 'var(--color-text-primary)',
  background: 'var(--color-background-secondary)',
  border: '1px solid var(--color-border-primary)',
  borderRadius: 'var(--border-radius-sm)',
  padding: '0.3rem 0.5rem',
  outline: 'none',
  width: '100%',
  cursor: 'pointer',
}
