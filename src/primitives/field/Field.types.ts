// src/primitives/field/Field.types.ts
import type { ContentFieldType, FieldValue } from '../../../llm/contracts/card.types'

export type FieldType = ContentFieldType | 'card-link'

export interface FieldComponentProps {
  fieldType: FieldType
  value: FieldValue
  isEditing: boolean
  onChange: (value: FieldValue) => void
  onEditStart?: () => void
  onEditEnd?: () => void
}
