import {locate} from '#instance/core/helpers/locate'
import type {BoxNode} from '#instance/core/types'
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
} from '#instance/studio/components/ui/context-menu'
import {useEditorStore} from '#instance/studio/hooks/use-editor-store'

export function LayerMenu({root, id}: {root: BoxNode; id: string}) {
  const select = useEditorStore((state) => state.select)
  const move = useEditorStore((state) => state.move)
  const indent = useEditorStore((state) => state.indent)
  const outdent = useEditorStore((state) => state.outdent)
  const duplicate = useEditorStore((state) => state.duplicate)
  const remove = useEditorStore((state) => state.remove)
  const location = locate(root, id)

  if (!location) {
    return (
      <ContextMenuContent className="w-52">
        <ContextMenuItem disabled>The block itself can’t be moved or deleted</ContextMenuItem>
      </ContextMenuContent>
    )
  }
  const {parent, index} = location
  return (
    <ContextMenuContent className="w-52">
      <ContextMenuItem onClick={() => duplicate(id)}>
        Duplicate
        <ContextMenuShortcut>⌘D</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem onClick={() => select(parent.id)}>
        Select parent
        <ContextMenuShortcut>Esc</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem disabled={index === 0} onClick={() => move(id, parent.id, index - 1)}>
        Move up
      </ContextMenuItem>
      <ContextMenuItem disabled={index === parent.children.length - 1} onClick={() => move(id, parent.id, index + 2)}>
        Move down
      </ContextMenuItem>
      <ContextMenuItem onClick={() => indent(id)}>Move into the box above</ContextMenuItem>
      <ContextMenuItem disabled={parent.id === root.id} onClick={() => outdent(id)}>
        Move out of {parent.name ?? 'its box'}
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem variant="destructive" onClick={() => remove(id)}>
        Delete
        <ContextMenuShortcut>⌫</ContextMenuShortcut>
      </ContextMenuItem>
    </ContextMenuContent>
  )
}
