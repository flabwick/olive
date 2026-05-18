// src/features/stream/components/StreamDropSlot.tsx
interface StreamDropSlotProps {
  top: number
  height: number
}

export function StreamDropSlot({ top, height }: StreamDropSlotProps) {
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height,
        transform: `translateY(${top}px)`,
        transition: 'transform 180ms ease',
        border: '2px dashed var(--color-brand-amber)',
        borderRadius: 'var(--border-radius-md)',
        background: 'color-mix(in srgb, var(--color-brand-amber) 8%, var(--color-background-tertiary))',
        boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--color-brand-amber) 20%, transparent)',
        boxSizing: 'border-box',
        pointerEvents: 'none',
        zIndex: 2,
      }}
    />
  )
}
