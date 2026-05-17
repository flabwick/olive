// src/primitives/field/Field.tsx
import type { FieldComponentProps } from './Field.types'
import { TextField } from './renderers/TextField'
import { NumberField } from './renderers/NumberField'
import { DateField } from './renderers/DateField'
import { UrlField } from './renderers/UrlField'
import { SelectionField } from './renderers/SelectionField'
import { FileField } from './renderers/FileField'
import { WebResultField } from './renderers/WebResultField'
import { SearchResultField } from './renderers/SearchResultField'
import { CardLinkField } from './renderers/CardLinkField'

export function Field(props: FieldComponentProps) {
  const { fieldType, value, isEditing, onChange, onEditStart, onEditEnd } = props

  switch (fieldType) {
    case 'text':
      return <TextField value={value} isEditing={isEditing} onChange={onChange} onEditStart={onEditStart} onEditEnd={onEditEnd} />
    case 'number':
      return <NumberField value={value} isEditing={isEditing} onChange={onChange} onEditStart={onEditStart} onEditEnd={onEditEnd} />
    case 'date':
      return <DateField value={value} isEditing={isEditing} onChange={onChange} onEditStart={onEditStart} onEditEnd={onEditEnd} />
    case 'url':
      return <UrlField value={value} isEditing={isEditing} onChange={onChange} onEditStart={onEditStart} onEditEnd={onEditEnd} />
    case 'selection':
      return <SelectionField value={value} isEditing={isEditing} onChange={onChange} onEditStart={onEditStart} onEditEnd={onEditEnd} />
    case 'file':
      return <FileField value={value} />
    case 'web-result':
      return <WebResultField value={value} />
    case 'search-result':
      return <SearchResultField value={value} />
    case 'card-link':
      return <CardLinkField value={value} onEditStart={onEditStart} />
    default:
      return null
  }
}
