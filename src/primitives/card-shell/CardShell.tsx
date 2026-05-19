// src/primitives/card-shell/CardShell.tsx
import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowsClockwise, MagicWand, SlidersHorizontal } from '@phosphor-icons/react'
import { CardHeader, getCardHeaderBg, isCardHeaderDark } from './CardHeader'
import type { ProcessPrimitive } from '../../../llm/contracts/card.types'

type FlipMode = 'none' | 'back' | 'edit'

const MIN_HEIGHT = 120
const RESIZE_HANDLE_H = 8

export interface CardShellProps {
  cardType: 'content' | 'process' | 'container' | 'transient'
  processSubtype?: ProcessPrimitive
  typeLabel: string
  title: string
  onTitleChange: (title: string) => void
  front: React.ReactNode
  back: React.ReactNode
  editFields?: React.ReactNode
  onClose?: () => void
  onRun?: () => void
  onSave?: () => void
  onEdit?: (text: string) => Promise<void>
  isDragging?: boolean
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
  className?: string
}

// ─── Resize handle ────────────────────────────────────────────────────────────
// The indicator bar is absolutely positioned 3px from the bottom of the handle
// zone so it sits consistently at the card's bottom edge regardless of content height.

function ResizeHandle({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  const [hovered, setHovered] = React.useState(false)
  return (
    <div
      onMouseDown={onMouseDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        height: `${RESIZE_HANDLE_H}px`,
        cursor: 'ns-resize',
        position: 'relative',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      <div style={{
        position: 'absolute',
        bottom: 3,
        left: '50%',
        transform: 'translateX(-50%)',
        width: hovered ? '36px' : '26px',
        height: '2px',
        borderRadius: '1px',
        background: hovered ? 'var(--color-text-tertiary)' : 'var(--color-border-primary)',
        transition: 'background 0.15s, width 0.15s ease',
      }} />
    </div>
  )
}

// ─── Back face shared header ──────────────────────────────────────────────────
// Computed per-render inside CardShell to match the card's header color scheme.

function BackFlipBtn({ onClick, dark, children }: { onClick: () => void; dark?: boolean; children: React.ReactNode }) {
  const restColor  = dark ? 'rgba(255,255,255,0.45)' : 'var(--color-text-tertiary)'
  const hoverColor = dark ? 'rgba(255,255,255,0.9)'  : 'var(--color-text-secondary)'
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: '0.25rem',
        background: 'none', border: 'none',
        padding: '0.125rem 0.25rem', cursor: 'pointer',
        fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600,
        color: restColor, transition: 'color 0.1s',
      }}
      onMouseEnter={e => (e.currentTarget.style.color = hoverColor)}
      onMouseLeave={e => (e.currentTarget.style.color = restColor)}
    >
      <ArrowsClockwise size={13} weight="bold" />
      {children}
    </button>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function CardShell({
  cardType, processSubtype, typeLabel, title, onTitleChange,
  front, back, editFields,
  onClose, onRun, onSave, onEdit,
  isDragging, dragHandleProps, className,
}: CardShellProps) {
  const [flipMode, setFlipMode] = React.useState<FlipMode>('none')
  const [isFolded, setIsFolded] = React.useState(false)
  const [isEditing, setIsEditing] = React.useState(false)
  const [editText, setEditText] = React.useState('')
  const [wandLoading, setWandLoading] = React.useState(false)
  const [manualHeight, setManualHeight] = React.useState<number | null>(null)

  const outerRef = React.useRef<HTMLDivElement>(null)
  const faceRef  = React.useRef<HTMLDivElement>(null)
  const bodyRef  = React.useRef<HTMLDivElement>(null)
  const isFlipped = flipMode !== 'none'

  const handleFlip = () => {
    if (isFolded) setIsFolded(false)
    setFlipMode(m => m === 'back' ? 'none' : 'back')
  }

  const handleWand = async () => {
    if (!editText.trim() || wandLoading) return
    setWandLoading(true)
    await onEdit?.(editText.trim())
    setWandLoading(false)
    setEditText('')
    setIsEditing(false)
  }

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault()
    const startY = e.clientY
    const startHeight = manualHeight ?? (outerRef.current?.offsetHeight ?? MIN_HEIGHT)

    // Ceiling = content's natural height + measured chrome (header + handle).
    // faceRef.offsetHeight - bodyRef.clientHeight gives the exact chrome from the
    // DOM, so the ceiling is accurate regardless of header font size or padding.
    // bodyRef.scrollHeight is the full content height (reliable even when clipped).
    const faceH    = faceRef.current?.offsetHeight ?? startHeight
    const bodyH    = bodyRef.current?.clientHeight ?? 0
    const contentH = bodyRef.current?.scrollHeight ?? 0
    const maxHeight = faceH - bodyH + contentH

    const onMove = (ev: MouseEvent) => {
      const raw = startHeight + (ev.clientY - startY)
      setManualHeight(Math.round(Math.max(MIN_HEIGHT, Math.min(raw, maxHeight))))
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const isTransient = cardType === 'transient'
  const backDark = isCardHeaderDark(cardType, processSubtype)
  const backHeaderBg = getCardHeaderBg(cardType, processSubtype)
  const backHeaderStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.5rem 0.625rem',
    borderBottom: `1px solid ${backDark ? 'rgba(0,0,0,0.18)' : 'var(--color-border-primary)'}`,
    background: backHeaderBg,
    borderRadius: 'var(--border-radius-md) var(--border-radius-md) 0 0',
    minHeight: '2.25rem',
    flexShrink: 0,
  }
  const backLabelStyle: React.CSSProperties = {
    fontFamily: 'var(--font-sans)',
    fontSize: '0.625rem',
    fontWeight: 700,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: backDark ? 'rgba(255,255,255,0.55)' : 'var(--color-text-tertiary)',
  }

  const faceStyle: React.CSSProperties = {
    background: isTransient ? 'transparent' : 'var(--color-background-secondary)',
    border: isTransient
      ? '1.5px dashed var(--color-border-primary)'
      : '2px solid var(--color-text-secondary)',
    borderRadius: 'var(--border-radius-md)',
    boxShadow: (isDragging || isTransient) ? 'none' : 'var(--shadow-card)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  }

  return (
    <div
      ref={outerRef}
      className={className}
      style={{
        width: 'var(--card-width)',
        perspective: '1000px',
        opacity: isDragging ? 0.4 : 1,
        transition: 'opacity 0.15s',
      }}
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        style={{
          transformStyle: 'preserve-3d',
          position: 'relative',
          minHeight: isFlipped ? 'var(--card-min-height)' : undefined,
        }}
      >
        {/* ── Front face ─────────────────────────────────────────── */}
        <div
          ref={faceRef}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            height: (!isFolded && manualHeight) ? `${manualHeight}px` : undefined,
            minHeight: (isFolded || manualHeight) ? undefined : 'var(--card-min-height)',
            ...faceStyle,
          }}
        >
          <CardHeader
            cardType={cardType}
            processSubtype={processSubtype}
            typeLabel={typeLabel}
            title={title}
            onTitleChange={onTitleChange}
            dragHandleProps={dragHandleProps}
            isFlipped={isFlipped}
            onFlip={handleFlip}
            isFolded={isFolded}
            onToggleFold={() => setIsFolded(f => !f)}
            isEditing={isEditing}
            onToggleEdit={() => { setIsEditing(e => !e); setEditText('') }}
            onRun={onRun}
            onSave={onSave}
            onClose={onClose}
          />

          {/*
            Body — CSS grid fold.
            Animates grid-template-rows (0fr ↔ 1fr) via a native CSS transition.
            This runs without any per-frame JavaScript, so it stays smooth even
            with rich card content and many sibling cards in the stream.
            The inner div carries bodyRef so clientHeight/scrollHeight measurements
            for the resize ceiling are unaffected.
          */}
          <div
            style={{
              display: 'grid',
              gridTemplateRows: isFolded ? '0fr' : '1fr',
              transition: 'grid-template-rows 0.2s ease',
              flex: (!isFolded && manualHeight) ? 1 : undefined,
              minHeight: (!isFolded && manualHeight) ? 0 : undefined,
            }}
          >
            <div
              ref={bodyRef}
              style={{
                // minHeight:0 is required — without it 0fr can't fully collapse.
                minHeight: 0,
                overflow: (manualHeight && !isFolded) ? 'auto' : 'hidden',
              }}
            >
              <div style={{ padding: '0.75rem' }}>
                {front}
              </div>

              {/* Edit bar */}
              {isEditing && (
                <div style={{
                  borderTop: '1px solid var(--color-border-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  padding: '0.3rem 0.5rem 0.3rem 0.625rem',
                  background: 'var(--color-background-tertiary)',
                }}>
                  <input
                    autoFocus
                    value={editText}
                    onChange={e => setEditText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleWand()
                      if (e.key === 'Escape') { setIsEditing(false); setEditText('') }
                    }}
                    placeholder="Describe a change…"
                    style={{
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.75rem',
                      color: 'var(--color-text-primary)',
                      minWidth: 0,
                    }}
                  />
                  <button
                    onClick={handleWand}
                    disabled={wandLoading || !editText.trim()}
                    title="Ask AI"
                    style={{
                      display: 'flex', alignItems: 'center',
                      background: 'none', border: 'none',
                      padding: '0.125rem', flexShrink: 0,
                      cursor: editText.trim() && !wandLoading ? 'pointer' : 'default',
                      color: editText.trim() && !wandLoading
                        ? 'var(--color-brand-amber)'
                        : 'var(--color-text-tertiary)',
                      transition: 'color 0.1s',
                    }}
                  >
                    <MagicWand size={14} weight="bold" />
                  </button>
                  <div style={{ width: 1, height: 12, background: 'var(--color-border-primary)', flexShrink: 0 }} />
                  <button
                    onClick={() => { setFlipMode('edit'); setIsEditing(false) }}
                    title="Edit fields manually"
                    style={{
                      display: 'flex', alignItems: 'center',
                      background: 'none', border: 'none',
                      padding: '0.125rem', flexShrink: 0,
                      cursor: 'pointer',
                      color: 'var(--color-text-tertiary)',
                      transition: 'color 0.1s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
                  >
                    <SlidersHorizontal size={14} weight="bold" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Resize handle — outside fold animation, always at bottom */}
          {!isFolded && <ResizeHandle onMouseDown={handleResizeStart} />}
        </div>

        {/* ── Back face ──────────────────────────────────────────── */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
          minHeight: 'var(--card-min-height)',
          ...faceStyle,
        }}>
          {flipMode === 'edit' ? (
            <>
              <div style={backHeaderStyle}>
                <span style={backLabelStyle}>Configure</span>
                <BackFlipBtn onClick={() => setFlipMode('none')} dark={backDark}>Done</BackFlipBtn>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, padding: '0.75rem' }}>
                {editFields ?? (
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    height: '6rem', color: 'var(--color-text-tertiary)',
                    fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
                  }}>
                    No configuration fields.
                  </div>
                )}
              </div>
              <ResizeHandle onMouseDown={handleResizeStart} />
            </>
          ) : (
            <>
              <div style={backHeaderStyle}>
                <span style={backLabelStyle}>{title || 'Untitled'}</span>
                <BackFlipBtn onClick={() => setFlipMode('none')} dark={backDark}>Back</BackFlipBtn>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
                {back}
              </div>
              <ResizeHandle onMouseDown={handleResizeStart} />
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
