import {type KeyboardEvent, type PointerEvent, useRef} from 'react'
import {cn} from '#instance/studio/utils/cn'

export type PanelSize = {width: number; min: number; max: number; initial: number}

const KEY_STEP = 16

export function ResizeHandle({
  edge,
  label,
  size,
  onResize,
}: {
  edge: 'left' | 'right'
  label: string
  size: PanelSize
  onResize: (width: number) => void
}) {
  const drag = useRef<{x: number; width: number} | null>(null)
  const clamp = (width: number) => Math.round(Math.min(size.max, Math.max(size.min, width)))
  const direction = edge === 'left' ? 1 : -1

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {x: event.clientX, width: size.width}
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    onResize(clamp(drag.current.width + (event.clientX - drag.current.x) * direction))
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = null
    event.currentTarget.releasePointerCapture(event.pointerId)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const sign = event.key === 'ArrowRight' ? 1 : -1
    onResize(clamp(size.width + sign * direction * KEY_STEP))
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a focusable splitter; <hr> cannot take focus or pointer drags.
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={size.width}
      aria-valuemin={size.min}
      aria-valuemax={size.max}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      onDoubleClick={() => onResize(size.initial)}
      className={cn(
        'group/resize absolute inset-y-0 z-20 flex w-2 cursor-col-resize justify-center outline-none',
        edge === 'left' ? '-left-1' : '-right-1',
      )}
    >
      <span className="h-full w-px bg-transparent transition-colors group-hover/resize:bg-select group-focus-visible/resize:bg-select group-active/resize:bg-select" />
    </div>
  )
}
