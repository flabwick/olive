// src/features/cards/process/primitives/CompareConfig.tsx
import { PrimitiveConfigBase, type PrimitiveConfigBaseProps } from './_PrimitiveConfigBase'
import { PRIMITIVE_FIELDS } from '../../../../constants/card-primitives'

export type CompareConfigProps = Omit<PrimitiveConfigBaseProps, 'fieldDefs'>

export function CompareConfig(props: CompareConfigProps) {
  return <PrimitiveConfigBase fieldDefs={PRIMITIVE_FIELDS.compare} {...props} />
}
