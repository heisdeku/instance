import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
} from '#instance/studio/components/ui/context-menu'

export function CanvasMenu(props: {
  finalFocus: () => HTMLElement | false | null
  isRoot: boolean
  canEditText: boolean
  onEditText: () => void
  onDuplicate: () => void
  onSelectParent: () => void
  onIndent: () => void
  onOutdent: () => void
  onDelete: () => void
  onZoomToSelection: () => void
  onZoomToFit: () => void
  onZoomReset: () => void
}) {
  return (
    <ContextMenuContent finalFocus={props.finalFocus} className="min-w-52">
      {props.canEditText ? (
        <ContextMenuItem onClick={props.onEditText}>
          Edit text
          <ContextMenuShortcut>↵</ContextMenuShortcut>
        </ContextMenuItem>
      ) : null}
      <ContextMenuItem disabled={props.isRoot} onClick={props.onDuplicate}>
        Duplicate
        <ContextMenuShortcut>⌘D</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem disabled={props.isRoot} onClick={props.onSelectParent}>
        Select parent
        <ContextMenuShortcut>Esc</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem disabled={props.isRoot} onClick={props.onIndent}>
        Move into previous layer
      </ContextMenuItem>
      <ContextMenuItem disabled={props.isRoot} onClick={props.onOutdent}>
        Move out of parent
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem onClick={props.onZoomToSelection}>
        Zoom to selection
        <ContextMenuShortcut>⇧2</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem onClick={props.onZoomToFit}>
        Zoom to fit
        <ContextMenuShortcut>⇧1</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem onClick={props.onZoomReset}>
        Zoom to 100%
        <ContextMenuShortcut>⇧0</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem variant="destructive" disabled={props.isRoot} onClick={props.onDelete}>
        Delete
        <ContextMenuShortcut>⌫</ContextMenuShortcut>
      </ContextMenuItem>
    </ContextMenuContent>
  )
}
