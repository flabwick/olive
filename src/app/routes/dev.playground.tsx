// src/app/routes/dev.playground.tsx
import { createFileRoute, redirect } from '@tanstack/react-router'
import { PlaygroundShell } from '@/dev/PlaygroundShell'

export const Route = createFileRoute('/dev/playground')({
  beforeLoad: () => {
    if (import.meta.env.PROD) throw redirect({ to: '/' })
  },
  component: PlaygroundShell,
})
