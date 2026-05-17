// src/dev/entries/card-shell.tsx
import * as React from 'react'
import { CardShell } from '@/primitives/card-shell'
import { Field } from '@/primitives/field'
import { OutputHistoryPanel } from '@/primitives/output-history'
import { CardMentionInput } from '@/primitives/card-mention'
import type { CardRef } from '@/primitives/card-mention'
import type { ProcessCardOutput } from '../../../llm/contracts/card.types'

// Simulated board cards available for linking
const BOARD_CARDS: CardRef[] = [
  { id: 'c1', title: 'Field Notes',        cardType: 'content'   },
  { id: 'c2', title: 'Research Group',     cardType: 'container' },
  { id: 'c3', title: 'Literature Review',  cardType: 'content'   },
  { id: 'c4', title: 'Citation Extractor', cardType: 'process'   },
  { id: 'c5', title: 'Topic Classifier',   cardType: 'process'   },
  { id: 'c6', title: 'Source Index',       cardType: 'content'   },
  { id: 'c7', title: 'Weekly Summary',     cardType: 'content'   },
]

const SAMPLE_OUTPUTS: ProcessCardOutput[] = [
  {
    id: 'run-3',
    runAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    inputSnapshot: { query: 'olive oil production' },
    result: '<p>Found <strong>14 sources</strong> matching your query. Top result: <em>A Brief History of Olive Oil</em> via Britannica.</p>',
    status: 'success',
  },
  {
    id: 'run-2',
    runAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    inputSnapshot: { query: 'mediterranean trade routes' },
    result: 'Request failed: 429 Rate limit exceeded — retry after 60s.',
    status: 'error',
  },
  {
    id: 'run-1',
    runAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    inputSnapshot: { query: 'ancient agriculture' },
    result: '<p>Returned <strong>8 results</strong> on ancient agricultural practices across the Mediterranean basin.</p>',
    status: 'success',
  },
]

// ─── Shared config row layout ─────────────────────────────────────────────────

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

function ConfigInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
        color: 'var(--color-text-primary)',
        background: 'var(--color-background-secondary)',
        border: '1px solid var(--color-border-primary)',
        borderRadius: 'var(--border-radius-sm)',
        padding: '0.3rem 0.5rem',
        outline: 'none',
        width: '100%',
      }}
    />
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
        padding: '0.3rem 0.5rem',
        outline: 'none',
        width: '100%',
        cursor: 'pointer',
      }}
    >
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  )
}

// ─── Demos ────────────────────────────────────────────────────────────────────

function ContentCardDemo() {
  const [title, setTitle] = React.useState('Field Notes')
  const [value, setValue] = React.useState<string>('<p>Notes on <em>methodology</em> from the field visit.</p>')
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
          <Field
            fieldType="text"
            value={value}
            isEditing={false}
            onChange={v => setValue(typeof v === 'string' ? v : '')}
          />
          {saved && (
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-success)', fontWeight: 600 }}>
              Saved.
            </div>
          )}
        </div>
      }
      back={
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          height: '100%', color: 'var(--color-text-tertiary)',
          fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
          padding: '1.5rem', textAlign: 'center',
        }}>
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

function ProcessCardDemo() {
  const [title, setTitle] = React.useState('Citation Extractor')
  const [inputs, setInputs] = React.useState<CardRef[]>([
    { id: 'c3', title: 'Literature Review', cardType: 'content' },
  ])
  const [trigger, setTrigger] = React.useState('Manual')
  const [output, setOutput] = React.useState('Text')

  return (
    <CardShell
      cardType="process"
      typeLabel="Process"
      title={title}
      onTitleChange={setTitle}
      onRun={() => console.log('run process card')}
      onClose={() => console.log('close process card')}
      onEdit={async text => { console.log('AI edit (no-op):', text) }}
      front={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          <div>
            <div style={{
              fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700,
              letterSpacing: '0.08em', textTransform: 'uppercase',
              color: 'var(--color-text-tertiary)', marginBottom: '0.375rem',
            }}>
              Inputs
            </div>
            <CardMentionInput
              value={inputs}
              onChange={setInputs}
              cards={BOARD_CARDS}
            />
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
            Trigger: Manual · Last run 5m ago
          </div>
        </div>
      }
      back={
        <OutputHistoryPanel
          outputs={SAMPLE_OUTPUTS}
          onExport={o => console.log('Export:', o.id)}
        />
      }
      editFields={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <ConfigRow label="Inputs">
            <CardMentionInput
              value={inputs}
              onChange={setInputs}
              cards={BOARD_CARDS}
            />
          </ConfigRow>
          <ConfigRow label="Trigger">
            <ConfigSelect value={trigger} onChange={setTrigger} options={['Manual', 'Scheduled', 'On card change']} />
          </ConfigRow>
          <ConfigRow label="Output type">
            <ConfigSelect value={output} onChange={setOutput} options={['Text', 'Number', 'File', 'URL']} />
          </ConfigRow>
        </div>
      }
    />
  )
}

function ContainerCardDemo() {
  const [title, setTitle] = React.useState('Research Group')
  const [layout, setLayout] = React.useState('Grid')
  const [sort, setSort] = React.useState('Date added')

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
              fontFamily: 'var(--font-sans)',
              fontSize: '0.8125rem',
              color: 'var(--color-text-secondary)',
            }}>
              {label}
            </div>
          ))}
        </div>
      }
      back={
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          height: '100%', color: 'var(--color-text-tertiary)',
          fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
          padding: '1.5rem', textAlign: 'center',
        }}>
          Container cards have no back face.
        </div>
      }
      editFields={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <ConfigRow label="Layout">
            <ConfigSelect value={layout} onChange={setLayout} options={['Grid', 'List', 'Table']} />
          </ConfigRow>
          <ConfigRow label="Sort by">
            <ConfigSelect value={sort} onChange={setSort} options={['Date added', 'Title A–Z', 'Last modified']} />
          </ConfigRow>
        </div>
      }
    />
  )
}

// ─── Entry ────────────────────────────────────────────────────────────────────

export function CardShellEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        CardShell
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        Universal card wrapper. Header: drag · type · title · edit · run/save · fold · flip · close. Edit bar: AI description + wand, or sliders → manual config flip.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            Content card
          </div>
          <ContentCardDemo />
        </div>
        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            Process card (output history on back)
          </div>
          <ProcessCardDemo />
        </div>
        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            Container card
          </div>
          <ContainerCardDemo />
        </div>
      </div>
    </div>
  )
}
