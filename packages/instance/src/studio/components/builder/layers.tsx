import {closestCenter, DndContext, type DragEndEvent, PointerSensor, useSensor, useSensors} from '@dnd-kit/core'
import {SortableContext, verticalListSortingStrategy} from '@dnd-kit/sortable'
import {useState} from 'react'
import {isContainer} from '#instance/core/helpers/is-container'
import {locate} from '#instance/core/helpers/locate'
import type {BlockNode, BoxNode, Slot} from '#instance/core/types'
import {LayerMenu} from '#instance/studio/components/builder/layer-menu'
import {LayerRow} from '#instance/studio/components/builder/layer-row'
import {ContextMenu, ContextMenuTrigger} from '#instance/studio/components/ui/context-menu'
import {flattenLayers} from '#instance/studio/helpers/flatten-layers'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'

export function Layers({root, selectedId, slots}: {root: BoxNode; selectedId: string; slots: Slot[]}) {
  const select = useEditorStore((state) => state.select)
  const move = useEditorStore((state) => state.move)
  const duplicate = useEditorStore((state) => state.duplicate)
  const remove = useEditorStore((state) => state.remove)
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set())
  const sensors = useSensors(useSensor(PointerSensor, {activationConstraint: {distance: 4}}))

  const rows = []
  let hiddenBelow = Number.POSITIVE_INFINITY
  for (const row of flattenLayers(root)) {
    if (row.depth > hiddenBelow) continue
    hiddenBelow = collapsed.has(row.node.id) ? row.depth : Number.POSITIVE_INFINITY
    rows.push(row)
  }

  const toggle = (id: string) => {
    const next = new Set(collapsed)
    if (!next.delete(id)) next.add(id)
    setCollapsed(next)
  }

  const onDragEnd = ({active, over}: DragEndEvent) => {
    if (!over || active.id === over.id || over.id === root.id) return
    const target = locate(root, String(over.id))
    const source = locate(root, String(active.id))
    if (!target || !source) return
    const movingDown = source.parent.id === target.parent.id && source.index < target.index
    move(String(active.id), target.parent.id, movingDown ? target.index + 1 : target.index)
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={rows.map((row) => row.node.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-0.5 px-2">
          {rows.map((row) => (
            <ContextMenu key={row.node.id}>
              <ContextMenuTrigger onContextMenu={() => select(row.node.id)}>
                <LayerRow
                  row={row}
                  isRoot={row.node.id === root.id}
                  selected={row.node.id === selectedId}
                  expanded={
                    isContainer(row.node) && row.node.children.length > 0 ? !collapsed.has(row.node.id) : undefined
                  }
                  detail={repeatsOver(row.node, slots)}
                  onToggle={() => toggle(row.node.id)}
                  onSelect={() => select(row.node.id)}
                  onDuplicate={() => duplicate(row.node.id)}
                  onDelete={() => remove(row.node.id)}
                />
              </ContextMenuTrigger>
              <LayerMenu root={root} id={row.node.id} />
            </ContextMenu>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

function repeatsOver(node: BlockNode, slots: Slot[]): string | undefined {
  if (node.type !== 'repeater') return undefined
  const list = slots.find((slot) => slot.name === node.slot)
  return list ? `each ${list.title}` : 'no list chosen'
}
