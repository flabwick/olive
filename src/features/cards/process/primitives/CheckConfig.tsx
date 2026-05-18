// src/features/cards/process/primitives/CheckConfig.tsx
import { PrimitiveConfigBase, type PrimitiveConfigBaseProps } from './_PrimitiveConfigBase'
import { PRIMITIVE_FIELDS } from '../../../../constants/card-primitives'

export type CheckConfigProps = Omit<PrimitiveConfigBaseProps, 'fieldDefs'>

export function CheckConfig(props: CheckConfigProps) {
  return <PrimitiveConfigBase fieldDefs={PRIMITIVE_FIELDS.check} {...props} />
}
