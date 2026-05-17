// src/primitives/field/HeadingFoldExtension.tsx
import * as React from 'react'
import { Node, mergeAttributes, textblockTypeInputRule } from '@tiptap/react'
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import { CaretRight, CaretDown } from '@phosphor-icons/react'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

type Level = 1 | 2 | 3
const LEVELS: Level[] = [1, 2, 3]

// ─── NodeView ────────────────────────────────────────────────────────────────

function HeadingView({ node, editor, getPos }: NodeViewProps) {
  const level = ((node.attrs.level as number) || 1) as Level
  const folded = (node.attrs.folded ?? false) as boolean
  const [hovered, setHovered] = React.useState(false)

  function toggleFold() {
    const pos = typeof getPos === 'function' ? getPos() : undefined
    if (pos === undefined) return
    editor.view.dispatch(
      editor.view.state.tr
        .setNodeMarkup(pos, undefined, { ...node.attrs, folded: !folded })
        .setMeta('addToHistory', false)
    )
  }

  const tag: React.ElementType = level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3'

  const cardStyle: React.CSSProperties =
    level === 1
      ? {
          flex: 1,
          border: '2px solid var(--color-text-secondary)',
          borderRadius: 'var(--border-radius-md)',
          padding: '0.5rem 0.875rem',
          background: 'var(--color-background-secondary)',
          boxShadow: 'var(--shadow-sm)',
        }
      : level === 2
      ? {
          flex: 1,
          border: '1px solid var(--color-text-secondary)',
          borderRadius: 'var(--border-radius-md)',
          padding: '0.375rem 0.75rem',
          background: 'var(--color-background-secondary)',
        }
      : {
          flex: 1,
          border: '1px solid var(--color-border-primary)',
          borderRadius: 'var(--border-radius-sm)',
          padding: '0.25rem 0.625rem',
          background: 'var(--color-background-tertiary)',
        }

  const marginTop = level === 1 ? '0.875rem' : level === 2 ? '0.625rem' : '0.5rem'

  return (
    <NodeViewWrapper
      style={{ marginTop, marginBottom: '0.25rem' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
        {/* Fold arrow — reserves space, fades in on hover or when folded */}
        <button
          contentEditable={false}
          onMouseDown={e => { e.preventDefault(); e.stopPropagation() }}
          onClick={e => { e.stopPropagation(); toggleFold() }}
          title={folded ? 'Expand section' : 'Fold section'}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '1rem',
            height: '1rem',
            flexShrink: 0,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            borderRadius: 'var(--border-radius-sm)',
            color: 'var(--color-text-tertiary)',
            opacity: hovered || folded ? 1 : 0,
            transition: 'opacity 0.12s',
            padding: 0,
          }}
        >
          {folded
            ? <CaretRight size={10} weight="bold" />
            : <CaretDown size={10} weight="bold" />
          }
        </button>

        {/* Heading card */}
        <div style={cardStyle}>
          <NodeViewContent as={tag} style={{ margin: 0 }} />
        </div>
      </div>
    </NodeViewWrapper>
  )
}

// ─── Fold plugin ─────────────────────────────────────────────────────────────

const foldPluginKey = new PluginKey<DecorationSet>('headingFold')

// ─── Extension ───────────────────────────────────────────────────────────────

export const FoldableHeading = Node.create({
  name: 'heading',
  group: 'block',
  content: 'inline*',
  defining: true,

  addOptions() {
    return { levels: LEVELS, HTMLAttributes: {} as Record<string, string> }
  },

  addAttributes() {
    return {
      level: {
        default: 1,
        rendered: false,
      },
      folded: {
        default: false,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-folded') === 'true',
        renderHTML: (attrs: Record<string, unknown>) =>
          attrs['folded'] ? { 'data-folded': 'true' } : {},
      },
    }
  },

  parseHTML() {
    return LEVELS.map(level => ({ tag: `h${level}`, attrs: { level } }))
  },

  renderHTML({ node, HTMLAttributes }: { node: { attrs: Record<string, unknown> }; HTMLAttributes: Record<string, string> }) {
    const level: Level = LEVELS.includes(node.attrs['level'] as Level)
      ? (node.attrs['level'] as Level)
      : 1
    return [`h${level}`, mergeAttributes(HTMLAttributes), 0]
  },

  addCommands() {
    return {
      setHeading:
        (attributes: { level: number }) =>
        ({ commands }: { commands: { setNode: (name: string, attrs: Record<string, unknown>) => boolean } }) => {
          if (!LEVELS.includes(attributes.level as Level)) return false
          return commands.setNode(this.name, attributes)
        },
      toggleHeading:
        (attributes: { level: number }) =>
        ({ commands }: { commands: { toggleNode: (name: string, fallback: string, attrs: Record<string, unknown>) => boolean } }) => {
          if (!LEVELS.includes(attributes.level as Level)) return false
          return commands.toggleNode(this.name, 'paragraph', attributes)
        },
    }
  },

  addKeyboardShortcuts() {
    return LEVELS.reduce<Record<string, () => boolean>>((acc, level) => {
      acc[`Mod-Alt-${level}`] = () => this.editor.commands.toggleHeading({ level })
      return acc
    }, {})
  },

  addInputRules() {
    return LEVELS.map(level =>
      textblockTypeInputRule({
        find: new RegExp(`^(#{${Math.min(...LEVELS)},${level}})\\s$`),
        type: this.type,
        getAttributes: { level },
      })
    )
  },

  addNodeView() {
    return ReactNodeViewRenderer(HeadingView)
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: foldPluginKey,
        props: {
          decorations(state) {
            const decorations: Decoration[] = []
            const foldStack: number[] = []

            state.doc.forEach((node, pos) => {
              if (node.type.name === 'heading') {
                const level = (node.attrs.level as number) || 1
                const folded = (node.attrs.folded ?? false) as boolean

                // Pop folds broken by this heading's level (sibling or parent heading)
                while (foldStack.length > 0 && (foldStack.at(-1) ?? 0) >= level) {
                  foldStack.pop()
                }

                if (foldStack.length > 0) {
                  decorations.push(Decoration.node(pos, pos + node.nodeSize, { class: 'pm-folded' }))
                }

                if (folded) foldStack.push(level)
              } else {
                if (foldStack.length > 0) {
                  decorations.push(Decoration.node(pos, pos + node.nodeSize, { class: 'pm-folded' }))
                }
              }
            })

            return DecorationSet.create(state.doc, decorations)
          },
        },
      }),
    ]
  },
})
