// src/primitives/magic-wand/MagicWandInput.tsx
import * as React from 'react'
import { MagicWand, ArrowRight, X } from '@phosphor-icons/react'

export interface MagicWandInputProps {
  onSubmit: (description: string) => Promise<void>
  isLoading?: boolean
  placeholder?: string
}

export function MagicWandInput({
  onSubmit,
  isLoading = false,
  placeholder = 'Describe what you want…',
}: MagicWandInputProps) {
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [description, setDescription] = React.useState('')
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    if (isExpanded) {
      textareaRef.current?.focus()
    }
  }, [isExpanded])

  async function handleSubmit() {
    if (!description.trim() || isLoading) return
    await onSubmit(description.trim())
    setDescription('')
    setIsExpanded(false)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      void handleSubmit()
    }
    if (e.key === 'Escape') {
      setIsExpanded(false)
      setDescription('')
    }
  }

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        title="AI assist"
        style={{
          display: 'flex',
          alignItems: 'center',
          background: 'none',
          border: 'none',
          padding: '0.125rem',
          cursor: 'pointer',
          color: 'var(--color-text-tertiary)',
          borderRadius: 'var(--border-radius-sm)',
          flexShrink: 0,
          transition: 'color 0.1s',
        }}
        onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-brand-amber)')}
        onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
      >
        <MagicWand size={14} weight="bold" />
      </button>
    )
  }

  return (
    <div style={{
      border: '2px solid var(--color-brand-amber)',
      borderRadius: 'var(--border-radius-md)',
      background: 'var(--color-background-warning)',
      padding: '0.625rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.125rem' }}>
        <MagicWand size={13} weight="bold" color="var(--color-brand-amber)" />
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.6875rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--color-brand-amber)',
        }}>
          AI Assist
        </span>
        <button
          onClick={() => { setIsExpanded(false); setDescription('') }}
          style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', display: 'flex', padding: 0 }}
        >
          <X size={12} weight="bold" />
        </button>
      </div>

      <textarea
        ref={textareaRef}
        value={description}
        onChange={e => setDescription(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
        placeholder={placeholder}
        rows={3}
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.875rem',
          lineHeight: 1.5,
          border: '1px solid var(--color-border-primary)',
          borderRadius: 'var(--border-radius-sm)',
          padding: '0.375rem 0.5rem',
          background: 'var(--color-background-primary)',
          color: 'var(--color-text-primary)',
          resize: 'none',
          outline: 'none',
          width: '100%',
          boxSizing: 'border-box',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', color: 'var(--color-text-tertiary)' }}>
          ⌘↵ to send
        </span>
        <button
          onClick={() => void handleSubmit()}
          disabled={!description.trim() || isLoading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            background: description.trim() && !isLoading ? 'var(--color-brand-amber)' : 'var(--color-background-tertiary)',
            color: description.trim() && !isLoading ? '#fff' : 'var(--color-text-tertiary)',
            border: '2px solid ' + (description.trim() && !isLoading ? 'var(--color-brand-amber)' : 'var(--color-border-primary)'),
            borderRadius: 'var(--border-radius-sm)',
            padding: '0.25rem 0.625rem',
            cursor: description.trim() && !isLoading ? 'pointer' : 'default',
            transition: 'all 0.1s',
          }}
        >
          {isLoading ? (
            <span style={{ display: 'flex', gap: 3 }}>
              <span style={{ animation: 'pulse 1s infinite' }}>·</span>
              <span style={{ animation: 'pulse 1s 0.2s infinite' }}>·</span>
              <span style={{ animation: 'pulse 1s 0.4s infinite' }}>·</span>
            </span>
          ) : (
            <>Send <ArrowRight size={11} weight="bold" /></>
          )}
        </button>
      </div>
    </div>
  )
}
