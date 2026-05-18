// src/dev/PlaygroundIndex.tsx

type EntryId =
  | 'tokens'
  | 'grain-patterns'
  | 'shadcn-atoms'
  | 'chip'
  | 'field'
  | 'card-shell'
  | 'overlay-panel'
  | 'output-history'
  | 'card-link-picker'
  | 'file-viewer'
  | 'card-mention'
  | 'content-card'
  | 'container-card'
  | 'process-card'
  | 'transient-card'
  | 'stream'

interface PlaygroundIndexProps {
  onSelect: (id: EntryId) => void
}

interface IndexCard {
  id: EntryId
  label: string
  description: string
  group: string
}

const cards: IndexCard[] = [
  { id: 'tokens',          group: 'Foundations', label: 'Tokens',           description: 'Colour swatches, type scale, spacing, and radius values.' },
  { id: 'grain-patterns',  group: 'Foundations', label: 'Grain & Patterns',  description: 'Grain overlay and all 6 hero background patterns.' },
  { id: 'shadcn-atoms',    group: 'Foundations', label: 'Shadcn Atoms',      description: 'Every installed shadcn component in all its variants.' },
  { id: 'chip',            group: 'Components',  label: 'Chip',              description: 'Dismissible tag/label — default and muted variants.' },
  { id: 'field',           group: 'Primitives',  label: 'Field',             description: 'All 9 field types: text, number, date, url, selection, file, web-result, search-result, card-link.' },
  { id: 'card-shell',      group: 'Primitives',  label: 'CardShell',         description: '3D flip animation wrapper. Front/back slot layout with drag handle and header.' },
  { id: 'overlay-panel',   group: 'Primitives',  label: 'OverlayPanel',      description: 'Portal-rendered floating panel. Center and right anchors, nested overlay support.' },
  { id: 'output-history',  group: 'Primitives',  label: 'OutputHistory',     description: 'Back face of every ProcessCard. Tab strip + detail view across all run states.' },
  { id: 'card-link-picker',group: 'Primitives',  label: 'CardLinkPicker',    description: 'Fuse.js fuzzy search to link a card and select an output condition.' },
  { id: 'file-viewer',     group: 'Primitives',  label: 'FileViewer',        description: 'In-place viewer for txt, md, json, csv, code, pdf, html, epub files.' },
  { id: 'card-mention',    group: 'Primitives',  label: 'CardMentionInput',  description: 'Chip input for linking board cards. Type @ to trigger inline fuzzy search.' },
  { id: 'content-card',    group: 'Cards',       label: 'ContentCard',       description: 'Single typed value — text, number, date, URL, selection, file. Live store updates.' },
  { id: 'container-card',  group: 'Cards',       label: 'ContainerCard',     description: 'Ordered child list with dnd-kit drag-to-reorder. Children resolved from store.' },
  { id: 'process-card',    group: 'Cards',       label: 'ProcessCard',       description: 'All 6 primitives: Get, Split, Make, Compare, Check, Save. Run → pending output on back face.' },
  { id: 'transient-card',  group: 'Cards',       label: 'TransientCard',     description: 'Source cards — Upload, Web, Search, Select. Inline and OverlayPanel expanded modes.' },
  { id: 'stream',          group: 'Stream',      label: 'Stream',            description: 'Virtualised, drag-to-reorder stream of cards. All four card types. Add via + affordance.' },
]

const GROUP_ORDER = ['Foundations', 'Components', 'Primitives', 'Cards', 'Stream']

export function PlaygroundIndex({ onSelect }: PlaygroundIndexProps) {
  return (
    <div>
      <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        Olive Playground
      </h1>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
        Select an entry from the sidebar or click a card below.
      </p>

      {GROUP_ORDER.map(group => {
        const groupCards = cards.filter(c => c.group === group)
        return (
          <div key={group} style={{ marginBottom: '2rem' }}>
            <div style={{
              fontSize: '0.6875rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--color-text-tertiary)',
              marginBottom: '0.75rem',
              paddingBottom: '0.375rem',
              borderBottom: '1px solid var(--color-border-secondary)',
            }}>
              {group}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
              {groupCards.map(card => (
                <button
                  key={card.id}
                  onClick={() => onSelect(card.id)}
                  style={{
                    textAlign: 'left',
                    background: 'var(--color-background-secondary)',
                    border: '2px solid var(--color-text-secondary)',
                    borderRadius: 'var(--border-radius-md)',
                    padding: '0.875rem 1rem',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                    boxShadow: 'var(--shadow-card)',
                    transition: 'box-shadow 0.1s, transform 0.1s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translate(-1px, -1px)' }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-card)'; e.currentTarget.style.transform = '' }}
                >
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.375rem' }}>
                    {card.label}
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                    {card.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
