// src/primitives/field/renderers/TextField.tsx
import * as React from 'react'
import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import * as ContextMenu from '@radix-ui/react-context-menu'
import { CaretRight, CaretDown, CaretUp, X } from '@phosphor-icons/react'
import {
  TextB, TextItalic, TextUnderline, TextStrikethrough,
  ListBullets, ListNumbers, Quotes, Code, Link as LinkIcon,
  TextAlignLeft, TextAlignCenter, TextAlignRight,
  Highlighter, ArrowCounterClockwise, ArrowClockwise,
} from '@phosphor-icons/react'
import type { Editor } from '@tiptap/react'
import '@/styles/tiptap.css'
import type { FieldComponentProps } from '../Field.types'
import { CodeBlockWithLanguage } from '../CodeBlockExtension'
import { FoldableHeading } from '../HeadingFoldExtension'

type Props = Pick<FieldComponentProps, 'value' | 'isEditing' | 'onChange' | 'onEditStart' | 'onEditEnd'>

// ─── Highlight palette ────────────────────────────────────────────

const HIGHLIGHT_COLORS: { name: string; value: string }[] = [
  { name: 'Amber',      value: '#fcd34d' },
  { name: 'Sage',       value: '#86efac' },
  { name: 'Blush',      value: '#fda4af' },
  { name: 'Periwinkle', value: '#a5b4fc' },
  { name: 'Peach',      value: '#fdba74' },
  { name: 'Mist',       value: '#7dd3fc' },
]

// ─── Toolbar atoms ────────────────────────────────────────────────

interface TBtnProps {
  onMouseDown: React.MouseEventHandler<HTMLButtonElement>
  isActive?: boolean
  title: string
  children: React.ReactNode
  disabled?: boolean
  activeBg?: string
}

function TBtn({ onMouseDown, isActive, title, children, disabled, activeBg }: TBtnProps) {
  const [hovered, setHovered] = React.useState(false)
  const bg = isActive
    ? (activeBg ?? 'var(--color-brand-amber)')
    : hovered
    ? 'var(--color-background-primary)'
    : 'transparent'

  return (
    <button
      onMouseDown={onMouseDown}
      title={title}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: '1.625rem',
        height: '1.625rem',
        padding: '0 0.25rem',
        border: 'none',
        borderRadius: 'var(--border-radius-sm)',
        background: bg,
        color: isActive ? (activeBg ? 'var(--color-text-primary)' : '#fff') : 'var(--color-text-secondary)',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.35 : 1,
        flexShrink: 0,
        fontSize: '0.6875rem',
        fontFamily: 'var(--font-sans)',
        fontWeight: 700,
        transition: 'background 0.08s',
      }}
    >
      {children}
    </button>
  )
}

function Sep() {
  return <div style={{ width: 1, height: '1rem', background: 'var(--color-border-primary)', flexShrink: 0, margin: '0 0.125rem' }} />
}

// ─── Highlight picker (toolbar) ───────────────────────────────────

function HighlightPicker({ editor }: { editor: Editor }) {
  const [open, setOpen] = React.useState(false)
  const wrapRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const activeColor = HIGHLIGHT_COLORS.find(c => editor.isActive('highlight', { color: c.value }))

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <TBtn
        onMouseDown={e => { e.preventDefault(); setOpen(o => !o) }}
        isActive={!!activeColor}
        activeBg={activeColor?.value}
        title="Highlight colour"
      >
        <Highlighter size={13} weight="bold" />
      </TBtn>

      {open && (
        <div
          onMouseDown={e => e.preventDefault()}
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            padding: '0.375rem',
            background: 'var(--color-background-primary)',
            border: '2px solid var(--color-text-secondary)',
            borderRadius: 'var(--border-radius-sm)',
            boxShadow: 'var(--shadow-md)',
            zIndex: 50,
          }}
        >
          {/* Swatches row */}
          <div style={{ display: 'flex', gap: 4 }}>
            {HIGHLIGHT_COLORS.map(c => {
              const isActive = editor.isActive('highlight', { color: c.value })
              return (
                <button
                  key={c.value}
                  onMouseDown={() => { editor.chain().focus().toggleHighlight({ color: c.value }).run(); setOpen(false) }}
                  title={c.name}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 4,
                    background: c.value,
                    border: isActive ? '2px solid var(--color-text-primary)' : '1.5px solid rgba(0,0,0,0.12)',
                    cursor: 'pointer',
                    position: 'relative',
                    flexShrink: 0,
                  }}
                />
              )
            })}
          </div>

          {/* Remove button */}
          <button
            onMouseDown={() => { editor.chain().focus().unsetHighlight().run(); setOpen(false) }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              color: 'var(--color-text-secondary)',
              background: 'none',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 3,
              padding: '0.1875rem 0.5rem',
              cursor: 'pointer',
              width: '100%',
              justifyContent: 'center',
            }}
          >
            <X size={11} weight="bold" /> Remove
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Toolbar ─────────────────────────────────────────────────────

