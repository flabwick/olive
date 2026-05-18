// src/features/cards/transient/subtypes/UploadSubtype.tsx
import * as React from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadSimple, File as FileIcon } from '@phosphor-icons/react'
import { useBoardStore } from '@/stores/board.store'
import type { ContentCard } from '../../../../../llm/contracts/card.types'

interface UploadSubtypeProps {
  streamId: string
  boardId: string
  compact?: boolean
}

export function UploadSubtype({ streamId, boardId, compact }: UploadSubtypeProps) {
  const { addCard } = useBoardStore()
  const [accepted, setAccepted] = React.useState<File[]>([])

  const onDrop = (files: File[]) => {
    setAccepted(prev => [...prev, ...files])
    files.forEach(file => {
      const now = new Date().toISOString()
      const card: ContentCard = {
        id: `card-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        type: 'content',
        title: file.name,
        fieldType: 'file',
        value: file,
        streamId,
        boardId,
        position: Date.now(),
        createdAt: now,
        updatedAt: now,
      }
      addCard(card)
    })
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'text/*': ['.txt', '.md', '.csv', '.log'],
    },
  })

  if (compact) {
    return (
      <div {...getRootProps()} style={compactDropStyle(isDragActive)}>
        <input {...getInputProps()} />
        <UploadSimple size={14} />
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
          {isDragActive ? 'Drop here' : 'Upload a file'}
        </span>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      <div {...getRootProps()} style={fullDropStyle(isDragActive)}>
        <input {...getInputProps()} />
        <UploadSimple size={24} style={{ color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }} />
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
          {isDragActive ? 'Drop to upload' : 'Drop files here'}
        </span>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
          PDF, DOCX, images, text — each creates a content card
        </span>
      </div>

      {accepted.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {accepted.map((f, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '0.375rem',
              padding: '0.25rem 0.5rem',
              background: 'var(--color-background-tertiary)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--border-radius-sm)',
            }}>
              <FileIcon size={12} style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }} />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-secondary)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {f.name}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6875rem', color: 'var(--color-text-tertiary)', flexShrink: 0 }}>
                {(f.size / 1024).toFixed(0)} KB
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function compactDropStyle(active: boolean): React.CSSProperties {
  return {
    display: 'flex', alignItems: 'center', gap: '0.375rem',
    padding: '0.375rem 0.5rem',
    border: `1px dashed ${active ? 'var(--color-brand-amber)' : 'var(--color-border-primary)'}`,
    borderRadius: 'var(--border-radius-sm)',
    cursor: 'pointer',
    background: active ? 'var(--color-background-tertiary)' : 'transparent',
    color: 'var(--color-text-tertiary)',
    transition: 'all 0.1s',
  }
}

function fullDropStyle(active: boolean): React.CSSProperties {
  return {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    gap: '0.25rem', padding: '2rem 1rem', textAlign: 'center',
    border: `2px dashed ${active ? 'var(--color-brand-amber)' : 'var(--color-border-primary)'}`,
    borderRadius: 'var(--border-radius-md)',
    cursor: 'pointer',
    background: active ? 'var(--color-background-tertiary)' : 'var(--color-background-secondary)',
    transition: 'all 0.15s',
  }
}
