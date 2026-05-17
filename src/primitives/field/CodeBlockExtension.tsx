// src/primitives/field/CodeBlockExtension.tsx
import * as React from 'react'
import CodeBlock from '@tiptap/extension-code-block'
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import { CaretDown, CaretUp, X } from '@phosphor-icons/react'

export const LANGUAGES = [
  'bash', 'c', 'cpp', 'css', 'dockerfile', 'go', 'html', 'java',
  'javascript', 'json', 'kotlin', 'markdown', 'php', 'python',
  'ruby', 'rust', 'sql', 'swift', 'tsx', 'typescript', 'yaml',
]

function CodeBlockView({ node, updateAttributes, editor, deleteNode }: NodeViewProps) {
  const attrs = node.attrs as { language?: string }
  const language = attrs.language ?? ''
  const isEditable = editor.isEditable
  const [folded, setFolded] = React.useState(false)

  const lineCount = node.textContent === '' ? 0 : node.textContent.split('\n').length
  const displayLang = language.trim() || 'plain text'

  return (
    <NodeViewWrapper>
      <div
        style={{
          borderRadius: 'var(--border-radius-sm)',
          border: '1px solid rgba(255,255,255,0.08)',
          overflow: 'hidden',
          margin: '0.5em 0',
          fontFamily: 'var(--font-mono)',
          background: 'var(--color-code-bg)',
        }}
      >
        {/* Header */}
        <div
          contentEditable={false}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 0.625rem',
            background: 'rgba(255,255,255,0.04)',
            borderBottom: folded ? 'none' : '1px solid rgba(255,255,255,0.06)',
            userSelect: 'none',
          }}
        >
          {/* Language input / label */}
          {isEditable ? (
            <>
              <input
                value={language}
                onChange={e => updateAttributes({ language: e.target.value.toLowerCase() })}
                onMouseDown={e => e.stopPropagation()}
                onClick={e => e.stopPropagation()}
                onKeyDown={e => e.stopPropagation()}
                placeholder="language"
                spellCheck={false}
                list="olive-code-languages"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  letterSpacing: '0.06em',
                  color: language ? 'var(--color-brand-amber)' : 'rgba(232,228,220,0.3)',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  flex: 1,
                  minWidth: '8ch',
                  caretColor: 'var(--color-brand-amber)',
                  padding: 0,
                }}
              />
              <datalist id="olive-code-languages">
                {LANGUAGES.map(l => <option key={l} value={l} />)}
              </datalist>
            </>
          ) : (
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.6875rem',
              fontWeight: 600,
              letterSpacing: '0.06em',
              color: 'var(--color-brand-amber)',
            }}>
              {displayLang}
            </span>
          )}

          <div style={{ flex: 1, minWidth: '0.5rem' }} />

          {/* Fold toggle */}
          <button
            onMouseDown={e => { e.preventDefault(); e.stopPropagation() }}
            onClick={e => { e.stopPropagation(); setFolded(f => !f) }}
            title={folded ? 'Expand' : 'Fold'}
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '2px',
              borderRadius: 3,
              color: 'rgba(232,228,220,0.45)',
              lineHeight: 1,
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(232,228,220,0.85)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(232,228,220,0.45)')}
          >
            {folded
              ? <CaretDown size={12} weight="bold" />
              : <CaretUp size={12} weight="bold" />
            }
          </button>

          {/* Delete */}
          {isEditable && (
            <button
              onMouseDown={e => { e.preventDefault(); e.stopPropagation() }}
              onClick={e => { e.stopPropagation(); deleteNode() }}
              title="Remove code block"
              style={{
                display: 'flex',
                alignItems: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '2px',
                borderRadius: 3,
                color: 'rgba(232,228,220,0.45)',
                lineHeight: 1,
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'rgba(181,82,42,0.9)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(232,228,220,0.45)')}
            >
              <X size={12} weight="bold" />
            </button>
          )}
        </div>

        {/* Folded indicator */}
        {folded && (
          <div
            contentEditable={false}
            onClick={() => setFolded(false)}
            style={{
              padding: '0.375rem 0.75rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              color: 'rgba(232,228,220,0.3)',
              cursor: 'pointer',
              userSelect: 'none',
              borderTop: '1px solid rgba(255,255,255,0.04)',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(232,228,220,0.55)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(232,228,220,0.3)')}
          >
            {lineCount === 0 ? 'Empty' : `${lineCount} line${lineCount === 1 ? '' : 's'} · click to expand`}
          </div>
        )}

        {/* Code content */}
        <div
          style={{
            display: folded ? 'none' : 'block',
          }}
        >
          <pre
            style={{
              margin: 0,
              padding: '0.875rem 1rem',
              background: 'transparent',
              overflowX: 'auto',
            }}
          >
            <NodeViewContent
              as="code"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.875rem',
                lineHeight: 1.65,
                color: 'var(--color-code-text)',
                background: 'none',
                border: 'none',
                padding: 0,
                display: 'block',
                whiteSpace: 'pre',
              }}
            />
          </pre>
        </div>
      </div>
    </NodeViewWrapper>
  )
}

export const CodeBlockWithLanguage = CodeBlock.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView)
  },
})
