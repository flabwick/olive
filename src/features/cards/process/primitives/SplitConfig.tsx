// src/features/cards/process/primitives/SplitConfig.tsx
import { PrimitiveConfigBase, type PrimitiveConfigBaseProps } from './_PrimitiveConfigBase'
import { PRIMITIVE_FIELDS } from '../../../../constants/card-primitives'

export type SplitConfigProps = Omit<PrimitiveConfigBaseProps, 'fieldDefs'>

export function SplitConfig(props: SplitConfigProps) {
  return <PrimitiveConfigBase fieldDefs={PRIMITIVE_FIELDS.split} {...props} />
}
