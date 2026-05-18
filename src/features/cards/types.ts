// src/features/cards/types.ts
import type * as React from 'react'
import type {
  ContentCard,
  ContainerCard,
  ProcessCard,
  TransientCard,
  ProcessCardOutput,
  FieldLink,
} from '../../../llm/contracts/card.types'

interface BaseCardProps {
  onClose?: () => void
  onEdit?: (text: string) => Promise<void>
  isDragging?: boolean
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
}

export interface ContentCardProps extends BaseCardProps {
  card: ContentCard
}

export interface ContainerCardProps extends BaseCardProps {
  card: ContainerCard
}

export interface ProcessCardProps extends BaseCardProps {
  card: ProcessCard
  onRun?: () => void
  onExport?: (output: ProcessCardOutput) => void
}

export interface TransientCardProps extends BaseCardProps {
  card: TransientCard
  onSelect?: (link: FieldLink) => void
}
