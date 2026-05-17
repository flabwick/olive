// src/primitives/card-mention/CardMentionInput.tsx
import * as React from 'react'
import { At } from '@phosphor-icons/react'
import { Chip } from '@/components/ui/chip'

export interface CardRef {
  id: string
  title: string
  cardType: string
}

export interface CardMentionInputProps {
  value: CardRef[]
  onChange: (refs: CardRef[]) => void
  cards: CardRef[]
  placeholder?: string
}

const TYPE_COLORS: Record<string, string> = {
  content:   'var(--color-brand-aubergine)',
  process:   'var(--color-brand-teal)',
  container: 'var(--color-brand-amber)',
}

export function CardMentionInput({
  value, onChange, cards, placeholder = 'Type @ to link a card…',
}: CardMentionInputProps) {
  const [inputVal, setInputVal] = React.useState('')
  const [highlighted, setHighlighted] = React.useState(0)
  const [isFocused, setIsFocused] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const atIndex = inputVal.lastIndexOf('@')
  const isOpen = atIndex >= 0
  const query = isOpen ? inputVal.slice(atIndex + 1).toLowerCase() : ''

  const filtered = isOpen
    ? cards.filter(c =>
        !value.some(v => v.id === c.id) &&
        (query === '' || c.title.toLowerCase().includes(query))
      )
    : []

  // Reset highlight when query changes
  React.useEffect(() => { setHighlighted(0) }, [query])

  const select = (card: CardRef) => {
    onChange([...value, card])
    // Remove the @query from the input
    setInputVal(inputVal.slice(0, Math.max(0, atIndex)))
    inputRef.current?.focus()
  }

  const remove = (id: string) => onChange(value.filter(v => v.id !== id))

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Backspace on empty input removes last chip
    if (e.key === 'Backspace' && inputVal === '' && value.length > 0) {
      onChange(value.slice(0, -1))
      return
    }
    if (!isOpen || filtered.length === 0) return
    if (e.key === 'ArrowDown') {
      setHighlighted(h => Math.min(h + 1, filtered.length - 1))
      e.preventDefault()
    } else if (e.key === 'ArrowUp') {
      setHighlighted(h => Math.max(h - 1, 0))
      e.preventDefault()
    } else if (e.key === 'Enter') {
      const card = filtered[highlighted]
      if (card) { select(card); e.preventDefault() }
    } else if (e.key === 'Escape') {
      setInputVal(inputVal.slice(0, Math.max(0, atIndex)))
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Input container */}
      <div
        onClick={() => inputRef.current?.focus()}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '0.25rem',
          minHeight: '2rem',
          background: 'var(--color-background-secondary)',
          border: isFocused
            ? '1px solid var(--color-text-secondary)'
            : '1px solid var(--color-border-primary)',
          borderRadius: 'var(--border-radius-sm)',
          padding: '0.25rem 0.5rem',
          cursor: 'text',
          transition: 'border-color 0.1s',
        }}
      >
        {value.map(card => (
          <Chip
            key={card.id}
            label={card.title}
            onRemove={() => remove(card.id)}
          />
        ))}
        <input
          ref={inputRef}
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={value.length === 0 ? placeholder : ''}
          style={{
            flex: 1,
            minWidth: '7rem',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.8125rem',
            color: 'var(--color-text-primary)',
            padding: 0,
          }}
        />
        {/* @ hint when empty and unfocused */}
        {value.length === 0 && !isFocused && !inputVal && (
          <At
            size={13}
            weight="bold"
            style={{ color: 'var(--color-text-tertiary)', flexShrink: 0, marginLeft: 'auto' }}
          />
        )}
      </div>

      {/* Dropdown */}
      {isOpen && filtered.length > 0 && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          right: 0,
          zIndex: 100,
          background: 'var(--color-background-secondary)',
          border: '2px solid var(--color-text-secondary)',
          borderRadius: 'var(--border-radius-md)',
          boxShadow: 'var(--shadow-card)',
          overflow: 'hidden',
          maxHeight: '11rem',
          overflowY: 'auto',
        }}>
          {/* Query label */}
          {query && (
            <div style={{
              padding: '0.25rem 0.625rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.6875rem',
              color: 'var(--color-text-tertiary)',
              background: 'var(--color-background-tertiary)',
              borderBottom: '1px solid var(--color-border-primary)',
            }}>
              @{query}
            </div>
          )}
          {filtered.slice(0, 8).map((card, i) => (
            <div
              key={card.id}
              onMouseDown={e => { e.preventDefault(); select(card) }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.4rem 0.625rem',
                cursor: 'pointer',
                background: i === highlighted
                  ? 'var(--color-background-tertiary)'
                  : 'transparent',
                transition: 'background 0.08s',
              }}
              onMouseEnter={() => setHighlighted(i)}
            >
              <span style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.5625rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: TYPE_COLORS[card.cardType] ?? 'var(--color-text-tertiary)',
                flexShrink: 0,
                padding: '0.1rem 0.3rem',
                border: `1px solid ${TYPE_COLORS[card.cardType] ?? 'var(--color-border-primary)'}`,
                borderRadius: 'var(--border-radius-sm)',
                opacity: 0.8,
              }}>
                {card.cardType}
              </span>
              <span style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.8125rem',
                color: 'var(--color-text-primary)',
                fontWeight: i === highlighted ? 600 : 400,
              }}>
                {card.title}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* No results */}
      {isOpen && filtered.length === 0 && query.length > 0 && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          right: 0,
          zIndex: 100,
          background: 'var(--color-background-secondary)',
          border: '2px solid var(--color-text-secondary)',
          borderRadius: 'var(--border-radius-md)',
          boxShadow: 'var(--shadow-card)',
          padding: '0.5rem 0.625rem',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.8125rem',
          color: 'var(--color-text-tertiary)',
        }}>
          No cards matching <strong>@{query}</strong>
        </div>
      )}
    </div>
  )
}
