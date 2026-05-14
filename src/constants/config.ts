// src/constants/config.ts
// Static app configuration (not secrets — those live in .env).

export const CONFIG = {
  appName: 'Olive',
  defaultBoardName: 'My board',
  maxStreamsPerBoard: 8,
  maxCardsPerStream: 500,
} as const
