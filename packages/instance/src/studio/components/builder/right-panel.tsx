import {useState} from 'react'
import {Eye, Redo3, Undo3} from 'reicon-react'
import {IntentLink} from 'sanity/router'
import type {BlockNode, BoxNode, Breakpoint, Slot} from '#instance/core/types'
import {BreakpointSwitch} from '#instance/studio/components/builder/breakpoint-switch'
import {ButtonVariantsSection} from '#instance/studio/components/builder/button-variants-section'
import {EffectsSection} from '#instance/studio/components/builder/effects-section'
import {InspectorSection} from '#instance/studio/components/builder/inspector-section'
import {InteractionsSection} from '#instance/studio/components/builder/interactions-section'
import {NodeInspector} from '#instance/studio/components/builder/node-inspector'
import {SlotsPanel} from '#instance/studio/components/builder/slots-panel'
import {StateEditingBanner} from '#instance/studio/components/builder/state-editing-banner'
import {StyleInspector} from '#instance/studio/components/builder/style-inspector'
import {ThumbnailSection} from '#instance/studio/components/builder/thumbnail-section'
import {VariantsSection} from '#instance/studio/components/builder/variants-section'
import {Tabs, TabsContent, TabsList, TabsTrigger} from '#instance/studio/components/ui/tabs'
import {Tooltip, TooltipContent, TooltipTrigger} from '#instance/studio/components/ui/tooltip'
import {NODE_LABELS} from '#instance/studio/helpers/labels'
import {NODE_ICONS, ROOT_ICON} from '#instance/studio/helpers/node-icons'
import {nodeLabel} from '#instance/studio/helpers/node-label'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'
import {useInspectedStyle} from '#instance/studio/hooks/use-inspected-style'
import type {ReviewStatus} from '#instance/studio/schema/schema'
import {DEFINITION_TYPE} from '#instance/studio/schema-names'
import type {StoredImage} from '#instance/studio/types'
import {cn} from '#instance/studio/utils/cn'

type Tab = 'design' | 'fields'

const STATUS_TONE: Partial<Record<ReviewStatus, string>> = {
  approved: 'text-success',
  inReview: 'text-caution',
  changesRequested: 'text-critical',
}

function tagOf(node: BlockNode): string {
  switch (node.type) {
    case 'box':
    case 'repeater':
      return `<${node.tag}>`
    case 'heading':
      return `<h${node.level}>`
    case 'text':
      return '<p>'
    case 'image':
      return '<img>'
    case 'button':
      return '<a>'
    case 'divider':
      return '<hr>'
    default:
      return NODE_LABELS[node.type]
  }
}

