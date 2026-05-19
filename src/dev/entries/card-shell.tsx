// src/dev/entries/card-shell.tsx
import * as React from 'react'
import { CardShell } from '@/primitives/card-shell'
import { Field } from '@/primitives/field'
import { OutputHistoryPanel } from '@/primitives/output-history'
import { CardMentionInput } from '@/primitives/card-mention'
import type { CardRef } from '@/primitives/card-mention'
import type { ProcessCardOutput, ProcessPrimitive } from '../../../llm/contracts/card.types'

// ─── Shared mock data ────────────────────────────────────────────────────────

const BOARD_CARDS: CardRef[] = [
  { id: 'c1', title: 'Field Notes',        cardType: 'content'   },
  { id: 'c2', title: 'Research Group',     cardType: 'container' },
  { id: 'c3', title: 'Literature Review',  cardType: 'content'   },
  { id: 'c4', title: 'Citation Extractor', cardType: 'process'   },
  { id: 'c5', title: 'Topic Classifier',   cardType: 'process'   },
]

const SAMPLE_OUTPUTS: ProcessCardOutput[] = [
  {
    id: 'run-3',
    runAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    inputSnapshot: { query: 'olive oil production' },
    result: '<p>Found <strong>14 sources</strong> matching your query.</p>',
    status: 'success',
  },
  {
    id: 'run-2',
    runAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    inputSnapshot: { query: 'trade routes' },
    result: 'Request failed: 429 Rate limit exceeded.',
    status: 'error',
  },
]

// ─── Layout helpers ───────────────────────────────────────────────────────────

function DemoBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{
        fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.1em',
        textTransform: 'uppercase', color: 'var(--color-text-tertiary)',
        fontFamily: 'var(--font-sans)', marginBottom: '0.5rem',
      }}>
        {label}
      </div>
      {children}
    </div>
  )
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 style={{
      fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 700,
      letterSpacing: '0.06em', textTransform: 'uppercase',
      color: 'var(--color-text-secondary)',
      borderBottom: '1px solid var(--color-border-primary)',
      paddingBottom: '0.375rem', marginBottom: '1rem',
    }}>
      {children}
    </h3>
  )
}

function ConfigRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <span style={{
        fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700,
        letterSpacing: '0.08em', textTransform: 'uppercase',
        color: 'var(--color-text-tertiary)',
      }}>
        {label}
      </span>
      {children}
    </div>
  )
}

function ConfigSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
        color: 'var(--color-text-primary)',
        background: 'var(--color-background-secondary)',
        border: '1px solid var(--color-border-primary)',
        borderRadius: 'var(--border-radius-sm)',
        padding: '0.3rem 0.5rem', outline: 'none', width: '100%', cursor: 'pointer',
      }}
    >
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  )
}

// ─── Content card ─────────────────────────────────────────────────────────────

function ContentCardDemo() {
  const [title, setTitle] = React.useState('Field Notes')
  const [value, setValue] = React.useState('<p>Notes on <em>methodology</em> from the field visit.</p>')
  const [saved, setSaved] = React.useState(false)
  const [fieldType, setFieldType] = React.useState('Text (rich)')
  const [visibility, setVisibility] = React.useState('Everyone')

  return (
    <CardShell
      cardType="content"
      typeLabel="Content"
      title={title}
      onTitleChange={setTitle}
      onSave={() => { setSaved(true); setTimeout(() => setSaved(false), 1500) }}
      onClose={() => console.log('close content card')}
      onEdit={async text => { console.log('AI edit (no-op):', text) }}
      front={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          <Field fieldType="text" value={value} isEditing={false} onChange={v => setValue(typeof v === 'string' ? v : '')} />
          {saved && (
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-success)', fontWeight: 600 }}>
              Saved.
            </div>
          )}
        </div>
      }
      back={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', padding: '1.5rem', textAlign: 'center' }}>
          Content cards have no back face.
        </div>
      }
      editFields={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <ConfigRow label="Field type">
            <ConfigSelect value={fieldType} onChange={setFieldType} options={['Text (rich)', 'Text (plain)', 'Number', 'Date', 'URL', 'File']} />
          </ConfigRow>
          <ConfigRow label="Visible to">
            <ConfigSelect value={visibility} onChange={setVisibility} options={['Everyone', 'Only me', 'Collaborators']} />
          </ConfigRow>
        </div>
      }
    />
  )
}

// ─── Container card ──────────────────────────────────────────────────────────

