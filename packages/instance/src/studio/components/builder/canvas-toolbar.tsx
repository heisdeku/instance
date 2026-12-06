import type {ReactElement, ReactNode} from 'react'
import {Component, CursorSquare, ElementPlus, Hand} from 'reicon-react'
import type {NodeType} from '#instance/core/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '#instance/studio/components/ui/dropdown-menu'
import {Toolbar, ToolbarButton, ToolbarSeparator} from '#instance/studio/components/ui/toolbar'
import {Tooltip, TooltipContent, TooltipTrigger} from '#instance/studio/components/ui/tooltip'
import {INSERT_DRAG_TYPE} from '#instance/studio/helpers/drop-target'
import {NODE_LABELS} from '#instance/studio/helpers/labels'
import {NODE_ICONS} from '#instance/studio/helpers/node-icons'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'
import {cn} from '#instance/studio/utils/cn'

export type Tool = 'select' | 'hand'

export const INSERT_SHORTCUTS: Partial<Record<NodeType, string>> = {box: 'B', text: 'T', image: 'I', button: 'L'}

const PRIMARY: NodeType[] = ['box', 'text', 'image']

const MENU: {title: string; types: NodeType[]}[] = [
  {title: 'Layout', types: ['box', 'repeater', 'divider']},
  {title: 'Content', types: ['heading', 'text', 'richText', 'image', 'icon', 'button', 'rating']},
  {title: 'Carousel and tabs', types: ['control', 'counter']},
]

const BUTTON = 'size-8 rounded-lg border-0 bg-transparent p-0 text-ink/80 hover:bg-hover hover:text-ink'

export function CanvasToolbar({
  tool,
  onTool,
  onAdd,
}: {
  tool: Tool
  onTool: (tool: Tool) => void
  onAdd: (type: NodeType) => void
}) {
  const addComponent = useEditorStore((state) => state.addComponent)
  const components = Object.keys(useInstanceConfig().components)
  return (
    <Toolbar aria-label="Canvas tools" className="gap-0.5 rounded-xl border-line bg-paper p-1 shadow-(--shadow-menu)">
      <Tip
        label="Select"
        shortcut="V"
        render={
          <ToolbarButton
            aria-label="Select"
            aria-pressed={tool === 'select'}
            className={cn(BUTTON, tool === 'select' && 'bg-active text-ink')}
            onClick={() => onTool('select')}
          />
        }
      >
        <CursorSquare size={16} />
      </Tip>
      <Tip
        label="Hand"
        shortcut="H"
        render={
          <ToolbarButton
            aria-label="Hand"
            aria-pressed={tool === 'hand'}
            className={cn(BUTTON, tool === 'hand' && 'bg-active text-ink')}
            onClick={() => onTool('hand')}
          />
        }
      >
        <Hand size={16} />
      </Tip>
      <ToolbarSeparator orientation="vertical" className="mx-1 h-5 bg-line-strong" />
      {PRIMARY.map((type) => {
        const Icon = NODE_ICONS[type]
        return (
          <Tip
            key={type}
            label={NODE_LABELS[type]}
            shortcut={INSERT_SHORTCUTS[type]}
            render={
              <ToolbarButton
                aria-label={`Add ${NODE_LABELS[type].toLowerCase()}`}
                data-testid={`instance-add-${type}`}
                className={BUTTON}
                onClick={() => onAdd(type)}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData(INSERT_DRAG_TYPE, type)
                  event.dataTransfer.effectAllowed = 'copy'
                }}
              />
            }
          >
            <Icon size={16} />
          </Tip>
        )
      })}
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger
            render={<DropdownMenuTrigger render={<ToolbarButton aria-label="Add a layer" className={BUTTON} />} />}
          >
            <ElementPlus size={16} />
          </TooltipTrigger>
          <TooltipContent>Add a layer</TooltipContent>
        </Tooltip>
        <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-60">
          {MENU.map((group, index) => (
            <DropdownMenuGroup key={group.title}>
              {index ? <DropdownMenuSeparator /> : null}
              <DropdownMenuLabel>{group.title}</DropdownMenuLabel>
              {group.types.map((type) => {
                const Icon = NODE_ICONS[type]
                return (
                  <DropdownMenuItem key={type} onClick={() => onAdd(type)}>
                    <Icon size={16} />
                    {NODE_LABELS[type]}
                    {INSERT_SHORTCUTS[type] ? (
                      <DropdownMenuShortcut>{INSERT_SHORTCUTS[type]}</DropdownMenuShortcut>
                    ) : null}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
          ))}
          {components.length ? (
            <DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Your site</DropdownMenuLabel>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Component size={16} />
                  Components
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-52">
                  {components.map((name) => (
                    <DropdownMenuItem key={name} onClick={() => addComponent(name)}>
                      {name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuGroup>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </Toolbar>
  )
}

function Tip({
  label,
  shortcut,
  render,
  children,
}: {
  label: string
  shortcut?: string
  render: ReactElement
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={render}>{children}</TooltipTrigger>
      <TooltipContent>
        {label}
        {shortcut ? <span className="text-faint">{shortcut}</span> : null}
      </TooltipContent>
    </Tooltip>
  )
}
