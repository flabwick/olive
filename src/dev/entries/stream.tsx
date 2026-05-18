// src/dev/entries/stream.tsx
//
// EXCEPTION: this entry seeds boardStore directly because Stream is a
// fully integrated component that reads live store state. All seeded data
// is hardcoded inline — no Supabase calls.

import * as React from 'react'
import { Stream } from '@/features/stream'
import { useBoardStore } from '@/stores/board.store'
import type {
  ContentCard,
  ContainerCard,
  ProcessCard,
  TransientCard,
  Card,
} from '../../../llm/contracts/card.types'
import type { Stream as StreamType } from '../../../llm/contracts/store.types'

const NOW = new Date().toISOString()

const STREAM_ID = 'playground-stream'

const SEED_CARDS: Record<string, Card> = {
  'pg-text': {
    id: 'pg-text', type: 'content', title: 'Research Notes',
    fieldType: 'text',
    value: '<p>Knowledge graphs improve retrieval speed by <strong>40%</strong> and reduce duplicate work across distributed research teams.</p>',
    streamId: STREAM_ID, boardId: 'playground', position: 0, createdAt: NOW, updatedAt: NOW,
  } satisfies ContentCard,

  'pg-number': {
    id: 'pg-number', type: 'content', title: 'Word Count',
    fieldType: 'number', value: 1247,
    streamId: STREAM_ID, boardId: 'playground', position: 1, createdAt: NOW, updatedAt: NOW,
  } satisfies ContentCard,

  'pg-container': {
    id: 'pg-container', type: 'container', title: 'Project Overview',
    tabs: [
      { id: 'tab-a', label: 'Summary',  childIds: [] },
      { id: 'tab-b', label: 'Details',  childIds: [] },
    ],
    streamId: STREAM_ID, boardId: 'playground', position: 2, createdAt: NOW, updatedAt: NOW,
  } satisfies ContainerCard,

  'pg-process': {
    id: 'pg-process', type: 'process', title: 'Make Summary',
    primitive: 'make',
    fields: { instructions: 'Write a 3-sentence executive summary of the research notes.' },
    trigger: 'manual', outputs: [], model: null,
    streamId: STREAM_ID, boardId: 'playground', position: 3, createdAt: NOW, updatedAt: NOW,
  } satisfies ProcessCard,

  'pg-transient': {
    id: 'pg-transient', type: 'transient', title: 'Upload Files',
    subtype: 'upload', isExpanded: false, spawnedBy: null,
    streamId: STREAM_ID, boardId: 'playground', position: 4, createdAt: NOW, updatedAt: NOW,
  } satisfies TransientCard,
}

const SEED_STREAM: StreamType = {
  id: STREAM_ID,
  boardId: 'playground',
  name: 'Playground Stream',
  cardIds: ['pg-text', 'pg-number', 'pg-container', 'pg-process', 'pg-transient'],
}

function Seeder() {
  React.useEffect(() => {
    useBoardStore.setState(state => ({
      streams: { ...state.streams, [STREAM_ID]: SEED_STREAM },
      cards: { ...state.cards, ...SEED_CARDS },
    }))
  }, [])
  return null
}

export function StreamEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Seeder />

      <div style={{ marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
          Stream
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '0.375rem' }}>
          Vertically scrolling, drag-to-reorder stream of cards. Hover between cards to reveal the <strong>+</strong> affordance.
        </p>
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-tertiary)' }}>
          Drag cards to reorder · Click + to add a card · ContainerCard (520px) renders without layout breakage
        </p>
      </div>

      <div style={{ flex: 1, minHeight: 0, border: '1px solid var(--color-border-primary)', borderRadius: 'var(--border-radius-md)', overflow: 'hidden', background: 'var(--color-background-secondary)' }}>
        <Stream streamId={STREAM_ID} />
      </div>
    </div>
  )
}
