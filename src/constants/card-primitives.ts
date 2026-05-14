// src/constants/card-primitives.ts
// Process card primitive definitions.
// In .llmignore — load only when working on process card features.

export const PROCESS_PRIMITIVES = [
  'get', 'split', 'make', 'compare', 'check', 'save'
] as const

export type ProcessPrimitive = typeof PROCESS_PRIMITIVES[number]
