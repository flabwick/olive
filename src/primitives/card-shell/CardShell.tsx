// src/primitives/card-shell/CardShell.tsx
import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowsClockwise, MagicWand, SlidersHorizontal } from '@phosphor-icons/react'
import { CardHeader } from './CardHeader'

type FlipMode = 'none' | 'back' | 'edit'

const MIN_HEIGHT = 120  // enforced minimum card height in px
const APPROX_HEADER_H = 36
const RESIZE_HANDLE_H = 10

export interface CardShellProps {
  cardType: 'content' | 'process' | 'container' | 'transient'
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
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      <div style={{
        width: '24px',
        height: '2px',
        borderRadius: '1px',
        background: hovered ? 'var(--color-text-tertiary)' : 'var(--color-border-primary)',
        transition: 'background 0.15s',
      }} />
    </div>
  )
}

// ─── Back face shared header ──────────────────────────────────────────────────

const BACK_HEADER_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0.5rem 0.625rem',
  borderBottom: '1px solid var(--color-border-primary)',
  background: 'var(--color-background-tertiary)',
  borderRadius: 'var(--border-radius-md) var(--border-radius-md) 0 0',
  minHeight: '2.25rem',
  flexShrink: 0,
}

const BACK_LABEL_STYLE: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: '0.625rem',
  fontWeight: 700,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: 'var(--color-text-tertiary)',
}

function BackFlipBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: '0.25rem',
        background: 'none', border: 'none',
        padding: '0.125rem 0.25rem', cursor: 'pointer',
        fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600,
        color: 'var(--color-text-tertiary)', transition: 'color 0.1s',
      }}
      onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
      onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
    >
      <ArrowsClockwise size={13} weight="bold" />
      {children}
    </button>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function CardShell({
  cardType, typeLabel, title, onTitleChange,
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
  const isFlipped = flipMode !== 'none'

  // Body max-height: limits scrollable area when card is manually resized
  const bodyMaxH = (manualHeight && !isFolded)
    ? manualHeight - APPROX_HEADER_H - RESIZE_HANDLE_H
    : null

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
    // outerRef sits outside all transforms — offsetHeight is always reliable
    const startHeight = manualHeight ?? (outerRef.current?.offsetHeight ?? MIN_HEIGHT)

    const onMove = (ev: MouseEvent) => {
      const delta = ev.clientY - startY
      setManualHeight(Math.max(MIN_HEIGHT, Math.round(startHeight + delta)))
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const faceStyle: React.CSSProperties = {
    background: 'var(--color-background-secondary)',
    border: '2px solid var(--color-text-secondary)',
    borderRadius: 'var(--border-radius-md)',
    boxShadow: isDragging ? 'none' : 'var(--shadow-card)',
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
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            // Explicit height when manually resized (and not folded)
            height: (!isFolded && manualHeight) ? `${manualHeight}px` : undefined,
            // Min-height from token when not folded and not manually sized
            minHeight: (isFolded || manualHeight) ? undefined : 'var(--card-min-height)',
            ...faceStyle,
          }}
        >
          <CardHeader
            cardType={cardType}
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

          {/* Body — fold animation + optional scroll cap */}
          <motion.div
            animate={{ height: isFolded ? 0 : 'auto' }}
            initial={false}
            transition={{ type: 'spring', stiffness: 400, damping: 40 }}
            style={{
              // overflow: auto when resized (enables scroll), hidden otherwise (clip fold)
              overflow: bodyMaxH ? 'auto' : 'hidden',
              maxHeight: bodyMaxH ?? undefined,
              // flex:1 fills remaining space when front face has explicit height
              flex: (!isFolded && manualHeight) ? 1 : undefined,
              minHeight: (!isFolded && manualHeight) ? 0 : undefined,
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
          </motion.div>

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
              <div style={BACK_HEADER_STYLE}>
                <span style={BACK_LABEL_STYLE}>Configure</span>
                <BackFlipBtn onClick={() => setFlipMode('none')}>Done</BackFlipBtn>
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
              <div style={BACK_HEADER_STYLE}>
                <span style={BACK_LABEL_STYLE}>{title || 'Untitled'}</span>
                <BackFlipBtn onClick={() => setFlipMode('none')}>Back</BackFlipBtn>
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
