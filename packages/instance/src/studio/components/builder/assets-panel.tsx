import {useState} from 'react'
import {Component} from 'reicon-react'
import type {NodeType} from '#instance/core/types'
import {PanelGroup} from '#instance/studio/components/builder/panel-group'
import {PanelSearch} from '#instance/studio/components/builder/panel-search'
import {INSERT_DRAG_TYPE} from '#instance/studio/helpers/drop-target'
import {NODE_DESCRIPTIONS, NODE_LABELS} from '#instance/studio/helpers/labels'
import {NODE_ICONS} from '#instance/studio/helpers/node-icons'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'
import {useInstanceConfig} from '#instance/studio/hooks/use-instance-config'

const ELEMENTS: NodeType[] = [
  'box',
  'heading',
  'text',
  'richText',
  'image',
  'button',
  'icon',
  'rating',
  'divider',
  'repeater',
  'control',
  'counter',
]

export function AssetsPanel() {
  const add = useEditorStore((state) => state.add)
  const addComponent = useEditorStore((state) => state.addComponent)
  const {components} = useInstanceConfig()
  const [query, setQuery] = useState('')
  const matches = (label: string) => label.toLowerCase().includes(query.trim().toLowerCase())
  const elements = ELEMENTS.filter((type) => matches(`${NODE_LABELS[type]} ${NODE_DESCRIPTIONS[type]}`))
  const componentNames = Object.keys(components).filter(matches)

  return (
    <div className="flex flex-col gap-1 pb-3">
      <PanelSearch value={query} onChange={setQuery} placeholder="Search elements and components" />
      <PanelGroup title="Elements" count={elements.length}>
        <div className="flex flex-col gap-0.5 px-2 pb-2">
          {elements.map((type) => {
            const Icon = NODE_ICONS[type]
            return (
              <button
                key={type}
                type="button"
                draggable
                data-testid={`instance-asset-${type}`}
                title="Click to add, or drag onto the canvas"
                onClick={() => add(type)}
                onDragStart={(event) => {
                  event.dataTransfer.setData(INSERT_DRAG_TYPE, type)
                  event.dataTransfer.effectAllowed = 'copy'
                }}
                className="flex cursor-grab items-start gap-2.5 rounded-md border-0 bg-transparent px-2 py-2 text-left font-[inherit] hover:bg-hover"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-raised text-muted">
                  <Icon size={15} />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-xs font-medium text-ink">{NODE_LABELS[type]}</span>
                  <span className="text-[11px] leading-4 text-faint">{NODE_DESCRIPTIONS[type]}</span>
                </span>
              </button>
            )
          })}
        </div>
      </PanelGroup>
      <PanelGroup title="Components" count={componentNames.length}>
        {componentNames.length === 0 ? (
          <p className="px-4 pb-2 text-[11px] leading-4 text-faint">
            {Object.keys(components).length === 0
              ? 'No components yet. Pass `components` to instance() to build with your site’s own.'
              : 'No components match.'}
          </p>
        ) : (
          <div className="flex flex-col gap-0.5 px-2">
            {componentNames.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => addComponent(name)}
                className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-2 text-left font-[inherit] text-xs text-ink hover:bg-hover"
              >
                <Component size={14} className="shrink-0 text-component" />
                <span className="truncate">{name}</span>
              </button>
            ))}
          </div>
        )}
      </PanelGroup>
    </div>
  )
}
