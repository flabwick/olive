// src/dev/PlaygroundShell.tsx
import * as React from 'react'
import { PlaygroundIndex } from './PlaygroundIndex'
import { TokensEntry } from './entries/tokens'
import { GrainPatternsEntry } from './entries/grain-patterns'
import { ShadcnAtomsEntry } from './entries/shadcn-atoms'
import { ChipEntry } from './entries/chip'
import { FieldEntry } from './entries/field'
import { CardShellEntry } from './entries/card-shell'
import { OverlayPanelEntry } from './entries/overlay-panel'
import { OutputHistoryEntry } from './entries/output-history'
import { CardLinkPickerEntry } from './entries/card-link-picker'
import { FileViewerEntry } from './entries/file-viewer'
import { CardMentionEntry } from './entries/card-mention'
import { ContentCardEntry } from './entries/content-card'
import { ContainerCardEntry } from './entries/container-card'
import { ProcessCardEntry } from './entries/process-card'
import { TransientCardEntry } from './entries/transient-card'
import { StreamEntry } from './entries/stream'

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

interface Entry {
  id: EntryId
  label: string
  group: string
  Component: React.ComponentType
}

const entries: Entry[] = [
  { id: 'tokens',          label: 'Tokens',           group: 'Foundations', Component: TokensEntry },
  { id: 'grain-patterns',  label: 'Grain & Patterns',  group: 'Foundations', Component: GrainPatternsEntry },
  { id: 'shadcn-atoms',    label: 'Shadcn Atoms',      group: 'Foundations', Component: ShadcnAtomsEntry },
  { id: 'chip',            label: 'Chip',              group: 'Components',  Component: ChipEntry },
  { id: 'field',           label: 'Field',             group: 'Primitives',  Component: FieldEntry },
  { id: 'card-shell',      label: 'CardShell',         group: 'Primitives',  Component: CardShellEntry },
  { id: 'overlay-panel',   label: 'OverlayPanel',      group: 'Primitives',  Component: OverlayPanelEntry },
  { id: 'output-history',  label: 'OutputHistory',     group: 'Primitives',  Component: OutputHistoryEntry },
  { id: 'card-link-picker',label: 'CardLinkPicker',    group: 'Primitives',  Component: CardLinkPickerEntry },
  { id: 'file-viewer',     label: 'FileViewer',        group: 'Primitives',  Component: FileViewerEntry },
  { id: 'card-mention',    label: 'CardMentionInput',  group: 'Primitives',  Component: CardMentionEntry },
  { id: 'content-card',    label: 'ContentCard',       group: 'Cards',       Component: ContentCardEntry },
  { id: 'container-card',  label: 'ContainerCard',     group: 'Cards',       Component: ContainerCardEntry },
  { id: 'process-card',    label: 'ProcessCard',       group: 'Cards',       Component: ProcessCardEntry },
  { id: 'transient-card',  label: 'TransientCard',     group: 'Cards',       Component: TransientCardEntry },
  { id: 'stream',          label: 'Stream',            group: 'Stream',      Component: StreamEntry },
]

const GROUPS = ['Foundations', 'Components', 'Primitives', 'Cards', 'Stream'] as const

export function PlaygroundShell() {
  const [activeId, setActiveId] = React.useState<EntryId | undefined>(undefined)
  const active = entries.find(e => e.id === activeId)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'var(--font-sans)', background: 'var(--color-background-primary)' }}>
      <nav style={{
        width: 200,
        flexShrink: 0,
        borderRight: '1px solid var(--color-border-primary)',
        padding: '1.5rem 0.75rem',
        background: 'var(--color-background-secondary)',
        overflowY: 'auto',
      }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', padding: '0 0.5rem', marginBottom: '1rem' }}>
          Playground
        </p>

        {GROUPS.map(group => {
          const groupEntries = entries.filter(e => e.group === group)
          return (
            <div key={group} style={{ marginBottom: '1.25rem' }}>
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', padding: '0 0.5rem', marginBottom: '0.375rem' }}>
                {group}
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {groupEntries.map(entry => (
                  <li key={entry.id}>
                    <button
                      onClick={() => setActiveId(entry.id)}
                      style={{
                        display: 'block',
                        width: '100%',
                        textAlign: 'left',
                        background: activeId === entry.id ? 'var(--color-background-tertiary)' : 'transparent',
                        border: activeId === entry.id ? '1px solid var(--color-border-primary)' : '1px solid transparent',
                        borderRadius: 'var(--border-radius-sm)',
                        padding: '0.375rem 0.5rem',
                        fontSize: '0.875rem',
                        color: activeId === entry.id ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        fontWeight: activeId === entry.id ? 600 : 400,
                      }}
                    >
                      {entry.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </nav>

      <main style={{ flex: 1, padding: '2rem', overflow: 'auto' }}>
        {active ? <active.Component /> : <PlaygroundIndex onSelect={setActiveId} />}
      </main>
    </div>
  )
}
