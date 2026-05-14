import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/board/$boardId')({
  component: BoardPage,
})

function BoardPage() {
  const { boardId } = Route.useParams()
  return <div>Board: {boardId}</div>
}
