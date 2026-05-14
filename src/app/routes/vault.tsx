import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/vault')({
  component: VaultPage,
})

function VaultPage() {
  return <div>Vault</div>
}
