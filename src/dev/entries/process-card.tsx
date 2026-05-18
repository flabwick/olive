// src/dev/entries/process-card.tsx
import * as React from 'react'
import { ProcessCard } from '@/features/cards'
import { useBoardStore } from '@/stores/board.store'
import type { ProcessCard as ProcessCardType, Card } from '../../../llm/contracts/card.types'

const NOW = new Date().toISOString()
const PAST = (minsAgo: number) => new Date(Date.now() - minsAgo * 60000).toISOString()

const PROCESS_CARDS: ProcessCardType[] = [
  {
    id: 'demo-process-get',
    type: 'process',
    title: 'Web Fetch',
    primitive: 'get',
    fields: {
      source_url: 'https://example.com/research',
      instructions: 'Extract the abstract and key findings.',
    },
    trigger: 'manual',
    model: null,
    outputs: [
      {
        id: 'run-3',
        runAt: PAST(5),
        inputSnapshot: { source_url: 'https://example.com/research' },
        result: '<p>Found <strong>14 sources</strong> matching the query. Top result: <em>A Brief History of Knowledge Management</em>.</p>',
        status: 'success',
      },
      {
        id: 'run-2',
        runAt: PAST(30),
        inputSnapshot: { source_url: 'https://example.com/old' },
        result: 'Request failed: 429 Rate limit exceeded — retry after 60s.',
        status: 'error',
      },
    ],
    streamId: 'demo',
    boardId: 'demo',
    position: 0,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'demo-process-make',
    type: 'process',
    title: 'Summary Generator',
    primitive: 'make',
    fields: {
      instructions: 'Write a 3-sentence executive summary of the linked card.',
      input: null,
    },
    trigger: 'event',
    model: null,
    outputs: [],
    streamId: 'demo',
    boardId: 'demo',
    position: 1,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'demo-process-compare',
    type: 'process',
    title: 'Source Comparison',
    primitive: 'compare',
    fields: {
      card_a: null,
      card_b: null,
      criteria: 'Compare methodology, sample size, and conclusions.',
    },
    trigger: 'manual',
    model: null,
    outputs: [
      {
        id: 'run-1',
        runAt: PAST(90),
        inputSnapshot: {},
        result: null,
        status: 'pending',
      },
    ],
    streamId: 'demo',
    boardId: 'demo',
    position: 2,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'demo-process-check',
    type: 'process',
    title: 'Quality Check',
    primitive: 'check',
    fields: {
      input: null,
      condition: 'Does the card contain at least 200 words and a citation?',
    },
    trigger: 'manual',
    model: null,
    outputs: [],
    streamId: 'demo',
    boardId: 'demo',
    position: 3,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'demo-process-split',
    type: 'process',
    title: 'Paragraph Splitter',
    primitive: 'split',
    fields: {
      input: null,
      strategy: 'paragraph',
      size: 512,
    },
    trigger: 'manual',
    model: null,
    outputs: [],
    streamId: 'demo',
    boardId: 'demo',
    position: 4,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'demo-process-save',
    type: 'process',
    title: 'Vault Saver',
    primitive: 'save',
    fields: {
      input: null,
      destination: 'vault/research/findings',
      format: 'markdown',
    },
    trigger: 'manual',
    model: null,
    outputs: [],
    streamId: 'demo',
    boardId: 'demo',
    position: 5,
    createdAt: NOW,
    updatedAt: NOW,
  },
]

function Seeder() {
  const { addCard, cards } = useBoardStore()
  React.useEffect(() => {
    PROCESS_CARDS.forEach(c => { if (!cards[c.id]) addCard(c as Card) })
  }, [])
  return null
}

function ProcessDemo({ id, label }: { id: string; label: string }) {
  const { cards } = useBoardStore()
  const card = cards[id] as ProcessCardType | undefined
  if (!card) return null
  return (
    <div>
      <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
        {label}
      </div>
      <ProcessCard
        card={card}
        onRun={() => console.log('run', id)}
        onExport={o => console.log('export', o.id)}
        onClose={() => {}}
        onEdit={async text => console.log('AI edit:', text)}
      />
    </div>
  )
}

export function ProcessCardEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <Seeder />
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        ProcessCard
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        All 6 primitives — same shell, different field configs. Run button creates a pending output entry. Flip → OutputHistoryPanel. Edit bar → sliders for configure face. Card-link fields open CardLinkPicker inline.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start' }}>
        <ProcessDemo id="demo-process-get"     label="Get — fetch from URL" />
        <ProcessDemo id="demo-process-make"    label="Make — generate content" />
        <ProcessDemo id="demo-process-compare" label="Compare — diff two cards" />
        <ProcessDemo id="demo-process-check"   label="Check — validate condition" />
        <ProcessDemo id="demo-process-split"   label="Split — chunk content" />
        <ProcessDemo id="demo-process-save"    label="Save — persist to vault" />
      </div>
    </div>
  )
}
