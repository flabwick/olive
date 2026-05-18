// src/primitives/card-shell/CardHeader.tsx
import * as React from 'react'
import {
  DotsSixVertical, ArrowsClockwise,
  PencilSimple, Play, FloppyDisk,
  CaretDown, CaretUp, X,
} from '@phosphor-icons/react'

export interface CardHeaderProps {
  cardType: 'content' | 'process' | 'container' | 'transient'
  typeLabel: string
  title: string
  onTitleChange: (title: string) => void
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
  isFlipped: boolean
  onFlip: () => void
  isFolded: boolean
  onToggleFold: () => void
  isEditing: boolean
  onToggleEdit: () => void
  onRun?: () => void
  onSave?: () => void
  onClose?: () => void
}

function IconBtn({
  onClick, title, hoverColor, children,
}: {
  onClick?: () => void
  title: string
  hoverColor?: string
  children: React.ReactNode
}) {
  const [hovered, setHovered] = React.useState(false)
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        background: 'none',
        border: 'none',
        padding: '0.125rem',
        cursor: 'pointer',
        color: hovered ? (hoverColor ?? 'var(--color-text-secondary)') : 'var(--color-text-tertiary)',
        borderRadius: 'var(--border-radius-sm)',
        flexShrink: 0,
        transition: 'color 0.1s',
      }}
    >
      {children}
    </button>
  )
}

export function CardHeader({
  cardType, typeLabel, title, onTitleChange, dragHandleProps,
  isFlipped, onFlip, isFolded, onToggleFold, isEditing, onToggleEdit,
  onRun, onSave, onClose,
}: CardHeaderProps) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      padding: '0.5rem 0.5rem 0.5rem 0.375rem',
      borderBottom: '1px solid var(--color-border-primary)',
      background: 'var(--color-background-tertiary)',
      borderRadius: 'var(--border-radius-md) var(--border-radius-md) 0 0',
      minHeight: '2.25rem',
      flexShrink: 0,
    }}>
      {/* Drag handle */}
      <div
        {...dragHandleProps}
        style={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'grab',
          color: 'var(--color-text-tertiary)',
          flexShrink: 0,
          ...dragHandleProps?.style,
        }}
      >
        <DotsSixVertical size={14} weight="bold" />
      </div>

      {/* Type badge */}
      <span style={{
        fontFamily: 'var(--font-sans)',
        fontSize: '0.5625rem',
        fontWeight: 700,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--color-text-tertiary)',
        flexShrink: 0,
        userSelect: 'none',
        padding: '0.1rem 0.3rem',
        border: '1px solid var(--color-border-primary)',
        borderRadius: 'var(--border-radius-sm)',
      }}>
        {typeLabel}
      </span>

      {/* Editable title */}
      <input
        value={title}
        onChange={e => onTitleChange(e.target.value)}
        style={{
          flex: 1,
          background: 'transparent',
          border: 'none',
          outline: 'none',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.8125rem',
          fontWeight: 600,
          color: 'var(--color-text-primary)',
          minWidth: 0,
        }}
        placeholder="Untitled"
      />

      {/* Run — process cards only */}
      {cardType === 'process' && (
        <IconBtn onClick={onRun} title="Run" hoverColor="var(--color-brand-teal)">
          <Play size={13} weight="bold" />
        </IconBtn>
      )}

      {/* Save — content cards only */}
      {cardType === 'content' && (
        <IconBtn onClick={onSave} title="Save" hoverColor="var(--color-brand-teal)">
          <FloppyDisk size={13} weight="bold" />
        </IconBtn>
      )}

      {/* Edit toggle */}
      <IconBtn
        onClick={onToggleEdit}
        title={isEditing ? 'Close edit bar' : 'Edit card'}
        hoverColor="var(--color-brand-amber)"
      >
        <PencilSimple
          size={13}
          weight="bold"
          style={{ color: isEditing ? 'var(--color-brand-amber)' : undefined }}
        />
      </IconBtn>

      {/* Fold toggle */}
      <IconBtn onClick={onToggleFold} title={isFolded ? 'Expand' : 'Fold'}>
        {isFolded ? <CaretDown size={13} weight="bold" /> : <CaretUp size={13} weight="bold" />}
      </IconBtn>

      {/* Flip */}
      <IconBtn onClick={onFlip} title={isFlipped ? 'Show front' : 'Show back'}>
        <ArrowsClockwise size={13} weight="bold" />
      </IconBtn>

      {/* Close */}
      {onClose && (
        <IconBtn onClick={onClose} title="Close" hoverColor="var(--color-brand-terracotta)">
          <X size={13} weight="bold" />
        </IconBtn>
      )}
    </div>
  )
}
