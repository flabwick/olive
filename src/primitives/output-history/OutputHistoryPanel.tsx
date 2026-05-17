// src/primitives/output-history/OutputHistoryPanel.tsx
import * as React from 'react'
import { ArrowSquareOut, Clock, Spinner } from '@phosphor-icons/react'
import type { ProcessCardOutput } from '../../../llm/contracts/card.types'
import type { ContentFieldType, FieldValue } from '../../../llm/contracts/card.types'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Field } from '@/primitives/field'

// ─── Type inference ───────────────────────────────────────────────────────────

function inferResult(raw: unknown): { fieldType: ContentFieldType; value: FieldValue } {
  if (raw === null || raw === undefined) return { fieldType: 'text', value: null }
  if (raw instanceof File) return { fieldType: 'file', value: raw }
  if (raw instanceof URL) return { fieldType: 'url', value: raw }
  if (raw instanceof Date) return { fieldType: 'date', value: raw }
  if (typeof raw === 'number') return { fieldType: 'number', value: raw }
  if (typeof raw === 'string') {
    try { return { fieldType: 'url', value: new URL(raw) } } catch { /* not a URL */ }
    return { fieldType: 'text', value: raw }
  }
  return { fieldType: 'text', value: JSON.stringify(raw, null, 2) }
}

// ─── Status ───────────────────────────────────────────────────────────────────

const STATUS_META: Record<
  ProcessCardOutput['status'],
  { bg: string; text: string; label: string }
> = {
  pending: { bg: 'var(--color-background-tertiary)', text: 'var(--color-text-tertiary)', label: 'Pending' },
  running: { bg: 'var(--color-background-warning)',  text: 'var(--color-text-warning)',  label: 'Running' },
  success: { bg: 'var(--color-background-success)',  text: 'var(--color-text-success)',  label: 'Done'    },
  error:   { bg: 'var(--color-background-danger)',   text: 'var(--color-text-danger)',   label: 'Error'   },
}

// ─── Result card ─────────────────────────────────────────────────────────────

interface ResultCardProps {
  output: ProcessCardOutput
  onExport?: (output: ProcessCardOutput) => void
}

