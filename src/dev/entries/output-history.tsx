// src/dev/entries/output-history.tsx
import * as React from 'react'
import { OutputHistoryPanel } from '@/primitives/output-history'
import type { ProcessCardOutput } from '../../../llm/contracts/card.types'

// ─── Demo datasets ────────────────────────────────────────────────────────────
// Each scenario simulates a different process card that produces a distinct field type.

const t = (minsAgo: number) => new Date(Date.now() - minsAgo * 60 * 1000).toISOString()

// Text extraction process — results are rich HTML strings
const TEXT_OUTPUTS: ProcessCardOutput[] = [
  {
    id: 'tx-3', runAt: t(2), inputSnapshot: null, status: 'success',
    result: '<p>The central claim of this paper is that <strong>emergent world models</strong> arise spontaneously in sufficiently large language systems, without explicit architectural support.</p><p>The authors demonstrate this through a series of <em>probing experiments</em> across GPT-4, Llama 3, and Gemini Ultra, showing consistent internal representations of spatial and temporal relationships.</p>',
  },
  {
    id: 'tx-2', runAt: t(22), inputSnapshot: null, status: 'error',
    result: 'Request failed: 503 Service Unavailable — upstream model endpoint timed out after 30s.',
  },
  {
    id: 'tx-1', runAt: t(95), inputSnapshot: null, status: 'success',
    result: '<p>Initial extraction run — source document was <strong>12,400 words</strong>. Key themes identified: epistemology, computational cognition, scaling laws.</p>',
  },
]

// Number computation process — results are numeric values
const NUMBER_OUTPUTS: ProcessCardOutput[] = [
  {
    id: 'num-4', runAt: t(5), inputSnapshot: null, status: 'success',
    result: 1847.5,
  },
  {
    id: 'num-3', runAt: t(35), inputSnapshot: null, status: 'running',
    result: null,
  },
  {
    id: 'num-2', runAt: t(120), inputSnapshot: null, status: 'success',
    result: 2104,
  },
  {
    id: 'num-1', runAt: t(480), inputSnapshot: null, status: 'success',
    result: 983.2,
  },
]

// File generation process — results are File objects
const FILE_OUTPUTS: ProcessCardOutput[] = [
  {
    id: 'fi-3', runAt: t(8), inputSnapshot: null, status: 'success',
    result: new File(
      ['# Research Summary\n\nThis document summarises the findings from the latest extraction run.\n\n## Key Points\n\n- Emergent world models appear at >70B parameters\n- Spatial reasoning improves non-linearly with scale\n- Temporal reasoning lags behind spatial by ~2 model generations\n\n## Recommendations\n\nPrioritise probing experiments on intermediate layers.\n'],
      'summary.md',
      { type: 'text/markdown' }
    ),
  },
  {
    id: 'fi-2', runAt: t(180), inputSnapshot: null, status: 'success',
    result: new File(
      ['id,title,score,year\n1,"Emergent World Models",9.2,2024\n2,"Scaling Laws Revisited",8.7,2024\n3,"Chain-of-Thought Emergence",8.1,2023\n'],
      'results.csv',
      { type: 'text/csv' }
    ),
  },
  {
    id: 'fi-1', runAt: t(420), inputSnapshot: null, status: 'pending',
    result: null,
  },
]

// URL gathering process — results are URL strings
const URL_OUTPUTS: ProcessCardOutput[] = [
  {
    id: 'url-2', runAt: t(14), inputSnapshot: null, status: 'success',
    result: 'https://arxiv.org/abs/2412.00001',
  },
  {
    id: 'url-1', runAt: t(240), inputSnapshot: null, status: 'success',
    result: 'https://arxiv.org/abs/2410.12345',
  },
]

// ─── Scenario tabs ────────────────────────────────────────────────────────────

type Scenario = 'text' | 'number' | 'file' | 'url'

interface ScenarioConfig {
  id: Scenario
  label: string
  description: string
  outputs: ProcessCardOutput[]
}

const SCENARIOS: ScenarioConfig[] = [
  { id: 'text',   label: 'Text',   description: 'Extraction process — outputs rich text.',      outputs: TEXT_OUTPUTS   },
  { id: 'number', label: 'Number', description: 'Computation process — outputs a numeric value.', outputs: NUMBER_OUTPUTS },
  { id: 'file',   label: 'File',   description: 'Generation process — outputs a file.',          outputs: FILE_OUTPUTS   },
  { id: 'url',    label: 'URL',    description: 'Search process — outputs a URL.',               outputs: URL_OUTPUTS    },
]

// ─── Entry ────────────────────────────────────────────────────────────────────

export function OutputHistoryEntry() {
  const [scenario, setScenario] = React.useState<Scenario>('text')
  const [exportLog, setExportLog] = React.useState<string[]>([])
  const active = SCENARIOS.find(s => s.id === scenario)!

  const tabStyle = (id: Scenario): React.CSSProperties => ({
    fontFamily: 'var(--font-sans)',
    fontSize: '0.75rem',
    fontWeight: scenario === id ? 700 : 500,
    padding: '0.25rem 0.625rem',
    background: scenario === id ? 'var(--color-brand-amber)' : 'var(--color-background-secondary)',
    color: scenario === id ? '#fff' : 'var(--color-text-secondary)',
    border: scenario === id ? '2px solid var(--color-brand-amber)' : '2px solid var(--color-border-primary)',
    borderRadius: 'var(--border-radius-sm)',
    cursor: 'pointer',
    letterSpacing: '0.04em',
  })

  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        OutputHistoryPanel
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.25rem' }}>
        Back face of every ProcessCard. Tabs switch between runs; each result renders as the appropriate field type.
      </p>

      {/* Scenario selector */}
      <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginRight: '0.25rem' }}>
          Output type:
        </span>
        {SCENARIOS.map(s => (
          <button key={s.id} onClick={() => setScenario(s.id)} style={tabStyle(s.id)}>
            {s.label}
          </button>
        ))}
      </div>

      <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-tertiary)', marginBottom: '1rem', fontStyle: 'italic' }}>
        {active.description}
      </p>

      {/* Panel — simulates the back face of a ProcessCard */}
      <div style={{
        border: '2px solid var(--color-text-secondary)',
        borderRadius: 'var(--border-radius-md)',
        background: 'var(--color-background-secondary)',
        boxShadow: 'var(--shadow-card)',
        height: '340px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        <OutputHistoryPanel
          key={scenario}
          outputs={active.outputs}
          onExport={o => setExportLog(prev => [
            `Exported run ${o.id} at ${new Date().toLocaleTimeString()}`,
            ...prev,
          ])}
        />
      </div>

      {/* Side by side: empty state */}
      <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
            Empty state
          </div>
          <div style={{
            border: '2px solid var(--color-text-secondary)',
            borderRadius: 'var(--border-radius-md)',
            background: 'var(--color-background-secondary)',
            boxShadow: 'var(--shadow-card)',
            height: '120px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}>
            <OutputHistoryPanel outputs={[]} />
          </div>
        </div>

        {exportLog.length > 0 && (
          <div>
            <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
              Export log
            </div>
            {exportLog.map((e, i) => (
              <div key={i} style={{
                fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
                color: 'var(--color-text-secondary)',
                padding: '0.25rem 0.5rem',
                background: 'var(--color-background-secondary)',
                border: '1px solid var(--color-border-primary)',
                borderRadius: 'var(--border-radius-sm)',
                marginBottom: '0.25rem',
              }}>
                {e}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
