// src/constants/card-primitives.ts
// Process card primitive definitions.
// In .llmignore — load only when working on process card features.

import type { ContentFieldType } from '../../llm/contracts/card.types'

export const PROCESS_PRIMITIVES = [
  'get', 'split', 'make', 'compare', 'check', 'save'
] as const

export type ProcessPrimitive = typeof PROCESS_PRIMITIVES[number]

export type PrimitiveFieldType = ContentFieldType | 'card-link'

export interface PrimitiveFieldDef {
  key: string
  label: string
  type: PrimitiveFieldType
  placeholder?: string
  options?: readonly string[]
}

export const PRIMITIVE_FIELDS: Record<ProcessPrimitive, PrimitiveFieldDef[]> = {
  get: [
    { key: 'source_url',    label: 'Source URL',    type: 'url',  placeholder: 'https://…' },
    { key: 'instructions',  label: 'Instructions',  type: 'text', placeholder: 'What to extract or summarise…' },
  ],
  split: [
    { key: 'input',     label: 'Input card', type: 'card-link' },
    { key: 'strategy',  label: 'Split by',   type: 'selection', options: ['sentence', 'paragraph', 'chunk', 'line'] },
    { key: 'size',      label: 'Chunk size', type: 'number',    placeholder: '512' },
  ],
  make: [
    { key: 'instructions', label: 'Instructions',        type: 'text',      placeholder: 'Describe what to make…' },
    { key: 'input',        label: 'Input card (optional)', type: 'card-link' },
  ],
  compare: [
    { key: 'card_a',   label: 'Card A',              type: 'card-link' },
    { key: 'card_b',   label: 'Card B',              type: 'card-link' },
    { key: 'criteria', label: 'Comparison criteria', type: 'text', placeholder: 'What to compare…' },
  ],
  check: [
    { key: 'input',     label: 'Input card', type: 'card-link' },
    { key: 'condition', label: 'Condition',  type: 'text', placeholder: 'Describe the check…' },
  ],
  save: [
    { key: 'input',       label: 'Input card',  type: 'card-link' },
    { key: 'destination', label: 'Destination', type: 'text',      placeholder: 'Vault path or label…' },
    { key: 'format',      label: 'Format',       type: 'selection', options: ['markdown', 'text', 'json'] },
  ],
}
