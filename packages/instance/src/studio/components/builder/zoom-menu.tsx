import {AngleDown} from 'reicon-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '#instance/studio/components/ui/dropdown-menu'

export function ZoomMenu({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
  onFit,
}: {
  zoom: number
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
  onFit: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Zoom ${Math.round(zoom * 100)}%`}
        className="flex h-7 cursor-pointer items-center gap-1 rounded-md border border-line bg-paper px-2 font-[inherit] text-xs text-ink tabular-nums shadow-(--shadow-menu) hover:bg-hover"
      >
        {Math.round(zoom * 100)}%
        <AngleDown size={10} className="text-muted" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" className="w-44">
        <DropdownMenuItem onClick={onZoomIn}>
          Zoom in
          <DropdownMenuShortcut>⌘+</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onZoomOut}>
          Zoom out
          <DropdownMenuShortcut>⌘−</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onReset}>
          Zoom to 100%
          <DropdownMenuShortcut>⇧0</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onFit}>
          Zoom to fit
          <DropdownMenuShortcut>⇧1</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
