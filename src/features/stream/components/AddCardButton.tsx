// src/features/stream/components/AddCardButton.tsx
import * as React from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CardTypePicker } from './CardTypePicker'

interface AddCardButtonProps {
  streamId: string
  position: number
}

export function AddCardButton({ streamId, position }: AddCardButtonProps) {
  const [hovered, setHovered] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { if (!open) setHovered(false) }}
      style={{ padding: '3px 0' }}
    >
      <Popover
        open={open}
        onOpenChange={v => {
          setOpen(v)
          if (!v) setHovered(false)
        }}
      >
        <PopoverTrigger asChild>
          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: 22,
              border: '1px dashed var(--color-border-primary)',
              borderRadius: 'var(--border-radius-sm)',
              background: 'transparent',
              color: 'var(--color-text-tertiary)',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontFamily: 'var(--font-sans)',
              opacity: hovered || open ? 1 : 0,
              transition: 'opacity 0.12s',
            }}
          >
            +
          </button>
        </PopoverTrigger>
        <PopoverContent style={{ width: 220, padding: '0.5rem' }} align="start">
          <CardTypePicker
            streamId={streamId}
            position={position}
            onDone={() => setOpen(false)}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
