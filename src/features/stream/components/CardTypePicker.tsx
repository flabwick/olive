// src/features/stream/components/CardTypePicker.tsx
import * as React from 'react'
import type {
  ProcessPrimitive,
  ContentCard,
  ContainerCard,
  ProcessCard,
  TransientCard,
} from '../../../../llm/contracts/card.types'
import { useBoardStore } from '@/stores/board.store'

const CARD_TYPES = [
  { type: 'content'   as const, label: 'Content',   description: 'Text, numbers, files, URLs' },
  { type: 'container' as const, label: 'Container', description: 'Tabbed group of cards' },
  { type: 'process'   as const, label: 'Process',   description: 'AI operation card' },
  { type: 'transient' as const, label: 'Transient', description: 'Upload, search, select' },
]

const PRIMITIVES: { primitive: ProcessPrimitive; label: string }[] = [
  { primitive: 'get',     label: 'Get' },
  { primitive: 'split',   label: 'Split' },
  { primitive: 'make',    label: 'Make' },
  { primitive: 'compare', label: 'Compare' },
  { primitive: 'check',   label: 'Check' },
  { primitive: 'save',    label: 'Save' },
]

interface CardTypePickerProps {
  streamId: string
  position: number
  onDone: () => void
}

export function CardTypePicker({ streamId, position, onDone }: CardTypePickerProps) {
  const [step, setStep] = React.useState<'type' | 'primitive'>('type')
  const addCard = useBoardStore(state => state.addCard)
  const insertCard = useBoardStore(state => state.insertCard)
  const stream = useBoardStore(state => state.streams[streamId])

  if (!stream) return null

  function createNonProcessCard(type: 'content' | 'container' | 'transient') {
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    const base = { id, streamId, boardId: stream!.boardId, position, createdAt: now, updatedAt: now }

    let card: ContentCard | ContainerCard | TransientCard
    if (type === 'content') {
      card = { ...base, type: 'content', title: 'Untitled', fieldType: 'text', value: null } satisfies ContentCard
    } else if (type === 'container') {
      card = {
        ...base, type: 'container', title: 'Untitled',
        tabs: [{ id: crypto.randomUUID(), label: 'Tab 1', childIds: [] }],
      } satisfies ContainerCard
    } else {
      card = { ...base, type: 'transient', title: 'Untitled', subtype: 'upload', isExpanded: false, spawnedBy: null } satisfies TransientCard
    }

    addCard(card)
    insertCard(streamId, id, position)
    onDone()
  }

  function createProcessCard(primitive: ProcessPrimitive) {
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    const card: ProcessCard = {
      id, streamId, boardId: stream!.boardId, position,
      type: 'process', title: 'Untitled',
      primitive, fields: {}, trigger: 'manual', outputs: [], model: null,
      createdAt: now, updatedAt: now,
    }
    addCard(card)
    insertCard(streamId, id, position)
    onDone()
  }

  if (step === 'primitive') {
    return (
      <div>
        <button onClick={() => setStep('type')} style={backBtnStyle}>
          ← Back
        </button>
        <p style={sectionLabelStyle}>Select primitive</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem' }}>
          {PRIMITIVES.map(({ primitive, label }) => (
            <button key={primitive} onClick={() => createProcessCard(primitive)} style={typeButtonStyle}>
              <span style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--color-text-primary)' }}>
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <p style={sectionLabelStyle}>Add card</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {CARD_TYPES.map(({ type, label, description }) => (
          <button
            key={type}
            onClick={() => {
              if (type === 'process') { setStep('primitive'); return }
              createNonProcessCard(type)
            }}
            style={typeButtonStyle}
          >
            <div style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--color-text-primary)' }}>{label}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>{description}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

const sectionLabelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '0.625rem',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--color-text-tertiary)',
  marginBottom: '0.375rem',
  marginTop: 0,
}

const typeButtonStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  textAlign: 'left',
  padding: '0.5rem 0.625rem',
  background: 'var(--color-background-secondary)',
  border: '1px solid var(--color-border-primary)',
  borderRadius: 'var(--border-radius-sm)',
  cursor: 'pointer',
  fontFamily: 'var(--font-sans)',
}

const backBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  fontFamily: 'var(--font-sans)',
  fontSize: '0.8125rem',
  color: 'var(--color-text-tertiary)',
  padding: '0 0 0.375rem 0',
  display: 'block',
}
