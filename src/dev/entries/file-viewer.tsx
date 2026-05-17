// src/dev/entries/file-viewer.tsx
import * as React from 'react'
import { FileViewer } from '@/primitives/file-viewer'

// ─── Demo content ─────────────────────────────────────────────────────────────

const MD_CONTENT = `# Olive Knowledge System

A **structured workspace** for research, thought, and craft.

---

## Core Concepts

Olive organises knowledge into *cards*, each representing a discrete unit of thought.
Cards live on a **board** and connect through typed fields.

### Field types

- Text — rich prose with WYSIWYG editing
- Number — numeric values with optional units
- Date — calendar-aware timestamps
- URL — validated web references
- Selection — single-choice from a defined set
- **File** — attach and preview documents

---

## Code Example

\`\`\`typescript
interface Card {
  id: string
  type: 'content' | 'process' | 'wiki'
  fields: Record<string, FieldValue>
  createdAt: Date
}
\`\`\`

## Blockquote

> The best tools disappear into the work itself. Olive aims to be *invisible infrastructure* for knowledge.

---

[Visit the project](https://example.com) · [Documentation](https://example.com/docs)
`

const TXT_CONTENT = `Olive Project Notes
===================
Date: 2026-05-16
Author: Research Team

OVERVIEW
--------
Olive is a knowledge-work board app built on a refined neo-brutalist aesthetic.
The design language uses warm parchment tones, flat offset shadows, and heritage
accent colours (amber, terracotta, aubergine, teal).

KEY DECISIONS
-------------
1. TipTap chosen for rich text editing (extensible, headless)
2. TanStack Router for type-safe navigation
3. Zustand for client state — no Redux overhead
4. Supabase for auth, DB, and storage
5. Framer Motion for spring-based animations

CURRENT PHASE
-------------
Phase 2: Shared Primitives
- Field dispatcher (all 9 types)
- CardShell with 3D flip
- MagicWandInput
- OverlayPanel (portal-rendered)
- OutputHistoryPanel
- CardLinkPicker (Fuse.js search)
- FileViewer (txt, md, pdf, html, csv, code)
`

const JSON_CONTENT = `{
  "project": "olive",
  "version": "0.1.0",
  "phase": 2,
  "stack": {
    "frontend": ["React 19", "TypeScript 5", "Vite 6"],
    "state": "Zustand 5",
    "routing": "TanStack Router v1",
    "editor": "TipTap 2",
    "styling": ["Tailwind CSS 4", "CSS custom properties"],
    "backend": "Supabase"
  },
  "tokens": {
    "colorPrimary": "#faf9f7",
    "colorText": "#1a1916",
    "fontSans": "Inter",
    "fontSerif": "Literata",
    "fontMono": "JetBrains Mono"
  },
  "fieldTypes": [
    "text", "number", "date", "url",
    "selection", "file", "web-result",
    "search-result", "card-link"
  ]
}
`

const CSV_CONTENT = `Name,Type,Phase,Status,Priority
Field,Primitive,2,Complete,High
CardShell,Primitive,2,Complete,High
MagicWandInput,Primitive,2,Complete,Medium
OverlayPanel,Primitive,2,Complete,High
OutputHistory,Primitive,2,Complete,Medium
CardLinkPicker,Primitive,2,Complete,Medium
FileViewer,Primitive,2,Complete,High
BoardView,Feature,3,Planned,Critical
StreamView,Feature,4,Planned,High
VaultTree,Feature,5,Planned,Medium
`

const PY_CONTENT = `# card_processor.py
# Processes Olive card exports for analysis.

from __future__ import annotations
from dataclasses import dataclass, field
from typing import Any, Literal
from datetime import datetime


FieldType = Literal[
    "text", "number", "date", "url",
    "selection", "file", "web-result",
    "search-result", "card-link",
]


@dataclass
class Card:
    id: str
    card_type: Literal["content", "process", "wiki"]
    fields: dict[str, Any] = field(default_factory=dict)
    created_at: datetime = field(default_factory=datetime.utcnow)

    def get_field(self, key: str, default: Any = None) -> Any:
        return self.fields.get(key, default)

    def set_field(self, key: str, value: Any) -> None:
        if value is None:
            self.fields.pop(key, None)
        else:
            self.fields[key] = value

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "type": self.card_type,
            "fields": self.fields,
            "created_at": self.created_at.isoformat(),
        }


def load_cards(data: list[dict[str, Any]]) -> list[Card]:
    """Deserialise a list of raw card dicts into Card objects."""
    return [
        Card(
            id=d["id"],
            card_type=d["type"],
            fields=d.get("fields", {}),
            created_at=datetime.fromisoformat(d["created_at"]),
        )
        for d in data
    ]
`

