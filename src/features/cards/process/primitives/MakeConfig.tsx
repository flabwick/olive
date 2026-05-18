// src/features/cards/process/primitives/MakeConfig.tsx
import { PrimitiveConfigBase, type PrimitiveConfigBaseProps } from './_PrimitiveConfigBase'
import { PRIMITIVE_FIELDS } from '../../../../constants/card-primitives'

export type MakeConfigProps = Omit<PrimitiveConfigBaseProps, 'fieldDefs'>

export function MakeConfig(props: MakeConfigProps) {
  return <PrimitiveConfigBase fieldDefs={PRIMITIVE_FIELDS.make} {...props} />
}