function Toolbar({ editor }: { editor: Editor }) {
  const [folded, setFolded] = React.useState(false)

  function md(fn: () => void) {
    return (e: React.MouseEvent) => { e.preventDefault(); fn() }
  }
  function handleLink() {
    if (editor.isActive('link')) { editor.chain().focus().unsetLink().run(); return }
    const url = window.prompt('URL:')
    if (url) editor.chain().focus().setLink({ href: url }).run()
  }

  const baseBar: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    borderBottom: '1px solid var(--color-border-primary)',
    background: 'var(--color-background-tertiary)',
  }

  if (folded) {
    return (
      <div style={{ ...baseBar, padding: '0.2rem 0.5rem', gap: '0.375rem' }}>
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.625rem',
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--color-text-tertiary)',
          flex: 1,
        }}>
          Format
        </span>
        <TBtn onMouseDown={md(() => setFolded(false))} title="Expand toolbar">
          <CaretDown size={11} weight="bold" />
        </TBtn>
      </div>
    )
  }

  return (
    <div style={{ ...baseBar, flexWrap: 'wrap', gap: '1px', padding: '0.3rem 0.5rem' }}>
      <TBtn onMouseDown={md(() => editor.chain().focus().undo().run())} title="Undo (⌘Z)" disabled={!editor.can().undo()}>
        <ArrowCounterClockwise size={13} weight="bold" />
      </TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().redo().run())} title="Redo (⌘⇧Z)" disabled={!editor.can().redo()}>
        <ArrowClockwise size={13} weight="bold" />
      </TBtn>
      <Sep />
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleBold().run())} isActive={editor.isActive('bold')} title="Bold (⌘B)">
        <TextB size={13} weight="bold" />
      </TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleItalic().run())} isActive={editor.isActive('italic')} title="Italic (⌘I)">
        <TextItalic size={13} weight="bold" />
      </TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleUnderline().run())} isActive={editor.isActive('underline')} title="Underline (⌘U)">
        <TextUnderline size={13} weight="bold" />
      </TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleStrike().run())} isActive={editor.isActive('strike')} title="Strikethrough">
        <TextStrikethrough size={13} weight="bold" />
      </TBtn>
      <HighlightPicker editor={editor} />
      <Sep />
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleHeading({ level: 1 }).run())} isActive={editor.isActive('heading', { level: 1 })} title="Heading 1">H1</TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleHeading({ level: 2 }).run())} isActive={editor.isActive('heading', { level: 2 })} title="Heading 2">H2</TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleHeading({ level: 3 }).run())} isActive={editor.isActive('heading', { level: 3 })} title="Heading 3">H3</TBtn>
      <Sep />
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleBulletList().run())} isActive={editor.isActive('bulletList')} title="Bullet list">
        <ListBullets size={13} weight="bold" />
      </TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleOrderedList().run())} isActive={editor.isActive('orderedList')} title="Ordered list">
        <ListNumbers size={13} weight="bold" />
      </TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleBlockquote().run())} isActive={editor.isActive('blockquote')} title="Blockquote">
        <Quotes size={13} weight="bold" />
      </TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleCodeBlock().run())} isActive={editor.isActive('codeBlock')} title="Code block">
        <Code size={13} weight="bold" />
      </TBtn>
      <Sep />
      <TBtn onMouseDown={md(() => editor.chain().focus().setTextAlign('left').run())} isActive={editor.isActive({ textAlign: 'left' })} title="Align left">
        <TextAlignLeft size={13} weight="bold" />
      </TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().setTextAlign('center').run())} isActive={editor.isActive({ textAlign: 'center' })} title="Align center">
        <TextAlignCenter size={13} weight="bold" />
      </TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().setTextAlign('right').run())} isActive={editor.isActive({ textAlign: 'right' })} title="Align right">
        <TextAlignRight size={13} weight="bold" />
      </TBtn>
      <Sep />
      <TBtn onMouseDown={md(handleLink)} isActive={editor.isActive('link')} title="Link (⌘K)">
        <LinkIcon size={13} weight="bold" />
      </TBtn>
      <div style={{ flex: 1 }} />
      <Sep />
      <TBtn onMouseDown={md(() => setFolded(true))} title="Collapse toolbar">
        <CaretUp size={11} weight="bold" />
      </TBtn>
    </div>
  )
}