const HTML_CONTENT = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Olive Demo</title>
  <style>
    body { font-family: Georgia, serif; max-width: 640px; margin: 2rem auto; padding: 0 1.5rem; color: #1a1916; background: #faf9f7; line-height: 1.7; }
    h1 { font-size: 1.75rem; margin-bottom: 0.25rem; }
    .meta { color: #9c9a94; font-size: 0.875rem; margin-bottom: 1.5rem; font-family: monospace; }
    p { margin: 0.75rem 0; }
    blockquote { border-left: 3px solid #b87333; padding-left: 1rem; margin: 1rem 0; color: #5c5a55; font-style: italic; }
    code { background: #e8e5df; padding: 0.1em 0.3em; border-radius: 3px; font-size: 0.875em; }
    a { color: #2e7a6c; }
  </style>
</head>
<body>
  <h1>On Knowledge Systems</h1>
  <p class="meta">Olive Research Notes · 2026-05-16</p>
  <p>A good knowledge system should <strong>reduce cognitive friction</strong>, not introduce it. The best tools disappear into the work.</p>
  <blockquote>The filing cabinet was revolutionary not because it stored more, but because it made retrieval predictable.</blockquote>
  <p>Olive's card model draws on this: each card is a <code>unit of thought</code> with typed fields, not a free-form document. Structure enables search, connection, and automation.</p>
  <p>The three card types — <strong>Content</strong>, <strong>Process</strong>, and <strong>Wiki</strong> — map to the three modes of knowledge work: capturing, transforming, and referencing.</p>
  <p><a href="#">Read more →</a></p>
</body>
</html>
`

// ─── Demo tab types ───────────────────────────────────────────────────────────

type DemoType = 'markdown' | 'text' | 'json' | 'csv' | 'python' | 'html'

interface Demo {
  id: DemoType
  label: string
  filename: string
  content: string
  mime: string
}

const DEMOS: Demo[] = [
  { id: 'markdown', label: 'Markdown',   filename: 'notes.md',       content: MD_CONTENT,   mime: 'text/markdown' },
  { id: 'text',     label: 'Plain text', filename: 'project.txt',    content: TXT_CONTENT,  mime: 'text/plain' },
  { id: 'json',     label: 'JSON',       filename: 'config.json',    content: JSON_CONTENT, mime: 'application/json' },
  { id: 'csv',      label: 'CSV',        filename: 'roadmap.csv',    content: CSV_CONTENT,  mime: 'text/csv' },
  { id: 'python',   label: 'Python',     filename: 'processor.py',   content: PY_CONTENT,   mime: 'text/x-python' },
  { id: 'html',     label: 'HTML',       filename: 'article.html',   content: HTML_CONTENT, mime: 'text/html' },
]

function makeFile(demo: Demo): File {
  return new File([demo.content], demo.filename, { type: demo.mime })
}

// ─── Entry ────────────────────────────────────────────────────────────────────

export function FileViewerEntry() {
  const [activeId, setActiveId] = React.useState<DemoType>('markdown')
  const active = DEMOS.find(d => d.id === activeId)!
  const file = React.useMemo(() => makeFile(active), [active])

  const tabStyle = (id: DemoType): React.CSSProperties => ({
    fontFamily: 'var(--font-sans)',
    fontSize: '0.75rem',
    fontWeight: activeId === id ? 700 : 500,
    padding: '0.25rem 0.625rem',
    background: activeId === id ? 'var(--color-brand-amber)' : 'var(--color-background-secondary)',
    color: activeId === id ? '#fff' : 'var(--color-text-secondary)',
    border: activeId === id ? '2px solid var(--color-brand-amber)' : '2px solid var(--color-border-primary)',
    borderRadius: 'var(--border-radius-sm)',
    cursor: 'pointer',
    letterSpacing: '0.04em',
  })

  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
        FileViewer
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
        Reads and renders text, Markdown, JSON, CSV, Python, HTML, PDF, EPUB, and more from a <code>File</code> object.
      </p>

      {/* Type selector */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '1rem' }}>
        {DEMOS.map(d => (
          <button key={d.id} onClick={() => setActiveId(d.id)} style={tabStyle(d.id)}>
            {d.label}
          </button>
        ))}
      </div>

      {/* Viewer */}
      <FileViewer key={active.id} file={file} maxHeight="55vh" />

      {/* Meta */}
      <div style={{
        marginTop: '0.875rem',
        padding: '0.625rem 0.75rem',
        background: 'var(--color-background-secondary)',
        border: '1px solid var(--color-border-primary)',
        borderRadius: 'var(--border-radius-md)',
        display: 'flex',
        gap: '1.5rem',
        flexWrap: 'wrap',
      }}>
        {[
          ['Filename', active.filename],
          ['MIME type', active.mime],
          ['Size', `${(active.content.length / 1024).toFixed(1)} KB`],
          ['Lines', active.content.split('\n').length],
        ].map(([label, val]) => (
          <div key={String(label)}>
            <div style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '0.125rem' }}>
              {label}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8125rem', color: 'var(--color-text-primary)' }}>
              {val}
            </div>
          </div>
        ))}
      </div>

      {/* PDF note */}
      <div style={{
        marginTop: '0.75rem',
        padding: '0.625rem 0.75rem',
        background: 'var(--color-background-warning)',
        border: '1px solid var(--color-border-primary)',
        borderRadius: 'var(--border-radius-sm)',
        fontFamily: 'var(--font-sans)',
        fontSize: '0.8125rem',
        color: 'var(--color-text-warning)',
      }}>
        <strong>PDF / EPUB</strong> demos require an actual binary file — use <code>FileViewer</code> with a real <code>File</code> object from a file input.
        PDF uses native browser <code>&lt;embed&gt;</code>; HTML runs in a sandboxed <code>&lt;iframe&gt;</code>.
      </div>
    </div>
  )
}