function ResultCard({ output, onExport }: ResultCardProps) {
  const s = STATUS_META[output.status]
  const date = new Date(output.runAt)
  const dateLabel =
    date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
    ' · ' +
    date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })

  const { fieldType, value } = inferResult(output.result)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', padding: '0.75rem' }}>
      {/* Meta row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
          padding: '0.1rem 0.375rem',
          borderRadius: 'var(--border-radius-sm)',
          background: s.bg, color: s.text, flexShrink: 0,
        }}>
          {s.label}
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--color-text-tertiary)', flex: 1 }}>
          {dateLabel}
        </span>
        {onExport && output.status === 'success' && (
          <button
            onClick={() => onExport(output)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.25rem',
              fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600,
              letterSpacing: '0.04em', textTransform: 'uppercase',
              color: 'var(--color-text-secondary)', background: 'none',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--border-radius-sm)',
              padding: '0.15rem 0.5rem', cursor: 'pointer', flexShrink: 0,
            }}
          >
            Export <ArrowSquareOut size={11} weight="bold" />
          </button>
        )}
      </div>

      {/* State-specific content */}
      {output.status === 'pending' && (
        <div style={{
          border: '1px solid var(--color-border-primary)',
          borderRadius: 'var(--border-radius-md)', padding: '1.5rem 1rem',
          background: 'var(--color-background-secondary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: '0.5rem', color: 'var(--color-text-tertiary)',
          fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
        }}>
          <Clock size={14} /> Waiting to run
        </div>
      )}

      {output.status === 'running' && (
        <div style={{
          border: '1px solid var(--color-text-warning)',
          borderRadius: 'var(--border-radius-md)', padding: '1.5rem 1rem',
          background: 'var(--color-background-warning)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: '0.5rem', color: 'var(--color-text-warning)',
          fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
        }}>
          <Spinner size={14} style={{ animation: 'spin 0.9s linear infinite' }} />
          Running…
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      )}

      {output.status === 'error' && (
        <div style={{
          border: '1px solid var(--color-text-danger)',
          borderRadius: 'var(--border-radius-md)', padding: '0.75rem',
          background: 'var(--color-background-danger)',
        }}>
          <div style={{
            fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase',
            color: 'var(--color-text-danger)', marginBottom: '0.375rem',
          }}>
            Error
          </div>
          <pre style={{
            fontFamily: 'var(--font-mono)', fontSize: '0.8125rem', lineHeight: 1.5,
            color: 'var(--color-text-danger)', margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all',
          }}>
            {typeof output.result === 'string'
              ? output.result
              : JSON.stringify(output.result, null, 2)}
          </pre>
        </div>
      )}

      {output.status === 'success' && (
        <div style={{
          border: '2px solid var(--color-text-secondary)',
          borderRadius: 'var(--border-radius-md)',
          background: 'var(--color-background-secondary)',
          boxShadow: 'var(--shadow-card)',
          overflow: 'hidden',
        }}>
          {/* Field type label strip */}
          <div style={{
            padding: '0.25rem 0.75rem',
            background: 'var(--color-background-tertiary)',
            borderBottom: '1px solid var(--color-border-primary)',
            fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700,
            letterSpacing: '0.1em', textTransform: 'uppercase',
            color: 'var(--color-text-tertiary)',
          }}>
            {fieldType}
          </div>
          {/* Field value */}
          <div style={{ padding: '0.75rem' }}>
            <Field
              fieldType={fieldType}
              value={value}
              isEditing={false}
              onChange={() => {}}
            />
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export interface OutputHistoryPanelProps {
  outputs: ProcessCardOutput[]
  onExport?: (output: ProcessCardOutput) => void
}

export function OutputHistoryPanel({ outputs, onExport }: OutputHistoryPanelProps) {
  const sorted = [...outputs].sort(
    (a, b) => new Date(b.runAt).getTime() - new Date(a.runAt).getTime()
  )

  if (outputs.length === 0) {
    return (
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '2rem', color: 'var(--color-text-tertiary)',
        fontFamily: 'var(--font-sans)', fontSize: '0.875rem', textAlign: 'center',
      }}>
        No runs yet.
      </div>
    )
  }

  return (
    <Tabs
      defaultValue={sorted[0]?.id ?? ''}
      style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}
    >
      {/* Tab strip — horizontally scrollable */}
      <TabsList style={{
        overflowX: 'auto',
        justifyContent: 'flex-start',
        borderRadius: 0,
        height: 'auto',
        padding: 0,
        background: 'var(--color-background-secondary)',
        borderBottom: '1px solid var(--color-border-primary)',
        flexShrink: 0,
        gap: 0,
      }}>
        {sorted.map((output, i) => {
          const s = STATUS_META[output.status]
          const time = new Date(output.runAt).toLocaleTimeString(undefined, {
            hour: '2-digit', minute: '2-digit',
          })
          const runIndex = sorted.length - 1 - i

          return (
            <TabsTrigger
              key={output.id}
              value={output.id}
              style={{
                borderRadius: 0,
                padding: '0.5rem 0.75rem',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '0.25rem',
                flexShrink: 0,
                height: 'auto',
                minWidth: '5.5rem',
              }}
            >
              <span style={{
                fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 700,
                letterSpacing: '0.06em', textTransform: 'uppercase',
              }}>
                Run {runIndex + 1}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: '0.6875rem',
                  whiteSpace: 'nowrap', color: 'var(--color-text-tertiary)',
                }}>
                  {time}
                </span>
                <span style={{
                  fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
                  padding: '0.1rem 0.3rem', borderRadius: 'var(--border-radius-sm)',
                  background: s.bg, color: s.text, flexShrink: 0,
                }}>
                  {s.label}
                </span>
              </div>
            </TabsTrigger>
          )
        })}
      </TabsList>

      {/* Tab contents */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {sorted.map(output => (
          <TabsContent key={output.id} value={output.id} style={{ margin: 0 }}>
            <ResultCard output={output} onExport={onExport} />
          </TabsContent>
        ))}
      </div>
    </Tabs>
  )
}
