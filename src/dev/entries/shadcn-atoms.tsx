// src/dev/entries/shadcn-atoms.tsx
import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'

function AtomCard({ title, description, bg, children }: { title: string; description?: string; bg?: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        background: bg ?? 'var(--color-background-secondary)',
        border: '2px solid var(--color-text-secondary)',
        borderRadius: 'var(--border-radius-md)',
        boxShadow: 'var(--shadow-card)',
        padding: '1.25rem',
        marginBottom: '1.5rem',
      }}
    >
      <div style={{ marginBottom: '0.875rem' }}>
        <p style={{ fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-sans)' }}>
          {title}
        </p>
        {description && (
          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: 2, fontFamily: 'var(--font-sans)' }}>
            {description}
          </p>
        )}
      </div>
      <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {children}
      </div>
    </div>
  )
}

export function ShadcnAtomsEntry() {
  return (
    <div style={{ fontFamily: 'var(--font-sans)', maxWidth: 720 }}>
      <h1 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.375rem' }}>
        Shadcn Atoms
      </h1>
      <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
        All variants use the Olive heritage palette. Click buttons to see the press effect.
      </p>

      <AtomCard title="Button" description="Primary is copper amber · Destructive is terracotta · Secondary and Ghost are warm linen tones">
        <Button variant="default">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button disabled>Disabled</Button>
      </AtomCard>

      <AtomCard title="Badge" description="Same semantic colour mapping as Button">
        <Badge variant="default">Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="destructive">Destructive</Badge>
      </AtomCard>

      <AtomCard title="Input">
        <Input placeholder="Placeholder text" style={{ width: 220 }} />
        <Input defaultValue="Filled value" style={{ width: 220 }} />
        <Input disabled placeholder="Disabled" style={{ width: 220 }} />
      </AtomCard>

      <AtomCard title="Textarea">
        <Textarea placeholder="Enter text here..." style={{ width: 320 }} />
      </AtomCard>

      <AtomCard title="Select">
        <Select>
          <SelectTrigger style={{ width: 200 }}>
            <SelectValue placeholder="Choose an option" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
            <SelectItem value="cherry">Cherry</SelectItem>
          </SelectContent>
        </Select>
      </AtomCard>

      <AtomCard title="Tabs">
        <Tabs defaultValue="tab1" style={{ width: '100%' }}>
          <TabsList>
            <TabsTrigger value="tab1">Overview</TabsTrigger>
            <TabsTrigger value="tab2">Activity</TabsTrigger>
            <TabsTrigger value="tab3">Archive</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1">
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', padding: '0.75rem 0' }}>Overview content goes here.</p>
          </TabsContent>
          <TabsContent value="tab2">
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', padding: '0.75rem 0' }}>Activity feed goes here.</p>
          </TabsContent>
          <TabsContent value="tab3">
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', padding: '0.75rem 0' }}>Archived items go here.</p>
          </TabsContent>
        </Tabs>
      </AtomCard>

      <AtomCard title="Separator">
        <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 12, color: 'var(--color-text-tertiary)', marginBottom: 8 }}>Horizontal</p>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 8 }}>Above the line</p>
              <Separator />
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 8 }}>Below the line</p>
            </div>
            <div>
              <p style={{ fontSize: 12, color: 'var(--color-text-tertiary)', marginBottom: 8 }}>Vertical</p>
              <div style={{ display: 'flex', height: 40, alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>Left</span>
                <Separator orientation="vertical" />
                <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>Right</span>
              </div>
            </div>
          </div>
        </div>
      </AtomCard>

      <AtomCard title="Skeleton" description="Loading placeholder — watch the pulse" bg="var(--color-background-primary)">
        <div style={{ display: 'flex', gap: 12, width: '100%' }}>
          <Skeleton style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
            <Skeleton style={{ width: '60%', height: 14 }} />
            <Skeleton style={{ width: '90%', height: 12 }} />
            <Skeleton style={{ width: '75%', height: 12 }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', marginTop: 4 }}>
          <Skeleton style={{ width: '100%', height: 80, borderRadius: 'var(--border-radius-md)' }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <Skeleton style={{ width: 64, height: 24, borderRadius: 'var(--border-radius-sm)' }} />
            <Skeleton style={{ width: 48, height: 24, borderRadius: 'var(--border-radius-sm)' }} />
          </div>
        </div>
      </AtomCard>

      <AtomCard title="Avatar">
        <Avatar>
          <AvatarImage src="https://github.com/shadcn.png" alt="shadcn" />
          <AvatarFallback>SC</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>JC</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>OL</AvatarFallback>
        </Avatar>
      </AtomCard>

      <AtomCard title="ScrollArea" description="Custom scrollbar on muted linen surface">
        <ScrollArea style={{ width: 300, height: 120, border: '1px solid var(--color-border-primary)', borderRadius: 'var(--border-radius-md)', padding: '0.75rem' }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <p key={i} style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 6 }}>
              Item {i + 1} — some content to fill the scroll area
            </p>
          ))}
        </ScrollArea>
      </AtomCard>

      <AtomCard title="Tooltip">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">Hover me</Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Tooltip on warm parchment</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </AtomCard>

      <AtomCard title="Popover">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">Open popover</Button>
          </PopoverTrigger>
          <PopoverContent style={{ width: 260 }}>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, color: 'var(--color-text-primary)' }}>Floating panel</p>
            <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Popovers anchor to a trigger. Use for forms, pickers, or contextual detail.
            </p>
          </PopoverContent>
        </Popover>
      </AtomCard>

      <AtomCard title="Dialog">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm action</DialogTitle>
              <DialogDescription>
                This will permanently remove the item from your vault. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <Button variant="outline" size="sm">Cancel</Button>
              <Button variant="destructive" size="sm">Delete</Button>
            </div>
          </DialogContent>
        </Dialog>
      </AtomCard>

      <AtomCard title="Sheet">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">Open sheet</Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Card settings</SheetTitle>
              <SheetDescription>
                Slide-in panels for settings, detail views, and secondary navigation.
              </SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </AtomCard>

      <AtomCard title="DropdownMenu">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">Actions ↓</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Card actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => console.log('edit')}>Edit card</DropdownMenuItem>
            <DropdownMenuItem onClick={() => console.log('duplicate')}>Duplicate</DropdownMenuItem>
            <DropdownMenuItem onClick={() => console.log('move')}>Move to stream</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => console.log('delete')}
              style={{ color: 'var(--color-brand-terracotta)' }}
            >
              Delete card
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </AtomCard>

      <AtomCard title="ContextMenu" description="Right-click the dashed area below">
        <ContextMenu>
          <ContextMenuTrigger>
            <div
              style={{
                width: 260,
                height: 80,
                border: '1px dashed var(--color-border-primary)',
                borderRadius: 'var(--border-radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                color: 'var(--color-text-tertiary)',
                fontFamily: 'var(--font-sans)',
                userSelect: 'none',
              }}
            >
              Right-click to open context menu
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem onClick={() => console.log('open')}>Open</ContextMenuItem>
            <ContextMenuItem onClick={() => console.log('rename')}>Rename</ContextMenuItem>
            <ContextMenuItem
              onClick={() => console.log('delete')}
              style={{ color: 'var(--color-brand-terracotta)' }}
            >
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </AtomCard>
    </div>
  )
}
