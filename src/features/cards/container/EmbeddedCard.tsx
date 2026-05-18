// src/features/cards/container/EmbeddedCard.tsx
import * as React from 'react'
import { motion } from 'framer-motion'
import { CaretDown, CaretUp, DotsSixVertical } from '@phosphor-icons/react'
import { Field } from '@/primitives/field'
import { useBoardStore } from '@/stores/board.store'
import { ProcessCardFront } from '../process'
import type {
  Card, ContentCard, ProcessCard, FieldValue,
} from '../../../../llm/contracts/card.types'

const TYPE_COLORS: Record<string, string> = {
  content:   'var(--color-brand-amber)',
  container: 'var(--color-brand-aubergine)',
  process:   'var(--color-brand-teal)',
  transient: 'var(--color-brand-terracotta)',
}

// ─── Content renderer per card type ──────────────────────────────────────────

function ContentBody({ card }: { card: ContentCard }) {
  const { updateCard } = useBoardStore()
  const [isEditing, setIsEditing] = React.useState(false)
  return (
    <Field
      fieldType={card.fieldType}
      value={card.value}
      isEditing={isEditing}
      onChange={(v: FieldValue) => updateCard(card.id, { value: v, updatedAt: new Date().toISOString() })}
      onEditStart={() => setIsEditing(true)}
      onEditEnd={() => setIsEditing(false)}
    />
  )
}

function ProcessBody({ card }: { card: ProcessCard }) {
  const { updateCard } = useBoardStore()
  return (
    <ProcessCardFront
      card={card}
      onFieldChange={(key: string, value: FieldValue) =>
        updateCard(card.id, {
          fields: { ...card.fields, [key]: value },
          updatedAt: new Date().toISOString(),
        })
      }
    />
  )
}

function FallbackBody({ card }: { card: Card }) {
  return (
    <div style={{
      fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
      color: 'var(--color-text-tertiary)', padding: '0.25rem 0',
    }}>
      {card.type === 'container'
        ? `Container · ${'tabs' in card ? card.tabs.length : 0} tab(s)`
        : `${card.type} card`}
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

interface EmbeddedCardProps {
  cardId: string
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
  isDragging?: boolean
}

export function EmbeddedCard({ cardId, dragHandleProps, isDragging }: EmbeddedCardProps) {
  const { cards } = useBoardStore()
  const card = cards[cardId]
  const [isFolded, setIsFolded] = React.useState(false)

  if (!card) {
    return (
      <div style={{
        padding: '0.5rem 0.625rem',
        border: '1px dashed var(--color-border-primary)',
        borderRadius: 'var(--border-radius-sm)',
        fontFamily: 'var(--font-sans)', fontSize: '0.75rem',
        color: 'var(--color-text-tertiary)',
      }}>
        Card not found: {cardId}
      </div>
    )
  }

  const typeColor = TYPE_COLORS[card.type] ?? 'var(--color-text-tertiary)'

  return (
    <div style={{
      border: '1px solid var(--color-border-primary)',
      borderRadius: 'var(--border-radius-sm)',
      background: 'var(--color-background-secondary)',
      opacity: isDragging ? 0.4 : 1,
      transition: 'opacity 0.15s',
      overflow: 'hidden',
    }}>
      {/* Mini header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.375rem',
        padding: '0.3125rem 0.5rem',
        background: 'var(--color-background-tertiary)',
        borderBottom: isFolded ? 'none' : '1px solid var(--color-border-secondary)',
        minHeight: '2rem',
      }}>
        {/* Drag handle */}
        <div
          {...dragHandleProps}
          style={{ display: 'flex', alignItems: 'center', cursor: 'grab', color: 'var(--color-text-tertiary)', flexShrink: 0, ...dragHandleProps?.style }}
        >
          <DotsSixVertical size={12} weight="bold" />
        </div>

        {/* Type badge */}
        <span style={{
          fontFamily: 'var(--font-sans)', fontSize: '0.5rem', fontWeight: 700,
          letterSpacing: '0.1em', textTransform: 'uppercase',
          color: typeColor, flexShrink: 0,
          padding: '0.0625rem 0.25rem',
          border: `1px solid ${typeColor}`,
          borderRadius: '2px', opacity: 0.85,
        }}>
          {card.type}
        </span>

        {/* Title */}
        <span style={{
          fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', fontWeight: 600,
          color: 'var(--color-text-primary)', flex: 1, minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {card.title || 'Untitled'}
        </span>

        {/* Fold toggle */}
        <button
          onClick={() => setIsFolded(f => !f)}
          style={{
            display: 'flex', alignItems: 'center',
            background: 'none', border: 'none', padding: '0.125rem',
            cursor: 'pointer', color: 'var(--color-text-tertiary)',
            flexShrink: 0, transition: 'color 0.1s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
        >
          {isFolded
            ? <CaretDown size={12} weight="bold" />
            : <CaretUp size={12} weight="bold" />}
        </button>
      </div>

      {/* Body — collapses when folded */}
      <motion.div
        animate={{ height: isFolded ? 0 : 'auto' }}
        initial={false}
        transition={{ type: 'spring', stiffness: 400, damping: 40 }}
        style={{ overflow: 'hidden' }}
      >
        <div style={{ padding: '0.625rem 0.625rem' }}>
          {card.type === 'content'  && <ContentBody card={card as ContentCard} />}
          {card.type === 'process'  && <ProcessBody card={card as ProcessCard} />}
          {(card.type === 'container' || card.type === 'transient') && <FallbackBody card={card} />}
        </div>
      </motion.div>
    </div>
  )
}