export function RightPanel({
  id,
  root,
  node,
  slots,
  breakpoint,
  status,
  statusLabel,
  saved,
  canUndo,
  canRedo,
  onPreview,
  thumbnail,
}: {
  id: string
  root: BoxNode
  node: BlockNode
  slots: Slot[]
  breakpoint: Breakpoint
  status: ReviewStatus
  statusLabel: string
  saved: boolean
  canUndo: boolean
  canRedo: boolean
  onPreview: () => void
  thumbnail?: StoredImage
}) {
  const [tab, setTab] = useState<Tab>('design')
  const undo = useEditorStore((state) => state.undo)
  const redo = useEditorStore((state) => state.redo)
  const update = useEditorStore((state) => state.update)
  const setBreakpoint = useEditorStore((state) => state.setBreakpoint)
  const Icon = node.id === root.id ? ROOT_ICON : NODE_ICONS[node.type]
  const {styled, variant} = useInspectedStyle(root, node)

  return (
    <aside className="flex min-h-0 flex-col border-l border-line bg-paper">
      <header className="flex h-11 shrink-0 items-center gap-1 border-b border-line px-3">
        <span
          className="flex h-6 min-w-0 items-center gap-1.5 rounded-full bg-raised px-2 text-[11px] font-medium text-ink"
          title="Review status"
        >
          <span className={cn('size-1.5 shrink-0 rounded-full bg-current', STATUS_TONE[status] ?? 'text-faint')} />
          <span className="truncate">{statusLabel}</span>
        </span>
        <span className="flex-1" />
        <span className="mr-1 text-[11px] text-muted" data-testid="instance-save-state">
          {saved ? 'Saved' : 'Saving…'}
        </span>
        <BarButton label="Undo" shortcut="⌘Z" disabled={!canUndo} onClick={undo}>
          <Undo3 size={14} />
        </BarButton>
        <BarButton label="Redo" shortcut="⇧⌘Z" disabled={!canRedo} onClick={redo}>
          <Redo3 size={14} />
        </BarButton>
        <BarButton label="Preview" shortcut="⇧Space" onClick={onPreview}>
          <Eye size={14} />
        </BarButton>
        <IntentLink
          intent="edit"
          params={{id, type: DEFINITION_TYPE}}
          title="Submit for review, approve or request changes"
          className="ml-1 flex h-7 items-center rounded-md bg-accent px-2.5 text-xs font-medium text-on-accent no-underline hover:bg-accent/90"
        >
          Review
        </IntentLink>
      </header>

      <Tabs value={tab} onValueChange={(value: Tab) => setTab(value)} className="min-h-0 flex-1 gap-0">
        <div className="flex h-9 shrink-0 items-center px-2">
          <TabsList variant="pill">
            <TabsTrigger value="design">Design</TabsTrigger>
            <TabsTrigger value="fields">
              Fields
              <span className="text-muted tabular-nums">{slots.length}</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="design" className="instance-scroll min-h-0 overflow-auto border-t border-line">
          <div className="flex h-10 items-center gap-2 border-b border-line px-3">
            <Icon size={14} className="shrink-0 text-muted" />
            <input
              key={node.id}
              aria-label="Layer name"
              defaultValue={node.name ?? ''}
              placeholder={nodeLabel({...node, name: undefined})}
              onChange={(event) => {
                const name = event.currentTarget.value
                update(node.id, (n) => ({...n, name: name || undefined}))
              }}
              className="h-7 min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-1 font-[inherit] text-xs font-medium text-ink outline-none placeholder:text-ink hover:border-line-strong focus-visible:border-faint"
            />
            <span className="shrink-0 rounded bg-raised px-1.5 py-0.5 font-mono text-[11px] text-muted">
              {tagOf(node)}
            </span>
          </div>
          <div className="border-b border-line px-3 py-3">
            <BreakpointSwitch value={breakpoint} onChange={setBreakpoint} />
          </div>
          <StateEditingBanner root={root} node={node} />
          <div key={node.id}>
            <InspectorSection title={node.type === 'box' || node.type === 'repeater' ? 'Element' : 'Content'}>
              <NodeInspector root={root} node={node} slots={slots} />
            </InspectorSection>
            {node.id === root.id ? <ThumbnailSection id={id} thumbnail={thumbnail} /> : null}
            {node.type === 'button' ? <ButtonVariantsSection node={node} /> : null}
            <StyleInspector key={variant?._key ?? 'default'} node={styled} breakpoint={breakpoint} />
            {node.type === 'box' ? <VariantsSection node={node} /> : null}
            <InteractionsSection root={root} node={node} />
            <EffectsSection node={node} />
          </div>
        </TabsContent>
        <TabsContent value="fields" className="instance-scroll min-h-0 overflow-auto border-t border-line">
          <SlotsPanel slots={slots} />
        </TabsContent>
      </Tabs>
    </aside>
  )
}

function BarButton({
  label,
  shortcut,
  pressed,
  disabled,
  onClick,
  children,
}: {
  label: string
  shortcut?: string
  pressed?: boolean
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={label}
            aria-pressed={pressed}
            disabled={disabled}
            onClick={onClick}
            className={cn(
              'flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent',
              pressed && 'bg-active text-ink',
            )}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>
        {label}
        {shortcut ? <span className="text-faint">{shortcut}</span> : null}
      </TooltipContent>
    </Tooltip>
  )
}
