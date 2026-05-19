// src/features/cards/process/ProcessCard.tsx
import * as React from 'react'
import { CardShell } from '@/primitives/card-shell'
import { OutputHistoryPanel } from '@/primitives/output-history'
import { useBoardStore } from '@/stores/board.store'
import type { ProcessCardOutput, FieldValue } from '../../../../llm/contracts/card.types'
import type { ProcessCardProps } from '../types'
import { ProcessCardFront } from './ProcessCardFront'
import { GetConfig } from './primitives/GetConfig'
import { SplitConfig } from './primitives/SplitConfig'
import { MakeConfig } from './primitives/MakeConfig'
import { CompareConfig } from './primitives/CompareConfig'
import { CheckConfig } from './primitives/CheckConfig'
import { SaveConfig } from './primitives/SaveConfig'
import type { ProcessPrimitive } from '../../../constants/card-primitives'

const CONFIGS: Record<ProcessPrimitive, React.ComponentType<{ fields: Record<string, FieldValue>; onChange: (key: string, value: FieldValue) => void }>> = {
  get:     GetConfig,
  split:   SplitConfig,
  make:    MakeConfig,
  compare: CompareConfig,
  check:   CheckConfig,
  save:    SaveConfig,
}

export function ProcessCard({
  card,
  onRun,
  onExport,
  onClose,
  onEdit,
  isDragging,
  dragHandleProps,
}: ProcessCardProps) {
  const { updateCard } = useBoardStore()

  const handleTitleChange = (title: string) => {
    updateCard(card.id, { title, updatedAt: new Date().toISOString() })
  }

  const handleFieldChange = (key: string, value: FieldValue) => {
    updateCard(card.id, {
      fields: { ...card.fields, [key]: value },
      updatedAt: new Date().toISOString(),
    })
  }

  const handleRun = () => {
    const pendingOutput: ProcessCardOutput = {
      id: `run-${Date.now()}`,
      runAt: new Date().toISOString(),
      inputSnapshot: { ...card.fields },
      result: null,
      status: 'pending',
    }
    updateCard(card.id, {
      outputs: [pendingOutput, ...card.outputs],
      updatedAt: new Date().toISOString(),
    })
    onRun?.()
  }

  const ConfigComponent = CONFIGS[card.primitive]

  const editFields = (
    <ConfigComponent
      fields={card.fields}
      onChange={handleFieldChange}
    />
  )

  return (
    <CardShell
      cardType="process"
      processSubtype={card.primitive}
      typeLabel={card.primitive.charAt(0).toUpperCase() + card.primitive.slice(1)}
      title={card.title}
      onTitleChange={handleTitleChange}
      front={
        <ProcessCardFront
          card={card}
          onFieldChange={handleFieldChange}
        />
      }
      back={
        <OutputHistoryPanel
          outputs={card.outputs}
          onExport={onExport}
        />
      }
      editFields={editFields}
      onClose={onClose}
      onRun={handleRun}
      onEdit={onEdit}
      isDragging={isDragging}
      dragHandleProps={dragHandleProps}
    />
  )
}
