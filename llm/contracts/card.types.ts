// llm/contracts/card.types.ts
// Source of truth for all card shapes.
// Implementations in src/features/cards/ code against these types.
// Update only when explicitly instructed.

export type CardType = 'content' | 'container' | 'process' | 'transient'

export type ContentFieldType =
  | 'text' | 'number' | 'date' | 'url'
  | 'selection' | 'file' | 'web-result' | 'search-result'

export type ProcessPrimitive = 'get' | 'split' | 'make' | 'compare' | 'check' | 'save'

export type TriggerType = 'manual' | 'scheduled' | 'event'

export type TransientSubtype = 'upload' | 'web-search' | 'search' | 'select'

export interface FieldLink {
  cardId: string
  outputCondition: 'most-recent' | { value: unknown } | { status: string }
}

export type FieldValue = string | number | Date | URL | FieldLink | File | null

export interface BaseCard {
  id: string
  type: CardType
  title: string
  streamId: string
  boardId: string
  position: number
  createdAt: string
  updatedAt: string
}

export interface ContentCard extends BaseCard {
  type: 'content'
  fieldType: ContentFieldType
  value: FieldValue
}

export interface ContainerTab {
  id: string
  label: string
  childIds: string[]
}

export interface ContainerCard extends BaseCard {
  type: 'container'
  tabs: ContainerTab[]
}

export interface ProcessCardOutput {
  id: string
  runAt: string
  inputSnapshot: unknown
  result: unknown
  status: 'pending' | 'running' | 'success' | 'error'
}

export interface ProcessCard extends BaseCard {
  type: 'process'
  primitive: ProcessPrimitive
  fields: Record<string, FieldValue>
  trigger: TriggerType
  outputs: ProcessCardOutput[]
  model: string | null
}

export interface TransientCard extends BaseCard {
  type: 'transient'
  subtype: TransientSubtype
  isExpanded: boolean
  spawnedBy: string | null
}

export type Card = ContentCard | ContainerCard | ProcessCard | TransientCard
