// src/app/routes/dev.tsx
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/dev')({
  beforeLoad: ({ location }) => {
    if (import.meta.env.PROD) throw redirect({ to: '/' })
    if (location.pathname === '/dev') throw redirect({ to: '/dev/playground' })
  },
})
