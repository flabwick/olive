// src/primitives/overlay/Breadcrumb.tsx
import { CaretRight } from '@phosphor-icons/react'

export interface BreadcrumbItem {
  label: string
  onClick?: () => void
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
      {items.map((item, i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          {i > 0 && (
            <CaretRight size={10} weight="bold" style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }} />
          )}
          {item.onClick ? (
            <button
              onClick={item.onClick}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.8125rem',
                fontWeight: i === items.length - 1 ? 600 : 400,
                color: i === items.length - 1 ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                padding: '0',
                textDecoration: i < items.length - 1 ? 'underline' : 'none',
                textUnderlineOffset: '2px',
              }}
            >
              {item.label}
            </button>
          ) : (
            <span style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.8125rem',
              fontWeight: i === items.length - 1 ? 600 : 400,
              color: i === items.length - 1 ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
            }}>
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  )
}
