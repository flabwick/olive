// src/features/cards/container/ContainerCard.tsx
import * as React from 'react'
import { CardShell } from '@/primitives/card-shell'
import { useBoardStore } from '@/stores/board.store'
import type { ContainerTab } from '../../../../llm/contracts/card.types'
import type { ContainerCardProps } from '../types'
import { ContainerCardFront } from './ContainerCardFront'
import { ContainerCardBack } from './ContainerCardBack'

function makeTab(label: string): ContainerTab {
  return { id: `tab-${Date.now()}-${Math.random().toString(36).slice(2)}`, label, childIds: [] }
}

export function ContainerCard({
  card,
  onClose,
  onEdit,
  isDragging,
  dragHandleProps,
}: ContainerCardProps) {
  const { updateCard } = useBoardStore()

  const tabs = card.tabs.length > 0 ? card.tabs : [makeTab('Default')]
  const [activeTabId, setActiveTabId] = React.useState(tabs[0]?.id ?? '')

  // Sync activeTabId if the active tab is removed
  React.useEffect(() => {
    if (!tabs.find(t => t.id === activeTabId)) {
      setActiveTabId(tabs[0]?.id ?? '')
    }
  }, [tabs, activeTabId])

  const saveTabs = (next: ContainerTab[]) => {
    updateCard(card.id, { tabs: next, updatedAt: new Date().toISOString() })
  }

  const handleTitleChange = (title: string) => {
    updateCard(card.id, { title, updatedAt: new Date().toISOString() })
  }

  const handleTabAdd = () => {
    const newTab = makeTab(`Tab ${tabs.length + 1}`)
    saveTabs([...tabs, newTab])
    setActiveTabId(newTab.id)
  }

  const handleTabRemove = (id: string) => {
    const next = tabs.filter(t => t.id !== id)
    saveTabs(next)
    if (activeTabId === id) setActiveTabId(next[0]?.id ?? '')
  }

  const handleTabRename = (id: string, label: string) => {
    saveTabs(tabs.map(t => t.id === id ? { ...t, label } : t))
  }

  const handleReorder = (tabId: string, newIds: string[]) => {
    saveTabs(tabs.map(t => t.id === tabId ? { ...t, childIds: newIds } : t))
  }

  const totalCards = tabs.reduce((n, t) => n + t.childIds.length, 0)

  const editFields = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      <span style={labelStyle}>Tabs ({tabs.length})</span>
      {tabs.map(tab => (
        <div key={tab.id} style={{
          display: 'flex', gap: '0.375rem', alignItems: 'center',
          padding: '0.25rem 0.5rem',
          background: 'var(--color-background-tertiary)',
          border: '1px solid var(--color-border-primary)',
          borderRadius: 'var(--border-radius-sm)',
          fontFamily: 'var(--font-sans)', fontSize: '0.8125rem',
          color: 'var(--color-text-secondary)',
        }}>
          <span style={{ flex: 1 }}>{tab.label}</span>
          <span style={{ color: 'var(--color-text-tertiary)', fontSize: '0.75rem' }}>
            {tab.childIds.length} cards
          </span>
        </div>
      ))}
    </div>
  )

  return (
    // CSS variable scope override — makes CardShell use --container-card-width
    <div style={{ '--card-width': 'var(--container-card-width)' } as React.CSSProperties}>
      <CardShell
        cardType="container"
        typeLabel="Container"
        title={card.title}
        onTitleChange={handleTitleChange}
        front={
          <ContainerCardFront
            tabs={tabs}
            activeTabId={activeTabId}
            onTabSelect={setActiveTabId}
            onTabAdd={handleTabAdd}
            onTabRemove={handleTabRemove}
            onTabRename={handleTabRename}
            onReorder={handleReorder}
          />
        }
        back={<ContainerCardBack card={card} totalCards={totalCards} />}
        editFields={editFields}
        onClose={onClose}
        onEdit={onEdit}
        isDragging={isDragging}
        dragHandleProps={dragHandleProps}
      />
    </div>
  )
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700,
  letterSpacing: '0.08em', textTransform: 'uppercase',
  color: 'var(--color-text-tertiary)',
}