function ContainerCardDemo() {
  const [title, setTitle] = React.useState('Research Group')
  const [layout, setLayout] = React.useState('Grid')

  return (
    <CardShell
      cardType="container"
      typeLabel="Container"
      title={title}
      onTitleChange={setTitle}
      onClose={() => console.log('close container card')}
      onEdit={async text => { console.log('AI edit (no-op):', text) }}
      front={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
          {['Field Notes', 'Web Fetch', 'Draft Report'].map((label, i) => (
            <div key={i} style={{
              padding: '0.375rem 0.5rem',
              background: 'var(--color-background-tertiary)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--border-radius-sm)',
              fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
              color: 'var(--color-text-secondary)',
            }}>
              {label}
            </div>
          ))}
        </div>
      }
      back={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', padding: '1.5rem', textAlign: 'center' }}>
          Container cards have no back face.
        </div>
      }
      editFields={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <ConfigRow label="Layout">
            <ConfigSelect value={layout} onChange={setLayout} options={['Grid', 'List', 'Table']} />
          </ConfigRow>
        </div>
      }
    />
  )
}

// ─── Transient card ───────────────────────────────────────────────────────────

function TransientCardDemo() {
  const [title, setTitle] = React.useState('Source')
  return (
    <CardShell
      cardType="transient"
      typeLabel="Source"
      title={title}
      onTitleChange={setTitle}
      onClose={() => console.log('close transient')}
      front={
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-tertiary)', padding: '0.5rem 0', textAlign: 'center' }}>
          Upload · Web · Search · Select
        </div>
      }
      back={
        <div style={{ padding: '0.75rem', fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-tertiary)' }}>
          Sourced via: <strong style={{ color: 'var(--color-text-secondary)' }}>upload</strong>
        </div>
      }
    />
  )
}

// ─── Process card variant ─────────────────────────────────────────────────────

const PROCESS_TITLES: Record<ProcessPrimitive, string> = {
  get:     'Web Fetcher',
  split:   'Paragraph Splitter',
  make:    'Essay Writer',
  compare: 'Source Comparator',
  check:   'Fact Checker',
  save:    'Vault Export',
}

function ProcessVariantDemo({ primitive }: { primitive: ProcessPrimitive }) {
  const [title, setTitle] = React.useState(PROCESS_TITLES[primitive])
  const [inputs, setInputs] = React.useState<CardRef[]>([])
  const label = primitive.charAt(0).toUpperCase() + primitive.slice(1)

  return (
    <CardShell
      cardType="process"
      processSubtype={primitive}
      typeLabel={label}
      title={title}
      onTitleChange={setTitle}
      onRun={() => console.log(`run ${primitive}`)}
      onClose={() => console.log(`close ${primitive}`)}
      onEdit={async text => { console.log('AI edit (no-op):', text) }}
      front={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.375rem' }}>
              Inputs
            </div>
            <CardMentionInput value={inputs} onChange={setInputs} cards={BOARD_CARDS} />
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
            Trigger: Manual · No runs yet
          </div>
        </div>
      }
      back={
        <OutputHistoryPanel outputs={SAMPLE_OUTPUTS} onExport={o => console.log('Export:', o.id)} />
      }
      editFields={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <ConfigRow label="Inputs">
            <CardMentionInput value={inputs} onChange={setInputs} cards={BOARD_CARDS} />
          </ConfigRow>
          <ConfigRow label="Trigger">
            <ConfigSelect value="Manual" onChange={() => {}} options={['Manual', 'Scheduled', 'On card change']} />
          </ConfigRow>
        </div>
      }
    />
  )
}

// ─── Entry ────────────────────────────────────────────────────────────────────

const PROCESS_PRIMITIVES: ProcessPrimitive[] = ['get', 'split', 'make', 'compare', 'check', 'save']

export function CardShellEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        CardShell
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
        Universal card wrapper. Three-zone header: spatial controls (drag + fold) · identity (badge + title) · operations (flip · edit · run pill / save · close). Header color encodes card type.
      </p>

      {/* Base types */}
      <SectionHeading>Base types</SectionHeading>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
        <DemoBlock label="Content — parchment header"><ContentCardDemo /></DemoBlock>
        <DemoBlock label="Container — warm oak header"><ContainerCardDemo /></DemoBlock>
        <DemoBlock label="Transient — dashed border, no fill"><TransientCardDemo /></DemoBlock>
      </div>

      {/* Process variants */}
      <SectionHeading>Process card variants</SectionHeading>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start' }}>
        {PROCESS_PRIMITIVES.map(p => (
          <DemoBlock key={p} label={`${p} — ${getHeaderLabel(p)}`}>
            <ProcessVariantDemo primitive={p} />
          </DemoBlock>
        ))}
      </div>
    </div>
  )
}

function getHeaderLabel(p: ProcessPrimitive): string {
  const labels: Record<ProcessPrimitive, string> = {
    get:     'muted teal',
    split:   'muted clay',
    make:    'deep aubergine',
    compare: 'warm charcoal',
    check:   'dusty sage',
    save:    'oxblood',
  }
  return labels[p]
}