// ─── Bubble menu ──────────────────────────────────────────────────

function BubbleBar({ editor }: { editor: Editor }) {
  function md(fn: () => void) {
    return (e: React.MouseEvent) => { e.preventDefault(); fn() }
  }
  function handleLink() {
    if (editor.isActive('link')) { editor.chain().focus().unsetLink().run(); return }
    const url = window.prompt('URL:')
    if (url) editor.chain().focus().setLink({ href: url }).run()
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '1px',
      padding: '3px',
      background: 'var(--color-background-primary)',
      border: '2px solid var(--color-text-secondary)',
      borderRadius: 'var(--border-radius-sm)',
      boxShadow: 'var(--shadow-md)',
    }}>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleBold().run())} isActive={editor.isActive('bold')} title="Bold"><TextB size={12} weight="bold" /></TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleItalic().run())} isActive={editor.isActive('italic')} title="Italic"><TextItalic size={12} weight="bold" /></TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleUnderline().run())} isActive={editor.isActive('underline')} title="Underline"><TextUnderline size={12} weight="bold" /></TBtn>
      <TBtn onMouseDown={md(() => editor.chain().focus().toggleStrike().run())} isActive={editor.isActive('strike')} title="Strike"><TextStrikethrough size={12} weight="bold" /></TBtn>
      <Sep />
      {/* Colour swatches inline in bubble bar */}
      {HIGHLIGHT_COLORS.map(c => {
        const isActive = editor.isActive('highlight', { color: c.value })
        return (
          <button
            key={c.value}
            onMouseDown={md(() => editor.chain().focus().toggleHighlight({ color: c.value }).run())}
            title={`Highlight: ${c.name}`}
            style={{
              width: 16,
              height: 16,
              borderRadius: 3,
              background: c.value,
              border: isActive ? '2px solid var(--color-text-primary)' : '1.5px solid rgba(0,0,0,0.14)',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          />
        )
      })}
      <TBtn onMouseDown={md(() => editor.chain().focus().unsetHighlight().run())} title="Remove highlight">
        <X size={11} weight="bold" />
      </TBtn>
      <Sep />
      <TBtn onMouseDown={md(handleLink)} isActive={editor.isActive('link')} title="Link"><LinkIcon size={12} weight="bold" /></TBtn>
    </div>
  )
}

// ─── Context menu ─────────────────────────────────────────────────

