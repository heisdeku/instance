import {DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent} from '@dnd-kit/core'
import {SortableContext, useSortable, verticalListSortingStrategy} from '@dnd-kit/sortable'
import {CSS} from '@dnd-kit/utilities'
import {ArrowDownIcon} from '@sanity/icons/ArrowDown'
import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {ArrowUpIcon} from '@sanity/icons/ArrowUp'
import {CopyIcon} from '@sanity/icons/Copy'
import {DragHandleIcon} from '@sanity/icons/DragHandle'
import {TrashIcon} from '@sanity/icons/Trash'
import {Box, Button, Card, Flex, Stack, Text} from '@sanity/ui'
import {Tooltip} from '@sanity/ui/tooltip'
import type {Dispatch} from 'react'
import {isContainer, locate} from '../../core/tree'
import type {BlockNode, BoxNode} from '../../core/types'
import {NODE_LABELS} from './labels'
import type {EditorAction} from './state'

type Row = {node: BlockNode; depth: number}

function flatten(node: BlockNode, depth = 0): Row[] {
  return [{node, depth}, ...(isContainer(node) ? node.children.flatMap((child) => flatten(child, depth + 1)) : [])]
}

export function nodeLabel(node: BlockNode): string {
  if (node.name) return node.name
  if ((node.type === 'heading' || node.type === 'text') && node.text.kind === 'static') return node.text.value.slice(0, 32) || NODE_LABELS[node.type]
  return NODE_LABELS[node.type]
}

export function Layers({root, selectedId, dispatch}: {root: BoxNode; selectedId: string; dispatch: Dispatch<EditorAction>}) {
  const rows = flatten(root)
  const sensors = useSensors(useSensor(PointerSensor, {activationConstraint: {distance: 4}}))

  // Dropping on a row places the dragged node at that row's position, in that row's parent.
  const onDragEnd = ({active, over}: DragEndEvent) => {
    if (!over || active.id === over.id || over.id === root.id) return
    const target = locate(root, String(over.id))
    const source = locate(root, String(active.id))
    if (!target || !source) return
    const movingDown = source.parent.id === target.parent.id && source.index < target.index
    dispatch({type: 'move', id: String(active.id), parentId: target.parent.id, index: movingDown ? target.index + 1 : target.index})
  }

  const selectedLocation = locate(root, selectedId)
  const isRoot = selectedId === root.id

  return (
    <Stack gap={2}>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={rows.map((row) => row.node.id)} strategy={verticalListSortingStrategy}>
          <Stack gap={1}>
            {rows.map((row) => (
              <LayerRow
                key={row.node.id}
                row={row}
                selected={row.node.id === selectedId}
                draggable={row.node.id !== root.id}
                onSelect={() => dispatch({type: 'select', id: row.node.id})}
              />
            ))}
          </Stack>
        </SortableContext>
      </DndContext>
      {!isRoot && selectedLocation ? (
        <Card borderTop paddingTop={2}>
          <Flex gap={1} wrap="wrap">
            <Action icon={ArrowUpIcon} label="Move up" disabled={selectedLocation.index === 0}
              onClick={() => dispatch({type: 'move', id: selectedId, parentId: selectedLocation.parent.id, index: selectedLocation.index - 1})} />
            <Action icon={ArrowDownIcon} label="Move down" disabled={selectedLocation.index === selectedLocation.parent.children.length - 1}
              onClick={() => dispatch({type: 'move', id: selectedId, parentId: selectedLocation.parent.id, index: selectedLocation.index + 2})} />
            <Action icon={ArrowRightIcon} label="Move into the box above" onClick={() => dispatch({type: 'indent', id: selectedId})} />
            <Action icon={ArrowLeftIcon} label="Move out of this box" onClick={() => dispatch({type: 'outdent', id: selectedId})} />
            <Action icon={CopyIcon} label="Duplicate" onClick={() => dispatch({type: 'duplicate', id: selectedId})} />
            <Action icon={TrashIcon} label="Delete" tone="critical" onClick={() => dispatch({type: 'remove', id: selectedId})} />
          </Flex>
        </Card>
      ) : null}
    </Stack>
  )
}

function LayerRow({row, selected, draggable, onSelect}: {row: Row; selected: boolean; draggable: boolean; onSelect: () => void}) {
  const {attributes, listeners, setNodeRef, transform, transition, isDragging} = useSortable({id: row.node.id, disabled: !draggable})
  return (
    <Card
      ref={setNodeRef}
      radius={2}
      padding={2}
      tone={selected ? 'primary' : 'default'}
      pressed={selected}
      onClick={onSelect}
      style={{
        paddingLeft: 8 + row.depth * 14,
        cursor: 'pointer',
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      data-testid={`instance-layer-${row.node.id}`}
    >
      <Flex align="center" gap={2}>
        {draggable ? (
          <Box {...attributes} {...listeners} style={{cursor: 'grab', display: 'flex'}} aria-label="Drag to reorder">
            <Text size={1} muted>
              <DragHandleIcon />
            </Text>
          </Box>
        ) : null}
        <Text size={1} textOverflow="ellipsis" weight={selected ? 'semibold' : 'regular'}>
          {nodeLabel(row.node)}
        </Text>
        <Text size={0} muted>
          {NODE_LABELS[row.node.type]}
        </Text>
      </Flex>
    </Card>
  )
}

function Action(props: {icon: typeof TrashIcon; label: string; onClick: () => void; disabled?: boolean; tone?: 'critical'}) {
  return (
    <Tooltip content={<Text size={1}>{props.label}</Text>} padding={2} portal>
      <Button mode="bleed" icon={props.icon} aria-label={props.label} onClick={props.onClick} disabled={props.disabled} tone={props.tone} />
    </Tooltip>
  )
}
