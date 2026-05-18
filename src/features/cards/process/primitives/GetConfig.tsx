// src/features/cards/process/primitives/GetConfig.tsx
import { PrimitiveConfigBase, type PrimitiveConfigBaseProps } from './_PrimitiveConfigBase'
import { PRIMITIVE_FIELDS } from '../../../../constants/card-primitives'

export type GetConfigProps = Omit<PrimitiveConfigBaseProps, 'fieldDefs'>

export function GetConfig(props: GetConfigProps) {
  return <PrimitiveConfigBase fieldDefs={PRIMITIVE_FIELDS.get} {...props} />
}
