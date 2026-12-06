import {useSortable} from '@dnd-kit/sortable'
import {CSS} from '@dnd-kit/utilities'
import {AngleDown, AngleRight, Copy3, Trash3} from 'reicon-react'
import type {LayerRowModel} from '#instance/studio/helpers/flatten-layers'
import {NODE_ICONS, ROOT_ICON} from '#instance/studio/helpers/node-icons'
import {nodeLabel} from '#instance/studio/helpers/node-label'
import {cn} from '#instance/studio/utils/cn'

export function LayerRow({
  row,
  isRoot,
  selected,
  expanded,
  detail,
  onToggle,
  onSelect,
  onDuplicate,
  onDelete,
}: {
  row: LayerRowModel
  isRoot: boolean
  selected: boolean
  expanded: boolean | undefined
  detail?: string
  onToggle: () => void
  onSelect: () => void
  onDuplicate: () => void
  onDelete: () => void
}) {
  const {attributes, listeners, setNodeRef, transform, transition, isDragging} = useSortable({
    id: row.node.id,
    disabled: isRoot,
  })
  const Icon = isRoot ? ROOT_ICON : NODE_ICONS[row.node.type]
  const Chevron = expanded ? AngleDown : AngleRight
  return (
    <div
      ref={setNodeRef}
      data-testid={`instance-layer-${row.node.id}`}
      className={cn(
        'group/layer relative flex h-7 items-center rounded-md text-xs',
        selected ? 'bg-select/25 text-ink' : 'text-ink/90 hover:bg-hover',
      )}
      style={{
        paddingLeft: 4 + row.depth * 12,
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      <span className="flex size-4 shrink-0 items-center justify-center">
        {expanded === undefined ? null : (
          <button
            type="button"
            aria-label={expanded ? 'Collapse' : 'Expand'}
            onClick={onToggle}
            className="flex size-4 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-muted hover:text-ink"
          >
            <Chevron size={10} />
          </button>
        )}
      </span>
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-disabled={false}
        aria-pressed={selected}
        onClick={onSelect}
        className="flex h-full min-w-0 flex-1 cursor-default items-center gap-1.5 border-0 bg-transparent p-0 pr-1 text-left font-[inherit] text-inherit outline-none"
      >
        <Icon size={14} className={cn('shrink-0', selected ? 'text-ink' : 'text-muted')} />
        <span className="min-w-0 flex-1 truncate">
          {nodeLabel(row.node)}
          {detail ? <span className="ml-1.5 text-[11px] text-faint">{detail}</span> : null}
        </span>
      </button>
      {isRoot ? null : (
        <span className="hidden shrink-0 items-center gap-0.5 pr-1 group-focus-within/layer:flex group-hover/layer:flex">
          <RowAction label="Duplicate" onClick={onDuplicate}>
            <Copy3 size={12} />
          </RowAction>
          <RowAction label="Delete" onClick={onDelete}>
            <Trash3 size={12} />
          </RowAction>
        </span>
      )}
    </div>
  )
}

function RowAction({label, onClick, children}: {label: string; onClick: () => void; children: React.ReactNode}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex size-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-muted hover:bg-active hover:text-ink"
    >
      {children}
    </button>
  )
}
