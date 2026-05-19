// src/primitives/card-shell/CardHeader.tsx
import * as React from 'react'
import {
  DotsSixVertical, ArrowsClockwise,
  PencilSimple, Play, FloppyDisk,
  CaretDown, CaretUp, X,
} from '@phosphor-icons/react'
import type { ProcessPrimitive } from '../../../llm/contracts/card.types'

export interface CardHeaderProps {
  cardType: 'content' | 'process' | 'container' | 'transient'
  processSubtype?: ProcessPrimitive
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

export function getCardHeaderBg(cardType: string, processSubtype?: string): string {
  if (cardType === 'transient') return 'transparent'
  if (cardType === 'content')   return 'var(--color-header-content)'
  if (cardType === 'container') return 'var(--color-header-container)'
  if (cardType === 'process') {
    switch (processSubtype) {
      case 'get':     return 'var(--color-header-get)'
      case 'make':    return 'var(--color-header-make)'
      case 'check':   return 'var(--color-header-check)'
      case 'save':    return 'var(--color-header-save)'
      case 'compare': return 'var(--color-header-compare)'
      case 'split':   return 'var(--color-header-split)'
    }
  }
  return 'var(--color-background-tertiary)'
}

const DARK_PROCESS_SUBTYPES = new Set<string>(['make', 'save', 'compare'])

export function isCardHeaderDark(cardType: string, processSubtype?: string): boolean {
  return cardType === 'process' && DARK_PROCESS_SUBTYPES.has(processSubtype ?? '')
}

// ─── Icon button ──────────────────────────────────────────────────────────────

function IconBtn({
  onClick, title, hoverColor, dark, children,
}: {
  onClick?: () => void
  title: string
  hoverColor?: string
  dark?: boolean
  children: React.ReactNode
}) {
  const [hovered, setHovered] = React.useState(false)
  const restColor   = dark ? 'rgba(255,255,255,0.45)'  : 'var(--color-text-tertiary)'
  const activeColor = dark
    ? (hoverColor ?? 'rgba(255,255,255,0.9)')
    : (hoverColor ?? 'var(--color-text-secondary)')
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
        color: hovered ? activeColor : restColor,
        borderRadius: 'var(--border-radius-sm)',
        flexShrink: 0,
        transition: 'color 0.1s',
      }}
    >
      {children}
    </button>
  )
}

// ─── Run pill (process cards only) ────────────────────────────────────────────

function RunPill({ onClick, dark }: { onClick?: () => void; dark?: boolean }) {
  const [hovered, setHovered] = React.useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.2rem',
        background: hovered
          ? 'var(--color-brand-amber)'
          : (dark ? 'rgba(184,115,51,0.22)' : 'rgba(184,115,51,0.1)'),
        border: `1px solid ${dark ? 'rgba(184,115,51,0.55)' : 'var(--color-brand-amber)'}`,
        borderRadius: '9999px',
        padding: '0.1rem 0.45rem 0.1rem 0.3rem',
        cursor: 'pointer',
        fontFamily: 'var(--font-sans)',
        fontSize: '0.5625rem',
        fontWeight: 700,
        letterSpacing: '0.07em',
        textTransform: 'uppercase' as const,
        color: hovered
          ? 'var(--color-text-primary)'
          : (dark ? 'rgba(184,115,51,0.88)' : 'var(--color-brand-amber)'),
        transition: 'all 0.1s',
        flexShrink: 0,
        lineHeight: 1,
      }}
    >
      <Play size={8} weight="bold" />
      Run
    </button>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function CardHeader({
  cardType, processSubtype, typeLabel, title, onTitleChange, dragHandleProps,
  isFlipped, onFlip, isFolded, onToggleFold, isEditing, onToggleEdit,
  onRun, onSave, onClose,
}: CardHeaderProps) {
  const dark = isCardHeaderDark(cardType, processSubtype)
  const bg   = getCardHeaderBg(cardType, processSubtype)

  const textColor    = dark ? 'rgba(255,255,255,0.92)'   : 'var(--color-text-primary)'
  const badgeBorder  = dark ? '1px solid rgba(255,255,255,0.28)' : '1px solid var(--color-border-primary)'
  const badgeColor   = dark ? 'rgba(255,255,255,0.55)'   : 'var(--color-text-tertiary)'
  const badgeBg      = dark ? 'rgba(255,255,255,0.07)'   : 'transparent'
  const dragColor    = dark ? 'rgba(255,255,255,0.3)'    : 'var(--color-text-tertiary)'
  const borderBottom = cardType === 'transient'
    ? '1px dashed var(--color-border-primary)'
    : `1px solid ${dark ? 'rgba(0,0,0,0.18)' : 'var(--color-border-primary)'}`

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      padding: '0.4rem 0.4rem 0.4rem 0.375rem',
      borderBottom,
      background: bg,
      borderRadius: 'var(--border-radius-md) var(--border-radius-md) 0 0',
      minHeight: '2.25rem',
      flexShrink: 0,
    }}>

      {/* ── Left zone: spatial controls ─────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.125rem', flexShrink: 0 }}>
        <div
          {...dragHandleProps}
          style={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'grab',
            color: dragColor,
            flexShrink: 0,
            ...dragHandleProps?.style,
          }}
        >
          <DotsSixVertical size={14} weight="bold" />
        </div>
        <IconBtn onClick={onToggleFold} title={isFolded ? 'Expand' : 'Fold'} dark={dark}>
          {isFolded
            ? <CaretDown size={12} weight="bold" />
            : <CaretUp   size={12} weight="bold" />
          }
        </IconBtn>
      </div>

      {/* ── Center zone: identity ────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.375rem', minWidth: 0 }}>
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.5rem',
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: badgeColor,
          background: badgeBg,
          flexShrink: 0,
          userSelect: 'none',
          padding: '0.1rem 0.275rem',
          border: badgeBorder,
          borderRadius: 'var(--border-radius-sm)',
          lineHeight: 1.4,
        }}>
          {typeLabel}
        </span>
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
            color: textColor,
            minWidth: 0,
          }}
          placeholder="Untitled"
        />
      </div>

      {/* ── Right zone: operations ───────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.1rem', flexShrink: 0 }}>
        <IconBtn onClick={onFlip} title={isFlipped ? 'Show front' : 'Show output'} dark={dark}>
          <ArrowsClockwise size={13} weight="bold" />
        </IconBtn>
        <IconBtn
          onClick={onToggleEdit}
          title={isEditing ? 'Close edit bar' : 'Edit card'}
          hoverColor={dark ? 'rgba(184,115,51,0.9)' : 'var(--color-brand-amber)'}
          dark={dark}
        >
          <PencilSimple
            size={13}
            weight="bold"
            style={{
              color: isEditing
                ? (dark ? 'rgba(184,115,51,0.88)' : 'var(--color-brand-amber)')
                : undefined,
            }}
          />
        </IconBtn>
        {cardType === 'process' && (
          <RunPill onClick={onRun} dark={dark} />
        )}
        {cardType === 'content' && onSave && (
          <IconBtn onClick={onSave} title="Save" hoverColor="var(--color-brand-teal)" dark={dark}>
            <FloppyDisk size={13} weight="bold" />
          </IconBtn>
        )}
        {onClose && (
          <IconBtn
            onClick={onClose}
            title="Remove card"
            hoverColor={dark ? 'rgba(255,120,90,0.9)' : 'var(--color-brand-terracotta)'}
            dark={dark}
          >
            <X size={13} weight="bold" />
          </IconBtn>
        )}
      </div>
    </div>
  )
}
