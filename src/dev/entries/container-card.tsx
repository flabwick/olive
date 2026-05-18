// src/dev/entries/container-card.tsx
import * as React from 'react'
import { ContainerCard } from '@/features/cards'
import { useBoardStore } from '@/stores/board.store'
import type {
  ContainerCard as ContainerCardType,
  ContentCard, ProcessCard, Card,
} from '../../../llm/contracts/card.types'

const NOW = new Date().toISOString()
const PAST = (m: number) => new Date(Date.now() - m * 60000).toISOString()

// ─── Child cards ──────────────────────────────────────────────────────────────

const CHILD_CARDS: Card[] = [
  // Tab 1: Literature
  {
    id: 'demo-child-abstract', type: 'content', title: 'Abstract',
    fieldType: 'text',
    value: '<p>This study examines the role of <strong>knowledge graphs</strong> in enterprise research workflows across 40 organisations spanning 2021–2025.</p>',
    streamId: 'demo', boardId: 'demo', position: 0, createdAt: NOW, updatedAt: NOW,
  } satisfies ContentCard,
  {
    id: 'demo-child-findings', type: 'content', title: 'Key Findings',
    fieldType: 'text',
    value: '<p>Three patterns emerged: <em>centralised indexing</em>, <em>federated search</em>, and <em>agent-mediated retrieval</em>. Teams using agent-mediated retrieval reported 2× faster literature reviews.</p>',
    streamId: 'demo', boardId: 'demo', position: 1, createdAt: NOW, updatedAt: NOW,
  } satisfies ContentCard,
  {
    id: 'demo-child-sample-size', type: 'content', title: 'Sample size',
    fieldType: 'number', value: 40,
    streamId: 'demo', boardId: 'demo', position: 2, createdAt: NOW, updatedAt: NOW,
  } satisfies ContentCard,
  {
    id: 'demo-child-source', type: 'content', title: 'Source URL',
    fieldType: 'url', value: 'https://arxiv.org/abs/2504.12345',
    streamId: 'demo', boardId: 'demo', position: 3, createdAt: NOW, updatedAt: NOW,
  } satisfies ContentCard,

  // Tab 2: Analysis
  {
    id: 'demo-child-summary-proc', type: 'process', title: 'Summary Generator',
    primitive: 'make',
    fields: { instructions: 'Write a 3-sentence executive summary of the linked card.', input: null },
    trigger: 'manual', model: null,
    outputs: [{
      id: 'run-1', runAt: PAST(5),
      inputSnapshot: {},
      result: '<p>Knowledge graphs improve retrieval speed by <strong>40%</strong> and reduce duplicate work across research teams significantly.</p>',
      status: 'success',
    }],
    streamId: 'demo', boardId: 'demo', position: 4, createdAt: NOW, updatedAt: NOW,
  } satisfies ProcessCard,
  {
    id: 'demo-child-quality-check', type: 'process', title: 'Quality Check',
    primitive: 'check',
    fields: { input: null, condition: 'Does the abstract contain at least one quantitative result?' },
    trigger: 'manual', model: null, outputs: [],
    streamId: 'demo', boardId: 'demo', position: 5, createdAt: NOW, updatedAt: NOW,
  } satisfies ProcessCard,

  // Tab 3: Notes
  {
    id: 'demo-child-date', type: 'content', title: 'Publication date',
    fieldType: 'date', value: new Date('2025-11-14'),
    streamId: 'demo', boardId: 'demo', position: 6, createdAt: NOW, updatedAt: NOW,
  } satisfies ContentCard,
  {
    id: 'demo-child-status', type: 'content', title: 'Review status',
    fieldType: 'selection', value: 'In progress',
    streamId: 'demo', boardId: 'demo', position: 7, createdAt: NOW, updatedAt: NOW,
  } satisfies ContentCard,
  {
    id: 'demo-child-notes', type: 'content', title: 'Reviewer notes',
    fieldType: 'text', value: '<p>Strong methodology. Follow up on the <em>federated search</em> section — the benchmark dataset isn\'t cited.</p>',
    streamId: 'demo', boardId: 'demo', position: 8, createdAt: NOW, updatedAt: NOW,
  } satisfies ContentCard,
]

// ─── Container card ───────────────────────────────────────────────────────────

const CONTAINER: ContainerCardType = {
  id: 'demo-container-tabs',
  type: 'container',
  title: 'Research Group',
  tabs: [
    { id: 'tab-lit',      label: 'Literature',  childIds: ['demo-child-abstract', 'demo-child-findings', 'demo-child-sample-size', 'demo-child-source'] },
    { id: 'tab-analysis', label: 'Analysis',    childIds: ['demo-child-summary-proc', 'demo-child-quality-check'] },
    { id: 'tab-notes',    label: 'Notes',       childIds: ['demo-child-date', 'demo-child-status', 'demo-child-notes'] },
  ],
  streamId: 'demo', boardId: 'demo', position: 0, createdAt: NOW, updatedAt: NOW,
}

// ─── Entry ────────────────────────────────────────────────────────────────────

function Seeder() {
  const { addCard, cards } = useBoardStore()
  React.useEffect(() => {
    const all: Card[] = [...CHILD_CARDS, CONTAINER]
    all.forEach(c => { if (!cards[c.id]) addCard(c) })
  }, [])
  return null
}

function ContainerDemo() {
  const { cards } = useBoardStore()
  const card = cards[CONTAINER.id] as ContainerCardType | undefined
  if (!card) return null
  return (
    <ContainerCard
      card={card}
      onClose={() => {}}
      onEdit={async text => console.log('AI edit:', text)}
    />
  )
}

export function ContainerCardEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <Seeder />
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        ContainerCard
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        Tabs across the top — click to switch, double-click to rename, trash to remove. Each tab holds an ordered list of embedded cards. Cards expand fully within the tab or fold to just their header. Drag the ⠿ handle to reorder. + adds a new tab.
      </p>
      <ContainerDemo />
    </div>
  )
}
