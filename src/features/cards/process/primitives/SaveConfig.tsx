// src/features/cards/process/primitives/SaveConfig.tsx
import { PrimitiveConfigBase, type PrimitiveConfigBaseProps } from './_PrimitiveConfigBase'
import { PRIMITIVE_FIELDS } from '../../../../constants/card-primitives'

export type SaveConfigProps = Omit<PrimitiveConfigBaseProps, 'fieldDefs'>

export function SaveConfig(props: SaveConfigProps) {
  return <PrimitiveConfigBase fieldDefs={PRIMITIVE_FIELDS.save} {...props} />
}
