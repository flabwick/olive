// src/primitives/overlay/OverlayPanel.tsx
import * as React from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from '@phosphor-icons/react'

export interface OverlayPanelProps {
  isOpen: boolean
  onClose: () => void
  breadcrumb?: React.ReactNode
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'fullscreen'
  anchor?: 'center' | 'right'
}

const SIZES: Record<NonNullable<OverlayPanelProps['size']>, string> = {
  sm: '400px',
  md: '600px',
  lg: '840px',
  fullscreen: '100vw',
}

export function OverlayPanel({
  isOpen,
  onClose,
  breadcrumb,
  children,
  size = 'md',
  anchor = 'center',
}: OverlayPanelProps) {
  React.useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  const width = SIZES[size]
  const isFullscreen = size === 'fullscreen'
  const isRight = anchor === 'right'

  const panelStyle: React.CSSProperties = isFullscreen
    ? {
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        borderRadius: 0,
      }
    : isRight
    ? {
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width,
        maxWidth: '90vw',
        borderRadius: 'var(--border-radius-md) 0 0 var(--border-radius-md)',
      }
    : {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width,
        maxWidth: '90vw',
        maxHeight: '85vh',
        borderRadius: 'var(--border-radius-md)',
        transform: 'translate(-50%, -50%)',
      }

  const panelVariants = isRight
    ? { hidden: { x: '100%', opacity: 0 }, visible: { x: 0, opacity: 1 } }
    : { hidden: { opacity: 0, scale: 0.97, y: 12 }, visible: { opacity: 1, scale: 1, y: 0 } }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(26,25,22,0.45)',
              zIndex: 100,
            }}
          />

          <motion.div
            key="panel"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={panelVariants}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            style={{
              ...panelStyle,
              zIndex: 101,
              background: 'var(--color-background-primary)',
              border: '2px solid var(--color-text-secondary)',
              boxShadow: '6px 6px 0px var(--color-border-primary)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              borderBottom: '1px solid var(--color-border-primary)',
              flexShrink: 0,
              background: 'var(--color-background-secondary)',
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                {breadcrumb}
              </div>
              <button
                onClick={onClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--color-text-secondary)',
                  padding: '0.25rem',
                  borderRadius: 'var(--border-radius-sm)',
                  flexShrink: 0,
                  marginLeft: '0.75rem',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <div style={{ flex: 1, overflow: 'auto', padding: '1.25rem' }}>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  )
}