function EditorContextMenu({ editor, children }: { editor: Editor | null; children: React.ReactNode }) {
  function handleLink() {
    if (!editor) return
    if (editor.isActive('link')) { editor.chain().focus().unsetLink().run(); return }
    const url = window.prompt('URL:')
    if (url) editor.chain().focus().setLink({ href: url }).run()
  }

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className="olive-ctx-content">
          <ContextMenu.Label className="olive-ctx-label">Format</ContextMenu.Label>

          <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleBold().run()}>
            <TextB size={12} weight="bold" />Bold <span className="olive-ctx-shortcut">⌘B</span>
          </ContextMenu.Item>
          <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleItalic().run()}>
            <TextItalic size={12} weight="bold" />Italic <span className="olive-ctx-shortcut">⌘I</span>
          </ContextMenu.Item>
          <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleUnderline().run()}>
            <TextUnderline size={12} weight="bold" />Underline <span className="olive-ctx-shortcut">⌘U</span>
          </ContextMenu.Item>
          <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleStrike().run()}>
            <TextStrikethrough size={12} weight="bold" />Strikethrough
          </ContextMenu.Item>

          <ContextMenu.Separator className="olive-ctx-separator" />

          {/* Highlight submenu */}
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className="olive-ctx-subtrigger">
              <Highlighter size={12} weight="bold" />Highlight
              <CaretRight size={11} weight="bold" style={{ marginLeft: 'auto' }} />
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent className="olive-ctx-subcontent">
                {HIGHLIGHT_COLORS.map(c => (
                  <ContextMenu.Item
                    key={c.value}
                    className="olive-ctx-item"
                    onSelect={() => editor?.chain().focus().toggleHighlight({ color: c.value }).run()}
                  >
                    <span style={{ width: 13, height: 13, borderRadius: 3, background: c.value, border: '1px solid rgba(0,0,0,0.12)', flexShrink: 0, display: 'inline-block' }} />
                    {c.name}
                    {editor?.isActive('highlight', { color: c.value }) && <span style={{ marginLeft: 'auto', color: 'var(--color-text-tertiary)', fontSize: '0.7rem' }}>✓</span>}
                  </ContextMenu.Item>
                ))}
                <ContextMenu.Separator className="olive-ctx-separator" />
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().unsetHighlight().run()}>
                  <X size={11} weight="bold" />Remove highlight
                </ContextMenu.Item>
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>

          <ContextMenu.Item className="olive-ctx-item" onSelect={handleLink}>
            <LinkIcon size={12} weight="bold" />
            {editor?.isActive('link') ? 'Remove link' : 'Add link…'} <span className="olive-ctx-shortcut">⌘K</span>
          </ContextMenu.Item>

          <ContextMenu.Separator className="olive-ctx-separator" />

          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className="olive-ctx-subtrigger">
              Heading <CaretRight size={11} weight="bold" style={{ marginLeft: 'auto' }} />
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent className="olive-ctx-subcontent">
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}>Heading 1</ContextMenu.Item>
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>Heading 2</ContextMenu.Item>
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>Heading 3</ContextMenu.Item>
                <ContextMenu.Separator className="olive-ctx-separator" />
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().setParagraph().run()}>Normal text</ContextMenu.Item>
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>

          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className="olive-ctx-subtrigger">
              List <CaretRight size={11} weight="bold" style={{ marginLeft: 'auto' }} />
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent className="olive-ctx-subcontent">
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleBulletList().run()}>
                  <ListBullets size={12} weight="bold" />Bullet list
                </ContextMenu.Item>
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleOrderedList().run()}>
                  <ListNumbers size={12} weight="bold" />Numbered list
                </ContextMenu.Item>
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>

          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className="olive-ctx-subtrigger">
              Align <CaretRight size={11} weight="bold" style={{ marginLeft: 'auto' }} />
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent className="olive-ctx-subcontent">
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().setTextAlign('left').run()}>
                  <TextAlignLeft size={12} weight="bold" />Left
                </ContextMenu.Item>
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().setTextAlign('center').run()}>
                  <TextAlignCenter size={12} weight="bold" />Center
                </ContextMenu.Item>
                <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().setTextAlign('right').run()}>
                  <TextAlignRight size={12} weight="bold" />Right
                </ContextMenu.Item>
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>

          <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleBlockquote().run()}>
            <Quotes size={12} weight="bold" />Blockquote
          </ContextMenu.Item>
          <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().toggleCodeBlock().run()}>
            <Code size={12} weight="bold" />Code block
          </ContextMenu.Item>

          <ContextMenu.Separator className="olive-ctx-separator" />

          <ContextMenu.Item className="olive-ctx-item" onSelect={() => editor?.chain().focus().clearNodes().unsetAllMarks().run()}>
            Clear formatting
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}

// ─── Main component ───────────────────────────────────────────────

export function TextField({ value, isEditing, onChange, onEditStart, onEditEnd }: Props) {
  const content = typeof value === 'string' ? value : ''

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false, heading: false }),
      FoldableHeading,
      Placeholder.configure({ placeholder: 'Start writing…' }),
      Link.configure({ openOnClick: !isEditing }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight.configure({ multicolor: true }),
      CodeBlockWithLanguage,
    ],
    content,
    editable: isEditing,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      handleDOMEvents: {
        blur: () => { onEditEnd?.(); return false },
      },
    },
  })

  React.useEffect(() => {
    editor?.setEditable(isEditing)
    if (isEditing) editor?.commands.focus()
  }, [editor, isEditing])

  React.useEffect(() => {
    if (editor && !isEditing && editor.getHTML() !== content) {
      editor.commands.setContent(content)
    }
  }, [editor, content, isEditing])

  const editorArea = (
    <div
      style={{
        padding: isEditing ? '0.625rem 0.75rem' : 0,
        cursor: isEditing ? 'text' : 'pointer',
        minHeight: '1.6em',
        fontFamily: 'var(--font-serif)',
        fontSize: '0.9375rem',
        lineHeight: 1.6,
        color: 'var(--color-text-primary)',
      }}
      onClick={() => { if (!isEditing) onEditStart?.() }}
    >
      <EditorContent editor={editor} />
    </div>
  )

  return (
    <div>
      {isEditing && editor && <Toolbar editor={editor} />}

      {editor && isEditing && (
        <BubbleMenu
          editor={editor}
          tippyOptions={{ duration: 100, placement: 'top-start', offset: [0, 8] }}
          shouldShow={({ editor, state }) => {
            const { selection } = state
            const { empty } = selection
            return !empty && !editor.isActive('codeBlock')
          }}
        >
          <BubbleBar editor={editor} />
        </BubbleMenu>
      )}

      {isEditing
        ? <EditorContextMenu editor={editor}>{editorArea}</EditorContextMenu>
        : editorArea
      }
    </div>
  )
}
