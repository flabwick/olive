// src/features/cards/container/ContainerCardFront.tsx
import * as React from 'react'
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, useSortable, verticalListSortingStrategy, arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, Trash } from '@phosphor-icons/react'
import { EmbeddedCard } from './EmbeddedCard'
import type { ContainerTab } from '../../../../llm/contracts/card.types'

// Stable references — inline objects/handlers cause dnd-kit's useLatestValue loop.
const CONTAINER_POINTER_SENSOR_OPTIONS = { activationConstraint: { distance: 4 } }

// ─── Sortable row wrapper for EmbeddedCard ───────────────────────────────────

function SortableEmbeddedCard({ cardId }: { cardId: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cardId })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <EmbeddedCard
        cardId={cardId}
        dragHandleProps={{ ...attributes, ...listeners }}
        isDragging={isDragging}
      />
    </div>
  )
}

// ─── Tab strip ────────────────────────────────────────────────────────────────

interface TabStripProps {
  tabs: ContainerTab[]
  activeId: string
  onSelect: (id: string) => void
  onAdd: () => void
  onRemove: (id: string) => void
  onRename: (id: string, label: string) => void
}

function TabStrip({ tabs, activeId, onSelect, onAdd, onRemove, onRename }: TabStripProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [editingLabel, setEditingLabel] = React.useState('')

  const commitRename = () => {
    if (editingId && editingLabel.trim()) onRename(editingId, editingLabel.trim())
    setEditingId(null)
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0',
      borderBottom: '1px solid var(--color-border-primary)',
      background: 'var(--color-background-tertiary)',
      overflowX: 'auto',
      flexShrink: 0,
    }}>
      {tabs.map(tab => {
        const isActive = tab.id === activeId
        const isEditing = editingId === tab.id

        return (
          <div
            key={tab.id}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.25rem',
              padding: '0 0.125rem',
              borderBottom: isActive ? '2px solid var(--color-brand-amber)' : '2px solid transparent',
              flexShrink: 0,
            }}
          >
            {isEditing ? (
              <input
                autoFocus
                value={editingLabel}
                onChange={e => setEditingLabel(e.target.value)}
                onBlur={commitRename}
                onKeyDown={e => {
                  if (e.key === 'Enter') commitRename()
                  if (e.key === 'Escape') setEditingId(null)
                }}
                style={{
                  fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
                  fontWeight: isActive ? 600 : 400,
                  background: 'transparent', border: 'none', outline: 'none',
                  color: 'var(--color-text-primary)',
                  width: `${Math.max(60, editingLabel.length * 8)}px`,
                  padding: '0.5rem 0.375rem',
                  minWidth: '60px',
                }}
              />
            ) : (
              <button
                onClick={() => onSelect(tab.id)}
                onDoubleClick={() => { setEditingId(tab.id); setEditingLabel(tab.label) }}
                style={{
                  fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
                  fontWeight: isActive ? 600 : 400,
                  background: 'none', border: 'none',
                  padding: '0.5rem 0.5rem 0.5rem 0.625rem',
                  cursor: 'pointer',
                  color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  whiteSpace: 'nowrap',
                  transition: 'color 0.1s',
                }}
              >
                {tab.label}
                {isActive && (
                  <span style={{
                    marginLeft: '0.25rem',
                    fontFamily: 'var(--font-mono)', fontSize: '0.625rem',
                    color: 'var(--color-text-tertiary)', fontWeight: 400,
                  }}>
                    {tab.childIds.length}
                  </span>
                )}
              </button>
            )}

            {/* Remove tab — only if more than 1 tab */}
            {isActive && tabs.length > 1 && (
              <button
                onClick={e => { e.stopPropagation(); onRemove(tab.id) }}
                style={{
                  display: 'flex', alignItems: 'center',
                  background: 'none', border: 'none', padding: '0.125rem',
                  cursor: 'pointer', color: 'var(--color-text-tertiary)',
                  flexShrink: 0,
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-brand-terracotta)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
              >
                <Trash size={11} weight="bold" />
              </button>
            )}
          </div>
        )
      })}

      {/* New tab */}
      <button
        onClick={onAdd}
        style={{
          display: 'flex', alignItems: 'center', gap: '0.125rem',
          background: 'none', border: 'none',
          padding: '0.5rem 0.625rem',
          cursor: 'pointer', color: 'var(--color-text-tertiary)',
          fontFamily: 'var(--font-sans)', fontSize: '0.75rem',
          flexShrink: 0, transition: 'color 0.1s',
        }}
        onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
        onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
      >
        <Plus size={11} weight="bold" />
      </button>
    </div>
  )
}

// ─── Card list for active tab ─────────────────────────────────────────────────

interface CardListProps {
  tab: ContainerTab
  onReorder: (newIds: string[]) => void
}

function CardList({ tab, onReorder }: CardListProps) {
  const sensors = useSensors(useSensor(PointerSensor, CONTAINER_POINTER_SENSOR_OPTIONS))
  const tabRef = React.useRef(tab)
  tabRef.current = tab
  const onReorderRef = React.useRef(onReorder)
  onReorderRef.current = onReorder

  const handleDragEnd = React.useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const childIds = tabRef.current.childIds
    const oldIndex = childIds.indexOf(String(active.id))
    const newIndex = childIds.indexOf(String(over.id))
    if (oldIndex !== -1 && newIndex !== -1) {
      onReorderRef.current(arrayMove(childIds, oldIndex, newIndex))
    }
  }, [])

  if (tab.childIds.length === 0) {
    return (
      <div style={{
        padding: '1.5rem', textAlign: 'center',
        fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
        color: 'var(--color-text-tertiary)',
      }}>
        No cards in this tab.
      </div>
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={tab.childIds} strategy={verticalListSortingStrategy}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {tab.childIds.map(id => (
            <SortableEmbeddedCard key={id} cardId={id} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

interface ContainerCardFrontProps {
  tabs: ContainerTab[]
  activeTabId: string
  onTabSelect: (id: string) => void
  onTabAdd: () => void
  onTabRemove: (id: string) => void
  onTabRename: (id: string, label: string) => void
  onReorder: (tabId: string, newIds: string[]) => void
}

export function ContainerCardFront({
  tabs, activeTabId,
  onTabSelect, onTabAdd, onTabRemove, onTabRename, onReorder,
}: ContainerCardFrontProps) {
  const activeTab = tabs.find(t => t.id === activeTabId) ?? tabs[0]
  const handleTabReorder = React.useCallback(
    (newIds: string[]) => { if (activeTab) onReorder(activeTab.id, newIds) },
    [activeTab, onReorder],
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <TabStrip
        tabs={tabs}
        activeId={activeTabId}
        onSelect={onTabSelect}
        onAdd={onTabAdd}
        onRemove={onTabRemove}
        onRename={onTabRename}
      />
      <div style={{ padding: '0.625rem', overflowY: 'auto' }}>
        {activeTab && (
          <CardList tab={activeTab} onReorder={handleTabReorder} />
        )}
      </div>
    </div>
  )
}
