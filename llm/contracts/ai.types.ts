// llm/contracts/ai.types.ts
// Executive AI request/response contracts.
// Vercel AI SDK + LiteLLM wiring lives in src/lib/ai/.

export interface ExecutiveAIRequest {
  cardId: string
  cardType: import('./card.types').CardType
  description: string
  boardContext: {
    visibleCardIds: string[]
    activeStreamId: string
  }
}

export interface ExecutiveAIResponse {
  suggestedType?: import('./card.types').CardType
  fieldUpdates: Record<string, unknown>
  confidence: number
}
